/**
 * Smart Log Studio Suite — Extreme Local Vision Reference Cloner (v5.7.0-step1)
 * 100% client-side, zero-server, zero-OOM layout reverse-engineering engine.
 * Exposes: window.SmartLogReferenceCloner
 */
(function (global) {
  'use strict';

  const DEFAULT_MAX_W = 180;
  const DEFAULT_MAX_H = 225;
  const BATCH_YIELD_MS = 16;

  function getEngine() {
    return global.SmartLogStudioEngine || null;
  }

  function getTemplatesLib() {
    return global.SmartLogStudioTemplates || null;
  }

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function round3(v) {
    return Math.round(v * 1000) / 1000;
  }

  function rgbToHex(r, g, b) {
    const to2 = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    return '#' + to2(r) + to2(g) + to2(b);
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#FFFFFF').replace('#', '').trim();
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    if (!Number.isFinite(num)) return { r: 255, g: 255, b: 255 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function colorDist(a, b) {
    const dr = a.r - b.r;
    const dg = a.g - b.g;
    const db = a.b - b.b;
    // Perceptual redmean-inspired weighting
    const rMean = (a.r + b.r) * 0.5;
    return Math.sqrt((2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db);
  }

  function luma(r, g, b) {
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function rgbToHslSat(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const mx = Math.max(rn, gn, bn);
    const mn = Math.min(rn, gn, bn);
    const d = mx - mn;
    if (d === 0) return 0;
    const l = (mx + mn) * 0.5;
    return d / (l > 0.5 ? (2 - mx - mn) : (mx + mn));
  }

  function getPixel(data, w, x, y) {
    const i = (y * w + x) * 4;
    return { r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3] };
  }

  function yieldFrame(ms) {
    const delay = typeof ms === 'number' ? ms : BATCH_YIELD_MS;
    if (typeof global.requestAnimationFrame === 'function' && delay <= 16) {
      return new Promise((resolve) => {
        global.requestAnimationFrame(() => setTimeout(resolve, delay));
      });
    }
    return new Promise((resolve) => setTimeout(resolve, delay));
  }

  function medianValue(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const m = s.length >> 1;
    return (s.length & 1) ? s[m] : (s[m - 1] + s[m]) * 0.5;
  }

  function makeBoxId(prefix, idx) {
    return prefix + '_' + idx + '_' + Math.random().toString(36).slice(2, 6);
  }

  // ---------------------------------------------------------------------------
  // 1. MULTI-SCALE ANALYSIS & ZERO-OOM PIPELINE
  // ---------------------------------------------------------------------------
  function decodeFileToImageData(file, opts) {
    const maxW = (opts && opts.maxW) || DEFAULT_MAX_W;
    const maxH = (opts && opts.maxH) || DEFAULT_MAX_H;

    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('File referensi kosong'));
      if (typeof document === 'undefined') {
        return reject(new Error('Canvas DOM tidak tersedia di environment ini'));
      }
      const objectUrl = (typeof URL !== 'undefined' && URL.createObjectURL)
        ? URL.createObjectURL(file)
        : null;
      if (!objectUrl) return reject(new Error('URL.createObjectURL tidak tersedia'));

      const img = new Image();
      let settled = false;

      const cleanupUrl = () => {
        try { URL.revokeObjectURL(objectUrl); } catch (_) {}
      };

      img.onload = () => {
        if (settled) return;
        settled = true;
        const cv = document.createElement('canvas');
        try {
          const nw = Math.max(1, img.naturalWidth || img.width || maxW);
          const nh = Math.max(1, img.naturalHeight || img.height || maxH);
          const scale = Math.min(maxW / nw, maxH / nh, 1);
          const tw = Math.max(32, Math.round(nw * scale));
          const th = Math.max(32, Math.round(nh * scale));
          cv.width = tw;
          cv.height = th;
          const ctx = cv.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, tw, th);
          const imageData = ctx.getImageData(0, 0, tw, th);
          resolve({
            imageData,
            origW: nw,
            origH: nh,
            aspectRatio: nw / nh,
            fileName: file.name || 'reference.jpg'
          });
        } catch (err) {
          reject(err);
        } finally {
          cv.width = 0;
          cv.height = 0;
          cleanupUrl();
        }
      };

      img.onerror = () => {
        if (settled) return;
        settled = true;
        cleanupUrl();
        reject(new Error('Gagal membaca gambar referensi: ' + (file.name || 'file')));
      };

      img.src = objectUrl;
    });
  }

  // ---------------------------------------------------------------------------
  // 2. COLOR & MOOD DNA
  // ---------------------------------------------------------------------------
  function extractColorAndMoodDNA(imageData) {
    const { data, width: w, height: h } = imageData;
    const edgeSamples = [];
    const rs = [], gs = [], bs = [];
    const band = Math.max(2, Math.floor(Math.min(w, h) * 0.04));

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const onEdge = x < band || x >= w - band || y < band || y >= h - band;
        if (!onEdge) continue;
        const p = getPixel(data, w, x, y);
        if (p.a < 32) continue;
        edgeSamples.push(p);
        rs.push(p.r);
        gs.push(p.g);
        bs.push(p.b);
      }
    }

    const bgRgb = edgeSamples.length
      ? { r: medianValue(rs), g: medianValue(gs), b: medianValue(bs) }
      : { r: 245, g: 242, b: 236 };
    const bgColor = rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b);
    const bgLuma = luma(bgRgb.r, bgRgb.g, bgRgb.b);
    const isDarkBg = bgLuma < 128;

    // Sample interior contrast variance & dominant accent
    let varSum = 0;
    let varCount = 0;
    let topLuma = 0, topCnt = 0;
    let botLuma = 0, botCnt = 0;
    let accentCandidate = null;
    let bestAccentScore = -1;
    let sumR = 0, sumG = 0, sumB = 0, edgeCnt = 0;

    for (let i = 0; i < edgeSamples.length; i++) {
      const p = edgeSamples[i];
      varSum += colorDist(p, bgRgb);
      varCount++;
      sumR += p.r; sumG += p.g; sumB += p.b; edgeCnt++;
    }
    const edgeVariance = varCount ? (varSum / varCount) : 0;

    const step = Math.max(1, Math.floor(Math.min(w, h) / 48));
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const p = getPixel(data, w, x, y);
        const lm = luma(p.r, p.g, p.b);
        if (y < h * 0.4) { topLuma += lm; topCnt++; }
        if (y > h * 0.6) { botLuma += lm; botCnt++; }
        const sat = rgbToHslSat(p.r, p.g, p.b);
        const distBg = colorDist(p, bgRgb);
        const score = sat * 140 + clamp(distBg, 0, 220) * 0.35;
        if (sat > 0.18 && distBg > 45 && score > bestAccentScore) {
          bestAccentScore = score;
          accentCandidate = p;
        }
      }
    }

    const avgEdgeLumaTop = topCnt ? topLuma / topCnt : bgLuma;
    const avgEdgeLumaBot = botCnt ? botLuma / botCnt : bgLuma;
    const splitHorizonDelta = Math.abs(avgEdgeLumaTop - avgEdgeLumaBot);

    const textColor = isDarkBg ? '#F5F2EC' : '#1B1A19';
    const accentColor = accentCandidate
      ? rgbToHex(accentCandidate.r, accentCandidate.g, accentCandidate.b)
      : (isDarkBg ? '#C8A97E' : '#6E5A46');

    // Match closest theme among live THEMES (22)
    const eng = getEngine();
    const themes = (eng && eng.THEMES) ? Object.values(eng.THEMES) : [];
    let bestThemeId = isDarkBg ? 'dark' : 'minimal';
    let bestThemeDist = Infinity;
    for (const th of themes) {
      if (!th || !th.bg) continue;
      const d = colorDist(bgRgb, hexToRgb(th.bg));
      if (d < bestThemeDist) {
        bestThemeDist = d;
        bestThemeId = th.id || bestThemeId;
      }
    }

    // Match closest texture among live TEXTURES
    const texMap = (eng && eng.TEXTURES) ? eng.TEXTURES : {};
    let textureId = 'solid';
    if (splitHorizonDelta > 58 && texMap.split_horizon) {
      textureId = 'split_horizon';
    } else if (edgeVariance > 28 && isDarkBg && texMap.velvet) {
      textureId = 'velvet';
    } else if (edgeVariance > 22 && !isDarkBg && texMap['img:paper-cotton']) {
      textureId = 'img:paper-cotton';
    } else if (edgeVariance > 14 && texMap.grain) {
      textureId = 'grain';
    } else if (splitHorizonDelta > 28 && texMap.gradient) {
      textureId = 'gradient';
    } else if (!texMap[textureId]) {
      textureId = Object.keys(texMap)[0] || 'solid';
    }

    return {
      bgRgb,
      bgColor,
      textColor,
      accentColor,
      bgLuma: round3(bgLuma),
      isDarkBg,
      edgeVariance: round3(edgeVariance),
      splitHorizonDelta: round3(splitHorizonDelta),
      avgEdgeSat: edgeCnt ? round3(rgbToHslSat(sumR / edgeCnt, sumG / edgeCnt, sumB / edgeCnt)) : 0,
      themeId: bestThemeId,
      themeDistance: round3(bestThemeDist),
      textureId,
      mood: isDarkBg ? (edgeVariance > 24 ? 'dramatic-luxury' : 'noir-minimal') : (edgeVariance > 18 ? 'tactile-editorial' : 'clean-gallery')
    };
  }

  // ---------------------------------------------------------------------------
  // 3. SOBEL EDGE, ENTROPY & SEAM-LINE SPLITTER
  // ---------------------------------------------------------------------------
  function buildMaps(imageData, bgRgb) {
    const { data, width: w, height: h } = imageData;
    const n = w * h;
    const lumas = new Float32Array(n);
    const fgMask = new Uint8Array(n);
    const grad = new Float32Array(n);
    const bgDiff = new Float32Array(n);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = getPixel(data, w, x, y);
        lumas[idx] = luma(p.r, p.g, p.b);
        bgDiff[idx] = colorDist(p, bgRgb);
      }
    }

    // Sobel edge magnitude
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const gx =
          -lumas[i - w - 1] + lumas[i - w + 1]
          - 2 * lumas[i - 1] + 2 * lumas[i + 1]
          - lumas[i + w - 1] + lumas[i + w + 1];
        const gy =
          -lumas[i - w - 1] - 2 * lumas[i - w] - lumas[i - w + 1]
          + lumas[i + w - 1] + 2 * lumas[i + w] + lumas[i + w + 1];
        grad[i] = Math.sqrt(gx * gx + gy * gy);
      }
    }

    // Local entropy / contrast + color distance marks foreground
    const diffThresh = 24;
    const gradThresh = 36;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (bgDiff[i] > diffThresh || grad[i] > gradThresh) {
          fgMask[i] = 1;
        }
      }
    }

    return { lumas, grad, bgDiff, fgMask, w, h };
  }

  function findConnectedComponents(mask, w, h, minAreaPx) {
    const visited = new Uint8Array(w * h);
    const boxes = [];
    const stack = [];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const start = y * w + x;
        if (!mask[start] || visited[start]) continue;

        let minX = x, maxX = x, minY = y, maxY = y, area = 0;
        visited[start] = 1;
        stack.push(start);

        while (stack.length) {
          const cur = stack.pop();
          const cx = cur % w;
          const cy = (cur - cx) / w;
          area++;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;

          if (cx > 0 && mask[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; stack.push(cur - 1); }
          if (cx + 1 < w && mask[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; stack.push(cur + 1); }
          if (cy > 0 && mask[cur - w] && !visited[cur - w]) { visited[cur - w] = 1; stack.push(cur - w); }
          if (cy + 1 < h && mask[cur + w] && !visited[cur + w]) { visited[cur + w] = 1; stack.push(cur + w); }
        }

        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        if (area >= minAreaPx) {
          boxes.push({
            x0: minX,
            y0: minY,
            x1: maxX,
            y1: maxY,
            w: bw,
            h: bh,
            area,
            bboxArea: bw * bh,
            density: area / Math.max(1, bw * bh)
          });
        }
      }
    }
    return boxes;
  }

  function splitBySeamLines(box, maps, bgRgb, depth) {
    const curDepth = depth || 0;
    if (curDepth >= 3) return [box];
    const { lumas, bgDiff, w, h } = maps;
    const minDim = Math.max(14, Math.floor(Math.min(w, h) * 0.14));
    if (box.w < minDim * 2 && box.h < minDim * 2) return [box];

    const findBestSeam = (axis) => {
      const start = axis === 'v' ? box.x0 + Math.floor(minDim * 0.7) : box.y0 + Math.floor(minDim * 0.7);
      const end = axis === 'v' ? box.x1 - Math.floor(minDim * 0.7) : box.y1 - Math.floor(minDim * 0.7);
      if (end <= start) return null;

      let bestPos = -1;
      let bestScore = 0;

      for (let pos = start; pos <= end; pos++) {
        let seamHits = 0;
        let samples = 0;
        if (axis === 'v') {
          for (let y = box.y0 + 1; y < box.y1; y++) {
            samples++;
            const iL = y * w + (pos - 1);
            const iC = y * w + pos;
            const iR = y * w + (pos + 1);
            const isBgSeam = bgDiff[iC] < 16;
            const jump = Math.abs(lumas[iR] - lumas[iL]);
            if (isBgSeam || jump > 42) seamHits++;
          }
        } else {
          for (let x = box.x0 + 1; x < box.x1; x++) {
            samples++;
            const iT = (pos - 1) * w + x;
            const iC = pos * w + x;
            const iB = (pos + 1) * w + x;
            const isBgSeam = bgDiff[iC] < 16;
            const jump = Math.abs(lumas[iB] - lumas[iT]);
            if (isBgSeam || jump > 42) seamHits++;
          }
        }
        const ratio = samples ? (seamHits / samples) : 0;
        if (ratio >= 0.80 && ratio > bestScore) {
          bestScore = ratio;
          bestPos = pos;
        }
      }
      return bestPos >= 0 ? { axis, pos: bestPos, ratio: bestScore } : null;
    };

    const vSeam = box.w >= minDim * 2 ? findBestSeam('v') : null;
    const hSeam = box.h >= minDim * 2 ? findBestSeam('h') : null;
    const chosen = (vSeam && (!hSeam || vSeam.ratio >= hSeam.ratio)) ? vSeam : hSeam;
    if (!chosen) return [box];

    let a, b;
    if (chosen.axis === 'v') {
      a = { x0: box.x0, y0: box.y0, x1: chosen.pos - 1, y1: box.y1 };
      b = { x0: chosen.pos + 1, y0: box.y0, x1: box.x1, y1: box.y1 };
    } else {
      a = { x0: box.x0, y0: box.y0, x1: box.x1, y1: chosen.pos - 1 };
      b = { x0: box.x0, y0: chosen.pos + 1, x1: box.x1, y1: box.y1 };
    }
    const finalize = (bx) => {
      bx.w = bx.x1 - bx.x0 + 1;
      bx.h = bx.y1 - bx.y0 + 1;
      bx.bboxArea = bx.w * bx.h;
      bx.area = bx.bboxArea;
      bx.density = 1;
      return bx;
    };
    return splitBySeamLines(finalize(a), maps, bgRgb, curDepth + 1)
      .concat(splitBySeamLines(finalize(b), maps, bgRgb, curDepth + 1));
  }

  function analyzeBoxMetrics(box, imageData, bgRgb) {
    const { data, width: w } = imageData;
    let satSum = 0, lumSum = 0, count = 0;
    let edgeDist = 0, edgeCnt = 0;
    const step = Math.max(1, Math.floor(Math.min(box.w, box.h) / 24));

    for (let y = box.y0; y <= box.y1; y += step) {
      for (let x = box.x0; x <= box.x1; x += step) {
        const p = getPixel(data, w, x, y);
        satSum += rgbToHslSat(p.r, p.g, p.b);
        lumSum += luma(p.r, p.g, p.b);
        count++;
        if (x <= box.x0 + step || x >= box.x1 - step || y <= box.y0 + step || y >= box.y1 - step) {
          edgeDist += colorDist(p, bgRgb);
          edgeCnt++;
        }
      }
    }

    const avgSat = count ? satSum / count : 0;
    const avgLum = count ? lumSum / count : 128;
    const filter = avgSat < 0.12 ? (avgLum < 96 ? 'noir' : 'bw') : 'color';
    return {
      avgSat: round3(avgSat),
      avgLum: round3(avgLum),
      edgeContrast: round3(edgeCnt ? edgeDist / edgeCnt : 0),
      filter
    };
  }

  function segmentPhotoAndTextRegions(imageData, colorDna) {
    const bgRgb = colorDna.bgRgb;
    const maps = buildMaps(imageData, bgRgb);
    const { w, h, fgMask } = maps;
    const totalArea = w * h;

    const rawBoxes = findConnectedComponents(fgMask, w, h, Math.max(16, Math.floor(totalArea * 0.002)));
    const photoCandidates = [];
    const smallDecor = [];

    for (const bx of rawBoxes) {
      const areaRatio = bx.bboxArea / totalArea;
      const thinBand = (bx.h < h * 0.085 && bx.w > bx.h * 2.4);
      if (areaRatio >= 0.032 && !thinBand && bx.density >= 0.35) {
        photoCandidates.push(bx);
      } else if (areaRatio >= 0.0015 && areaRatio < 0.032) {
        smallDecor.push(bx);
      }
    }

    // Apply Seam-Line Splitter to break apart 0–4px collages
    let splitBoxes = [];
    for (const pb of photoCandidates) {
      const pieces = splitBySeamLines(pb, maps, bgRgb, 0);
      for (const pc of pieces) {
        if (pc.w >= w * 0.1 && pc.h >= h * 0.1) splitBoxes.push(pc);
      }
    }

    // Fallback: if entire canvas is full-bleed photo with zero separated border
    if (!splitBoxes.length) {
      splitBoxes = [{
        x0: 0, y0: 0, x1: w - 1, y1: h - 1, w, h, area: totalArea, bboxArea: totalArea, density: 1
      }];
    }

    // Cap to top 12 largest valid slots for Studio performance sanity
    splitBoxes.sort((a, b) => b.bboxArea - a.bboxArea);
    splitBoxes = splitBoxes.slice(0, 12);

    const slotBoxes = splitBoxes.map((bx, i) => {
      const metrics = analyzeBoxMetrics(bx, imageData, bgRgb);
      return {
        id: makeBoxId('slot', i),
        px: bx,
        rect: [round3(bx.x0 / w), round3(bx.y0 / h), round3(bx.w / w), round3(bx.h / h)],
        aspect: round3(bx.w / Math.max(1, bx.h)),
        areaRatio: round3(bx.bboxArea / totalArea),
        avgSat: metrics.avgSat,
        avgLum: metrics.avgLum,
        filter: metrics.filter,
        zIndex: i,
        shadow: null,
        borderWidth: 0,
        shape: 'rect'
      };
    });

    return { slotBoxes, smallDecor, maps };
  }

  // ---------------------------------------------------------------------------
  // 4. OVERLAPPING Z-ORDER DEPTH DETECTION
  // ---------------------------------------------------------------------------
  function detectOverlappingLayers(slotBoxes, imageData, bgRgb) {
    if (!slotBoxes || slotBoxes.length < 2) {
      // Single hero case: probe inner high-contrast framed inset
      if (slotBoxes && slotBoxes.length === 1 && slotBoxes[0].areaRatio > 0.72) {
        const hero = slotBoxes[0];
        const { w, h } = imageData;
        // Scan central window for crisp border discontinuity suggesting floating inset card
        const ix0 = Math.floor(w * 0.22);
        const iy0 = Math.floor(h * 0.22);
        const ix1 = Math.floor(w * 0.78);
        const iy1 = Math.floor(h * 0.78);
        let contrastHits = 0;
        let samples = 0;
        for (let x = ix0; x <= ix1; x += 4) {
          const pTop = getPixel(imageData.data, w, x, iy0);
          const pBot = getPixel(imageData.data, w, x, iy1);
          samples += 2;
          if (colorDist(pTop, bgRgb) < 28) contrastHits++;
          if (colorDist(pBot, bgRgb) < 28) contrastHits++;
        }
        if (samples && (contrastHits / samples) > 0.72) {
          const metrics = analyzeBoxMetrics({ x0: ix0, y0: iy0, x1: ix1, y1: iy1, w: ix1 - ix0, h: iy1 - iy0 }, imageData, bgRgb);
          slotBoxes.push({
            id: makeBoxId('inset', 1),
            px: { x0: ix0, y0: iy0, x1: ix1, y1: iy1, w: ix1 - ix0, h: iy1 - iy0, bboxArea: (ix1 - ix0) * (iy1 - iy0) },
            rect: [round3(ix0 / w), round3(iy0 / h), round3((ix1 - ix0) / w), round3((iy1 - iy0) / h)],
            aspect: round3((ix1 - ix0) / Math.max(1, iy1 - iy0)),
            areaRatio: round3(((ix1 - ix0) * (iy1 - iy0)) / (w * h)),
            avgSat: metrics.avgSat,
            avgLum: metrics.avgLum,
            filter: metrics.filter,
            zIndex: 1,
            shadow: 'editorial',
            borderWidth: 6,
            shape: 'rect'
          });
        }
      }
      return slotBoxes;
    }

    // Multi-slot overlap check: smaller enclosed box rises above base layer
    for (let i = 0; i < slotBoxes.length; i++) {
      const outer = slotBoxes[i];
      for (let j = 0; j < slotBoxes.length; j++) {
        if (i === j) continue;
        const inner = slotBoxes[j];
        if (inner.areaRatio >= outer.areaRatio * 0.85) continue;
        const oR = outer.rect;
        const iR = inner.rect;
        const ox1 = oR[0] + oR[2], oy1 = oR[1] + oR[3];
        const ix1 = iR[0] + iR[2], iy1 = iR[1] + iR[3];
        const interW = Math.max(0, Math.min(ox1, ix1) - Math.max(oR[0], iR[0]));
        const interH = Math.max(0, Math.min(oy1, iy1) - Math.max(oR[1], iR[1]));
        const interArea = interW * interH;
        const innerArea = Math.max(0.0001, iR[2] * iR[3]);
        if (interArea / innerArea >= 0.45) {
          inner.zIndex = Math.max(inner.zIndex, outer.zIndex + 1);
          inner.shadow = 'editorial';
          inner.borderWidth = 4;
        }
      }
    }

    slotBoxes.sort((a, b) => a.zIndex - b.zIndex);
    return slotBoxes;
  }

  // ---------------------------------------------------------------------------
  // 5. GEOMETRIC SHAPE CLASSIFIER
  // ---------------------------------------------------------------------------
  function classifySlotGeometry(slot, imageData, bgRgb) {
    const { data, width: w } = imageData;
    const bx = slot.px;
    const cw = Math.max(3, Math.floor(bx.w * 0.16));
    const ch = Math.max(3, Math.floor(bx.h * 0.16));
    const thresh = 28;

    const cornerMatchRatio = (sx, sy) => {
      let match = 0, total = 0;
      for (let y = sy; y < sy + ch; y++) {
        for (let x = sx; x < sx + cw; x++) {
          if (x < 0 || y < 0 || x >= w || y >= imageData.height) continue;
          total++;
          if (colorDist(getPixel(data, w, x, y), bgRgb) <= thresh) match++;
        }
      }
      return total ? match / total : 0;
    };

    const tl = cornerMatchRatio(bx.x0, bx.y0);
    const tr = cornerMatchRatio(bx.x1 - cw + 1, bx.y0);
    const bl = cornerMatchRatio(bx.x0, bx.y1 - ch + 1);
    const br = cornerMatchRatio(bx.x1 - cw + 1, bx.y1 - ch + 1);
    const topAvg = (tl + tr) * 0.5;
    const botAvg = (bl + br) * 0.5;
    const allAvg = (topAvg + botAvg) * 0.5;

    // Detect polaroid white bottom chin inside bright margins
    let botWhiteRows = 0;
    const maxCheck = Math.min(20, Math.floor(bx.h * 0.24));
    for (let dy = 0; dy < maxCheck; dy++) {
      const y = bx.y1 - dy;
      let bright = 0, samples = 0;
      for (let x = bx.x0 + 2; x < bx.x1 - 2; x += 3) {
        const p = getPixel(data, w, x, y);
        samples++;
        if (luma(p.r, p.g, p.b) > 228 && rgbToHslSat(p.r, p.g, p.b) < 0.10) bright++;
      }
      if (samples && bright / samples > 0.85) botWhiteRows++;
      else break;
    }

    let shape = 'rect';
    if (botWhiteRows >= Math.max(6, Math.floor(bx.h * 0.08)) && allAvg < 0.22) {
      shape = 'polaroid';
    } else if (topAvg > 0.42 && botAvg < 0.18) {
      shape = 'arch';
    } else if (allAvg > 0.44) {
      const ar = bx.w / Math.max(1, bx.h);
      if (ar >= 0.88 && ar <= 1.14) shape = 'circle';
      else if (ar >= 1.85 || ar <= 0.54) shape = 'pill';
      else shape = 'oval';
    } else if (allAvg > 0.18) {
      shape = 'rounded';
    }

    // Validate against live SLOT_SHAPES (polaroid is frameId semantics)
    const eng = getEngine();
    if (shape !== 'polaroid' && eng && eng.SLOT_SHAPES && !eng.SLOT_SHAPES[shape]) {
      shape = 'rect';
    }
    return shape;
  }

  // ---------------------------------------------------------------------------
  // 6. TEXT ZONE & 3-SLOT FONT LOCKUP MATCHER
  // ---------------------------------------------------------------------------
  function extractTypographyDNA(imageData, maps, slotBoxes, colorDna) {
    const { w, h, grad } = maps;
    const bandEnergies = new Float32Array(h);

    for (let y = 1; y < h - 1; y++) {
      let rowGrad = 0;
      let transitions = 0;
      for (let x = 2; x < w - 2; x++) {
        const g = grad[y * w + x];
        rowGrad += g;
        if (g > 48) transitions++;
      }
      bandEnergies[y] = transitions / Math.max(1, w);
    }

    // Identify text candidate row bands outside heavy interior photo centers
    const zones = [];
    let inBand = false;
    let bStart = 0;
    let peakEnergy = 0;
    for (let y = 2; y < h - 2; y++) {
      const e = bandEnergies[y];
      const hit = e >= 0.11 && e <= 0.52;
      if (hit && !inBand) {
        inBand = true; bStart = y; peakEnergy = e;
      } else if (hit && inBand) {
        if (e > peakEnergy) peakEnergy = e;
      } else if (!hit && inBand) {
        inBand = false;
        const bh = y - bStart;
        if (bh >= 3 && bh <= Math.floor(h * 0.18)) {
          zones.push({ y0: bStart, y1: y, h: bh, energy: peakEnergy });
        }
      }
    }

    // Pick strongest primary zone (prefer upper 30% or lower 30%)
    zones.sort((a, b) => {
      const aPref = (a.y0 < h * 0.30 || a.y1 > h * 0.70) ? 1.25 : 1;
      const bPref = (b.y0 < h * 0.30 || b.y1 > h * 0.70) ? 1.25 : 1;
      return (b.h * b.energy * bPref) - (a.h * a.energy * aPref);
    });

    const primary = zones[0] || { y0: Math.floor(h * 0.78), y1: Math.floor(h * 0.88), h: Math.floor(h * 0.1), energy: 0.2 };
    // Estimate horizontal alignment inside primary band
    let leftMass = 0, midMass = 0, rightMass = 0;
    for (let y = primary.y0; y <= primary.y1; y++) {
      for (let x = 0; x < w; x++) {
        const g = grad[y * w + x];
        if (x < w * 0.33) leftMass += g;
        else if (x < w * 0.66) midMass += g;
        else rightMass += g;
      }
    }
    const maxMass = Math.max(leftMass, midMass, rightMass, 1);
    const align = maxMass === leftMass && leftMass > midMass * 1.15 ? 'left'
      : (maxMass === rightMass && rightMass > midMass * 1.15 ? 'right' : 'center');

    const titlePosY = primary.y0 < h * 0.35 ? 'top' : (primary.y1 > h * 0.65 ? 'bottom' : 'center');
    const titleScale = round3(clamp(primary.h / (h * 0.085), 0.8, 1.45));
    const hasTitle = zones.length > 0;
    const isOverPhoto = slotBoxes.some(s => {
      const sy0 = s.rect[1] * h, sy1 = (s.rect[1] + s.rect[3]) * h;
      return primary.y0 >= sy0 && primary.y1 <= sy1;
    });
    const titleColor = isOverPhoto ? '#F5F2EC' : colorDna.textColor;

    // Match FONT_PAIRINGS (73) & FONT_MIX_CATALOG (47)
    const eng = getEngine();
    const pairings = (eng && eng.FONT_PAIRINGS) ? Object.keys(eng.FONT_PAIRINGS) : ['editorial'];
    const mixCat = (eng && Array.isArray(eng.FONT_MIX_CATALOG)) ? eng.FONT_MIX_CATALOG : [];

    let fontId = colorDna.isDarkBg ? 'boska_switzer' : 'editorial';
    if (primary.energy > 0.28 && pairings.includes('cabinet_clash')) fontId = 'cabinet_clash';
    else if (colorDna.isDarkBg && colorDna.edgeVariance > 20 && pairings.includes('melodrama_telma')) fontId = 'melodrama_telma';
    else if (!colorDna.isDarkBg && titleScale > 1.15 && pairings.includes('didot_chic')) fontId = 'didot_chic';
    else if (!colorDna.isDarkBg && titleScale <= 0.92 && pairings.includes('gambarino_switzer')) fontId = 'gambarino_switzer';
    else if (!pairings.includes(fontId)) fontId = pairings[0];

    const pickMix = (cat) => mixCat.find(f => f && f.cat === cat) || mixCat[0] || null;
    const titleMix = primary.energy > 0.28 ? (pickMix('display') || pickMix('serif')) : pickMix('serif');
    const accentMix = pickMix('script') || pickMix('italic') || pickMix('serif');
    const bodyMix = pickMix('sans');

    const lockupMode = isOverPhoto ? 'Overlap' : (titlePosY === 'top' ? 'Top Accent' : 'Stack');

    return {
      hasTitle,
      zone: [0.06, round3(primary.y0 / h), 0.88, round3(primary.h / h)],
      align,
      titlePosY,
      titleScale,
      titleColor,
      isOverPhoto,
      lockupMode,
      fontId,
      fontMix: {
        titleFontId: titleMix ? titleMix.id : null,
        accentFontId: accentMix ? accentMix.id : null,
        bodyFontId: bodyMix ? bodyMix.id : null
      },
      zonesDetected: zones.length
    };
  }

  // ---------------------------------------------------------------------------
  // 7. ORNAMENT & FRAME FINGERPRINTING
  // ---------------------------------------------------------------------------
  function detectOrnamentsAndFrames(smallDecor, slotBoxes, colorDna, mode) {
    const isMagazine = mode === 'magazine';
    const eng = getEngine();
    const frames = (eng && eng.FRAMES) ? eng.FRAMES : {};
    const stickers = (eng && eng.STICKERS) ? eng.STICKERS : {};

    if (isMagazine) {
      return { frameId: 'clean', stickerId: 'none', cornerOrnamentCount: 0 };
    }

    let frameId = 'clean';
    const hasPolaroid = slotBoxes.some(s => s.shape === 'polaroid');
    const hasOval = slotBoxes.some(s => s.shape === 'oval' || s.shape === 'circle');
    const hasArch = slotBoxes.some(s => s.shape === 'arch');

    if (hasPolaroid && frames.polaroid) frameId = 'polaroid';
    else if (hasOval && colorDna.isDarkBg && frames.oval_gold) frameId = 'oval_gold';
    else if (hasOval && frames.oval_ivory) frameId = 'oval_ivory';
    else if (hasArch && frames.arch) frameId = 'arch';
    else if (slotBoxes.length <= 2 && colorDna.edgeVariance > 18 && frames.hairline) frameId = 'hairline';

    // Fingerprint isolated corner elements -> max 1 tasteful sticker
    let stickerId = 'none';
    if (smallDecor && smallDecor.length > 0 && slotBoxes.length <= 4) {
      const decor = smallDecor[0];
      const ar = decor.w / Math.max(1, decor.h);
      if (ar >= 0.72 && ar <= 1.38) {
        if (colorDna.isDarkBg && stickers['png:wax-cream-gold']) stickerId = 'png:wax-cream-gold';
        else if (stickers.wax_seal) stickerId = 'wax_seal';
      } else if (ar > 2.0 && stickers.washi_tape) {
        stickerId = 'washi_tape';
      } else if (stickers.editorial_rule) {
        stickerId = 'editorial_rule';
      }
    }

    return {
      frameId,
      stickerId,
      cornerOrnamentCount: smallDecor ? smallDecor.length : 0
    };
  }

  // ---------------------------------------------------------------------------
  // 8. CROSS-SLIDE SERIES DNA HARMONIZER
  // ---------------------------------------------------------------------------
  function harmonizeBatchDNA(blueprints) {
    if (!Array.isArray(blueprints) || blueprints.length < 2) return blueprints || [];

    const freq = (arr) => {
      const map = new Map();
      for (const v of arr) {
        if (!v) continue;
        map.set(v, (map.get(v) || 0) + 1);
      }
      let best = null, bestC = -1;
      for (const [k, c] of map.entries()) {
        if (c > bestC) { bestC = c; best = k; }
      }
      return best;
    };

    const masterTheme = freq(blueprints.map(b => b.colorDna && b.colorDna.themeId));
    const masterFont = freq(blueprints.map(b => b.typography && b.typography.fontId));
    const masterTex = freq(blueprints.map(b => b.colorDna && b.colorDna.textureId));
    const masterLockup = freq(blueprints.map(b => b.typography && b.typography.lockupMode));
    const avgScale = blueprints.reduce((sum, b) => sum + ((b.typography && b.typography.titleScale) || 1), 0) / blueprints.length;

    return blueprints.map((bp, idx) => ({
      ...bp,
      slideIndex: idx,
      harmonized: true,
      colorDna: {
        ...bp.colorDna,
        themeId: masterTheme || bp.colorDna.themeId,
        textureId: masterTex || bp.colorDna.textureId
      },
      typography: {
        ...bp.typography,
        fontId: masterFont || bp.typography.fontId,
        lockupMode: masterLockup || bp.typography.lockupMode,
        titleScale: round3(clamp(avgScale, 0.85, 1.35))
      }
    }));
  }

  // ---------------------------------------------------------------------------
  // 9. CORE PUBLIC API: ANALYZE, BATCH, BUILD PAGES, EXPORT CUSTOM TEMPLATE
  // ---------------------------------------------------------------------------
  function analyzeImageData(imageData, meta) {
    const m = meta || {};
    const mode = m.mode === 'magazine' ? 'magazine' : 'carousel';
    const colorDna = extractColorAndMoodDNA(imageData);
    const seg = segmentPhotoAndTextRegions(imageData, colorDna);
    const slots = detectOverlappingLayers(seg.slotBoxes, imageData, colorDna.bgRgb);

    for (const s of slots) {
      s.shape = classifySlotGeometry(s, imageData, colorDna.bgRgb);
    }

    const typography = extractTypographyDNA(imageData, seg.maps, slots, colorDna);
    const ornaments = detectOrnamentsAndFrames(seg.smallDecor, slots, colorDna, mode);

    // Calculate realistic confidence score (75–98)
    let score = 80;
    if (slots.length >= 1 && slots.length <= 9) score += 6;
    if (colorDna.themeDistance < 48) score += 5;
    if (typography.hasTitle) score += 4;
    if (slots.some(s => s.shadow === 'editorial' || s.shape !== 'rect')) score += 3;
    const confidenceScore = clamp(Math.round(score), 75, 98);

    // Clean internal pixel coords before exposing
    const cleanSlots = slots.map((s) => ({
      id: s.id,
      rect: s.rect,
      aspect: s.aspect,
      areaRatio: s.areaRatio,
      filter: s.filter,
      zIndex: s.zIndex,
      shadow: s.shadow,
      borderWidth: s.borderWidth,
      shape: s.shape
    }));

    return {
      id: makeBoxId('bp', 0),
      sourceName: m.fileName || 'reference',
      origW: m.origW || imageData.width,
      origH: m.origH || imageData.height,
      mode,
      colorDna,
      slots: cleanSlots,
      typography,
      ornaments,
      confidenceScore,
      harmonized: false
    };
  }

  async function analyzeReferenceFile(file, opts) {
    const decoded = await decodeFileToImageData(file, opts);
    return analyzeImageData(decoded.imageData, {
      mode: opts && opts.mode,
      fileName: decoded.fileName,
      origW: decoded.origW,
      origH: decoded.origH
    });
  }

  async function analyzeBatch(files, opts, onProgress) {
    const list = Array.from(files || []);
    const blueprints = [];
    for (let i = 0; i < list.length; i++) {
      const bp = await analyzeReferenceFile(list[i], opts);
      blueprints.push(bp);
      if (typeof onProgress === 'function') {
        try { onProgress(i + 1, list.length, bp); } catch (_) {}
      }
      if (i + 1 < list.length) {
        await yieldFrame(BATCH_YIELD_MS);
      }
    }
    return blueprints.length >= 2 ? harmonizeBatchDNA(blueprints) : blueprints;
  }

  function scorePhotoForSlot(photo, slot, context) {
    if (!photo) return -999;
    const pw = Math.max(1, photo.w || 1000);
    const ph = Math.max(1, photo.h || 1000);
    const pAspect = pw / ph;
    const sAspect = slot.aspect || (slot.rect[2] / Math.max(0.001, slot.rect[3]));
    const aspectPenalty = Math.abs(Math.log(pAspect / Math.max(0.1, sAspect)));
    let sc = 100 - aspectPenalty * 42;

    const faces = Array.isArray(photo.faceBoxes) ? photo.faceBoxes.length : 0;
    const cat = String(photo.category || photo.moment || (context && context.moment) || '').toLowerCase();

    if (sAspect >= 1.25 && (cat.includes('group') || faces >= 3)) sc += 18;
    if (sAspect <= 0.85 && (cat.includes('solo') || slot.shape === 'arch' || faces === 1)) sc += 15;
    if (slot.areaRatio <= 0.18 && (cat.includes('detail') || faces === 0)) sc += 14;
    if (faces > 0 && slot.areaRatio >= 0.25) sc += 8;

    return sc;
  }

  function buildClonedPages(blueprints, clientPhotos, mode, context) {
    const eng = getEngine();
    const m = mode === 'magazine' ? 'magazine' : 'carousel';
    const bps = Array.isArray(blueprints) ? blueprints : (blueprints ? [blueprints] : []);
    const photos = Array.isArray(clientPhotos) ? clientPhotos : [];
    const usedIds = new Set();

    const preset = (eng && eng.resolvePreset) ? eng.resolvePreset(m === 'magazine' ? 'mag_spread' : 'ig_carousel') : null;
    const canvasW = (preset && preset.w) || 1080;
    const canvasH = (preset && preset.h) || 1350;

    return bps.map((bp, pageIdx) => {
      const customTpl = blueprintToCustomTemplate(bp, m, 'Ref Clone #' + (pageIdx + 1));
      const frameId = m === 'magazine' ? 'clean' : (bp.ornaments ? bp.ornaments.frameId : 'clean');
      const stickerId = m === 'magazine' ? 'none' : (bp.ornaments ? bp.ornaments.stickerId : 'none');

      const slots = bp.slots.map((slot) => {
        let bestPhoto = null;
        let bestScore = -Infinity;
        for (const ph of photos) {
          if (!ph || usedIds.has(ph.id)) continue;
          const sc = scorePhotoForSlot(ph, slot, context);
          if (sc > bestScore) { bestScore = sc; bestPhoto = ph; }
        }
        const slotFilter = (slot.filter === 'bw' || slot.filter === 'noir') ? slot.filter : 'color';
        if (!bestPhoto) {
          return eng && eng.createEmptySlot
            ? eng.createEmptySlot(null, slotFilter)
            : { photoId: null, zoom: 1, panX: 0, panY: 0, filter: slotFilter };
        }
        usedIds.add(bestPhoto.id);
        const pan = (eng && eng.computeFaceAutoPan)
          ? eng.computeFaceAutoPan(bestPhoto, slot.rect, canvasW, canvasH)
          : { panX: 0, panY: 0 };
        return {
          photoId: bestPhoto.id,
          zoom: 1,
          panX: pan.panX || 0,
          panY: pan.panY || 0,
          filter: slotFilter,
          shape: slot.shape !== 'polaroid' ? slot.shape : 'rect',
          shadow: slot.shadow || null,
          borderWidth: slot.borderWidth || 0
        };
      });

      const basePage = (eng && eng.createPage)
        ? eng.createPage(m, customTpl.id, '', '', {
            frameId,
            stickerId,
            textureId: bp.colorDna ? bp.colorDna.textureId : 'solid'
          })
        : { id: makeBoxId('pg', pageIdx), tplId: customTpl.id, frameId, stickerId };

      return {
        ...basePage,
        slots,
        customTemplate: customTpl,
        titlePosY: bp.typography ? bp.typography.titlePosY : 'bottom',
        titleScale: bp.typography ? bp.typography.titleScale : 1,
        titleColor: bp.typography ? bp.typography.titleColor : null,
        titleAlign: bp.typography ? bp.typography.align : 'center',
        themeOverride: bp.colorDna ? bp.colorDna.themeId : null,
        fontOverride: bp.typography ? bp.typography.fontId : null,
        confidenceScore: bp.confidenceScore,
        clonedFrom: bp.sourceName
      };
    });
  }

  function blueprintToCustomTemplate(blueprint, mode, name) {
    const bp = blueprint || { slots: [{ rect: [0.06, 0.06, 0.88, 0.88] }] };
    const m = mode === 'magazine' ? 'magazine' : 'carousel';
    const id = 'custom_ref_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const label = String(name || ('Ref Clone ' + (bp.sourceName || ''))).trim() || 'Ref Clone';
    const hasOverlap = bp.slots.some(s => s.shadow === 'editorial' || (s.zIndex && s.zIndex > 0));

    return {
      id,
      name: label,
      nameEn: label,
      mode: m,
      isCustom: true,
      isReferenceClone: true,
      slots: bp.slots.map(s => s.rect.slice(0, 4)),
      slotShapes: bp.slots.map(s => (s.shape && s.shape !== 'polaroid') ? s.shape : 'rect'),
      hasTitle: !!(bp.typography && bp.typography.hasTitle),
      bottomTitle: !!(bp.typography && bp.typography.titlePosY === 'bottom'),
      overlapInset: hasOverlap,
      forceFrame: m === 'magazine' ? 'clean' : ((bp.ornaments && bp.ornaments.frameId) || 'clean'),
      confidenceScore: bp.confidenceScore || 85,
      sourceThemeId: bp.colorDna ? bp.colorDna.themeId : null,
      sourceFontId: bp.typography ? bp.typography.fontId : null,
      sourceTextureId: bp.colorDna ? bp.colorDna.textureId : null
    };
  }

  global.SmartLogReferenceCloner = {
    version: '5.7.0-step1',
    analyzeReferenceFile,
    analyzeImageData,
    analyzeBatch,
    extractColorAndMoodDNA,
    segmentPhotoAndTextRegions,
    detectOverlappingLayers,
    classifySlotGeometry,
    extractTypographyDNA,
    detectOrnamentsAndFrames,
    harmonizeBatchDNA,
    buildClonedPages,
    blueprintToCustomTemplate
  };
})(typeof window !== 'undefined' ? window : globalThis);
