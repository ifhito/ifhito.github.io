use std::collections::BTreeMap;

#[derive(Debug, Clone, PartialEq)]
pub enum JsonVal {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<JsonVal>),
    Obj(BTreeMap<String, JsonVal>),
}

impl JsonVal {
    pub fn as_str(&self) -> Option<&str> {
        match self {
            JsonVal::Str(s) => Some(s.as_str()),
            _ => None,
        }
    }

    pub fn as_f64(&self) -> Option<f64> {
        match self {
            JsonVal::Num(n) => Some(*n),
            _ => None,
        }
    }

    pub fn as_arr(&self) -> Option<&[JsonVal]> {
        match self {
            JsonVal::Arr(a) => Some(a.as_slice()),
            _ => None,
        }
    }

    pub fn get(&self, key: &str) -> Option<&JsonVal> {
        match self {
            JsonVal::Obj(map) => map.get(key),
            _ => None,
        }
    }

    pub fn get_str(&self, key: &str, default: &str) -> String {
        self.get(key)
            .and_then(|v| v.as_str())
            .unwrap_or(default)
            .to_string()
    }

    pub fn get_u32(&self, key: &str, default: u32) -> u32 {
        self.get(key)
            .and_then(|v| v.as_f64())
            .map(|n| if n >= 0.0 { n as u32 } else { default })
            .unwrap_or(default)
    }
}

struct Parser<'a> {
    b: &'a [u8],
    p: usize,
}

impl<'a> Parser<'a> {
    fn skip_ws(&mut self) {
        while self.p < self.b.len() {
            match self.b[self.p] {
                b' ' | b'\t' | b'\r' | b'\n' => self.p += 1,
                _ => break,
            }
        }
    }

    fn peek(&mut self) -> Option<u8> {
        self.skip_ws();
        self.b.get(self.p).copied()
    }

    fn parse_val(&mut self) -> Result<JsonVal, String> {
        let c = self.peek().ok_or_else(|| "Unexpected EOF".to_string())?;
        match c {
            b'"' => self.parse_str().map(JsonVal::Str),
            b'{' => self.parse_obj(),
            b'[' => self.parse_arr(),
            b't' => self.expect_lit(b"true", JsonVal::Bool(true)),
            b'f' => self.expect_lit(b"false", JsonVal::Bool(false)),
            b'n' => self.expect_lit(b"null", JsonVal::Null),
            b'-' | b'0'..=b'9' => self.parse_num(),
            _ => Err(format!("Unexpected byte '{}' at {}", c as char, self.p)),
        }
    }

    fn expect_lit(&mut self, lit: &[u8], val: JsonVal) -> Result<JsonVal, String> {
        if self.b.len() >= self.p + lit.len() && &self.b[self.p..self.p + lit.len()] == lit {
            self.p += lit.len();
            Ok(val)
        } else {
            Err(format!("Invalid literal at {}", self.p))
        }
    }

    fn parse_num(&mut self) -> Result<JsonVal, String> {
        let start = self.p;
        if self.b.get(self.p) == Some(&b'-') {
            self.p += 1;
        }
        while let Some(&c) = self.b.get(self.p) {
            if c.is_ascii_digit() || c == b'.' || c == b'e' || c == b'E' || c == b'+' || c == b'-' {
                self.p += 1;
            } else {
                break;
            }
        }
        let s = std::str::from_utf8(&self.b[start..self.p])
            .map_err(|_| "Invalid UTF-8 in number".to_string())?;
        let n: f64 = s
            .parse()
            .map_err(|_| format!("Invalid number '{}'", s))?;
        Ok(JsonVal::Num(n))
    }

    fn parse_hex4(&mut self) -> Result<u16, String> {
        if self.p + 4 > self.b.len() {
            return Err("EOF in \\u escape".to_string());
        }
        let s = std::str::from_utf8(&self.b[self.p..self.p + 4])
            .map_err(|_| "Invalid hex digits".to_string())?;
        self.p += 4;
        u16::from_str_radix(s, 16).map_err(|_| "Invalid \\u hex".to_string())
    }

    fn parse_str(&mut self) -> Result<String, String> {
        self.skip_ws();
        if self.b.get(self.p) != Some(&b'"') {
            return Err("Expected '\"'".to_string());
        }
        self.p += 1;
        let mut raw = Vec::new();
        while self.p < self.b.len() {
            let c = self.b[self.p];
            self.p += 1;
            if c == b'"' {
                return String::from_utf8(raw).map_err(|_| "Invalid UTF-8 in string".to_string());
            }
            if c == b'\\' {
                let esc = *self
                    .b
                    .get(self.p)
                    .ok_or_else(|| "EOF in escape".to_string())?;
                self.p += 1;
                match esc {
                    b'"' => raw.push(b'"'),
                    b'\\' => raw.push(b'\\'),
                    b'/' => raw.push(b'/'),
                    b'b' => raw.push(0x08),
                    b'f' => raw.push(0x0C),
                    b'n' => raw.push(b'\n'),
                    b'r' => raw.push(b'\r'),
                    b't' => raw.push(b'\t'),
                    b'u' => {
                        let u1 = self.parse_hex4()?;
                        let code = if (0xD800..=0xDBFF).contains(&u1) {
                            if self.p + 2 <= self.b.len()
                                && self.b[self.p] == b'\\'
                                && self.b[self.p + 1] == b'u'
                            {
                                self.p += 2;
                                let u2 = self.parse_hex4()?;
                                0x10000 + (((u1 - 0xD800) as u32) << 10) + ((u2 - 0xDC00) as u32)
                            } else {
                                return Err("Unpaired surrogate".to_string());
                            }
                        } else {
                            u1 as u32
                        };
                        let ch = std::char::from_u32(code)
                            .ok_or_else(|| "Invalid unicode scalar".to_string())?;
                        let mut buf = [0u8; 4];
                        raw.extend_from_slice(ch.encode_utf8(&mut buf).as_bytes());
                    }
                    _ => return Err(format!("Unknown escape \\{}", esc as char)),
                }
            } else {
                raw.push(c);
            }
        }
        Err("Unterminated string".to_string())
    }

    fn parse_arr(&mut self) -> Result<JsonVal, String> {
        self.p += 1; // '['
        let mut items = Vec::new();
        if self.peek() == Some(b']') {
            self.p += 1;
            return Ok(JsonVal::Arr(items));
        }
        loop {
            items.push(self.parse_val()?);
            match self.peek() {
                Some(b',') => self.p += 1,
                Some(b']') => {
                    self.p += 1;
                    return Ok(JsonVal::Arr(items));
                }
                _ => return Err(format!("Expected ',' or ']' at {}", self.p)),
            }
        }
    }

    fn parse_obj(&mut self) -> Result<JsonVal, String> {
        self.p += 1; // '{'
        let mut map = BTreeMap::new();
        if self.peek() == Some(b'}') {
            self.p += 1;
            return Ok(JsonVal::Obj(map));
        }
        loop {
            let key = self.parse_str()?;
            if self.peek() != Some(b':') {
                return Err(format!("Expected ':' at {}", self.p));
            }
            self.p += 1;
            let val = self.parse_val()?;
            map.insert(key, val);
            match self.peek() {
                Some(b',') => self.p += 1,
                Some(b'}') => {
                    self.p += 1;
                    return Ok(JsonVal::Obj(map));
                }
                _ => return Err(format!("Expected ',' or '}}' at {}", self.p)),
            }
        }
    }
}

pub fn parse_json(src: &str) -> Result<JsonVal, String> {
    let mut parser = Parser {
        b: src.as_bytes(),
        p: 0,
    };
    let val = parser.parse_val()?;
    parser.skip_ws();
    if parser.p != parser.b.len() {
        return Err(format!("Trailing characters at {}", parser.p));
    }
    Ok(val)
}
