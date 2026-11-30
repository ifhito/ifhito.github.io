/*!
 * NFC Meishi Studio — Pure-JS QR Generator, Millimeter Card Renderer & Konbini Print Exporter
 */
(function () {
  'use strict';

  /* =========================================================================
     1. PURE-JS QR CODE ENCODER (ISO/IEC 18004, Byte Mode UTF-8, ECC Level M, v1-v10)
     ========================================================================= */
  const QR = (function () {
    // Version 1..10 capabilities for ECC Level M:
    // [totalCodewords, ecCodewordsPerBlock, numBlocksGroup1, dataCwGroup1, numBlocksGroup2, dataCwGroup2]
    const VERSION_TABLE_M = [
      null,
      [26, 10, 1, 16, 0, 0],   // v1: 16 bytes max -> 14 chars
      [44, 16, 1, 28, 0, 0],   // v2: 28 -> 26 chars
      [70, 26, 1, 44, 0, 0],   // v3: 44 -> 42 chars
      [100, 18, 2, 32, 0, 0],  // v4: 64 -> 62 chars
      [134, 24, 2, 43, 0, 0],  // v5: 86 -> 84 chars
      [172, 16, 4, 27, 0, 0],  // v6: 108 -> 106 chars
      [196, 18, 4, 31, 0, 0],  // v7: 124 -> 122 chars
      [242, 22, 2, 38, 2, 39], // v8: 154 -> 152 chars
      [292, 22, 3, 36, 2, 37], // v9: 182 -> 180 chars
      [346, 26, 4, 43, 1, 44]  // v10: 216 -> 213 chars
    ];

    const ALIGNMENT_POS = [
      null,
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50]
    ];

    // GF(256) log/exp tables (primitive polynomial 0x11d)
    const EXP = new Uint8Array(512);
    const LOG = new Uint8Array(256);
    (function initGF() {
      let x = 1;
      for (let i = 0; i < 255; i++) {
        EXP[i] = x;
        LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
      }
      for (let i = 255; i < 512; i++) {
        EXP[i] = EXP[i - 255];
      }
    })();

    function gfMul(a, b) {
      if (a === 0 || b === 0) return 0;
      return EXP[LOG[a] + LOG[b]];
    }

    function rsGeneratorPoly(degree) {
      let poly = [1];
      for (let i = 0; i < degree; i++) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = EXP[i];
        for (let j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
      }
      return poly;
    }

    function rsEncode(data, ecLen) {
      const gen = rsGeneratorPoly(ecLen);
      const rem = new Uint8Array(ecLen);
      for (let i = 0; i < data.length; i++) {
        const factor = data[i] ^ rem[0];
        for (let j = 0; j < ecLen - 1; j++) {
          rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
        }
        rem[ecLen - 1] = gfMul(gen[ecLen], factor);
      }
      return rem;
    }

    function utf8Bytes(str) {
      if (typeof TextEncoder !== 'undefined') {
        return Array.from(new TextEncoder().encode(str));
      }
      const out = [];
      for (let i = 0; i < str.length; i++) {
        let c = str.charCodeAt(i);
        if (c < 0x80) out.push(c);
        else if (c < 0x800) {
          out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
        } else {
          out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
        }
      }
      return out;
    }

    function pickVersion(byteLen) {
      for (let v = 1; v <= 10; v++) {
        const info = VERSION_TABLE_M[v];
        const totalDataCw = info[2] * info[3] + info[4] * info[5];
        const lenBits = v <= 9 ? 8 : 16;
        const maxBytes = Math.floor((totalDataCw * 8 - 4 - lenBits) / 8);
        if (byteLen <= maxBytes) return v;
      }
      return -1;
    }

    function buildCodewords(bytes, version) {
      const info = VERSION_TABLE_M[version];
      const totalDataCw = info[2] * info[3] + info[4] * info[5];
      const lenBits = version <= 9 ? 8 : 16;
      const bits = [];

      function pushBits(val, count) {
        for (let i = count - 1; i >= 0; i--) {
          bits.push((val >>> i) & 1);
        }
      }

      // Byte mode indicator = 0100
      pushBits(0b0100, 4);
      pushBits(bytes.length, lenBits);
      for (let i = 0; i < bytes.length; i++) {
        pushBits(bytes[i], 8);
      }

      const capacityBits = totalDataCw * 8;
      const terminator = Math.min(4, capacityBits - bits.length);
      pushBits(0, terminator);
      while (bits.length % 8 !== 0) bits.push(0);

      const dataCw = [];
      for (let i = 0; i < bits.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        dataCw.push(b);
      }

      let padToggle = 0;
      while (dataCw.length < totalDataCw) {
        dataCw.push(padToggle === 0 ? 0xec : 0x11);
        padToggle ^= 1;
      }

      // Split into blocks & compute EC
      const ecLen = info[1];
      const g1Blocks = info[2];
      const g1DataLen = info[3];
      const g2Blocks = info[4];
      const g2DataLen = info[5];

      const dataBlocks = [];
      const ecBlocks = [];
      let offset = 0;

      for (let i = 0; i < g1Blocks; i++) {
        const block = dataCw.slice(offset, offset + g1DataLen);
        offset += g1DataLen;
        dataBlocks.push(block);
        ecBlocks.push(rsEncode(block, ecLen));
      }
      for (let i = 0; i < g2Blocks; i++) {
        const block = dataCw.slice(offset, offset + g2DataLen);
        offset += g2DataLen;
        dataBlocks.push(block);
        ecBlocks.push(rsEncode(block, ecLen));
      }

      // Interleave data codewords
      const finalCw = [];
      const maxDataLen = Math.max(g1DataLen, g2DataLen);
      for (let col = 0; col < maxDataLen; col++) {
        for (let row = 0; row < dataBlocks.length; row++) {
          if (col < dataBlocks[row].length) {
            finalCw.push(dataBlocks[row][col]);
          }
        }
      }
      // Interleave EC codewords
      for (let col = 0; col < ecLen; col++) {
        for (let row = 0; row < ecBlocks.length; row++) {
          finalCw.push(ecBlocks[row][col]);
        }
      }
      return finalCw;
    }

    function placeFinder(grid, reserved, r0, c0) {
      const size = grid.length;
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          grid[r][c] = inOuter && (isBorder || isCenter) ? 1 : 0;
          reserved[r][c] = true;
        }
      }
    }

    function placeAlignment(grid, reserved, centerR, centerC) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const r = centerR + dr;
          const c = centerC + dc;
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          grid[r][c] = dark ? 1 : 0;
          reserved[r][c] = true;
        }
      }
    }

    function formatBitsM(mask) {
      // ECC Level M indicator = 00
      const data = (0b00 << 3) | mask;
      let rem = data << 10;
      for (let i = 14; i >= 10; i--) {
        if ((rem >>> i) & 1) {
          rem ^= 0x537 << (i - 10);
        }
      }
      return ((data << 10) | rem) ^ 0x5412;
    }

    function versionBits(version) {
      let rem = version << 12;
      for (let i = 17; i >= 12; i--) {
        if ((rem >>> i) & 1) {
          rem ^= 0x1f25 << (i - 12);
        }
      }
      return (version << 12) | rem;
    }

    function writeFormatBits(grid, mask) {
      const size = grid.length;
      const bits = formatBitsM(mask);

      for (let i = 0; i <= 5; i++) grid[8][i] = (bits >>> i) & 1;
      grid[8][7] = (bits >>> 6) & 1;
      grid[8][8] = (bits >>> 7) & 1;
      grid[7][8] = (bits >>> 8) & 1;
      for (let i = 9; i < 15; i++) grid[14 - i][8] = (bits >>> i) & 1;

      for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = (bits >>> i) & 1;
      for (let i = 8; i < 15; i++) grid[size - 15 + i][8] = (bits >>> i) & 1;
      grid[size - 8][8] = 1; // Dark module
    }

    function maskCond(mask, r, c) {
      switch (mask) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
        case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
        case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
        default: return false;
      }
    }

    function penaltyScore(grid) {
      const n = grid.length;
      let score = 0;

      // Rule 1: adjacent runs >= 5
      for (let r = 0; r < n; r++) {
        let runColor = grid[r][0];
        let runLen = 1;
        for (let c = 1; c < n; c++) {
          if (grid[r][c] === runColor) {
            runLen++;
          } else {
            if (runLen >= 5) score += 3 + (runLen - 5);
            runColor = grid[r][c];
            runLen = 1;
          }
        }
        if (runLen >= 5) score += 3 + (runLen - 5);
      }
      for (let c = 0; c < n; c++) {
        let runColor = grid[0][c];
        let runLen = 1;
        for (let r = 1; r < n; r++) {
          if (grid[r][c] === runColor) {
            runLen++;
          } else {
            if (runLen >= 5) score += 3 + (runLen - 5);
            runColor = grid[r][c];
            runLen = 1;
          }
        }
        if (runLen >= 5) score += 3 + (runLen - 5);
      }

      // Rule 2: 2x2 blocks
      for (let r = 0; r < n - 1; r++) {
        for (let c = 0; c < n - 1; c++) {
          const v = grid[r][c];
          if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
            score += 3;
          }
        }
      }

      // Rule 3: finder-like 1:1:3:1:1 patterns
      const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
      const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c <= n - 11; c++) {
          let m1 = true;
          let m2 = true;
          for (let k = 0; k < 11; k++) {
            if (grid[r][c + k] !== p1[k]) m1 = false;
            if (grid[r][c + k] !== p2[k]) m2 = false;
          }
          if (m1 || m2) score += 40;
        }
      }
      for (let c = 0; c < n; c++) {
        for (let r = 0; r <= n - 11; r++) {
          let m1 = true;
          let m2 = true;
          for (let k = 0; k < 11; k++) {
            if (grid[r + k][c] !== p1[k]) m1 = false;
            if (grid[r + k][c] !== p2[k]) m2 = false;
          }
          if (m1 || m2) score += 40;
        }
      }

      // Rule 4: dark ratio
      let dark = 0;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) dark += grid[r][c];
      }
      const percent = (dark * 100) / (n * n);
      const prev5 = Math.floor(percent / 5) * 5;
      const next5 = prev5 + 5;
      score += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;

      return score;
    }

    function encode(text) {
      const clean = (text || '').trim() || 'https://example.com';
      let bytes = utf8Bytes(clean);
      let version = pickVersion(bytes.length);
      if (version === -1) {
        bytes = bytes.slice(0, 210);
        version = 10;
      }

      const size = 17 + version * 4;
      const baseGrid = Array.from({ length: size }, () => new Uint8Array(size));
      const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

      placeFinder(baseGrid, reserved, 0, 0);
      placeFinder(baseGrid, reserved, 0, size - 7);
      placeFinder(baseGrid, reserved, size - 7, 0);

      // Alignment patterns
      const pos = ALIGNMENT_POS[version];
      for (let i = 0; i < pos.length; i++) {
        for (let j = 0; j < pos.length; j++) {
          const r = pos[i];
          const c = pos[j];
          if (reserved[r][c]) continue;
          placeAlignment(baseGrid, reserved, r, c);
        }
      }

      // Timing patterns
      for (let i = 8; i < size - 8; i++) {
        if (!reserved[6][i]) {
          baseGrid[6][i] = i % 2 === 0 ? 1 : 0;
          reserved[6][i] = true;
        }
        if (!reserved[i][6]) {
          baseGrid[i][6] = i % 2 === 0 ? 1 : 0;
          reserved[i][6] = true;
        }
      }

      // Reserve format information areas
      for (let i = 0; i < 9; i++) {
        reserved[8][i] = true;
        reserved[i][8] = true;
      }
      for (let i = 0; i < 8; i++) {
        reserved[8][size - 1 - i] = true;
        reserved[size - 1 - i][8] = true;
      }
      baseGrid[size - 8][8] = 1;
      reserved[size - 8][8] = true;

      // Version info for v7..v10
      if (version >= 7) {
        const vBits = versionBits(version);
        for (let i = 0; i < 18; i++) {
          const bit = (vBits >>> i) & 1;
          const r = Math.floor(i / 3);
          const c = size - 11 + (i % 3);
          baseGrid[r][c] = bit;
          reserved[r][c] = true;
          baseGrid[c][r] = bit;
          reserved[c][r] = true;
        }
      }

      // Place data bits in zigzag
      const codewords = buildCodewords(bytes, version);
      const dataBits = [];
      for (let i = 0; i < codewords.length; i++) {
        for (let b = 7; b >= 0; b--) {
          dataBits.push((codewords[i] >>> b) & 1);
        }
      }

      let bitIdx = 0;
      let upward = true;
      for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5; // skip vertical timing column
        for (let step = 0; step < size; step++) {
          const r = upward ? size - 1 - step : step;
          for (let dx = 0; dx < 2; dx++) {
            const c = right - dx;
            if (!reserved[r][c]) {
              baseGrid[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
            }
          }
        }
        upward = !upward;
      }

      // Evaluate all 8 masks and choose lowest penalty
      let bestGrid = null;
      let bestScore = Infinity;
      for (let mask = 0; mask < 8; mask++) {
        const candidate = baseGrid.map((row) => Uint8Array.from(row));
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (!reserved[r][c] && maskCond(mask, r, c)) {
              candidate[r][c] ^= 1;
            }
          }
        }
        writeFormatBits(candidate, mask);
        const s = penaltyScore(candidate);
        if (s < bestScore) {
          bestScore = s;
          bestGrid = candidate;
        }
      }

      return bestGrid;
    }

    return { encode };
  })();

  /* =========================================================================
     2. DEFAULT STATE (Grounded in profile.json + Personal Info Fields)
     ========================================================================= */
  const STORAGE_KEY = 'nfc_meishi_studio_state_v1';

  const CARD_SIZES = {
    'nfc-inset': {
      w: 83.6,
      h: 52.0,
      r: 2.5,
      outerW: 85.6,
      outerH: 54.0,
      outerR: 3.18,
      label: '83.6 × 52.0 mm (NFC内貼り)'
    },
    'nfc-exact': {
      w: 85.6,
      h: 54.0,
      r: 3.18,
      outerW: 85.6,
      outerH: 54.0,
      outerR: 3.18,
      label: '85.6 × 54.0 mm (NFC原寸)'
    },
    meishi: {
      w: 91.0,
      h: 55.0,
      r: 0,
      outerW: 91.0,
      outerH: 55.0,
      outerR: 0,
      label: '91.0 × 55.0 mm (一般名刺)'
    }
  };

  const CONTACT_TYPES = [
    { value: 'mail', label: 'Email' },
    { value: 'tel', label: '電話 (TEL)' },
    { value: 'github', label: 'GitHub' },
    { value: 'x', label: 'X (Twitter)' },
    { value: 'globe', label: 'Web / Blog' },
    { value: 'zenn', label: 'Zenn / Qiita' },
    { value: 'pin', label: '住所 / 拠点' },
    { value: 'dot', label: '自由項目' }
  ];

  function createDefaultState(profileJson) {
    const p = profileJson || {};
    const ghLink = (p.links || []).find((l) => l.icon === 'github');
    const xLink = (p.links || []).find((l) => l.icon === 'x');
    const zennLink = (p.links || []).find((l) => l.icon === 'zenn');

    const handleRaw = p.name || 'hotake';
    const handleFormatted = handleRaw.startsWith('@') ? handleRaw : '@' + handleRaw;

    return {
      realName: '山田 太郎',
      romaji: 'Taro Yamada',
      handle: handleFormatted,
      namePriority: 'real-first',
      title: p.title || 'Software Engineer / Maker',
      org: p.organization || 'Tokyo, Japan',
      tagline: '',
      contacts: [
        { enabled: true, type: 'mail', text: 'hello@example.com' },
        { enabled: false, type: 'tel', text: '090-0000-0000' },
        {
          enabled: true,
          type: 'github',
          text: ghLink ? 'github.com/hotake' : 'github.com/hotake'
        },
        {
          enabled: true,
          type: 'x',
          text: xLink ? 'X: ' + (xLink.handle || '@hotake') : 'X: @hotake'
        },
        {
          enabled: false,
          type: 'zenn',
          text: zennLink ? 'zenn.dev/hotake' : 'zenn.dev'
        }
      ],
      showQr: true,
      showNfc: true,
      qrUrl: (p.card && p.card.qrUrl) || (ghLink && ghLink.url) || 'https://github.com/hotake',
      qrCaption: 'TAP OR SCAN',
      nfcLabel: 'NFC',
      layout: 'accent-line',
      accentColor: (p.card && p.card.accentColor) || '#d94f30',
      bgTone: '#ffffff',
      fontStyle: 'sans',
      fontScale: 100,
      cardSizeKey: 'nfc-inset',
      showCutBorder: true,
      twoLMode: 'dual-safe',
      customScale: 100,
      previewMode: 'nfc-mockup'
    };
  }

  let loadedProfileJson = null;
  let state = createDefaultState(null);

  /* =========================================================================
     3. VECTOR-QUALITY MILLIMETER CANVAS RENDERER
     ========================================================================= */
  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    if (rad === 0) {
      ctx.rect(x, y, w, h);
    } else {
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.arcTo(x + w, y, x + w, y + rad, rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
      ctx.lineTo(x + rad, y + h);
      ctx.arcTo(x, y + h, x, y + h - rad, rad);
      ctx.lineTo(x, y + rad);
      ctx.arcTo(x, y, x + rad, y, rad);
    }
    ctx.closePath();
  }

  function fontSpec(weight, sizePx, isMono) {
    const sansFamily = "'Inter', 'Noto Sans JP', 'Hiragino Sans', -apple-system, sans-serif";
    const monoFamily = "'JetBrains Mono', 'SF Mono', ui-monospace, Menlo, monospace";
    const fam = isMono ? monoFamily : sansFamily;
    return weight + ' ' + sizePx.toFixed(2) + 'px ' + fam;
  }

  function drawFittedText(ctx, text, x, y, maxWidth, weight, baseSizePx, isMono, minRatio) {
    if (!text) return 0;
    const minPx = baseSizePx * (minRatio || 0.62);
    let size = baseSizePx;
    ctx.font = fontSpec(weight, size, isMono);
    let measured = ctx.measureText(text).width;
    if (maxWidth > 0 && measured > maxWidth) {
      size = Math.max(minPx, (baseSizePx * maxWidth) / measured);
      ctx.font = fontSpec(weight, size, isMono);
      measured = ctx.measureText(text).width;
    }
    ctx.fillText(text, x, y);
    return Math.min(measured, maxWidth > 0 ? maxWidth : measured);
  }

  // Minimalist contact icons drawn in exact mm coordinates
  function drawContactIcon(ctx, type, cx, cy, sizePx, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1, sizePx * 0.12);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const r = sizePx * 0.44;

    switch (type) {
      case 'mail': {
        const w = r * 2.05;
        const h = r * 1.45;
        ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
        ctx.beginPath();
        ctx.moveTo(cx - w / 2, cy - h / 2 + h * 0.08);
        ctx.lineTo(cx, cy + h * 0.08);
        ctx.lineTo(cx + w / 2, cy - h / 2 + h * 0.08);
        ctx.stroke();
        break;
      }
      case 'tel': {
        const w = r * 1.3;
        const h = r * 1.95;
        roundedRectPath(ctx, cx - w / 2, cy - h / 2, w, h, r * 0.28);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy + h * 0.28, sizePx * 0.06, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'github': {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx - r * 0.3, cy - r * 0.1, sizePx * 0.065, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.3, cy - r * 0.1, sizePx * 0.065, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'x': {
        const d = r * 0.78;
        ctx.beginPath();
        ctx.moveTo(cx - d, cy - d);
        ctx.lineTo(cx + d, cy + d);
        ctx.moveTo(cx + d, cy - d);
        ctx.lineTo(cx - d, cy + d);
        ctx.stroke();
        break;
      }
      case 'globe': {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.9, cy);
        ctx.lineTo(cx + r * 0.9, cy);
        ctx.ellipse(cx, cy, r * 0.45, r * 0.92, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'zenn': {
        const d = r * 0.75;
        ctx.beginPath();
        ctx.moveTo(cx - d, cy + d);
        ctx.lineTo(cx + d * 0.4, cy - d);
        ctx.moveTo(cx - d * 0.15, cy + d);
        ctx.lineTo(cx + d, cy - d * 0.25);
        ctx.stroke();
        break;
      }
      case 'pin': {
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.2, r * 0.62, Math.PI, 0);
        ctx.lineTo(cx, cy + r * 0.95);
        ctx.closePath();
        ctx.stroke();
        break;
      }
      default: {
        ctx.beginPath();
        ctx.arc(cx, cy, sizePx * 0.16, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }

  // NFC Contactless Waves Badge
  function drawNfcBadge(ctx, rightX, centerY, mm, label, accentColor, inkMuted) {
    ctx.save();
    const labelText = (label || 'NFC').trim();
    const fontSize = 1.95 * mm;
    ctx.font = fontSpec(600, fontSize, true);
    ctx.textBaseline = 'middle';
    const textW = labelText ? ctx.measureText(labelText).width : 0;

    const waveSpace = 3.1 * mm;
    const padX = 1.6 * mm;
    const boxH = 4.0 * mm;
    const boxW = padX * 2 + waveSpace + (textW > 0 ? textW + 1.0 * mm : 0);
    const boxX = rightX - boxW;
    const boxY = centerY - boxH / 2;

    roundedRectPath(ctx, boxX, boxY, boxW, boxH, boxH / 2);
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.16)';
    ctx.lineWidth = 0.18 * mm;
    ctx.stroke();

    // Draw 3 contactless arcs
    const originX = boxX + padX + 0.2 * mm;
    const originY = centerY;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 0.26 * mm;
    ctx.lineCap = 'round';
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(originX, originY, i * 0.78 * mm, -0.58, 0.58);
      ctx.stroke();
    }

    if (labelText) {
      ctx.fillStyle = inkMuted;
      ctx.fillText(labelText, originX + waveSpace, centerY + 0.08 * mm);
    }
    ctx.restore();
  }

  function drawQrBlock(ctx, matrix, rightEdgeX, bottomEdgeY, sizeMm, caption, mm, inkPrimary, inkMuted) {
    const n = matrix.length;
    const quietModules = 2;
    const totalModules = n + quietModules * 2;
    const boxPx = sizeMm * mm;
    const captionGap = caption ? 1.5 * mm : 0;
    const captionH = caption ? 1.8 * mm : 0;

    const qrX = rightEdgeX - boxPx;
    const qrY = bottomEdgeY - captionH - captionGap - boxPx;

    ctx.save();
    // Crisp white quiet-zone backing
    roundedRectPath(ctx, qrX, qrY, boxPx, boxPx, 1.1 * mm);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.11)';
    ctx.lineWidth = 0.16 * mm;
    ctx.stroke();

    const modPx = boxPx / totalModules;
    const startX = qrX + quietModules * modPx;
    const startY = qrY + quietModules * modPx;

    ctx.fillStyle = inkPrimary;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) {
          // Slight overlap (+0.25px) avoids subpixel hairline gaps when scaled
          const rx = Math.floor(startX + c * modPx);
          const ry = Math.floor(startY + r * modPx);
          const rw = Math.ceil(startX + (c + 1) * modPx) - rx;
          const rh = Math.ceil(startY + (r + 1) * modPx) - ry;
          ctx.fillRect(rx, ry, rw, rh);
        }
      }
    }

    if (caption) {
      ctx.fillStyle = inkMuted;
      ctx.font = fontSpec(600, 1.72 * mm, true);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(caption, qrX + boxPx / 2, bottomEdgeY);
    }
    ctx.restore();
  }

  /**
   * Core card renderer in millimeter space!
   * Draws 1 single card at (originX, originY) with scale `mm` (pixels per 1.0 mm).
   */
  function drawCardAt(ctx, originX, originY, mm, cardState, opts) {
    const options = opts || {};
    const spec = CARD_SIZES[cardState.cardSizeKey] || CARD_SIZES['nfc-inset'];
    const scaleFactor = options.scaleMultiplier || 1.0;
    const m = mm * scaleFactor;

    const W = spec.w * m;
    const H = spec.h * m;
    const R = spec.r * m;

    const inkPrimary = '#161619';
    const inkSecondary = '#484851';
    const inkMuted = '#767682';
    const accent = cardState.accentColor || '#d94f30';
    const fontMult = (cardState.fontScale || 100) / 100;
    const preferMono = cardState.fontStyle === 'clean-mono';

    ctx.save();
    ctx.translate(originX, originY);

    // Clip to card shape
    roundedRectPath(ctx, 0, 0, W, H, R);
    ctx.save();
    ctx.clip();

    // Card Background
    ctx.fillStyle = cardState.bgTone || '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Layout geometry
    const layout = cardState.layout || 'accent-line';
    const padLeft = (layout === 'accent-line' ? 7.0 : 6.4) * m;
    const padRight = 5.8 * m;
    const padTop = 5.4 * m;
    const padBottom = 5.2 * m;

    // Layout decorative structure
    if (layout === 'accent-line') {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 1.95 * m, H);
    } else if (layout === 'swiss-grid') {
      ctx.strokeStyle = 'rgba(22, 22, 25, 0.14)';
      ctx.lineWidth = 0.2 * m;
      const headerLineY = 11.4 * m;
      const footerLineY = H - 23.2 * m;
      ctx.beginPath();
      ctx.moveTo(padLeft, headerLineY);
      ctx.lineTo(W - padRight, headerLineY);
      ctx.moveTo(padLeft, footerLineY);
      ctx.lineTo(W - padRight, footerLineY);
      if (cardState.showQr) {
        const divX = W - padRight - 21.8 * m;
        ctx.moveTo(divX, footerLineY);
        ctx.lineTo(divX, H - padBottom + 0.6 * m);
      }
      ctx.stroke();

      // Small Swiss square accent in top-left
      ctx.fillStyle = accent;
      ctx.fillRect(padLeft, padTop + 0.7 * m, 2.1 * m, 2.1 * m);
    }

    // Header Row: Title & Org + NFC Badge
    const nfcRightReserve = cardState.showNfc ? 14.5 * m : 0;
    const headerMaxW = W - padLeft - padRight - nfcRightReserve - (layout === 'swiss-grid' ? 3.5 * m : 0);
    const headerX = layout === 'swiss-grid' ? padLeft + 3.4 * m : padLeft;
    const headerCenterY = padTop + 1.75 * m;

    const titleParts = [];
    if ((cardState.title || '').trim()) titleParts.push(cardState.title.trim());
    if ((cardState.org || '').trim()) titleParts.push(cardState.org.trim());
    const headerText = titleParts.join('  ·  ');

    if (headerText) {
      ctx.fillStyle = inkSecondary;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      drawFittedText(
        ctx,
        headerText,
        headerX,
        headerCenterY,
        headerMaxW,
        500,
        2.35 * m * fontMult,
        preferMono
      );
    }

    if (cardState.showNfc) {
      drawNfcBadge(ctx, W - padRight, headerCenterY, m, cardState.nfcLabel, accent, inkSecondary);
    }

    // QR Code Block (Bottom-Right)
    const qrSizeMm = 18.2;
    let rightColReserve = 0;
    if (cardState.showQr) {
      const qrMatrix = QR.encode(cardState.qrUrl || 'https://github.com/hotake');
      drawQrBlock(
        ctx,
        qrMatrix,
        W - padRight,
        H - padBottom + 0.3 * m,
        qrSizeMm,
        (cardState.qrCaption || '').trim(),
        m,
        inkPrimary,
        inkMuted
      );
      rightColReserve = (qrSizeMm + 4.2) * m;
    }

    // Main Identity Block (Name + Romaji + Handle + Optional Tagline)
    const realName = (cardState.realName || '').trim();
    const romaji = (cardState.romaji || '').trim();
    const handle = (cardState.handle || '').trim();
    const tagline = (cardState.tagline || '').trim();
    const priority = cardState.namePriority || 'real-first';

    let mainName = '';
    let subLineLeft = '';
    let subBadge = '';

    if (priority === 'handle-first') {
      mainName = handle || realName || 'hotake';
      const subParts = [realName, romaji].filter(Boolean);
      subLineLeft = subParts.join('  /  ');
    } else if (priority === 'real-only') {
      mainName = realName || handle || 'Name';
      subLineLeft = romaji;
    } else {
      // real-first
      mainName = realName || handle || 'Name';
      subLineLeft = romaji;
      if (realName && handle) subBadge = handle;
    }

    // Left column max width: above the QR top, name can span wider; near QR, respect QR width
    const nameBlockTopY = layout === 'swiss-grid' ? 14.0 * m : 13.0 * m;
    const nameMaxW = W - padLeft - padRight - (cardState.showQr ? 6.0 * m : 0);

    let cursorY = nameBlockTopY;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    if (layout === 'quiet-air') {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(padLeft + 1.0 * m, cursorY + 3.0 * m, 0.95 * m, 0, Math.PI * 2);
      ctx.fill();
    }

    const nameX = layout === 'quiet-air' ? padLeft + 3.4 * m : padLeft;
    ctx.fillStyle = inkPrimary;
    drawFittedText(
      ctx,
      mainName,
      nameX,
      cursorY,
      nameMaxW - (nameX - padLeft),
      700,
      5.65 * m * fontMult,
      false
    );
    cursorY += 6.7 * m * fontMult;

    if (subLineLeft || subBadge) {
      const subMaxW = W - padLeft - padRight - rightColReserve;
      let subX = nameX;
      const subFontPx = 2.45 * m * fontMult;

      if (subLineLeft) {
        ctx.fillStyle = inkMuted;
        const usedW = drawFittedText(
          ctx,
          subLineLeft,
          subX,
          cursorY,
          subBadge ? subMaxW * 0.68 : subMaxW,
          500,
          subFontPx,
          true
        );
        subX += usedW + 2.0 * m;
      }

      if (subBadge) {
        ctx.font = fontSpec(600, 2.25 * m * fontMult, true);
        const bw = ctx.measureText(subBadge).width;
        const pillPadX = 1.3 * m;
        const pillH = 3.3 * m * fontMult;
        const pillY = cursorY - 0.25 * m;

        roundedRectPath(ctx, subX, pillY, bw + pillPadX * 2, pillH, 0.9 * m);
        ctx.fillStyle = accent + '16';
        ctx.fill();

        ctx.fillStyle = accent;
        ctx.textBaseline = 'middle';
        ctx.fillText(subBadge, subX + pillPadX, pillY + pillH / 2 + 0.06 * m);
        ctx.textBaseline = 'top';
      }
      cursorY += 3.9 * m * fontMult;
    }

    if (tagline) {
      const tagMaxW = W - padLeft - padRight - rightColReserve;
      ctx.fillStyle = inkSecondary;
      drawFittedText(
        ctx,
        tagline,
        padLeft,
        cursorY + 0.3 * m,
        tagMaxW,
        400,
        2.15 * m * fontMult,
        false
      );
    }

    // Contact Rows (Anchored cleanly at bottom-left)
    const activeContacts = (cardState.contacts || []).filter(
      (c) => c.enabled && (c.text || '').trim().length > 0
    );

    if (activeContacts.length > 0) {
      const contactMaxW = W - padLeft - padRight - rightColReserve - 4.2 * m;
      const rowPitch = (activeContacts.length >= 4 ? 3.55 : 3.95) * m;
      const contactFontPx = (activeContacts.length >= 4 ? 2.22 : 2.35) * m * fontMult;
      const bottomBaseY = H - padBottom;
      const firstRowCenterY = bottomBaseY - (activeContacts.length - 1) * rowPitch - 1.1 * m;

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      activeContacts.forEach((row, idx) => {
        const cy = firstRowCenterY + idx * rowPitch;
        const iconCenterX = padLeft + 1.25 * m;
        drawContactIcon(ctx, row.type, iconCenterX, cy, 2.55 * m, accent);

        ctx.fillStyle = inkPrimary;
        const isMonoRow = row.type !== 'pin' && row.type !== 'dot';
        drawFittedText(
          ctx,
          row.text.trim(),
          padLeft + 3.6 * m,
          cy + 0.08 * m,
          contactMaxW,
          500,
          contactFontPx,
          isMonoRow || preferMono
        );
      });
    }

    ctx.restore(); // end clip

    // Cut border (subtle hairline rounded outline for scissors/cutter alignment)
    if (options.drawCutOutline) {
      roundedRectPath(ctx, 0, 0, W, H, R);
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.28)';
      ctx.lineWidth = Math.max(1, 0.16 * mm);
      ctx.stroke();
    }

    // Corner Trim / Crop Marks (Tombo) outside the card
    if (options.drawCropMarks) {
      const gap = 1.4 * mm;
      const len = 3.8 * mm;
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.55)';
      ctx.lineWidth = Math.max(1, 0.14 * mm);
      ctx.beginPath();

      // Top-Left
      ctx.moveTo(-gap - len, 0); ctx.lineTo(-gap, 0);
      ctx.moveTo(0, -gap - len); ctx.lineTo(0, -gap);
      // Top-Right
      ctx.moveTo(W + gap, 0); ctx.lineTo(W + gap + len, 0);
      ctx.moveTo(W, -gap - len); ctx.lineTo(W, -gap);
      // Bottom-Left
      ctx.moveTo(-gap - len, H); ctx.lineTo(-gap, H);
      ctx.moveTo(0, H + gap); ctx.lineTo(0, H + gap + len);
      // Bottom-Right
      ctx.moveTo(W + gap, H); ctx.lineTo(W + gap + len, H);
      ctx.moveTo(W, H + gap); ctx.lineTo(W, H + gap + len);

      ctx.stroke();
    }

    ctx.restore();
  }

  /* =========================================================================
     4. SHEET BUILDERS (NFC Mockup, 2L Sticker Sheet, L Sticker Sheet, A4 8-Up)
     ========================================================================= */
  function drawCheckRuler(ctx, x, y, lengthMm, mm, scaleApplied, noteText) {
    ctx.save();
    const scaledMm = mm * scaleApplied;
    const totalPx = lengthMm * scaledMm;

    ctx.strokeStyle = '#52525b';
    ctx.fillStyle = '#52525b';
    ctx.lineWidth = Math.max(1, 0.18 * mm);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + totalPx, y);
    for (let i = 0; i <= lengthMm; i += 5) {
      const tx = x + i * scaledMm;
      const tickH = i % 10 === 0 ? 1.8 * mm : 1.0 * mm;
      ctx.moveTo(tx, y);
      ctx.lineTo(tx, y - tickH);
    }
    ctx.stroke();

    ctx.font = fontSpec(500, 2.0 * mm, true);
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText('0', x, y + 0.5 * mm);
    ctx.textAlign = 'right';
    ctx.fillText(lengthMm + 'mm目安', x + totalPx, y + 0.5 * mm);

    if (noteText) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#71717a';
      ctx.font = fontSpec(400, 2.05 * mm, false);
      ctx.fillText(noteText, x + totalPx + 3.5 * mm, y - 1.5 * mm);
    }
    ctx.restore();
  }

  function getUserManualMult(cardState) {
    return (cardState.customScale || 100) / 100;
  }

  /**
   * Build 2L Sticker Sheet Canvas (127mm x 178mm)
   */
  function render2LSheetCanvas(dpi, cardState) {
    const sheetW = 127.0;
    const sheetH = 178.0;
    const mm = dpi / 25.4;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(sheetW * mm);
    canvas.height = Math.round(sheetH * mm);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const spec = CARD_SIZES[cardState.cardSizeKey] || CARD_SIZES['nfc-inset'];
    const manual = getUserManualMult(cardState);
    const mode = cardState.twoLMode || 'dual-safe';

    let topScale = 1.075 * manual;
    let botScale = 1.04 * manual;
    let topTag = 'A: フチあり標準補正 (107.5%)';
    let botTag = 'B: やや小さめ微調整 (104.0%)';
    let guideFooter = 'ファミマ/ローソン「シール紙・2L判・フチあり(全体を印刷)」を選択';

    if (mode === 'same-fuchiari') {
      topScale = 1.075 * manual;
      botScale = 1.075 * manual;
      topTag = '1枚目 (フチあり用 107.5%補正)';
      botTag = '2枚目 (フチあり用 107.5%補正)';
    } else if (mode === 'same-100') {
      topScale = 1.0 * manual;
      botScale = 1.0 * manual;
      topTag = '1枚目 (等倍 100%)';
      botTag = '2枚目 (等倍 100%)';
      guideFooter = '等倍100%データ（実寸出力対応機向け）';
    } else if (mode === 'same-fuchinashi') {
      topScale = 0.965 * manual;
      botScale = 0.965 * manual;
      topTag = '1枚目 (フチなし用 96.5%補正)';
      botTag = '2枚目 (フチなし用 96.5%補正)';
      guideFooter = 'ファミマ/ローソン「シール紙・2L判・フチなし」を選択';
    }

    const topW = spec.w * topScale;
    const topH = spec.h * topScale;
    const botW = spec.w * botScale;
    const botH = spec.h * botScale;

    const gapMm = 15.0;
    const totalBlockH = topH + gapMm + botH;
    const startY = (sheetH - totalBlockH - 8.0) / 2;

    // Top Card
    const topX = ((sheetW - topW) / 2) * mm;
    const topY = startY * mm;
    drawCardAt(ctx, topX, topY, mm, cardState, {
      scaleMultiplier: topScale,
      drawCutOutline: cardState.showCutBorder,
      drawCropMarks: cardState.showCutBorder
    });

    ctx.fillStyle = '#71717a';
    ctx.font = fontSpec(500, 2.05 * mm, true);
    ctx.fillText(topTag + '  [' + spec.label + ']', topX, topY - 2.3 * mm);

    // Bottom Card
    const botX = ((sheetW - botW) / 2) * mm;
    const botY = (startY + topH + gapMm) * mm;
    drawCardAt(ctx, botX, botY, mm, cardState, {
      scaleMultiplier: botScale,
      drawCutOutline: cardState.showCutBorder,
      drawCropMarks: cardState.showCutBorder
    });

    ctx.fillStyle = '#71717a';
    ctx.font = fontSpec(500, 2.05 * mm, true);
    ctx.fillText(botTag + '  [' + spec.label + ']', botX, botY - 2.3 * mm);

    // Bottom 50mm Reference Ruler (safe inside 12mm margin)
    drawCheckRuler(
      ctx,
      14.0 * mm,
      (sheetH - 11.5) * mm,
      40,
      mm,
      topScale,
      guideFooter
    );

    return canvas;
  }

  /**
   * Build L Sticker Sheet Canvas (89mm x 127mm) — Card rotated 90° for generous safe margins!
   */
  function renderLSheetCanvas(dpi, cardState) {
    const sheetW = 89.0;
    const sheetH = 127.0;
    const mm = dpi / 25.4;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(sheetW * mm);
    canvas.height = Math.round(sheetH * mm);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const spec = CARD_SIZES[cardState.cardSizeKey] || CARD_SIZES['nfc-inset'];
    const manual = getUserManualMult(cardState);
    const scale = (cardState.twoLMode === 'same-100' ? 1.0 : cardState.twoLMode === 'same-fuchinashi' ? 0.965 : 1.075) * manual;

    // Render single horizontal card offscreen then place rotated 90° CW centered
    const cardW = spec.w * scale * mm;
    const cardH = spec.h * scale * mm;

    ctx.save();
    ctx.translate(canvas.width / 2, (canvas.height - 6 * mm) / 2);
    ctx.rotate(Math.PI / 2);
    drawCardAt(ctx, -cardW / 2, -cardH / 2, mm, cardState, {
      scaleMultiplier: scale,
      drawCutOutline: cardState.showCutBorder,
      drawCropMarks: cardState.showCutBorder
    });
    ctx.restore();

    drawCheckRuler(
      ctx,
      10.0 * mm,
      (sheetH - 9.0) * mm,
      30,
      mm,
      scale,
      'L判シール紙（フチあり推奨）'
    );

    return canvas;
  }

  /**
   * Build Exact 100% Scale A4 8-Up Sheet Canvas (210mm x 297mm)
   */
  function renderA4SheetCanvas(dpi, cardState) {
    const sheetW = 210.0;
    const sheetH = 297.0;
    const mm = dpi / 25.4;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(sheetW * mm);
    canvas.height = Math.round(sheetH * mm);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const spec = CARD_SIZES[cardState.cardSizeKey] || CARD_SIZES['nfc-inset'];
    const manual = getUserManualMult(cardState);
    const cardW = spec.w * manual;
    const cardH = spec.h * manual;

    const cols = 2;
    const rows = 4;
    const gapX = 9.0;
    const gapY = 9.0;

    const gridW = cols * cardW + (cols - 1) * gapX;
    const gridH = rows * cardH + (rows - 1) * gapY;
    const startX = (sheetW - gridW) / 2;
    const startY = (sheetH - gridH) / 2 - 2.0;

    // Header info
    ctx.fillStyle = '#52525b';
    ctx.font = fontSpec(600, 2.5 * mm, false);
    ctx.fillText(
      'NFC名刺 原寸A4プリントシート（8面 / 仕上がり ' + spec.label + '）',
      startX * mm,
      14.5 * mm
    );
    ctx.fillStyle = '#71717a';
    ctx.font = fontSpec(400, 2.1 * mm, false);
    ctx.fillText(
      '※コンビニ文書プリントでは「ちょっと小さめ」をOFF、PC印刷では倍率「100%（実際のサイズ）」で出力してください',
      startX * mm,
      18.5 * mm
    );

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (startX + c * (cardW + gapX)) * mm;
        const y = (startY + r * (cardH + gapY)) * mm;
        drawCardAt(ctx, x, y, mm, cardState, {
          scaleMultiplier: manual,
          drawCutOutline: cardState.showCutBorder,
          drawCropMarks: cardState.showCutBorder
        });
      }
    }

    // Exact 50mm ruler at bottom
    drawCheckRuler(
      ctx,
      startX * mm,
      (sheetH - 13.0) * mm,
      50,
      mm,
      1.0,
      '← 定規で測ってちょうど 50mm なら原寸(100%)で正しく印刷されています'
    );

    return canvas;
  }

  /**
   * Build Single High-Resolution Card PNG (600 dpi)
   */
  function renderSingleCardCanvas(dpi, cardState) {
    const spec = CARD_SIZES[cardState.cardSizeKey] || CARD_SIZES['nfc-inset'];
    const mm = dpi / 25.4;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(spec.w * mm);
    canvas.height = Math.round(spec.h * mm);
    const ctx = canvas.getContext('2d');
    drawCardAt(ctx, 0, 0, mm, cardState, {
      scaleMultiplier: 1.0,
      drawCutOutline: false,
      drawCropMarks: false
    });
    return canvas;
  }

  /**
   * Build Interactive Screen Preview (NFC Physical Card Mockup or Sheet Thumbnail)
   */
  function renderScreenPreview() {
    const canvas = document.getElementById('preview-canvas');
    if (!canvas) return;

    const spec = CARD_SIZES[state.cardSizeKey] || CARD_SIZES['nfc-inset'];
    const readout = document.getElementById('size-readout');
    const caption = document.getElementById('preview-caption');
    if (readout) readout.textContent = spec.label;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    if (state.previewMode === 'sheet-2l') {
      const sheet = render2LSheetCanvas(160, state);
      canvas.width = sheet.width;
      canvas.height = sheet.height;
      canvas.style.width = '300px';
      const ctx = canvas.getContext('2d');
      ctx.drawImage(sheet, 0, 0);
      if (caption) {
        caption.textContent =
          'ファミマ・ローソン「2L判シール紙（127×178mm）」出力イメージ（切り取り枠＆50mmスケール付）';
      }
      return;
    }

    if (state.previewMode === 'sheet-a4') {
      const sheet = renderA4SheetCanvas(120, state);
      canvas.width = sheet.width;
      canvas.height = sheet.height;
      canvas.style.width = '310px';
      const ctx = canvas.getContext('2d');
      ctx.drawImage(sheet, 0, 0);
      if (caption) {
        caption.textContent =
          '全コンビニ共通「A4文書プリント（210×297mm）」8面原寸シートイメージ';
      }
      return;
    }

    // Default: NFC Card Realistic Mockup
    const displayWidthCss = 440;
    const mmCss = displayWidthCss / spec.outerW;
    const mm = mmCss * dpr;

    const outerW = Math.round(spec.outerW * mm);
    const outerH = Math.round(spec.outerH * mm);
    const outerR = spec.outerR * mm;

    canvas.width = outerW;
    canvas.height = outerH;
    canvas.style.width = displayWidthCss + 'px';

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, outerW, outerH);

    // Draw underlying physical PVC NFC card body
    roundedRectPath(ctx, 0, 0, outerW, outerH, outerR);
    ctx.save();
    ctx.clip();
    const grad = ctx.createLinearGradient(0, 0, outerW, outerH);
    grad.addColorStop(0, '#ededeb');
    grad.addColorStop(1, '#dcdad5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, outerW, outerH);
    ctx.restore();

    roundedRectPath(ctx, 0.5, 0.5, outerW - 1, outerH - 1, outerR);
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.18)';
    ctx.lineWidth = Math.max(1, 0.2 * mm);
    ctx.stroke();

    // Place sticker centered on the NFC card
    const offsetX = ((spec.outerW - spec.w) / 2) * mm;
    const offsetY = ((spec.outerH - spec.h) / 2) * mm;

    // Subtle sticker paper elevation shadow when inset
    if (spec.outerW > spec.w) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
      ctx.shadowBlur = 1.2 * mm;
      ctx.shadowOffsetY = 0.35 * mm;
      roundedRectPath(ctx, offsetX, offsetY, spec.w * mm, spec.h * mm, spec.r * mm);
      ctx.fillStyle = state.bgTone || '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    drawCardAt(ctx, offsetX, offsetY, mm, state, {
      scaleMultiplier: 1.0,
      drawCutOutline: spec.outerW > spec.w,
      drawCropMarks: false
    });

    if (caption) {
      if (state.cardSizeKey === 'nfc-inset') {
        caption.textContent =
          '外側のグレー縁＝NFCカード実寸（85.6×54.0mm）／ 内側＝シール（周囲1mmマージンで角から剥がれにくい推奨設計）';
      } else if (state.cardSizeKey === 'nfc-exact') {
        caption.textContent =
          'NFCカード全面ジャストサイズ（85.6×54.0mm / 角丸R3.18mm）';
      } else {
        caption.textContent = '一般的な紙の名刺サイズ（91.0×55.0mm / 角丸なし）';
      }
    }
  }

  /* =========================================================================
     5. UI BINDING, PERSISTENCE & EXPORT HANDLERS
     ========================================================================= */
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore quota/private mode errors
    }
  }

  function showToast(msg) {
    const el = document.getElementById('studio-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  function renderContactRowInputs() {
    const container = document.getElementById('contact-rows');
    if (!container) return;
    container.innerHTML = '';

    state.contacts.forEach((row, idx) => {
      const div = document.createElement('div');
      div.className = 'contact-row' + (row.enabled ? '' : ' is-disabled');

      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = !!row.enabled;
      chk.title = 'この行を表示する';
      chk.addEventListener('change', () => {
        state.contacts[idx].enabled = chk.checked;
        div.classList.toggle('is-disabled', !chk.checked);
        saveState();
        renderScreenPreview();
      });

      const sel = document.createElement('select');
      CONTACT_TYPES.forEach((opt) => {
        const o = document.createElement('option');
        o.value = opt.value;
        o.textContent = opt.label;
        if (opt.value === row.type) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        state.contacts[idx].type = sel.value;
        saveState();
        renderScreenPreview();
      });

      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = row.text || '';
      inp.placeholder = '表示テキストを入力';
      inp.addEventListener('input', () => {
        state.contacts[idx].text = inp.value;
        saveState();
        renderScreenPreview();
      });

      div.appendChild(chk);
      div.appendChild(sel);
      div.appendChild(inp);
      container.appendChild(div);
    });
  }

  function syncFormFromState() {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val ?? '';
    };
    const setChk = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.checked = !!val;
    };

    setVal('inp-real-name', state.realName);
    setVal('inp-romaji', state.romaji);
    setVal('inp-handle', state.handle);
    setVal('sel-name-priority', state.namePriority);
    setVal('inp-title', state.title);
    setVal('inp-org', state.org);
    setVal('inp-tagline', state.tagline);

    setChk('chk-show-qr', state.showQr);
    setChk('chk-show-nfc', state.showNfc);
    setVal('inp-qr-url', state.qrUrl);
    setVal('inp-qr-caption', state.qrCaption);
    setVal('inp-nfc-label', state.nfcLabel);

    setVal('inp-accent-color', state.accentColor);
    setVal('inp-accent-hex', state.accentColor);
    setVal('sel-bg-tone', state.bgTone);
    setVal('sel-font-style', state.fontStyle);
    setVal('rng-font-scale', state.fontScale);
    const lblFont = document.getElementById('lbl-font-scale');
    if (lblFont) lblFont.textContent = state.fontScale + '%';

    setVal('sel-card-size', state.cardSizeKey);
    setChk('chk-cut-border', state.showCutBorder);
    setVal('sel-2l-mode', state.twoLMode);
    setVal('rng-custom-scale', state.customScale);
    const lblCustom = document.getElementById('lbl-custom-scale');
    if (lblCustom) lblCustom.textContent = Number(state.customScale).toFixed(1) + '%';

    document.querySelectorAll('.layout-choice').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.layout === state.layout);
    });
    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle(
        'is-selected',
        btn.dataset.color.toLowerCase() === (state.accentColor || '').toLowerCase()
      );
    });
    document.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preview === state.previewMode);
    });

    renderContactRowInputs();
  }

  function downloadCanvasPng(canvas, filename) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, 'image/png');
  }

  function bindEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('.tab-pane').forEach((pane) => {
          const show = pane.id === 'tab-' + target;
          pane.hidden = !show;
          pane.classList.toggle('is-active', show);
        });
      });
    });

    // Simple text/select bindings
    const bindInput = (id, key, transform) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        state[key] = transform ? transform(el.value) : el.value;
        saveState();
        renderScreenPreview();
      });
    };

    bindInput('inp-real-name', 'realName');
    bindInput('inp-romaji', 'romaji');
    bindInput('inp-handle', 'handle');
    bindInput('sel-name-priority', 'namePriority');
    bindInput('inp-title', 'title');
    bindInput('inp-org', 'org');
    bindInput('inp-tagline', 'tagline');
    bindInput('inp-qr-url', 'qrUrl');
    bindInput('inp-qr-caption', 'qrCaption');
    bindInput('inp-nfc-label', 'nfcLabel');
    bindInput('sel-bg-tone', 'bgTone');
    bindInput('sel-font-style', 'fontStyle');
    bindInput('sel-card-size', 'cardSizeKey');
    bindInput('sel-2l-mode', 'twoLMode');

    const bindCheck = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        state[key] = el.checked;
        saveState();
        renderScreenPreview();
      });
    };
    bindCheck('chk-show-qr', 'showQr');
    bindCheck('chk-show-nfc', 'showNfc');
    bindCheck('chk-cut-border', 'showCutBorder');

    // Font scale slider
    const rngFont = document.getElementById('rng-font-scale');
    if (rngFont) {
      rngFont.addEventListener('input', () => {
        state.fontScale = Number(rngFont.value);
        document.getElementById('lbl-font-scale').textContent = state.fontScale + '%';
        saveState();
        renderScreenPreview();
      });
    }

    // Custom scale slider
    const rngCustom = document.getElementById('rng-custom-scale');
    if (rngCustom) {
      rngCustom.addEventListener('input', () => {
        state.customScale = Number(rngCustom.value);
        document.getElementById('lbl-custom-scale').textContent = state.customScale.toFixed(1) + '%';
        saveState();
        renderScreenPreview();
      });
    }

    // Layout choices
    document.querySelectorAll('.layout-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.layout = btn.dataset.layout;
        document.querySelectorAll('.layout-choice').forEach((b) =>
          b.classList.toggle('is-selected', b === btn)
        );
        saveState();
        renderScreenPreview();
      });
    });

    // Color swatches & custom color
    const applyAccent = (hex) => {
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
      state.accentColor = hex;
      document.getElementById('inp-accent-color').value = hex;
      document.getElementById('inp-accent-hex').value = hex;
      document.querySelectorAll('.swatch-btn').forEach((b) => {
        b.classList.toggle('is-selected', b.dataset.color.toLowerCase() === hex.toLowerCase());
      });
      saveState();
      renderScreenPreview();
    };

    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyAccent(btn.dataset.color));
    });

    const colorPicker = document.getElementById('inp-accent-color');
    if (colorPicker) {
      colorPicker.addEventListener('input', () => applyAccent(colorPicker.value));
    }
    const colorHex = document.getElementById('inp-accent-hex');
    if (colorHex) {
      colorHex.addEventListener('input', () => {
        let v = colorHex.value.trim();
        if (v && !v.startsWith('#')) v = '#' + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) applyAccent(v);
      });
    }

    // Preview mode pills
    document.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.previewMode = btn.dataset.preview;
        document.querySelectorAll('.pill-btn').forEach((b) =>
          b.classList.toggle('is-active', b === btn)
        );
        saveState();
        renderScreenPreview();
      });
    });

    // Export Buttons
    document.getElementById('btn-dl-2l').addEventListener('click', () => {
      const c = render2LSheetCanvas(350, state);
      downloadCanvasPng(c, 'nfc-meishi-2L-sticker-350dpi.png');
      showToast('2L判シール紙用PNG（350dpi）を保存しました！');
    });

    document.getElementById('btn-dl-l').addEventListener('click', () => {
      const c = renderLSheetCanvas(350, state);
      downloadCanvasPng(c, 'nfc-meishi-L-sticker-350dpi.png');
      showToast('L判シール紙用PNG（350dpi）を保存しました！');
    });

    document.getElementById('btn-dl-single').addEventListener('click', () => {
      const c = renderSingleCardCanvas(600, state);
      downloadCanvasPng(c, 'nfc-meishi-single-600dpi.png');
      showToast('カード単体の高解像度PNG（600dpi）を保存しました！');
    });

    document.getElementById('btn-dl-a4-png').addEventListener('click', () => {
      const c = renderA4SheetCanvas(350, state);
      downloadCanvasPng(c, 'nfc-meishi-A4-8up-350dpi.png');
      showToast('A4・8面シートPNG（350dpi）を保存しました！');
    });

    document.getElementById('btn-print-a4').addEventListener('click', () => {
      const c = renderA4SheetCanvas(350, state);
      const printImg = document.getElementById('print-sheet-img');
      printImg.onload = () => {
        window.print();
      };
      printImg.src = c.toDataURL('image/png');
    });

    // Reset & JSON Export/Import
    document.getElementById('btn-reset-profile').addEventListener('click', () => {
      if (!confirm('入力内容を初期状態（profile.json ベース）に戻しますか？')) return;
      state = createDefaultState(loadedProfileJson);
      saveState();
      syncFormFromState();
      renderScreenPreview();
      showToast('初期値にリセットしました');
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nfc-meishi-config.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast('設定ファイル(JSON)を保存しました');
    });

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state = Object.assign(createDefaultState(loadedProfileJson), parsed);
          saveState();
          syncFormFromState();
          renderScreenPreview();
          showToast('設定ファイルを読み込みました！');
        } catch (_) {
          alert('JSONファイルの形式が正しくありません。');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
  }

  /* =========================================================================
     6. INITIALIZATION
     ========================================================================= */
  async function init() {
    // Attempt to load ./profile.json when served over HTTP/HTTPS
    try {
      const res = await fetch('./profile.json', { cache: 'no-store' });
      if (res.ok) {
        loadedProfileJson = await res.json();
      }
    } catch (_) {
      // Opened directly via file:// — embedded profile.json fallback is already built in!
    }

    const base = createDefaultState(loadedProfileJson);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        state = Object.assign(base, JSON.parse(saved));
      } else {
        state = base;
      }
    } catch (_) {
      state = base;
    }

    syncFormFromState();
    bindEvents();
    renderScreenPreview();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        renderScreenPreview();
      });
    }
  }

  // Expose QR for automated Node sanity testing
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { QR, CARD_SIZES };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
