pub fn read_leb128_u32(buf: &[u8], mut pos: usize) -> Result<(u32, usize), String> {
    let mut result: u32 = 0;
    let mut shift: u32 = 0;
    loop {
        if pos >= buf.len() {
            return Err("Unexpected EOF while reading LEB128".to_string());
        }
        if shift >= 35 {
            return Err("LEB128 u32 overflow".to_string());
        }
        let b = buf[pos];
        pos += 1;
        result |= ((b & 0x7F) as u32) << shift;
        if (b & 0x80) == 0 {
            return Ok((result, pos));
        }
        shift += 7;
    }
}

/// Strips all custom sections (`section_id == 0`, such as `name`, `producers`, `.debug_*`)
/// from a compiled WebAssembly module while keeping standard sections (`1..=12`) intact.
pub fn strip_custom_sections(wasm: &[u8]) -> Result<Vec<u8>, String> {
    if wasm.len() < 8 || &wasm[0..4] != b"\x00asm" {
        return Err("Invalid WebAssembly magic header".to_string());
    }
    if &wasm[4..8] != b"\x01\x00\x00\x00" {
        return Err("Unsupported WebAssembly version".to_string());
    }

    let mut out = Vec::with_capacity(wasm.len());
    out.extend_from_slice(&wasm[0..8]);

    let mut pos = 8;
    let n = wasm.len();
    while pos < n {
        let sec_start = pos;
        let sec_id = wasm[pos];
        pos += 1;
        let (sec_len, payload_start) = read_leb128_u32(wasm, pos)?;
        let sec_end = payload_start
            .checked_add(sec_len as usize)
            .ok_or_else(|| "Section length overflow".to_string())?;
        if sec_end > n {
            return Err(format!(
                "Truncated WASM section (id={}, end={} > len={})",
                sec_id, sec_end, n
            ));
        }
        if sec_id != 0 {
            out.extend_from_slice(&wasm[sec_start..sec_end]);
        }
        pos = sec_end;
    }

    Ok(out)
}
