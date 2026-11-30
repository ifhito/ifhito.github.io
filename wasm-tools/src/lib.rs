pub mod assets_gen;
pub mod json;
pub mod strip;

#[cfg(test)]
mod tests {
    use crate::assets_gen::{escape_html, generate_assets_rs, minify_css, xor_bytes, xor_decode};
    use crate::json::{parse_json, JsonVal};
    use crate::strip::{read_leb128_u32, strip_custom_sections};

    #[test]
    fn test_json_parser_full_spec() {
        let src = r#"{
            "name": "HOTAKE",
            "count": 42,
            "ratio": -1.5,
            "active": true,
            "empty": null,
            "escaped": "A\nB\"C\\D\u3042",
            "items": [1, "two", false]
        }"#;
        let val = parse_json(src).expect("should parse valid JSON");
        assert_eq!(val.get_str("name", ""), "HOTAKE");
        assert_eq!(val.get_u32("count", 0), 42);
        assert_eq!(val.get("active"), Some(&JsonVal::Bool(true)));
        assert_eq!(val.get("empty"), Some(&JsonVal::Null));
        assert_eq!(val.get_str("escaped", ""), "A\nB\"C\\Dあ");
        let arr = val.get("items").and_then(|v| v.as_arr()).unwrap();
        assert_eq!(arr.len(), 3);
    }

    #[test]
    fn test_json_parser_surrogate_pair_and_errors() {
        // U+1F517 🔗 encoded as surrogate pair \uD83D\uDD17
        let val = parse_json(r#"{"icon":"\uD83D\uDD17"}"#).unwrap();
        assert_eq!(val.get_str("icon", ""), "🔗");

        assert!(parse_json("{unclosed").is_err());
        assert!(parse_json("123 trailing").is_err());
    }

    #[test]
    fn test_css_minifier_strips_comments_and_spaces() {
        let raw = "/* secret comment */ .a { color : #fff ; margin: 0, 1px; } .a > .b { opacity: 1; }";
        let min = minify_css(raw);
        assert!(!min.contains("secret"));
        assert_eq!(min, ".a{color:#fff;margin:0,1px;}.a>.b{opacity:1;}");
    }

    #[test]
    fn test_xor_stream_cipher_roundtrip_and_non_plaintext() {
        let secret = "名刺投げモード開始！社長ヘッドショット!! 🎊";
        let enc = xor_bytes(secret, 0x205);
        assert_eq!(enc.len(), secret.as_bytes().len());
        assert_ne!(enc.as_slice(), secret.as_bytes());
        assert!(!String::from_utf8_lossy(&enc).contains("社長"));

        let dec = xor_decode(&enc, 0x205);
        assert_eq!(dec, secret);
        // Different salt must not decode to original
        assert_ne!(xor_decode(&enc, 0x206), secret);
    }

    #[test]
    fn test_escape_html() {
        assert_eq!(
            escape_html(r#"<script>"x"&'y'</script>"#),
            "&lt;script&gt;&quot;x&quot;&amp;&#x27;y&#x27;&lt;/script&gt;"
        );
    }

    #[test]
    fn test_leb128_and_strip_custom_sections() {
        let (val, pos) = read_leb128_u32(&[0xE5, 0x8E, 0x26], 0).unwrap();
        assert_eq!(val, 624485);
        assert_eq!(pos, 3);

        // Construct a synthetic valid WASM binary:
        // Header (8B) + Custom Section (id=0, len=5, "hello") + Type Section (id=1, len=1, [0x00]) + Custom ("name")
        let mut wasm = Vec::new();
        wasm.extend_from_slice(b"\x00asm\x01\x00\x00\x00");
        wasm.extend_from_slice(&[0x00, 0x05]);
        wasm.extend_from_slice(b"hello");
        wasm.extend_from_slice(&[0x01, 0x01, 0x00]);
        wasm.extend_from_slice(&[0x00, 0x04]);
        wasm.extend_from_slice(b"name");

        let stripped = strip_custom_sections(&wasm).expect("strip should succeed");
        assert_eq!(stripped, b"\x00asm\x01\x00\x00\x00\x01\x01\x00");

        // Reject invalid magic & truncated sections
        assert!(strip_custom_sections(b"not_wasm").is_err());
        assert!(strip_custom_sections(b"\x00asm\x01\x00\x00\x00\x01\x09\x00").is_err());
    }

    #[test]
    fn test_generate_assets_rs_from_profile_json() {
        let sample = r##"{
            "name": "HOTAKE",
            "nameSub": "a.k.a ifhito",
            "title": "Software Engineer",
            "card": { "accentColor": "#ffd400", "backHeading": "PROFILE", "backBio": "Bio" },
            "game": { "flicksToTrigger": 3, "durationSeconds": 30 },
            "categories": [
                { "id": "tech", "icon": "tech", "label": "テック", "subLabel": "TECH", "links": [] }
            ]
        }"##;
        let rs = generate_assets_rs(sample).expect("assets generation should succeed");
        assert!(rs.contains("pub const FLICKS_TO_TRIGGER: u32 = 3;"));
        assert!(rs.contains("pub const CAT_COUNT: usize = 1;"));
        // Verify no plaintext secrets in generated Rust source
        assert!(!rs.contains("名刺投げモード開始"));
        assert!(!rs.contains("社長ヘッドショット"));
    }
}
