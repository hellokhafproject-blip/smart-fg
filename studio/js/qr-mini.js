/**
 * studio/js/qr-mini.js — Zero-Dependency Offline QR Code Generator (Byte mode, EC Level L, Versions 1-10)
 * Generates crisp QR codes locally on HTML5 <canvas> without any external CDN or network calls.
 * Supports up to 271 UTF-8 bytes (URLs, wa.me links, Google Drive gallery links, etc.).
 */
(function (global) {
  'use strict';

  // GF(256) with primitive polynomial 0x11D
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
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let p = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(p.length + 1).fill(0);
      const r = EXP[i];
      for (let j = 0; j < p.length; j++) {
        next[j] ^= p[j];
        next[j + 1] ^= gfMul(p[j], r);
      }
      p = next;
    }
    return p;
  }

  function rsComputeEC(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.copyWithin(0, 1);
      res[ecCount - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  // Version table for Error Correction Level L: [version, totalDataCodewords, ecPerBlock, blocksG1, dataG1, blocksG2, dataG2, alignCenters]
  const VERSIONS_L = [
    null,
    [1,  19,  7, 1, 19, 0,  0, []],
    [2,  34, 10, 1, 34, 0,  0, [6, 18]],
    [3,  55, 15, 1, 55, 0,  0, [6, 22]],
    [4,  80, 20, 1, 80, 0,  0, [6, 26]],
    [5, 108, 26, 1, 108, 0, 0, [6, 30]],
    [6, 136, 18, 2, 68, 0,  0, [6, 34]],
    [7, 156, 20, 2, 78, 0,  0, [6, 22, 38]],
    [8, 194, 24, 2, 97, 0,  0, [6, 24, 42]],
    [9, 232, 30, 2, 116, 0, 0, [6, 26, 46]],
    [10, 274, 18, 2, 68, 2, 69, [6, 28, 50]]
  ];

  // BCH(15,5) format info for EC level L (01) and mask 0..7
  function computeFormatBits(ecLevelBits, maskId) {
    const data = (ecLevelBits << 3) | maskId;
    let d = data << 10;
    const poly = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((d >> i) & 1) d ^= poly << (i - 10);
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  // BCH(18,6) version info for versions >= 7
  function computeVersionBits(version) {
    let d = version << 12;
    const poly = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((d >> i) & 1) d ^= poly << (i - 12);
    }
    return (version << 12) | d;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return new Uint8Array(out);
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v < VERSIONS_L.length; v++) {
      const cap = VERSIONS_L[v][1];
      const headerBits = 4 + (v <= 9 ? 8 : 16);
      const maxBytes = Math.floor((cap * 8 - headerBits) / 8);
      if (byteLen <= maxBytes) return v;
    }
    return 0;
  }

  function buildDataCodewords(bytes, spec) {
    const ver = spec[0];
    const totalData = spec[1];
    const bits = [];
    const push = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    push(0b0100, 4); // Byte mode
    push(bytes.length, ver <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) push(bytes[i], 8);
    // Terminator
    const rem = totalData * 8 - bits.length;
    for (let i = 0; i < Math.min(4, rem); i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const cw = new Uint8Array(totalData);
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      cw[i >> 3] = b;
    }
    const pads = [0xec, 0x11];
    let pi = 0;
    for (let i = bits.length >> 3; i < totalData; i++) cw[i] = pads[pi++ & 1];
    return cw;
  }

  function interleaveBlocks(dataCw, spec) {
    const ecPer = spec[2];
    const b1 = spec[3], d1 = spec[4];
    const b2 = spec[5], d2 = spec[6];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < b1; i++) {
      const blk = dataCw.slice(offset, offset + d1);
      offset += d1;
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEC(blk, ecPer));
    }
    for (let i = 0; i < b2; i++) {
      const blk = dataCw.slice(offset, offset + d2);
      offset += d2;
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEC(blk, ecPer));
    }
    const out = [];
    const maxData = Math.max(d1, d2);
    for (let i = 0; i < maxData; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) out.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecPer; i++) {
      for (let b = 0; b < ecBlocks.length; b++) out.push(ecBlocks[b][i]);
    }
    return out;
  }

  function maskFn(maskId, r, c) {
    switch (maskId) {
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

  function scoreMask(mat, size) {
    let penalty = 0;
    // Rule 1: consecutive same color in rows and cols
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mat[r][c] === mat[r][c - 1]) run++;
        else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mat[r][c] === mat[r - 1][c]) run++;
        else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) penalty += 3;
      }
    }
    return penalty;
  }

  function encodeMatrix(text) {
    const raw = String(text || '').trim();
    if (!raw) throw new Error('QR text empty');
    const bytes = encodeUtf8(raw);
    const ver = chooseVersion(bytes.length);
    if (!ver) throw new Error('Text too long for offline QR (max ~271 bytes)');
    const spec = VERSIONS_L[ver];
    const size = ver * 4 + 17;
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const base = Array.from({ length: size }, () => new Int8Array(size).fill(-1));

    const setFunc = (r, c, v) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      base[r][c] = v ? 1 : 0;
      isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inOuter && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(r, c, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const centers = spec[7];
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const cr = centers[i], cc = centers[j];
        if ((i === 0 && j === 0) || (i === 0 && j === centers.length - 1) || (i === centers.length - 1 && j === 0)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
    }

    // Reserve format info + dark module
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, size - 1 - i, false);
      if (i < 7) setFunc(size - 1 - i, 8, false);
    }
    setFunc(size - 8, 8, true);

    // Version info for v >= 7
    if (ver >= 7) {
      const vbits = computeVersionBits(ver);
      for (let i = 0; i < 18; i++) {
        const b = ((vbits >> i) & 1) === 1;
        const a = size - 11 + (i % 3);
        const c = Math.floor(i / 3);
        setFunc(a, c, b);
        setFunc(c, a, b);
      }
    }

    // Build bitstream
    const dataCw = buildDataCodewords(bytes, spec);
    const fullCw = interleaveBlocks(dataCw, spec);
    const bitStream = [];
    for (let i = 0; i < fullCw.length; i++) {
      for (let b = 7; b >= 0; b--) bitStream.push((fullCw[i] >> b) & 1);
    }

    // Place data bits in zig-zag order
    let bi = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = upward ? (size - 1 - step) : step;
        for (let k = 0; k < 2; k++) {
          const c = col - k;
          if (!isFunc[r][c]) {
            base[r][c] = bi < bitStream.length ? bitStream[bi++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // Pick best mask (0..7)
    let bestMat = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const mat = base.map(row => new Uint8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskFn(m, r, c)) mat[r][c] ^= 1;
        }
      }
      const fbits = computeFormatBits(0b01, m); // EC Level L = 01
      for (let i = 0; i <= 5; i++) mat[8][i] = (fbits >> i) & 1;
      mat[8][7] = (fbits >> 6) & 1;
      mat[8][8] = (fbits >> 7) & 1;
      mat[7][8] = (fbits >> 8) & 1;
      for (let i = 9; i <= 14; i++) mat[14 - i][8] = (fbits >> i) & 1;
      for (let i = 0; i <= 7; i++) mat[size - 1 - i][8] = (fbits >> i) & 1;
      for (let i = 8; i <= 14; i++) mat[8][size - 15 + i] = (fbits >> i) & 1;
      mat[size - 8][8] = 1;

      const sc = scoreMask(mat, size);
      if (sc < bestScore) { bestScore = sc; bestMat = mat; }
    }

    return { version: ver, size, modules: bestMat };
  }

  function normalizeTargetInput(input) {
    const raw = String(input || '').trim();
    if (!raw) return '';
    // Phone number -> wa.me link
    const digitsOnly = raw.replace(/[\s\-()+]/g, '');
    if (/^\d{9,15}$/.test(digitsOnly) && !/^https?:\/\//i.test(raw)) {
      const norm = digitsOnly.startsWith('0') ? ('62' + digitsOnly.slice(1)) : digitsOnly;
      return 'https://wa.me/' + norm;
    }
    if (!/^https?:\/\//i.test(raw) && /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(raw)) {
      return 'https://' + raw;
    }
    return raw;
  }

  function renderToDataUrl(text, opts = {}) {
    const qr = encodeMatrix(text);
    const sizePx = Math.max(240, Math.min(1024, Number(opts.size) || 480));
    const fg = opts.fg || '#111827';
    const bg = opts.bg || '#ffffff';
    const label = String(opts.label || '').trim().slice(0, 32);
    const quiet = 3;
    const totalMods = qr.size + quiet * 2;
    const cell = Math.max(2, Math.floor((sizePx - 24) / totalMods));
    const qrPx = totalMods * cell;
    const labelH = label ? Math.round(cell * 4.2) : 0;
    const padX = Math.round(cell * 1.5);
    const padY = Math.round(cell * 1.2);
    const cv = document.createElement('canvas');
    cv.width = qrPx + padX * 2;
    cv.height = qrPx + padY * 2 + labelH;
    try {
      const ctx = cv.getContext('2d');
      ctx.fillStyle = bg;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(0, 0, cv.width, cv.height, Math.round(cell * 1.6));
        ctx.fill();
      } else {
        ctx.fillRect(0, 0, cv.width, cv.height);
      }
      ctx.fillStyle = fg;
      for (let r = 0; r < qr.size; r++) {
        for (let c = 0; c < qr.size; c++) {
          if (qr.modules[r][c]) {
            ctx.fillRect(padX + (c + quiet) * cell, padY + (r + quiet) * cell, cell, cell);
          }
        }
      }
      if (label) {
        const fs = Math.max(14, Math.round(cell * 2.1));
        ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cv.width / 2, padY + qrPx + labelH / 2);
      }
      return {
        dataUrl: cv.toDataURL('image/png'),
        width: cv.width,
        height: cv.height,
        version: qr.version
      };
    } finally {
      cv.width = 0;
      cv.height = 0;
    }
  }

  global.SmartLogQr = {
    encodeMatrix,
    normalizeTargetInput,
    renderToDataUrl
  };
})(typeof window !== 'undefined' ? window : globalThis);
