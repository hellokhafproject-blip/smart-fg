/**
 * studio/js/layout-engine.js
 * Smart Log Studio Layout Engine — Magazine Cetak & Carousel Sosmed (4:5 & 3:4)
 * 100% Client-Side, Offline-Ready (Pure-JS Canvas, ZIP & PDF Export)
 */
(function (global) {
  'use strict';

  const THEMES = {
    minimal:    { id: 'minimal',    name: 'Minimal White',   bg: '#F8F7F4', card: '#FFFFFF', text: '#18181B', muted: '#71717A', accent: '#18181B', border: '#E4E4E7' },
    ivory:      { id: 'ivory',      name: 'Ivory Cream',     bg: '#F4EFE6', card: '#FFFDF9', text: '#2C241E', muted: '#786B5E', accent: '#8C6239', border: '#E5DCCD' },
    sage:       { id: 'sage',       name: 'Sage Emerald',    bg: '#1F3A2E', card: '#28493A', text: '#F4F1EA', muted: '#B8C9BF', accent: '#D4B483', border: '#385F4D' },
    navy:       { id: 'navy',       name: 'Midnight Navy',   bg: '#131C2E', card: '#1B2740', text: '#F3F4F6', muted: '#9CA3AF', accent: '#E2C07D', border: '#2A3958' },
    terracotta: { id: 'terracotta', name: 'Warm Terracotta', bg: '#5D2E25', card: '#6E382D', text: '#FDF6F0', muted: '#DFC5BA', accent: '#EAB37F', border: '#834538' },
    dark:       { id: 'dark',       name: 'Editorial Dark',  bg: '#111114', card: '#1A1A20', text: '#F4F4F5', muted: '#A1A1AA', accent: '#D4AF37', border: '#27272F' }
  };

  const FRAMES = {
    clean:    { id: 'clean',    labelId: 'Tanpa Bingkai', labelEn: 'Clean' },
    rounded:  { id: 'rounded',  labelId: 'Sudut Halus',   labelEn: 'Rounded' },
    polaroid: { id: 'polaroid', labelId: 'Polaroid',      labelEn: 'Polaroid' },
    arch:     { id: 'arch',     labelId: 'Arch / Kubah',  labelEn: 'Arch' },
    oval:     { id: 'oval',     labelId: 'Oval Klasik',   labelEn: 'Oval' }
  };

  const PRESETS = {
    carousel_45: { mode: 'carousel', id: 'carousel_45', label: 'Feed 4:5 (1080×1350)', w: 1080, h: 1350, cmW: 9.14, cmH: 11.43, isSpread: false },
    carousel_34: { mode: 'carousel', id: 'carousel_34', label: 'Feed 3:4 (1080×1440)', w: 1080, h: 1440, cmW: 9.14, cmH: 12.19, isSpread: false },
    mag_20x30:   { mode: 'magazine', id: 'mag_20x30',   label: 'Album 20×30 Spread (40×30 cm)', w: 4724, h: 3543, cmW: 40, cmH: 30, isSpread: true },
    mag_30x30:   { mode: 'magazine', id: 'mag_30x30',   label: 'Album 30×30 Spread (60×30 cm)', w: 4800, h: 2400, cmW: 60, cmH: 30, isSpread: true },
    mag_30x40:   { mode: 'magazine', id: 'mag_30x40',   label: 'Album 30×40 Spread (60×40 cm)', w: 4800, h: 3200, cmW: 60, cmH: 40, isSpread: true }
  };

  // Normalized slots [x, y, w, h] in 0..1 coordinates
  const TEMPLATES = {
    carousel: [
      { id: 'c_hero_1',   name: '1 Foto Utama',   slots: [[0.08, 0.14, 0.84, 0.72]], hasTitle: true },
      { id: 'c_full_1',   name: '1 Foto Penuh',   slots: [[0.04, 0.04, 0.92, 0.92]], hasTitle: false },
      { id: 'c_split_2v', name: '2 Foto Atas-Bawah', slots: [[0.07, 0.07, 0.86, 0.41], [0.07, 0.51, 0.86, 0.41]], hasTitle: false },
      { id: 'c_split_2h', name: '2 Foto Kiri-Kanan', slots: [[0.06, 0.14, 0.42, 0.72], [0.52, 0.14, 0.42, 0.72]], hasTitle: true },
      { id: 'c_trio_3',   name: '3 Foto Editorial',  slots: [[0.06, 0.07, 0.55, 0.86], [0.64, 0.07, 0.30, 0.415], [0.64, 0.515, 0.30, 0.415]], hasTitle: false },
      { id: 'c_grid_4',   name: '4 Foto Grid 2×2',   slots: [[0.06, 0.08, 0.42, 0.40], [0.52, 0.08, 0.42, 0.40], [0.06, 0.51, 0.42, 0.40], [0.52, 0.51, 0.42, 0.40]], hasTitle: false },
      { id: 'c_grid_6',   name: '6 Foto Kolase',     slots: [[0.06, 0.07, 0.42, 0.27], [0.52, 0.07, 0.42, 0.27], [0.06, 0.365, 0.42, 0.27], [0.52, 0.365, 0.42, 0.27], [0.06, 0.66, 0.42, 0.27], [0.52, 0.66, 0.42, 0.27]], hasTitle: false }
    ],
    magazine: [
      { id: 'm_pano_1',   name: '1 Foto Panoramik',  slots: [[0.03, 0.05, 0.94, 0.90]], hasTitle: false },
      { id: 'm_split_2',  name: '2 Halaman Seimbang', slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.84]], hasTitle: false },
      { id: 'm_cover_2',  name: 'Sampul + Judul',     slots: [[0.53, 0.08, 0.43, 0.84]], hasTitle: true, titleLeft: true },
      { id: 'm_asym_3',   name: '3 Foto Asimetris',   slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false },
      { id: 'm_grid_4',   name: '4 Foto Spread 2×2',  slots: [[0.04, 0.08, 0.205, 0.84], [0.265, 0.08, 0.205, 0.84], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false },
      { id: 'm_grid_6',   name: '6 Foto Galeri',      slots: [[0.04, 0.08, 0.205, 0.40], [0.265, 0.08, 0.205, 0.40], [0.04, 0.52, 0.205, 0.40], [0.265, 0.52, 0.205, 0.40], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false }
    ]
  };

  function getTemplate(mode, tplId) {
    const list = TEMPLATES[mode] || TEMPLATES.carousel;
    return list.find(t => t.id === tplId) || list[0];
  }

  function createEmptySlot(photoId = null) {
    return { photoId, zoom: 1, panX: 0, panY: 0 };
  }

  function createPage(mode, tplId, title = '', subtitle = '') {
    const tpl = getTemplate(mode, tplId);
    return {
      id: 'pg_' + Math.random().toString(36).slice(2, 9),
      tplId: tpl.id,
      title,
      subtitle,
      slots: tpl.slots.map(() => createEmptySlot(null))
    };
  }

  function changePageTemplate(page, mode, newTplId) {
    const tpl = getTemplate(mode, newTplId);
    const oldPhotos = (page.slots || []).map(s => s && s.photoId).filter(Boolean);
    page.tplId = tpl.id;
    page.slots = tpl.slots.map((_, idx) => createEmptySlot(oldPhotos[idx] || null));
    return page;
  }

  /**
   * Orientation-aware auto-arrange across N pages
   */
  function autoArrangePages(photos, mode, targetCount, titleText, subtitleText) {
    const tpls = TEMPLATES[mode] || TEMPLATES.carousel;
    const count = Math.max(1, Math.min(mode === 'carousel' ? 15 : 40, Number(targetCount) || 1));
    const pool = [...photos];
    const pages = [];

    for (let i = 0; i < count; i++) {
      let tpl;
      if (i === 0) {
        tpl = mode === 'carousel' ? tpls[0] : tpls[2]; // Hero / Cover
      } else if (pool.length <= 1) {
        tpl = mode === 'carousel' ? tpls[1] : tpls[0];
      } else if (pool.length === 2) {
        tpl = mode === 'carousel' ? tpls[3] : tpls[1];
      } else {
        const choices = mode === 'carousel'
          ? [tpls[2], tpls[3], tpls[4], tpls[5]]
          : [tpls[1], tpls[3], tpls[4], tpls[5]];
        tpl = choices[i % choices.length];
      }
      const page = createPage(mode, tpl.id, i === 0 ? titleText : '', i === 0 ? subtitleText : '');
      // Match photo orientation to each slot aspect ratio
      const preset = mode === 'carousel' ? PRESETS.carousel_45 : PRESETS.mag_20x30;
      page.slots = tpl.slots.map(rect => {
        if (!pool.length) return createEmptySlot(null);
        const slotAspect = (rect[2] * preset.w) / (rect[3] * preset.h);
        const wantLandscape = slotAspect > 1.08;
        const wantPortrait = slotAspect < 0.92;
        let pickIdx = 0;
        if (wantLandscape) {
          const found = pool.findIndex(p => p.w >= p.h);
          if (found !== -1) pickIdx = found;
        } else if (wantPortrait) {
          const found = pool.findIndex(p => p.h >= p.w);
          if (found !== -1) pickIdx = found;
        }
        const picked = pool.splice(pickIdx, 1)[0];
        return createEmptySlot(picked ? picked.id : null);
      });
      pages.push(page);
    }
    return pages;
  }

  function applyRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function applyArchPath(ctx, x, y, w, h) {
    const r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function applyOvalPath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, dx, dy, dw, dh, zoom = 1, panX = 0, panY = 0) {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const baseScale = Math.max(dw / iw, dh / ih);
    const scale = baseScale * Math.max(1, Math.min(3, zoom || 1));
    const sw = iw * scale;
    const sh = ih * scale;
    const maxOffsetX = Math.max(0, (sw - dw) / 2);
    const maxOffsetY = Math.max(0, (sh - dh) / 2);
    const cx = dx + (dw - sw) / 2 + (panX || 0) * maxOffsetX;
    const cy = dy + (dh - sh) / 2 + (panY || 0) * maxOffsetY;
    ctx.drawImage(img, cx, cy, sw, sh);
  }

  /**
   * Renders a single page onto a 2D canvas context
   */
  function renderPageToCanvas(canvas, page, opts) {
    const {
      preset, themeId, frameId, photoMap, brandTitle = '', showGuides = false,
      selectedSlotIdx = -1, pageNum = 1, totalPages = 1
    } = opts;
    const theme = THEMES[themeId] || THEMES.minimal;
    const tpl = getTemplate(preset.mode, page.tplId);
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle editorial corner accent lines
    ctx.save();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = Math.max(1, W * 0.0015);
    ctx.strokeRect(W * 0.02, H * 0.02, W * 0.96, H * 0.96);
    ctx.restore();

    // Slots
    tpl.slots.forEach((rect, idx) => {
      const slot = (page.slots && page.slots[idx]) || createEmptySlot(null);
      const x = rect[0] * W;
      const y = rect[1] * H;
      const w = rect[2] * W;
      const h = rect[3] * H;
      const photo = slot.photoId ? photoMap[slot.photoId] : null;

      ctx.save();

      // Polaroid outer card
      let ix = x, iy = y, iw = w, ih = h;
      if (frameId === 'polaroid') {
        const pad = Math.min(w, h) * 0.045;
        const botPad = Math.min(w, h) * 0.14;
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.14)';
        ctx.shadowBlur = Math.max(8, W * 0.015);
        ctx.shadowOffsetY = Math.max(3, W * 0.006);
        applyRoundedRectPath(ctx, x, y, w, h, Math.max(4, W * 0.008));
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad - botPad;
      }

      // Clip path per frame style
      if (frameId === 'rounded') applyRoundedRectPath(ctx, ix, iy, iw, ih, Math.min(iw, ih) * 0.05);
      else if (frameId === 'arch') applyArchPath(ctx, ix, iy, iw, ih);
      else if (frameId === 'oval') applyOvalPath(ctx, ix, iy, iw, ih);
      else {
        ctx.beginPath();
        ctx.rect(ix, iy, iw, ih);
      }

      ctx.save();
      ctx.clip();
      if (photo && photo.img && photo.img.complete) {
        drawCoverImage(ctx, photo.img, ix, iy, iw, ih, slot.zoom, slot.panX, slot.panY);
      } else {
        ctx.fillStyle = theme.card;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.fillStyle = theme.muted;
        ctx.font = `600 ${Math.round(Math.min(iw, ih) * 0.08)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Slot ${idx + 1}`, ix + iw / 2, iy + ih / 2);
      }
      ctx.restore();

      // Frame border stroke for arch/oval
      if (frameId === 'arch' || frameId === 'oval') {
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = Math.max(2, W * 0.0035);
        ctx.stroke();
      }

      // Selection highlight (preview only)
      if (showGuides && idx === selectedSlotIdx) {
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = Math.max(3, W * 0.0045);
        ctx.strokeRect(x, y, w, h);
      }
      ctx.restore();
    });

    // Title & Subtitle overlay
    const title = (page.title || '').trim();
    const sub = (page.subtitle || '').trim();
    if (title || sub) {
      ctx.save();
      ctx.fillStyle = theme.text;
      ctx.textBaseline = 'alphabetic';
      const titleSize = Math.round(H * (tpl.titleLeft ? 0.042 : 0.036));
      const subSize = Math.round(H * 0.018);

      if (tpl.titleLeft) {
        ctx.textAlign = 'center';
        const tx = W * 0.265;
        const ty = H * 0.46;
        ctx.font = `700 ${titleSize}px Georgia, "Times New Roman", serif`;
        ctx.fillText(title, tx, ty, W * 0.40);
        if (sub) {
          ctx.fillStyle = theme.muted;
          ctx.font = `500 ${subSize}px Inter, system-ui, sans-serif`;
          ctx.fillText(sub, tx, ty + titleSize * 0.9, W * 0.38);
        }
      } else {
        ctx.textAlign = 'center';
        ctx.font = `700 ${titleSize}px Georgia, "Times New Roman", serif`;
        ctx.fillText(title, W / 2, H * 0.085, W * 0.84);
        if (sub) {
          ctx.fillStyle = theme.muted;
          ctx.font = `500 ${subSize}px Inter, system-ui, sans-serif`;
          ctx.fillText(sub, W / 2, H * 0.115, W * 0.80);
        }
      }
      ctx.restore();
    }

    // Studio footer watermark
    if (brandTitle) {
      ctx.save();
      ctx.fillStyle = theme.muted;
      ctx.font = `600 ${Math.round(H * 0.015)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(
        preset.mode === 'carousel' ? `${brandTitle}  •  ${pageNum}/${totalPages}` : brandTitle,
        W / 2,
        H * 0.968
      );
      ctx.restore();
    }

    // Print / Safe Guides (preview only)
    if (showGuides) {
      ctx.save();
      if (preset.isSpread) {
        // Center gutter fold line
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.78)';
        ctx.lineWidth = Math.max(2, W * 0.002);
        ctx.beginPath();
        ctx.moveTo(W / 2, 0);
        ctx.lineTo(W / 2, H);
        ctx.stroke();

        // Bleed 3% safe zone
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
        ctx.strokeRect(W * 0.03, H * 0.04, W * 0.94, H * 0.92);
      } else {
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
        ctx.lineWidth = Math.max(1.5, W * 0.002);
        ctx.strokeRect(W * 0.05, H * 0.06, W * 0.90, H * 0.88);
      }
      ctx.restore();
    }
  }

  /**
   * Pre-Flight Check before export
   */
  function runPreFlight(pages, preset, photoMap) {
    const warnings = [];
    let emptySlots = 0;
    let lowResCount = 0;
    const tplFn = id => getTemplate(preset.mode, id);

    pages.forEach((pg, pIdx) => {
      const tpl = tplFn(pg.tplId);
      (pg.slots || []).forEach((sl, sIdx) => {
        if (!sl || !sl.photoId || !photoMap[sl.photoId]) {
          emptySlots++;
        } else if (tpl.slots[sIdx]) {
          const p = photoMap[sl.photoId];
          const reqW = tpl.slots[sIdx][2] * preset.w * 0.6;
          const reqH = tpl.slots[sIdx][3] * preset.h * 0.6;
          if (p.w < reqW || p.h < reqH) lowResCount++;
        }
      });
    });

    if (emptySlots > 0) warnings.push({ type: 'empty', count: emptySlots });
    if (lowResCount > 0) warnings.push({ type: 'lowres', count: lowResCount });
    return warnings;
  }

  // ==================== Pure-JS Uncompressed ZIP Writer ====================
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZipBlob(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    entries.forEach(({ name, data }) => {
      const nameBytes = enc.encode(name);
      const crc = crc32(data);
      const size = data.length;

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // STORE
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);
      localParts.push(lh, data);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + size;
    });

    const centralSize = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  // ==================== Pure-JS Multi-Page JPEG PDF 1.4 Writer ====================
  function buildPdfBlob(jpegPages, pageW_pt, pageH_pt) {
    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [0]; // 1-indexed objects
    let cursor = 0;

    const pushBytes = (u8) => { chunks.push(u8); cursor += u8.length; };
    const pushStr = (s) => pushBytes(enc.encode(s));

    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    // Obj 1: Catalog, Obj 2: Pages
    const total = jpegPages.length;
    const pageObjIds = [];
    for (let i = 0; i < total; i++) pageObjIds.push(3 + i * 3);

    offsets[1] = cursor;
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    offsets[2] = cursor;
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(id => id + ' 0 R').join(' ')}] /Count ${total} >>\nendobj\n`);

    const wStr = pageW_pt.toFixed(2);
    const hStr = pageH_pt.toFixed(2);

    jpegPages.forEach((pg, i) => {
      const pId = 3 + i * 3;
      const cId = pId + 1;
      const imId = pId + 2;

      offsets[pId] = cursor;
      pushStr(`${pId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wStr} ${hStr}] /Resources << /XObject << /Im0 ${imId} 0 R >> >> /Contents ${cId} 0 R >>\nendobj\n`);

      const streamCmd = `q\n${wStr} 0 0 ${hStr} 0 0 cm\n/Im0 Do\nQ\n`;
      offsets[cId] = cursor;
      pushStr(`${cId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`);

      offsets[imId] = cursor;
      pushStr(`${imId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.bytes.length} >>\nstream\n`);
      pushBytes(pg.bytes);
      pushStr('\nendstream\nendobj\n');
    });

    const xrefStart = cursor;
    const objCount = 3 + total * 3;
    pushStr(`xref\n0 ${objCount}\n0000000000 65535 f \n`);
    for (let id = 1; id < objCount; id++) {
      pushStr(String(offsets[id]).padStart(10, '0') + ' 00000 n \n');
    }
    pushStr(`trailer\n<< /Size ${objCount} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    return new Blob(chunks, { type: 'application/pdf' });
  }

  global.SmartLogStudioEngine = {
    THEMES, FRAMES, PRESETS, TEMPLATES,
    getTemplate, createPage, changePageTemplate, autoArrangePages,
    renderPageToCanvas, runPreFlight, buildZipBlob, buildPdfBlob
  };
})(window);
