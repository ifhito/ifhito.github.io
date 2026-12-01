use crate::json::{parse_json, JsonVal};
use std::fmt::Write;

pub fn escape_html(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#x27;"),
            _ => out.push(ch),
        }
    }
    out
}

pub fn minify_css(s: &str) -> String {
    // 1. Strip /* ... */ comments
    let mut no_comments = String::with_capacity(s.len());
    let bytes = s.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if i + 1 < bytes.len() && bytes[i] == b'/' && bytes[i + 1] == b'*' {
            i += 2;
            while i + 1 < bytes.len() && !(bytes[i] == b'*' && bytes[i + 1] == b'/') {
                i += 1;
            }
            i = (i + 2).min(bytes.len());
        } else {
            let ch = s[i..].chars().next().unwrap_or(' ');
            no_comments.push(ch);
            i += ch.len_utf8();
        }
    }

    // 2. Collapse runs of whitespace to a single space
    let mut collapsed = String::with_capacity(no_comments.len());
    let mut prev_ws = false;
    for ch in no_comments.chars() {
        if ch.is_whitespace() {
            if !prev_ws && !collapsed.is_empty() {
                collapsed.push(' ');
            }
            prev_ws = true;
        } else {
            collapsed.push(ch);
            prev_ws = false;
        }
    }
    let trimmed = collapsed.trim();

    // 3. Remove redundant spaces around CSS punctuation
    let mut out = String::with_capacity(trimmed.len());
    let chars: Vec<char> = trimmed.chars().collect();
    let is_punct = |c: char| matches!(c, '{' | '}' | ':' | ';' | ',' | '>');
    let mut k = 0;
    while k < chars.len() {
        let c = chars[k];
        if c == ' ' {
            let prev_p = k > 0 && is_punct(chars[k - 1]);
            let next_p = k + 1 < chars.len() && is_punct(chars[k + 1]);
            if !prev_p && !next_p {
                out.push(' ');
            }
        } else {
            out.push(c);
        }
        k += 1;
    }
    out
}

pub fn xor_bytes(text: &str, salt: u32) -> Vec<u8> {
    let raw = text.as_bytes();
    let mut out = Vec::with_capacity(raw.len());
    let mut state: u32 = 0xA53C_9E47u32 ^ salt.wrapping_mul(0x045D_9F3Bu32);
    for &b in raw {
        state ^= state << 13;
        state ^= state >> 17;
        state ^= state << 5;
        let mask = ((state ^ (state >> 8)) & 0xFF) as u8;
        out.push(b ^ mask);
    }
    out
}

pub fn xor_decode(enc: &[u8], salt: u32) -> String {
    let mut out = Vec::with_capacity(enc.len());
    let mut state: u32 = 0xA53C_9E47u32 ^ salt.wrapping_mul(0x045D_9F3Bu32);
    for &b in enc {
        state ^= state << 13;
        state ^= state >> 17;
        state ^= state << 5;
        let mask = ((state ^ (state >> 8)) & 0xFF) as u8;
        out.push(b ^ mask);
    }
    String::from_utf8(out).unwrap_or_default()
}

fn icon_svg(key: &str) -> &'static str {
    match key {
        "hobby" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 16v4"/><path d="M17 18h4"/><path d="M5 17v2"/><path d="M4 18h2"/></svg>"#,
        "connect" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/></svg>"#,
        "tech" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>"#,
        "works" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>"#,
        "github" => r#"<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.42.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>"#,
        "x" => r#"<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>"#,
        "zenn" => r#"<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.2 21.2 13.8 2.8h3.7L6.9 21.2H3.2Zm10.4 0 5.5-9.5h3.5l-5.5 9.5h-3.5Z"/></svg>"#,
        "sauna" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5c0 1.8-1.5 2.4-1.5 4.2S8 11 8 12.8"/><path d="M12 3.5c0 2-1.6 2.6-1.6 4.6S12 10.8 12 12.8"/><path d="M16 4.5c0 1.8-1.5 2.4-1.5 4.2S16 11 16 12.8"/><path d="M4 16.5c2.2 0 2.8 1.5 5 1.5s2.8-1.5 5-1.5 2.8 1.5 5 1.5"/><path d="M5.5 20.2h13"/></svg>"#,
        "burger" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10a7.5 6 0 0 1 15 0H4.5Z"/><path d="M3.5 13c1.4 0 1.8 1.1 3.2 1.1S8.5 13 9.9 13s1.8 1.1 3.2 1.1S14.9 13 16.3 13s1.8 1.1 3.2 1.1"/><rect x="4.2" y="15.4" width="15.6" height="2.4" rx="1.2"/><path d="M5 17.8h14a2 2 0 0 1-2 2.4H7a2 2 0 0 1-2-2.4Z"/></svg>"#,
        "coffee" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3.5c0 1.3-1.1 1.8-1.1 3.1"/><path d="M13 3.5c0 1.3-1.1 1.8-1.1 3.1"/><path d="M5 9.5h11v5a5.5 5.5 0 0 1-11 0v-5Z"/><path d="M16 10.5h1.8a2.4 2.4 0 0 1 0 4.8H16"/><path d="M4 20.2h13"/></svg>"#,
        "qiita" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/><path d="M8.5 11h5"/><path d="M11 8.5v5"/></svg>"#,
        "note" => r#"<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 4h9.5C17.5 4 19 5.6 19 8.6V20h-4.1v-9.8c0-1.5-.7-2.2-2.1-2.2H9.1V20H5V4Z"/></svg>"#,
        "youtube" => r#"<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 12s0-3.4-.44-5.05a2.87 2.87 0 0 0-2.02-2.02C18.88 4.5 12 4.5 12 4.5s-6.88 0-8.54.43A2.87 2.87 0 0 0 1.44 6.95C1 8.6 1 12 1 12s0 3.4.44 5.05a2.87 2.87 0 0 0 2.02 2.02c1.66.43 8.54.43 8.54.43s6.88 0 8.54-.43a2.87 2.87 0 0 0 2.02-2.02C23 15.4 23 12 23 12ZM9.75 15.3V8.7L15.5 12l-5.75 3.3Z"/></svg>"#,
        "mail" => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/></svg>"#,
        _ => r#"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19Z"/></svg>"#,
    }
}

const CSS_RAW: &str = r#"
:root {
  --p0: #f5f5f4;
  --p1: #ffd400;
  --p2: #111111;
  --p3: #3f3f46;
  --p4: #71717a;
  --p5: #ffffff;
  --p6: rgba(17, 17, 17, 0.1);
  --sh: 0 24px 48px -14px rgba(0, 0, 0, 0.2), 0 8px 18px -6px rgba(0, 0, 0, 0.1);
  --fs: 'Inter', 'Noto Sans JP', -apple-system, BlinkMacSystemFont, sans-serif;
  --fm: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0; min-height: 100%;
  background-color: var(--p0); color: var(--p2);
  font-family: var(--fs); -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
body._m1 {
  overflow: hidden; height: 100dvh;
  touch-action: none; user-select: none; -webkit-user-select: none;
}
._c6 { font-family: var(--fm); }
._c0 {
  position: fixed; inset: 0; z-index: 0;
  pointer-events: none; background-color: var(--p0);
}
._c1 {
  position: fixed; inset: 0; width: 100vw; height: 100dvh;
  z-index: 2; opacity: 0; pointer-events: none;
  transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}
body._m1 ._c1 { opacity: 1; pointer-events: auto; }
._c2 {
  position: fixed; inset: 0; z-index: 30;
  pointer-events: none; perspective: 1100px; overflow: hidden;
}
._c3 {
  position: fixed; margin: 0; border-radius: 0;
  background: var(--p1); box-shadow: 0 18px 35px rgba(0, 0, 0, 0.22);
  transform-style: preserve-3d; will-change: transform, opacity; overflow: hidden;
}
._c3._c3b { background: var(--p2); }
._c3::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0;
  width: 7px; background: #111111;
}
._c3._c3b::before { background: var(--p1); }
._c4 {
  position: relative; z-index: 10; width: 100%; max-width: 480px;
  min-height: 100dvh; margin: 0 auto; padding: 72px 18px 56px;
  display: flex; flex-direction: column; justify-content: center; gap: 0;
}
body._m1 ._c4 { pointer-events: none; }
._c5 {
  transition: opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}
body._m1 ._c5 {
  opacity: 0; transform: translateY(18px); pointer-events: none !important;
}
._c7 { display: flex; flex-direction: column; align-items: center; }
._c8 {
  position: relative; width: 100%; max-width: 410px; aspect-ratio: 91 / 55;
  perspective: 1100px; touch-action: none; user-select: none; -webkit-user-select: none;
  z-index: 20; transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}
body._m1 ._c8 { pointer-events: auto; }
._c9 {
  width: 100%; height: 100%; transform-style: preserve-3d;
  transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}
._c9._s_fs { animation: _kf0 0.54s cubic-bezier(0.22, 1, 0.36, 1); }
@keyframes _kf0 {
  0% { transform: translate3d(0, 0, 0); }
  42% { transform: translate3d(16px, -10px, 28px); }
  100% { transform: translate3d(0, 0, 0); }
}
body._m1 ._c9 { animation: none; transform: rotateX(54deg) scale(0.76); }
._c10 {
  position: relative; width: 100%; height: 100%; border-radius: 0;
  transform-style: preserve-3d; cursor: grab; outline: none; transform: rotateY(0deg);
  transition: transform 0.54s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
  box-shadow: var(--sh); will-change: transform;
}
._c10:focus-visible { box-shadow: var(--sh), 0 0 0 3px var(--p1); }
._c10._s_dr { cursor: grabbing; transition: none; }
._c10._s_rs { transition: transform 0.34s cubic-bezier(0.2, 0.9, 0.3, 1.08), opacity 0.22s ease; }
._c10._s_fl { transform: rotateY(180deg); }
._c10:not(._s_fl) ._c23 { pointer-events: none; }
._c10._s_fl ._c12 { pointer-events: none; }
._c10._s_fl ._c23 { pointer-events: auto; }
._c11 {
  position: absolute; inset: 0; border-radius: 0;
  backface-visibility: hidden; -webkit-backface-visibility: hidden;
  overflow: hidden; padding: clamp(16px, 4.6vw, 24px); display: flex;
}
._c12 {
  background-color: var(--p1); color: #111111;
  flex-direction: column; justify-content: space-between;
  transform: translateZ(1px); padding-left: clamp(22px, 5.6vw, 30px);
}
._c13 {
  position: absolute; left: 0; top: 0; bottom: 0; width: 8px; background: #111111;
}
._c14 {
  display: flex; align-items: center; justify-content: space-between;
  gap: 14px; margin: auto 0;
}
._c15 { min-width: 0; }
._c16 {
  margin: 0 0 4px; font-size: clamp(0.72rem, 2.2vw, 0.82rem);
  font-weight: 700; color: rgba(17, 17, 17, 0.78);
}
._c17 {
  margin: 0; font-size: clamp(1.65rem, 6.2vw, 2.15rem);
  font-weight: 800; letter-spacing: -0.02em; line-height: 1.08; color: #111111;
}
._c18 {
  margin: 5px 0 0; font-size: clamp(0.74rem, 2.2vw, 0.84rem);
  font-weight: 600; letter-spacing: 0.04em; color: rgba(17, 17, 17, 0.78);
}
._c19 {
  width: clamp(52px, 14.5vw, 64px); height: clamp(52px, 14.5vw, 64px);
  border-radius: 14px; background: #111111; flex-shrink: 0;
  overflow: hidden; box-shadow: 0 8px 18px rgba(0, 0, 0, 0.22);
}
._c19[hidden] { display: none !important; }
._c20 { width: 100%; height: 100%; object-fit: cover; }
._c21 { display: flex; justify-content: flex-end; align-items: flex-end; }
._c22 {
  font-family: var(--fm); font-size: 0.64rem; font-weight: 700;
  letter-spacing: 0.06em; color: rgba(17, 17, 17, 0.62); white-space: nowrap;
}
._c23 {
  background: var(--p2); color: #f4f4f6;
  transform: rotateY(180deg) translateZ(1px);
  flex-direction: column; justify-content: space-between; gap: 8px;
  padding: clamp(13px, 3.8vw, 20px) clamp(14px, 4.2vw, 22px) clamp(13px, 3.8vw, 20px) clamp(20px, 5vw, 26px);
}
._c23::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0;
  width: 8px; background: var(--p1);
}
._c24 { width: 100%; }
._c25 { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
._c26 {
  margin: 0; font-size: 0.66rem; letter-spacing: 0.14em; color: var(--p1); font-weight: 700;
}
._c27 {
  font-size: 0.6rem; font-weight: 600; letter-spacing: 0.08em; color: rgba(255, 255, 255, 0.5);
}
._c28 {
  margin: 4px 0 0; font-size: clamp(0.68rem, 2vw, 0.77rem);
  line-height: 1.42; color: rgba(255, 255, 255, 0.82);
}
._c29 {
  width: 100%; display: grid;
  grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
  gap: clamp(8px, 2.2vw, 12px); margin-top: auto;
}
._c30 {
  appearance: none; font-family: var(--fs); display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 5px;
  padding: clamp(11px, 3vw, 16px) 8px; border-radius: 11px;
  background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.16);
  color: #ffffff; cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
._c30:hover, ._c30:focus-visible {
  background: rgba(255, 212, 0, 0.14); border-color: var(--p1);
  transform: translateY(-2px); outline: none;
}
._c30:active { transform: scale(0.95); }
._c30._s_ac {
  background: var(--p1); border-color: var(--p1); color: #111111;
  box-shadow: 0 8px 20px -6px rgba(255, 212, 0, 0.45);
}
._c30 svg { width: clamp(20px, 5.2vw, 24px); height: clamp(20px, 5.2vw, 24px); flex-shrink: 0; }
._c31 { font-size: clamp(0.7rem, 2.1vw, 0.8rem); font-weight: 700; letter-spacing: 0.02em; color: inherit; }
._c32 {
  font-family: var(--fm); font-size: 0.54rem; font-weight: 600;
  letter-spacing: 0.1em; color: rgba(255, 255, 255, 0.52);
}
._c30._s_ac ._c32 { color: rgba(17, 17, 17, 0.74); }
._c33 {
  display: flex; align-items: center; justify-content: center;
  gap: 10px; margin-top: 16px; flex-wrap: wrap;
}
._c34 {
  appearance: none; border: 1px solid rgba(24, 24, 27, 0.12);
  background: #ffffff; color: var(--p2); font-family: var(--fs);
  font-size: 0.82rem; font-weight: 600; padding: 8px 16px; border-radius: 999px;
  cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
._c34:hover { border-color: rgba(24, 24, 27, 0.28); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); }
._c34:active { transform: scale(0.96); }
._c34._c34s { padding: 8px 12px; min-width: 40px; justify-content: center; }
._c35 {
  display: grid; grid-template-rows: 0fr; opacity: 0; margin-top: 0; pointer-events: none;
  transition: grid-template-rows 0.52s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.36s ease, margin-top 0.52s cubic-bezier(0.22, 1, 0.36, 1);
}
._c35._s_op { grid-template-rows: 1fr; opacity: 1; margin-top: 22px; pointer-events: auto; }
._c36 { overflow: hidden; min-height: 0; }
._c37 { display: flex; flex-direction: column; gap: 10px; padding-bottom: 4px; }
._c38 { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
._c39 { margin: 0 2px; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; color: var(--p3); }
._c40 {
  appearance: none; border: none; background: rgba(24, 24, 27, 0.06);
  color: var(--p3); font-family: var(--fs); font-size: 0.72rem; font-weight: 600;
  padding: 4px 10px; border-radius: 999px; cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
._c40:hover { background: rgba(24, 24, 27, 0.12); color: var(--p2); }
._c41 { display: flex; flex-direction: column; gap: 10px; }
._c42 {
  display: flex; align-items: center; gap: 14px; padding: 13px 16px; border-radius: 14px;
  background: var(--p5); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border: 1px solid var(--p6); text-decoration: none; color: var(--p2);
  box-shadow: 0 2px 8px rgba(18, 18, 23, 0.03);
  animation: _kf1 0.32s cubic-bezier(0.22, 1, 0.36, 1) backwards;
  animation-delay: var(--stagger, 0ms);
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}
@keyframes _kf1 {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
._c42:hover {
  background: #ffffff; border-color: rgba(24, 24, 27, 0.2);
  transform: translateY(-2px); box-shadow: 0 10px 22px -10px rgba(18, 18, 23, 0.14);
}
._c42:active { transform: scale(0.985); }
._c43 {
  width: 40px; height: 40px; border-radius: 10px; background: #111111;
  color: var(--p1); display: grid; place-items: center; flex-shrink: 0;
}
._c43 svg { width: 20px; height: 20px; }
._c44 { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
._c45 { font-size: 0.92rem; font-weight: 600; color: var(--p2); }
._c46 { font-size: 0.75rem; color: var(--p3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
._c47 { color: var(--p4); font-size: 0.95rem; transition: transform 0.18s ease, color 0.18s ease; }
._c42:hover ._c47 { transform: translate(2px, -2px); color: var(--p2); }
._c48 {
  position: fixed; bottom: 12px; left: 0; right: 0; text-align: center;
  font-size: 0.7rem; color: var(--p4); pointer-events: none;
}
._c48 p { margin: 0; }
._c49 {
  position: fixed; top: 0; left: 0; right: 0; z-index: 40;
  padding: max(12px, env(safe-area-inset-top)) 16px 12px;
  pointer-events: none; opacity: 0; transform: translateY(-16px);
  transition: opacity 0.45s ease, transform 0.45s ease;
}
body._m1 ._c49 { opacity: 1; transform: translateY(0); }
._c50 {
  max-width: 720px; margin: 0 auto; display: flex;
  align-items: center; justify-content: space-between; gap: 10px;
}
._c51 {
  pointer-events: auto; appearance: none; border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(20, 20, 25, 0.76); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  color: #ffffff; font-family: var(--fs); font-size: 0.8rem; font-weight: 600;
  padding: 8px 13px; border-radius: 999px; cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}
._c51:hover { background: rgba(34, 34, 42, 0.92); }
._c51:active { transform: scale(0.95); }
._c52 { padding: 8px 11px; }
._c53 {
  display: flex; align-items: center; gap: clamp(10px, 3vw, 20px);
  background: rgba(20, 20, 25, 0.78); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.14); padding: 6px 16px; border-radius: 999px; color: #ffffff;
}
._c54 { display: flex; flex-direction: column; align-items: center; line-height: 1.1; }
._c56 { font-family: var(--fm); font-size: 0.58rem; letter-spacing: 0.08em; color: rgba(255, 255, 255, 0.6); }
._c57 { font-size: clamp(0.92rem, 3.2vw, 1.12rem); font-weight: 700; transition: color 0.18s ease; }
._c57._s_low { color: #ff6b6b; }
._c58 {
  margin: 10px auto 0; width: fit-content; background: var(--p1); color: #111111;
  font-family: var(--fm); font-size: 0.82rem; font-weight: 800; letter-spacing: 0.06em;
  padding: 4px 14px; border-radius: 999px; box-shadow: 0 6px 18px rgba(255, 212, 0, 0.35);
  animation: _kf2 0.24s cubic-bezier(0.2, 1.3, 0.4, 1);
}
._c58[hidden] { display: none !important; }
@keyframes _kf2 { from { transform: scale(0.7); } to { transform: scale(1); } }
._c59 {
  position: fixed; top: 24%; left: 50%; transform: translate(-50%, -10px) scale(0.94);
  z-index: 45; text-align: center; pointer-events: none; opacity: 0;
  background: rgba(18, 18, 23, 0.86); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.16); color: #ffffff; padding: 18px 28px;
  border-radius: 18px; box-shadow: 0 20px 45px rgba(0, 0, 0, 0.35);
  transition: opacity 0.32s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
  width: min(90vw, 360px);
}
._c59._s_vis { opacity: 1; transform: translate(-50%, 0) scale(1); }
._c60 { margin: 0; font-family: var(--fm); font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--p1); }
._c61 { margin: 6px 0 4px; font-size: 1.3rem; }
._c62 { margin: 0; font-size: 0.8rem; color: rgba(255, 255, 255, 0.8); }
._c63 {
  position: fixed; inset: 0; z-index: 60; background: rgba(12, 12, 16, 0.68);
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  display: grid; place-items: center; padding: 20px;
}
._c63[hidden] { display: none !important; }
._c64 {
  width: 100%; max-width: 370px; background: #fcfbf7; color: var(--p2);
  border-radius: 20px; padding: 24px 22px; box-shadow: 0 26px 60px rgba(0, 0, 0, 0.42); text-align: center;
}
._c65 { margin: 0; font-family: var(--fm); font-size: 0.68rem; letter-spacing: 0.14em; color: var(--p4); }
._c66 { display: inline-flex; align-items: center; gap: 10px; margin: 12px 0 14px; }
._c67 {
  width: 38px; height: 38px; border-radius: 10px; background: var(--p1); color: #111111;
  border: 1.5px solid #111111; font-family: var(--fm); font-size: 1.3rem; font-weight: 800;
  display: grid; place-items: center;
}
._c68 { font-size: 1.05rem; font-weight: 700; }
._c69 {
  background: #18181b; color: #ffffff; border-radius: 14px; padding: 14px;
  display: flex; flex-direction: column; gap: 4px;
}
._c70 { font-family: var(--fm); font-size: 0.65rem; letter-spacing: 0.12em; color: rgba(255, 255, 255, 0.6); }
._c71 { font-size: 2rem; line-height: 1.1; }
._c72 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 14px 0 18px; }
._c72 > div {
  background: rgba(24, 24, 27, 0.05); border-radius: 10px; padding: 8px 6px;
  display: flex; flex-direction: column; gap: 3px;
}
._c72 span { font-size: 0.68rem; color: var(--p3); }
._c72 strong { font-size: 0.92rem; }
._c73 { display: flex; flex-direction: column; gap: 8px; }
._c74, ._c75, ._c76 {
  appearance: none; border-radius: 12px; padding: 11px 16px;
  font-family: var(--fs); font-size: 0.88rem; font-weight: 600; cursor: pointer;
  transition: transform 0.14s ease, opacity 0.14s ease;
}
._c74 { border: 1.5px solid #111111; background: var(--p1); color: #111111; font-weight: 700; }
._c75 { border: 1px solid rgba(24, 24, 27, 0.18); background: #ffffff; color: var(--p2); }
._c76 { border: none; background: transparent; color: var(--p3); }
._c74:active, ._c75:active, ._c76:active { transform: scale(0.97); }
._c77 {
  position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 80;
  background: #18181b; color: #ffffff; font-size: 0.8rem; font-weight: 500;
  padding: 9px 18px; border-radius: 999px; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
}
._c77[hidden] { display: none !important; }
._c78 {
  position: fixed;
  right: max(18px, env(safe-area-inset-right));
  bottom: max(20px, env(safe-area-inset-bottom));
  z-index: 42;
  pointer-events: none;
  display: flex;
  align-items: center;
  gap: 15px;
  background: rgba(18, 18, 23, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1.5px solid rgba(255, 255, 255, 0.18);
  border-radius: 18px;
  padding: 13px 20px;
  color: #ffffff;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.38);
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 0.4s ease, transform 0.4s ease, border-color 0.2s ease;
}
body._m1 ._c78 { opacity: 1; transform: translateY(0); }
._c78._s_low { border-color: rgba(255, 107, 107, 0.75); }
._c79 {
  position: relative;
  width: 36px;
  height: 23px;
  background: var(--p1);
  border-radius: 0;
  box-shadow: 4px -4px 0 #18181b, 6px -6px 0 rgba(255, 212, 0, 0.88);
  flex-shrink: 0;
}
._c79::before {
  content: '';
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 6px;
  background: #111111;
}
._c80 { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.05; gap: 3px; }
._c83 { font-family: var(--fm); font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; color: rgba(255, 255, 255, 0.65); }
._c81 { font-size: clamp(1.85rem, 5.2vw, 2.3rem); font-weight: 900; color: #ffffff; transition: color 0.18s ease; }
._c78._s_low ._c81 { color: #ff6b6b; }
._c82 { font-size: 0.95rem; font-weight: 700; color: rgba(255, 255, 255, 0.76); margin-left: 3px; }
@media (max-width: 400px) { ._c55 { display: none; } }
"#;

fn fmt_u8_static(out: &mut String, name: &str, data: &[u8], salt: u32) {
    let _ = write!(out, "pub static {}: ([u8; {}], u32) = ([", name, data.len());
    for (i, &b) in data.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        let _ = write!(out, "0x{:02x}", b);
    }
    let _ = writeln!(out, "], 0x{:08x});", salt);
}

pub fn generate_assets_rs(profile_json_src: &str) -> Result<String, String> {
    let prof = parse_json(profile_json_src)?;

    let name = prof.get_str("name", "HOTAKE");
    let name_sub = prof.get_str("nameSub", "a.k.a ifhito");
    let title = prof.get_str("title", "Software Engineer");
    let avatar = prof.get_str("avatar", "");

    let card = prof.get("card").cloned().unwrap_or(JsonVal::Null);
    let accent = card.get_str("accentColor", "#ffd400");
    let back_heading = card.get_str("backHeading", "PROFILE & LINKS");
    let back_bio = card.get_str("backBio", "");

    let game_cfg = prof.get("game").cloned().unwrap_or(JsonVal::Null);
    let flicks_to_trigger = game_cfg.get_u32("flicksToTrigger", 3).max(2);
    let duration_sec = game_cfg.get_u32("durationSeconds", 30).max(10);

    let empty_cats: Vec<JsonVal> = Vec::new();
    let categories = prof
        .get("categories")
        .and_then(|v| v.as_arr())
        .unwrap_or(&empty_cats);

    let css_final = minify_css(&CSS_RAW.replace("#ffd400", &accent));

    let avatar_html = if !avatar.is_empty() {
        format!(
            r#"<div class="_c19"><img class="_c20" src="{}" alt="{}"/></div>"#,
            escape_html(&avatar),
            escape_html(&name)
        )
    } else {
        r#"<div class="_c19" hidden></div>"#.to_string()
    };

    let mut cat_btns_html = String::new();
    let mut cat_headings: Vec<String> = Vec::with_capacity(categories.len());
    let mut cat_drawers_html: Vec<String> = Vec::with_capacity(categories.len());

    for (idx, cat) in categories.iter().enumerate() {
        let icon_raw = cat.get_str("icon", &cat.get_str("id", "globe")).to_lowercase();
        let svg = icon_svg(&icon_raw);
        let label_raw = cat.get_str("label", "");
        let sub_raw = cat.get_str("subLabel", "");
        let label = escape_html(&label_raw);
        let sub = escape_html(&sub_raw);
        let sub_span = if !sub.is_empty() {
            format!(r#"<span class="_c32">{}</span>"#, sub)
        } else {
            String::new()
        };
        let k_id = 40 + idx;
        let _ = write!(
            cat_btns_html,
            r#"<button type="button" class="_c30" data-k="{}" data-c="{}" aria-pressed="false">{}<span class="_c31">{}</span>{}</button>"#,
            k_id, idx, svg, label, sub_span
        );

        let heading_txt = if !sub_raw.is_empty() {
            format!("{} // {}", sub_raw, label_raw)
        } else {
            label_raw
        };
        cat_headings.push(heading_txt);

        let empty_links: Vec<JsonVal> = Vec::new();
        let links = cat
            .get("links")
            .and_then(|v| v.as_arr())
            .unwrap_or(&empty_links);
        let mut items_html = String::new();
        for (l_idx, item) in links.iter().enumerate() {
            let l_url_raw = item.get_str("url", "#");
            let l_url = escape_html(&l_url_raw);
            let ext_attrs = if l_url.starts_with("http://") || l_url.starts_with("https://") {
                r#" target="_blank" rel="noopener noreferrer""#
            } else {
                ""
            };
            let l_icon_key = item.get_str("icon", "globe").to_lowercase();
            let l_icon = icon_svg(&l_icon_key);
            let l_label = escape_html(&item.get_str("label", ""));
            let l_handle = escape_html(&item.get_str("handle", ""));
            let h_span = if !l_handle.is_empty() {
                format!(r#"<span class="_c46">{}</span>"#, l_handle)
            } else {
                String::new()
            };
            let _ = write!(
                items_html,
                r#"<a class="_c42" style="--stagger:{}ms" href="{}"{}><div class="_c43">{}</div><div class="_c44"><span class="_c45">{}</span>{}</div><span class="_c47" aria-hidden="true">↗</span></a>"#,
                l_idx * 45,
                l_url,
                ext_attrs,
                l_icon,
                l_label,
                h_span
            );
        }
        cat_drawers_html.push(items_html);
    }

    let profile_html = format!(
        concat!(
            r#"<div class="_c0" aria-hidden="true"></div>"#,
            r#"<canvas class="_c1" data-k="1" aria-hidden="true"></canvas>"#,
            r#"<div class="_c2" data-k="2" aria-hidden="true"></div>"#,
            r#"<div data-k="14"></div>"#,
            r#"<main class="_c4">"#,
            r#"<section class="_c7" aria-label="Card">"#,
            r#"<div class="_c8" data-k="3"><div class="_c9" data-k="4">"#,
            r#"<div class="_c10" data-k="5" tabindex="0" role="button">"#,
            r#"<div class="_c11 _c12"><div class="_c13"></div>"#,
            r#"<div class="_c14"><div class="_c15">"#,
            r#"<p class="_c16">{title}</p>"#,
            r#"<h1 class="_c17">{name}</h1>"#,
            r#"<p class="_c18 _c6">{name_sub}</p>"#,
            r#"</div>{avatar_html}</div>"#,
            r#"<div class="_c21"><span class="_c22" aria-hidden="true">FLIP ↻</span></div></div>"#,
            r#"<div class="_c11 _c23"><div class="_c24"><div class="_c25">"#,
            r#"<p class="_c26 _c6">{back_heading}</p>"#,
            r#"<span class="_c27 _c6" aria-hidden="true">FLIP ↻</span></div>"#,
            r#"<p class="_c28">{back_bio}</p></div>"#,
            r#"<div class="_c29" data-k="6" role="group">{cat_btns}</div></div>"#,
            r#"</div></div></div>"#,
            r#"<div class="_c33 _c5">"#,
            r#"<button type="button" class="_c34" data-k="7"><span>↻</span> 裏面を見る</button>"#,
            r#"<button type="button" class="_c34 _c34s" data-k="34" aria-label="Sound">🔇</button>"#,
            r#"</div></section>"#,
            r#"<div class="_c35 _c5" data-k="8" aria-hidden="true"><div class="_c36"><section class="_c37">"#,
            r#"<div class="_c38"><h2 class="_c39 _c6" data-k="9"></h2>"#,
            r#"<button type="button" class="_c40" data-k="10">✕ 閉じる</button></div>"#,
            r#"<div class="_c41" data-k="11"></div>"#,
            r#"</section></div></div>"#,
            r#"<footer class="_c48 _c5"><p class="_c6">© <span data-k="12"></span> {name}</p></footer>"#,
            r#"</main>"#,
            r#"<div class="_c77" data-k="13" role="status" aria-live="polite" hidden></div>"#
        ),
        title = escape_html(&title),
        name = escape_html(&name),
        name_sub = escape_html(&name_sub),
        avatar_html = avatar_html,
        back_heading = escape_html(&back_heading),
        back_bio = escape_html(&back_bio),
        cat_btns = cat_btns_html,
    );

    let game_overlay_html = concat!(
        r#"<header class="_c49" data-k="15" aria-live="polite"><div class="_c50">"#,
        r#"<button type="button" class="_c51" data-k="16"><span aria-hidden="true">←</span> 名刺に戻る</button>"#,
        r#"<div class="_c53">"#,
        r#"<div class="_c54"><span class="_c56">TIME</span><span class="_c57 _c6" data-k="17">30.0</span></div>"#,
        r#"<div class="_c54"><span class="_c56">SCORE</span><span class="_c57 _c6" data-k="18">0</span></div>"#,
        r#"<div class="_c54 _c55"><span class="_c56">BEST</span><span class="_c57 _c6" data-k="19">0</span></div>"#,
        r#"</div>"#,
        r#"<button type="button" class="_c51 _c52" data-k="20" aria-label="Sound">🔇</button>"#,
        r#"</div><div class="_c58" data-k="21" hidden><span data-k="22">2</span>x COMBO!</div></header>"#,
        r#"<div class="_c78" data-k="36" aria-live="polite">"#,
        r#"<div class="_c79" aria-hidden="true"></div>"#,
        r#"<div class="_c80"><span class="_c83">CARDS</span>"#,
        r#"<div><span class="_c81 _c6" data-k="35">15</span><span class="_c82" data-k="37">枚</span></div>"#,
        r#"</div></div>"#,
        r#"<div class="_c59" data-k="23" aria-hidden="true">"#,
        r#"<p class="_c60">MEISHI BATTLE START</p>"#,
        r#"<h2 class="_c61">名刺投げモード開始！</h2>"#,
        r#"<p class="_c62">名刺ケースを当てて枚数補充！高役職を狙え！</p></div>"#,
        r#"<div class="_c63" data-k="24" hidden><div class="_c64">"#,
        r#"<p class="_c65">TIME UP // RESULT</p>"#,
        r#"<div class="_c66"><span class="_c67" data-k="25">A</span><span class="_c68" data-k="26"></span></div>"#,
        r#"<div class="_c69"><span class="_c70">TOTAL SCORE</span><strong class="_c71 _c6" data-k="27">0</strong></div>"#,
        r#"<div class="_c72">"#,
        r#"<div><span>命中枚数</span><strong class="_c6" data-k="28">0枚</strong></div>"#,
        r#"<div><span>最大コンボ</span><strong class="_c6" data-k="29">0</strong></div>"#,
        r#"<div><span>ハイスコア</span><strong class="_c6" data-k="30">0</strong></div>"#,
        r#"</div><div class="_c73">"#,
        r#"<button type="button" class="_c74" data-k="31">もう一回（30秒アタック）</button>"#,
        r#"<button type="button" class="_c75" data-k="32">フリー練習（時間無制限）</button>"#,
        r#"<button type="button" class="_c76" data-k="33">プロフィールに戻る</button>"#,
        r#"</div></div></div>"#
    );

    let doc_title = if !name_sub.is_empty() {
        format!("{} ({})", name, name_sub)
    } else {
        name
    };

    let entries: Vec<(&str, String, u32)> = vec![
        ("E_DOC_TITLE", doc_title, 0x101),
        ("E_CSS", css_final, 0x102),
        ("E_PROFILE_HTML", profile_html, 0x103),
        ("E_GAME_HTML", game_overlay_html.to_string(), 0x104),
        ("E_BTN_FRONT", "<span>↻</span> 表面に戻る".to_string(), 0x105),
        ("E_BTN_BACK", "<span>↻</span> 裏面を見る".to_string(), 0x106),
        ("E_TOAST_COPY", "🔗 URLをコピーしました！".to_string(), 0x107),
        ("E_SND_ON", "🔊".to_string(), 0x108),
        ("E_SND_OFF", "🔇".to_string(), 0x109),
        ("E_FREE", "FREE".to_string(), 0x10A),
        ("E_HITS_UNIT", "枚".to_string(), 0x10B),
        ("E_RK_HIRA", "ヒラ".to_string(), 0x200),
        ("E_RK_KAKARI", "係長".to_string(), 0x201),
        ("E_RK_KACHO", "課長".to_string(), 0x202),
        ("E_RK_BUCHO", "部長".to_string(), 0x203),
        ("E_RK_SENMU", "専務".to_string(), 0x204),
        ("E_RK_SHACHO", "社長".to_string(), 0x205),
        ("E_BOX_TAG", "+8枚".to_string(), 0x207),
        ("E_HIT_REFILL", "📦 名刺補充! +8枚".to_string(), 0x208),
        ("E_EMPTY_HUD", "補充中".to_string(), 0x209),
        ("E_TOAST_EMPTY", "名刺切れ！補充中…（タップで早送り）".to_string(), 0x20A),
        ("E_HIT_NORM", "に命中!".to_string(), 0x210),
        ("E_HIT_HEAD", " ヘッドショット!".to_string(), 0x211),
        ("E_HIT_SHACHO_HS", "社長ヘッドショット!! 🎊".to_string(), 0x212),
        ("E_HIT_SHACHO", "社長と名刺交換!! 🎊".to_string(), 0x213),
        ("E_HIT_SENMU_HS", "専務ヘッドショット! ✨".to_string(), 0x214),
        ("E_HIT_SENMU", "専務に命中! ✨".to_string(), 0x215),
        ("E_RES_S", "伝説の社長ハンター".to_string(), 0x220),
        ("E_RES_A", "役員室スナイパー".to_string(), 0x221),
        ("E_RES_B", "敏腕エース営業".to_string(), 0x222),
        ("E_RES_C", "新入社員ルーキー".to_string(), 0x223),
        ("E_CLS_MODE", "_m1".to_string(), 0x301),
        ("E_CLS_FLIP", "_s_fl".to_string(), 0x302),
        ("E_CLS_DRAG", "_s_dr".to_string(), 0x303),
        ("E_CLS_RESP", "_s_rs".to_string(), 0x304),
        ("E_CLS_FSLIDE", "_s_fs".to_string(), 0x305),
        ("E_CLS_OPEN", "_s_op".to_string(), 0x306),
        ("E_CLS_ACT", "_s_ac".to_string(), 0x307),
        ("E_CLS_VIS", "_s_vis".to_string(), 0x308),
        ("E_CLS_LOW", "_s_low".to_string(), 0x309),
    ];

    let mut out = String::with_capacity(65536);
    out.push_str("// AUTO-GENERATED BY wasm-tools — DO NOT EDIT MANUALLY\n");
    let _ = writeln!(out, "pub const FLICKS_TO_TRIGGER: u32 = {};", flicks_to_trigger);
    let _ = writeln!(out, "pub const DEFAULT_DURATION: f32 = {}.0;", duration_sec);
    let _ = writeln!(out, "pub const CAT_COUNT: usize = {};\n", categories.len());
    out.push_str(
        "pub fn dec(enc: &[u8], salt: u32) -> String {\n\
         \x20   let mut out = Vec::with_capacity(enc.len());\n\
         \x20   let mut state: u32 = 0xA53C_9E47u32 ^ salt.wrapping_mul(0x045D_9F3Bu32);\n\
         \x20   for &b in enc {\n\
         \x20       state ^= state << 13;\n\
         \x20       state ^= state >> 17;\n\
         \x20       state ^= state << 5;\n\
         \x20       let mask = ((state ^ (state >> 8)) & 0xFF) as u8;\n\
         \x20       out.push(b ^ mask);\n\
         \x20   }\n\
         \x20   String::from_utf8(out).unwrap_or_default()\n\
         }\n\n",
    );

    for (cname, val, salt) in &entries {
        let enc = xor_bytes(val, *salt);
        fmt_u8_static(&mut out, cname, &enc, *salt);
    }

    let mut cat_h_refs = Vec::new();
    let mut cat_d_refs = Vec::new();
    for idx in 0..categories.len() {
        let h_salt = 0x400 + (idx as u32);
        let d_salt = 0x500 + (idx as u32);
        let h_enc = xor_bytes(&cat_headings[idx], h_salt);
        let d_enc = xor_bytes(&cat_drawers_html[idx], d_salt);
        fmt_u8_static(&mut out, &format!("E_CAT_HEAD_{}", idx), &h_enc, h_salt);
        fmt_u8_static(&mut out, &format!("E_CAT_HTML_{}", idx), &d_enc, d_salt);
        cat_h_refs.push(format!("(&E_CAT_HEAD_{0}.0, E_CAT_HEAD_{0}.1)", idx));
        cat_d_refs.push(format!("(&E_CAT_HTML_{0}.0, E_CAT_HTML_{0}.1)", idx));
    }

    let _ = writeln!(
        out,
        "\npub static CAT_HEADS: [(&[u8], u32); {}] = [{}];",
        categories.len(),
        cat_h_refs.join(", ")
    );
    let _ = writeln!(
        out,
        "pub static CAT_HTMLS: [(&[u8], u32); {}] = [{}];",
        categories.len(),
        cat_d_refs.join(", ")
    );

    Ok(out)
}
