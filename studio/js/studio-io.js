(function (global) {
  'use strict';

  function init(ctx) {
    const {
      E, DB, $, L, ic, state,
      getActivePreset, drawPreview, renderStrip, refreshAll,
      triggerCanvasAnim, openRightTab, syncAllCustomSelects,
      syncSelectOptions, renderThemes, renderDraftModal,
      studioConfirm, studioPrompt
    } = ctx;

    // ==================== Sequential High-Res Export Engine ====================
    async function canvasToBlobSafe(cv, mimeType = 'image/jpeg', quality = 0.93) {
      const isLossless = mimeType === 'image/png';
      const blob = await new Promise(res => {
        try {
          if (typeof cv.toBlob === 'function') {
            if (isLossless) cv.toBlob(res, mimeType);
            else cv.toBlob(res, mimeType, quality);
          } else res(null);
        } catch (_) { res(null); }
      });
      if (blob && typeof blob.arrayBuffer === 'function') {
        const buf = await blob.arrayBuffer();
        return { blob, bytes: new Uint8Array(buf) };
      }
      const dataUrl = isLossless ? cv.toDataURL(mimeType) : cv.toDataURL(mimeType, quality);
      const b64 = String(dataUrl || '').split(',')[1] || '';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { blob: new Blob([bytes], { type: mimeType }), bytes };
    }

    function canvasToJpegBlobSafe(cv, quality = 0.93) {
      return canvasToBlobSafe(cv, 'image/jpeg', quality);
    }

    function drawCropMarks(cv, preset) {
      if (!cv || !preset || preset.mode !== 'magazine') return;
      const bleedMm = Number(preset.bleedMm != null ? preset.bleedMm : (preset.bleedCm || 0) * 10) || 0;
      if (bleedMm <= 0) return;
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      const w = cv.width, h = cv.height;
      const totalCmW = Math.max(1, Number(preset.cmW) || 1);
      const totalCmH = Math.max(1, Number(preset.cmH) || 1);
      const bleedPxX = Math.max(6, Math.round((bleedMm / 10 / totalCmW) * w));
      const bleedPxY = Math.max(6, Math.round((bleedMm / 10 / totalCmH) * h));
      const gap = Math.max(2, Math.round(Math.min(bleedPxX, bleedPxY) * 0.25));
      const markLenX = Math.max(4, bleedPxX - gap);
      const markLenY = Math.max(4, bleedPxY - gap);
      const lw = Math.max(1, Math.round(Math.min(w, h) / 2200));

      const strokePair = (x1, y1, x2, y2) => {
        ctx.save();
        ctx.lineCap = 'butt';
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = lw + 1;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.restore();
      };

      const tx1 = bleedPxX, ty1 = bleedPxY, tx2 = w - bleedPxX, ty2 = h - bleedPxY;
      strokePair(0, ty1, markLenX, ty1);
      strokePair(tx1, 0, tx1, markLenY);
      strokePair(w - markLenX, ty1, w, ty1);
      strokePair(tx2, 0, tx2, markLenY);
      strokePair(0, ty2, markLenX, ty2);
      strokePair(tx1, h - markLenY, tx1, h);
      strokePair(w - markLenX, ty2, w, ty2);
      strokePair(tx2, h - markLenY, tx2, h);

      if (preset.isSpread) {
        const cx = Math.round(w / 2);
        strokePair(cx, 0, cx, markLenY);
        strokePair(cx, h - markLenY, cx, h);
      }
    }

    function slugifySafe(s) {
      return String(s || 'album').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'album';
    }

    function updateProofEstimate() {
      const box = $('#proofEstimateBox');
      if (!box) return;
      const pages = state.pages.length || 1;
      const estLow = Math.max(0.4, pages * 0.14).toFixed(1);
      const estHigh = Math.max(0.8, pages * 0.28).toFixed(1);
      box.innerHTML = L(
        `Estimasi ukuran PDF: <b>~${estLow}–${estHigh} MB</b> (${pages} ${state.mode === 'carousel' ? 'slide' : 'spread'} · 96 DPI · max 1280px). Master cetak 300 DPI proyek tetap aman.`,
        `Estimated PDF size: <b>~${estLow}–${estHigh} MB</b> (${pages} ${state.mode === 'carousel' ? 'slide(s)' : 'spread(s)'} · 96 DPI · max 1280px). Your 300 DPI master stays untouched.`
      );
    }

    function updateKitEstimate() {
      const chkStory = $('#chkKitStory');
      const isCar = state.mode === 'carousel';
      if (chkStory) {
        chkStory.disabled = !isCar;
        if (!isCar) chkStory.checked = false;
      }
      const box = $('#kitEstimateBox');
      if (!box) return;
      const dpi = state.exportDpi || 150;
      const storyNote = isCar
        ? L('Story 9:16 (1080×1920) aktif.', 'Story 9:16 (1080×1920) available.')
        : L('Story 9:16 dilewati otomatis (khusus mode Carousel).', 'Story 9:16 auto-skipped (Carousel mode only).');
      box.textContent = L(
        `Paket Lengkap: ${state.pages.length} slide/spread (${dpi} DPI) · ${storyNote} Antrean sekuensial ramah memori (jeda 60ms + reset kanvas otomatis).`,
        `Delivery Kit: ${state.pages.length} slides/spreads (${dpi} DPI) · ${storyNote} Memory-safe sequential queue (60ms breath + automatic canvas reset).`
      );
    }

    function setExportModalMode(mode) {
      const isProof = mode === 'proof';
      const isKit = mode === 'kit';
      const isMaster = !isProof && !isKit;
      if ($('#tabExpMaster')) {
        $('#tabExpMaster').classList.toggle('act', isMaster);
        $('#tabExpMaster').setAttribute('aria-selected', String(isMaster));
      }
      if ($('#tabExpProof')) {
        $('#tabExpProof').classList.toggle('act', isProof);
        $('#tabExpProof').setAttribute('aria-selected', String(isProof));
      }
      if ($('#tabExpKit')) {
        $('#tabExpKit').classList.toggle('act', isKit);
        $('#tabExpKit').setAttribute('aria-selected', String(isKit));
      }
      if ($('#expMasterPanel')) $('#expMasterPanel').style.display = isMaster ? 'block' : 'none';
      if ($('#expProofPanel')) $('#expProofPanel').style.display = isProof ? 'flex' : 'none';
      if ($('#expKitPanel')) $('#expKitPanel').style.display = isKit ? 'flex' : 'none';
      if ($('#btnExportPsdQuick')) $('#btnExportPsdQuick').style.display = isMaster ? 'inline-flex' : 'none';
      if ($('#btnRunUnifiedExport')) $('#btnRunUnifiedExport').style.display = isMaster ? 'inline-flex' : 'none';
      if ($('#btnRunProofExport')) $('#btnRunProofExport').style.display = isProof ? 'inline-flex' : 'none';
      if ($('#btnRunKitExport')) $('#btnRunKitExport').style.display = isKit ? 'inline-flex' : 'none';
      if (isProof) updateProofEstimate();
      if (isKit) updateKitEstimate();
      if (window.SmartLogStudioUI && typeof window.SmartLogStudioUI.syncSlidingPill === 'function') {
        requestAnimationFrame(() => {
          window.SmartLogStudioUI.syncSlidingPill(document.querySelector('.exp-mode-tabs'), '.exp-mode-tab.act');
        });
      }
    }

    function drawProofOverlays(cv, { wmText, diagonal, showTag, pageNum, totalPages, revNum, dateStr }) {
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      const w = cv.width;
      const h = cv.height;

      if (diagonal && wmText) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-28 * Math.PI / 180);
        const fontSize = Math.max(15, Math.round(Math.min(w, h) * 0.042));
        ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const stepX = Math.max(fontSize * 11, 220);
        const stepY = Math.max(fontSize * 4.8, 120);
        const diag = Math.hypot(w, h);
        for (let y = -diag; y <= diag; y += stepY) {
          for (let x = -diag; x <= diag; x += stepX) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
            ctx.fillText(wmText, x + 1, y + 1);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
            ctx.fillText(wmText, x, y);
          }
        }
        ctx.restore();
      }

      if (showTag) {
        const label = `Hal. ${String(pageNum).padStart(2, '0')}/${String(totalPages).padStart(2, '0')} · Rev ${revNum} · ${dateStr} · DRAFT REVIEW`;
        const fs = Math.max(11, Math.round(Math.min(w, h) * 0.022));
        ctx.save();
        ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
        const tw = ctx.measureText(label).width;
        const padX = Math.round(fs * 0.8);
        const bh = Math.round(fs * 1.9);
        const bw = tw + padX * 2;
        const bx = Math.round((w - bw) / 2);
        const by = h - bh - Math.round(fs * 0.7);
        ctx.fillStyle = 'rgba(15, 17, 23, 0.72)';
        if (typeof ctx.roundRect === 'function') {
          ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, Math.round(bh / 2)); ctx.fill();
        } else {
          ctx.fillRect(bx, by, bw, bh);
        }
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, w / 2, by + bh / 2 + 0.5);
        ctx.restore();
      }
    }

    async function renderPageToProofJpegBytes(pgIndex, proofOpts) {
      const preset = getActivePreset();
      const maxDim = 1280;
      const scaleFactor = Math.min(1, maxDim / Math.max(preset.w, preset.h, 1));
      const off = document.createElement('canvas');
      off.width = Math.max(320, Math.round(preset.w * scaleFactor));
      off.height = Math.max(240, Math.round(preset.h * scaleFactor));
      try {
        E.renderPageToCanvas(off, state.pages[pgIndex], {
          preset, themeId: state.themeId, textureId: state.textureId,
          frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          photoMap: state.photoMap, customStickerMap: state.customStickerMap,
          brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
          pageNum: pgIndex + 1, totalPages: state.pages.length,
          transparentBg: !!(proofOpts && proofOpts.transparentBg)
        });
        drawProofOverlays(off, { ...proofOpts, pageNum: pgIndex + 1, totalPages: state.pages.length });
        const { blob, bytes } = await canvasToJpegBlobSafe(off, 0.74);
        return { bytes, w: off.width, h: off.height, blob };
      } finally {
        off.width = 0; off.height = 0;
      }
    }

    async function renderPageToImageBytes(pgIndex, scaleFactor = 1, mimeType = 'image/jpeg', quality = 0.93, opts = {}) {
      const preset = getActivePreset();
      const off = document.createElement('canvas');
      off.width = Math.round(preset.w * scaleFactor);
      off.height = Math.round(preset.h * scaleFactor);
      try {
        E.renderPageToCanvas(off, state.pages[pgIndex], {
          preset, themeId: state.themeId, textureId: state.textureId,
          frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          photoMap: state.photoMap, customStickerMap: state.customStickerMap,
          brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
          pageNum: pgIndex + 1, totalPages: state.pages.length
        });
        if (opts && opts.cropMarks) drawCropMarks(off, preset);
        const { blob, bytes } = await canvasToBlobSafe(off, mimeType, quality);
        return { bytes, w: off.width, h: off.height, blob };
      } finally {
        off.width = 0; off.height = 0;
      }
    }

    function renderPageToJpegBytes(pgIndex, scaleFactor = 1, opts = {}) {
      const q = (opts && opts.quality != null) ? opts.quality : 0.93;
      return renderPageToImageBytes(pgIndex, scaleFactor, 'image/jpeg', q, opts);
    }

    function renderPageToPsdBlob(pgIndex, scaleFactor = 1) {
      const preset = getActivePreset();
      const tier = (window.SmartLogDeviceProfiler && window.SmartLogDeviceProfiler.getTier) ? window.SmartLogDeviceProfiler.getTier() : 4;
      const maxPx = tier <= 2 ? 12000000 : 28000000;
      let w = Math.round(preset.w * scaleFactor);
      let h = Math.round(preset.h * scaleFactor);
      if (w * h > maxPx) {
        const k = Math.sqrt(maxPx / (w * h));
        w = Math.max(200, Math.round(w * k));
        h = Math.max(200, Math.round(h * k));
      }
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const layers = [];
      E.renderPageToCanvas(off, state.pages[pgIndex], {
        preset, themeId: state.themeId, textureId: state.textureId,
        frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
        photoMap: state.photoMap, customStickerMap: state.customStickerMap,
        brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
        pageNum: pgIndex + 1, totalPages: state.pages.length,
        captureLayers: layers
      });
      const blob = E.buildPsdBlob(layers, off);
      off.width = 0; off.height = 0;
      return blob;
    }

    function downloadBlob(blob, filename) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }

    let isExporting = false;
    let isDirty = false;
    window.addEventListener('beforeunload', (e) => {
      if (isExporting || isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    function setBusy(busy, msg = '') {
      isExporting = busy;
      if ($('#btnRunUnifiedExport')) $('#btnRunUnifiedExport').disabled = busy;
      if ($('#btnOpenExportModal')) $('#btnOpenExportModal').disabled = busy;
      if ($('#btnExportPsdQuick')) $('#btnExportPsdQuick').disabled = busy;
      const prog = $('#exportProgress');
      if (prog) {
        prog.style.display = busy ? 'block' : 'none';
        prog.textContent = msg;
      }
    }

    async function ensureFontsAndBreath(ms = 35) {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, ms)));
    }

    function getExportScale() {
      const dpi = Math.max(72, Math.min(600, Number(state.exportDpi) || 300));
      return dpi / 300;
    }

    async function renderPageToSplitImageBytes(pgIndex, scaleFactor = 1, mimeType = 'image/jpeg', quality = 0.93, opts = {}) {
      const preset = getActivePreset();
      const off = document.createElement('canvas');
      off.width = Math.round(preset.w * scaleFactor);
      off.height = Math.round(preset.h * scaleFactor);
      E.renderPageToCanvas(off, state.pages[pgIndex], {
        preset, themeId: state.themeId, textureId: state.textureId,
        frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
        photoMap: state.photoMap, customStickerMap: state.customStickerMap,
        brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
        pageNum: pgIndex + 1, totalPages: state.pages.length
      });
      if (opts && opts.cropMarks) drawCropMarks(off, preset);
      const halfW = Math.floor(off.width / 2);
      const fullW = off.width, fullH = off.height;
      try {
        const captureHalf = async (sx, sw) => {
          const half = document.createElement('canvas');
          half.width = sw;
          half.height = fullH;
          try {
            const hctx = half.getContext('2d');
            hctx.drawImage(off, sx, 0, sw, fullH, 0, 0, sw, fullH);
            const { blob, bytes } = await canvasToBlobSafe(half, mimeType, quality);
            return { bytes, w: sw, h: fullH, blob };
          } finally {
            half.width = 0; half.height = 0;
          }
        };
        const left = await captureHalf(0, halfW);
        await ensureFontsAndBreath(40);
        const right = await captureHalf(halfW, fullW - halfW);
        return [left, right];
      } finally {
        off.width = 0; off.height = 0;
      }
    }

    function renderPageToSplitJpegBytes(pgIndex, scaleFactor = 1, opts = {}) {
      return renderPageToSplitImageBytes(pgIndex, scaleFactor, 'image/jpeg', 0.93, opts);
    }

    if ($('#chkSplitSpread')) {
      $('#chkSplitSpread').addEventListener('change', (e) => {
        state.splitSpread = !!e.target.checked;
        if ($('#chkModalSplitSpread')) $('#chkModalSplitSpread').checked = state.splitSpread;
        scheduleAutoSave();
      });
    }

    function openExportModal() {
      const m = $('#exportSettingsModal');
      if (!m) return;
      const isStd = state.exportDpi === 150 || state.exportDpi === 300;
      if ($('#expModalDpi')) $('#expModalDpi').value = isStd ? String(state.exportDpi) : 'custom';
      if ($('#inpCustomDpi')) $('#inpCustomDpi').value = String(state.exportDpi || 300);
      if ($('#expCustomDpiWrap')) $('#expCustomDpiWrap').style.display = isStd ? 'none' : 'block';
      if ($('#expModalSplitWrap')) $('#expModalSplitWrap').style.display = state.mode === 'magazine' ? 'flex' : 'none';
      if ($('#chkModalSplitSpread')) $('#chkModalSplitSpread').checked = !!state.splitSpread;
      if ($('#expModalCropWrap')) {
        const curPreset = getActivePreset();
        const hasBleed = Number(curPreset && (curPreset.bleedMm != null ? curPreset.bleedMm : (curPreset.bleedCm || 0) * 10)) > 0;
        $('#expModalCropWrap').style.display = state.mode === 'magazine' ? 'flex' : 'none';
        const syncExpFmtOptions = () => {
      const f = ($('#expModalFormat') && $('#expModalFormat').value) || 'jpg';
      if ($('#expModalQualWrap')) $('#expModalQualWrap').style.display = (f === 'jpg' || f === 'webp' || f === 'zip') ? '' : 'none';
      if ($('#expModalTransWrap')) $('#expModalTransWrap').style.display = (f === 'png') ? '' : 'none';
    };
    if ($('#expModalFormat')) {
      $('#expModalFormat').addEventListener('change', syncExpFmtOptions);
      syncExpFmtOptions();
    }
    if ($('#rngModalQuality')) {
      $('#rngModalQuality').addEventListener('input', (e) => {
        if ($('#lblModalQuality')) $('#lblModalQuality').textContent = Math.round(parseFloat(e.target.value) || 92) + '%';
      });
    }
    if ($('#chkModalCropMarks')) {
          $('#chkModalCropMarks').checked = !!state.cropMarks && hasBleed;
          $('#chkModalCropMarks').disabled = !hasBleed;
        }
      }
      if ($('#chkModalGuides')) $('#chkModalGuides').checked = !!state.showGuides;
      if ($('#spineCalcBox')) {
        $('#spineCalcBox').style.display = state.mode === 'magazine' ? 'block' : 'none';
        if ($('#inpSpinePages')) $('#inpSpinePages').value = String(Math.max(4, (state.pages.length || 1) * 2));
        updateSpineCalc();
      }
      if ($('#captionGenBox')) {
        $('#captionGenBox').style.display = state.mode === 'carousel' ? 'block' : 'none';
        if (state.mode === 'carousel') updateCaptionGen();
      }
      const pfBox = $('#exportPreFlightBox');
      if (pfBox) {
        const warns = E.runPreFlight(state.pages, getActivePreset(), state.photoMap);
        const flat = [];
        warns.forEach(w => {
          if (Array.isArray(w.items)) w.items.forEach(it => flat.push(it));
        });
        if (flat.length) {
          const critCnt = flat.filter(it => it.severity === 'crit').length;
          const warnCnt = flat.length - critCnt;
          const summaryParts = [];
          if (critCnt > 0) summaryParts.push(`${critCnt} ${L('Kritis', 'Critical')}`);
          if (warnCnt > 0) summaryParts.push(`${warnCnt} ${L('Peringatan', 'Warning')}`);
          pfBox.className = 'pf-jump-wrap';
          pfBox.style.display = 'flex';
          const pgLbl = state.mode === 'carousel' ? 'Slide' : 'Spread';
          pfBox.innerHTML =
            `<div class="pf-jump-title">${ic('alert', 13)} ${L('Pre-flight Cetak:', 'Print Pre-flight:')} <b>${summaryParts.join(' · ')}</b> — ${L('klik untuk perbaiki', 'click to fix')}</div>` +
            `<div class="pf-jump-list">` +
            flat.map(it => {
              if (it.type === 'gutter' || it.type === 'title_gutter') {
                const lbl = it.label ? ` "${String(it.label).replace(/[<>&"]/g, '')}"` : '';
                const tLbl = it.type === 'title_gutter' ? L('Judul di lipatan', 'Title on fold') : L('Teks dekat lipatan', 'Text near fold');
                return `<button type="button" class="pf-jump-chip" style="border-color:var(--wn)" data-pfpage="${it.pageIdx}" data-pfslot="-1" data-pfuid="${it.uid || ''}">${pgLbl} ${it.pageIdx + 1} · ${tLbl}${lbl}</button>`;
              }
              if (it.type === 'face_gutter') {
                return `<button type="button" class="pf-jump-chip" style="border-color:var(--wn)" data-pfpage="${it.pageIdx}" data-pfslot="${it.slotIdx}">${pgLbl} ${it.pageIdx + 1} · ${L('Wajah di lipatan', 'Face on fold')} (Slot ${it.slotIdx + 1})</button>`;
              }
              const tag = it.type === 'empty'
                ? L('Kosong', 'Empty')
                : `${it.dpi || '?'} DPI${it.severity === 'crit' ? ' !' : ''}`;
              const styleAttr = it.severity === 'crit' ? ' style="border-color:var(--er);color:var(--er)"' : '';
              return `<button type="button" class="pf-jump-chip"${styleAttr} data-pfpage="${it.pageIdx}" data-pfslot="${it.slotIdx}">${pgLbl} ${it.pageIdx + 1} · Slot ${it.slotIdx + 1} (${tag})</button>`;
            }).join('') +
            `</div>`;
        } else {
          pfBox.className = 'pf-jump-wrap';
          pfBox.style.display = 'flex';
          pfBox.innerHTML = `<div class="pf-jump-title" style="color:var(--ok,#16a34a)">✓ ${L('Pre-flight Cetak OK — Semua slot terisi, resolusi aman, dan tidak ada teks di lipatan tengah.', 'Print Pre-flight OK — All slots filled, safe resolution, and no text on center fold.')}</div>`;
        }
      }
      if ($('#inpProofWatermark') && !$('#inpProofWatermark').value.trim()) {
        const b = String(state.brandTitle || 'Smart FG').trim();
        $('#inpProofWatermark').value = `DRAFT REVIEW · ${b}`;
      }
      if ($('#inpProofRev')) $('#inpProofRev').value = String(Number(state.proofRev) || 1);
      if ($('#proofDoneBox')) $('#proofDoneBox').classList.remove('show');
      setExportModalMode('master');
      syncAllCustomSelects(m);
      m.classList.add('open');
    }

    if ($('#exportPreFlightBox')) {
      $('#exportPreFlightBox').addEventListener('click', (e) => {
        const chip = e.target.closest('.pf-jump-chip');
        if (!chip) return;
        const pIdx = parseInt(chip.dataset.pfpage, 10);
        const sIdx = parseInt(chip.dataset.pfslot, 10);
        const uid = chip.dataset.pfuid || '';
        if (Number.isNaN(pIdx)) return;
        const prevPg = state.activePageIdx;
        if (state.multiSelectUids) state.multiSelectUids.clear();
        state.activePageIdx = Math.max(0, Math.min(state.pages.length - 1, pIdx));
        if (uid) {
          state.selectedLayerUid = uid;
        } else if (!Number.isNaN(sIdx) && sIdx >= 0) {
          state.activeSlotIdx = Math.max(0, sIdx);
          state.selectedLayerUid = 'slot:' + state.activeSlotIdx;
        }
        $('#exportSettingsModal').classList.remove('open');
        refreshAll(true);
        if (state.activePageIdx !== prevPg) triggerCanvasAnim(state.activePageIdx > prevPg ? 'pg-anim-next' : 'pg-anim-prev');
        document.querySelector('.ws').classList.remove('hide-right');
        openRightTab(uid === 'text:main' ? 'text' : (uid && uid.startsWith('xtext:') ? 'layer' : 'slot'));
        if (window.innerWidth < 1024 && document.querySelector('[data-mpane="right"]')) {
          document.querySelector('[data-mpane="right"]').click();
        }
      });
    }


    if ($('#btnOpenExportModal')) $('#btnOpenExportModal').addEventListener('click', openExportModal);
    if ($('#btnCloseExportModal')) $('#btnCloseExportModal').addEventListener('click', () => $('#exportSettingsModal').classList.remove('open'));
    if ($('#btnCancelExportModal')) $('#btnCancelExportModal').addEventListener('click', () => $('#exportSettingsModal').classList.remove('open'));
    if ($('#expModalDpi')) {
      $('#expModalDpi').addEventListener('change', (e) => {
        const v = e.target.value;
        if (v === 'custom') {
          $('#expCustomDpiWrap').style.display = 'block';
          state.exportDpi = Math.max(72, Math.min(600, Number($('#inpCustomDpi').value) || 300));
        } else {
          $('#expCustomDpiWrap').style.display = 'none';
          state.exportDpi = Number(v) === 150 ? 150 : 300;
        }
        scheduleAutoSave();
      });
    }
    if ($('#inpCustomDpi')) {
      $('#inpCustomDpi').addEventListener('input', (e) => {
        state.exportDpi = Math.max(72, Math.min(600, Number(e.target.value) || 300));
        scheduleAutoSave();
      });
    }
    if ($('#chkModalSplitSpread')) {
      $('#chkModalSplitSpread').addEventListener('change', (e) => {
        state.splitSpread = !!e.target.checked;
        if ($('#chkSplitSpread')) $('#chkSplitSpread').checked = state.splitSpread;
        scheduleAutoSave();
      });
    }
    if ($('#chkModalCropMarks')) {
      $('#chkModalCropMarks').addEventListener('change', (e) => {
        state.cropMarks = !!e.target.checked;
        scheduleAutoSave();
      });
    }
    function updateSpineCalc() {
      const out = $('#spineCalcResult');
      if (!out) return;
      const paper = ($('#selSpinePaper') && $('#selSpinePaper').value) || 'art150';
      const totalPages = Math.max(4, Math.min(300, Number($('#inpSpinePages')?.value) || ((state.pages.length || 1) * 2)));
      const sheets = Math.ceil(totalPages / 2);
      const factors = {
        art150: { mmPerSheet: 0.11, boardMm: 0.6 },
        matte190: { mmPerSheet: 0.16, boardMm: 0.8 },
        ivory230: { mmPerSheet: 0.22, boardMm: 1.0 },
        hardcover: { mmPerSheet: 0.85, boardMm: 4.0 }
      };
      const isCustom = paper === 'custom';
      if ($('#spineCustomWrap')) $('#spineCustomWrap').style.display = isCustom ? 'grid' : 'none';
      const f = isCustom
        ? {
            mmPerSheet: Math.max(0.05, Math.min(5, Number($('#inpSpineCustomMm')?.value) || 0.2)),
            boardMm: Math.max(0, Math.min(15, Number($('#inpSpineCustomBoard')?.value) || 0))
          }
        : (factors[paper] || factors.art150);
      const spineMm = +(sheets * f.mmPerSheet + f.boardMm).toFixed(1);
      const spineCm = +(spineMm / 10).toFixed(2);
      const preset = getActivePreset();
      const singleW = Number(preset && (preset.trimCmW ? preset.trimCmW / 2 : preset.cmW / 2)) || 20;
      const coverH = Number(preset && (preset.trimCmH || preset.cmH)) || 30;
      const bleedCm = (Number(preset && (preset.bleedMm != null ? preset.bleedMm : (preset.bleedCm || 0) * 10)) || 0) / 10;
      const totalCoverW = +(singleW * 2 + spineCm + bleedCm * 2).toFixed(2);
      const totalCoverH = +(coverH + bleedCm * 2).toFixed(2);
      out.innerHTML = L(
        `Lebar Punggung (Spine): <b>${spineMm} mm</b> (${spineCm} cm) · ${sheets} lembar isi<br>Bentang Cover Total: <b>${totalCoverW} × ${totalCoverH} cm</b>` + (bleedCm > 0 ? ` (termasuk bleed ${+(bleedCm * 10).toFixed(1)} mm)` : ' (tanpa bleed)'),
        `Spine Width: <b>${spineMm} mm</b> (${spineCm} cm) · ${sheets} inner sheet(s)<br>Total Cover Spread: <b>${totalCoverW} × ${totalCoverH} cm</b>` + (bleedCm > 0 ? ` (incl. ${+(bleedCm * 10).toFixed(1)} mm bleed)` : ' (no bleed)')
      );
    }
    if ($('#selSpinePaper')) $('#selSpinePaper').addEventListener('change', updateSpineCalc);
    if ($('#inpSpinePages')) $('#inpSpinePages').addEventListener('input', updateSpineCalc);
    if ($('#inpSpineCustomMm')) $('#inpSpineCustomMm').addEventListener('input', updateSpineCalc);
    if ($('#inpSpineCustomBoard')) $('#inpSpineCustomBoard').addEventListener('input', updateSpineCalc);

    function buildCarouselCaption(tone) {
      const firstPg = (state.pages && state.pages[0]) || {};
      const title = String(firstPg.title || $('#inpTitle')?.value || 'Momen Spesial').trim();
      const sub = String(firstPg.subtitle || $('#inpSub')?.value || '').trim();
      const brand = String(state.brandTitle || 'Smart FG Studio').trim();
      const loc = String(state.location || '').trim();
      const slides = (state.pages || []).length || 1;
      const momentMap = {
        wedding: ['#weddingindonesia', '#weddingphotography', '#bridalstory', '#nikah'],
        prewedding: ['#prewedding', '#preweddingindonesia', '#coupleshoot'],
        portrait: ['#portraitphotography', '#editorialportrait', '#studioportrait'],
        product: ['#productphotography', '#brandvisual', '#commercialphoto'],
        event: ['#eventdocumentation', '#eventphotography', '#livecapture'],
        family: ['#familyportrait', '#familymoments', '#warmmemories'],
        travel: ['#travelphotography', '#visualstory', '#wanderlust'],
        graduation: ['#wisuda', '#graduationphotography', '#milestone'],
        general: ['#visualstorytelling', '#editorialcarousel', '#photography']
      };
      const tags = (momentMap[state.momentType] || momentMap.general).slice();
      const locTag = loc ? '#' + loc.toLowerCase().replace(/[^a-z0-9]+/g, '') : '';
      if (locTag && locTag.length > 2) tags.push(locTag);
      const brandTag = '#' + brand.toLowerCase().replace(/[^a-z0-9]+/g, '');
      if (brandTag.length > 2) tags.push(brandTag);
      const locLine = loc ? ` — ${loc}` : '';

      let body;
      if (tone === 'minimal') {
        body = `${title}${sub ? ' · ' + sub : ''}${locLine}.
Geser untuk melihat ${slides} frame pilihan.

© ${brand}`;
      } else if (tone === 'cta') {
        body = `${title}${locLine}

Setiap momen punya cerita yang layak disimpan rapi. Geser ${slides} slide berikut untuk melihat highlight sesi ini.

Slot pemotretan terbuka — simpan postingan ini & hubungi ${brand} untuk info paket dan jadwal terbaru.`;
      } else {
        body = `${title}${sub ? ' — ' + sub : ''}${locLine}

Merangkai kembali detail, cahaya, dan emosi dari sesi ini dalam ${slides} slide. Geser perlahan sampai halaman terakhir untuk melihat keseluruhan cerita.

Diproduksi oleh ${brand}.`;
      }
      const altText = `Alt-Text: ${slides} slide ${state.momentType || 'editorial'} berjudul "${title}"${loc ? ' di ' + loc : ''}, dikurasi oleh ${brand}.`;
      return `${body}\n\n${tags.join(' ')}\n\n${altText}`;
    }

    function updateCaptionGen() {
      const box = $('#txtCaptionOut');
      if (!box) return;
      const tone = ($('#selCaptionTone') && $('#selCaptionTone').value) || 'warm';
      box.value = buildCarouselCaption(tone);
    }

    if ($('#selCaptionTone')) $('#selCaptionTone').addEventListener('change', updateCaptionGen);
    if ($('#btnCopyCaption')) {
      $('#btnCopyCaption').addEventListener('click', async () => {
        const el = $('#txtCaptionOut');
        if (!el || !el.value) updateCaptionGen();
        const txt = (el && el.value) || '';
        if (!txt) return;
        try {
          await navigator.clipboard.writeText(txt);
        } catch (_) {
          if (el) { el.focus(); el.select(); document.execCommand('copy'); }
        }
        const btn = $('#btnCopyCaption');
        const prev = btn.textContent;
        btn.textContent = L('Tersalin!', 'Copied!');
        setTimeout(() => { btn.textContent = prev; }, 1400);
      });
    }
    if ($('#chkModalGuides')) {
      $('#chkModalGuides').addEventListener('change', (e) => {
        state.showGuides = !!e.target.checked;
        if ($('#chkGuides')) $('#chkGuides').checked = state.showGuides;
        drawPreview();
      });
    }

    if ($('#btnRunUnifiedExport')) {
      $('#btnRunUnifiedExport').addEventListener('click', async () => {
        if (isExporting) return;
        const fmt = ($('#expModalFormat') && $('#expModalFormat').value) || 'jpg';
        const scale = getExportScale();
        const dpiTag = `${Math.round(state.exportDpi || 300)}dpi`;
        const doSplit = state.mode === 'magazine' && state.splitSpread;
        const doCropMarks = state.mode === 'magazine' && !!state.cropMarks;
        const doTransparent = fmt === 'png' && !!($('#chkModalTransparentBg') && $('#chkModalTransparentBg').checked);
        const userQual = $('#rngModalQuality') ? Math.max(0.4, Math.min(1, (parseFloat($('#rngModalQuality').value) || 92) / 100)) : 0.92;
        const renderOpts = { cropMarks: doCropMarks, transparentBg: doTransparent };
        setBusy(true, L('Mempersiapkan ekspor...', 'Preparing export...'));
        try {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          if (typeof E.ensureAssetsForPages === 'function') {
            const targetPages = (fmt === 'jpg' || fmt === 'png' || fmt === 'webp' || fmt === 'psd') ? [state.pages[state.activePageIdx]] : state.pages;
            await E.ensureAssetsForPages(targetPages, { textureId: state.textureId, frameId: state.frameId });
          }
          if (fmt === 'jpg' || fmt === 'png' || fmt === 'webp') {
            const mime = fmt === 'png' ? 'image/png' : (fmt === 'webp' ? 'image/webp' : 'image/jpeg');
            const qual = fmt === 'png' ? 1.0 : userQual;
            const pNum = state.activePageIdx + 1;
            const resolveExt = (b, wanted) => {
              const t = String((b && b.type) || '').toLowerCase();
              if (t.includes('png')) return 'png';
              if (t.includes('webp')) return 'webp';
              if (t.includes('jpeg') || t.includes('jpg')) return 'jpg';
              return wanted;
            };
            if (doSplit) {
              const [left, right] = await renderPageToSplitImageBytes(state.activePageIdx, scale, mime, qual, renderOpts);
              const extL = resolveExt(left.blob, fmt);
              const extR = resolveExt(right.blob, fmt);
              downloadBlob(left.blob, `smartlog-magazine-page-${pNum}L-${dpiTag}.${extL}`);
              await ensureFontsAndBreath(240);
              downloadBlob(right.blob, `smartlog-magazine-page-${pNum}R-${dpiTag}.${extR}`);
            } else {
              const { blob } = await renderPageToImageBytes(state.activePageIdx, scale, mime, qual, renderOpts);
              const actualExt = resolveExt(blob, fmt);
              downloadBlob(blob, `smartlog-${state.mode}-page-${pNum}-${dpiTag}.${actualExt}`);
            }
          } else if (fmt === 'zip') {
            const entries = [];
            for (let i = 0; i < state.pages.length; i++) {
              $('#exportProgress').textContent = `${L('Merender','Rendering')} ${i + 1}/${state.pages.length} (${state.exportDpi} DPI)...`;
              if (doSplit) {
                const [left, right] = await renderPageToSplitJpegBytes(i, scale, renderOpts);
                const pTag = String(i + 1).padStart(2, '0');
                entries.push({ name: `page-${pTag}-L.jpg`, data: left.bytes });
                entries.push({ name: `page-${pTag}-R.jpg`, data: right.bytes });
              } else {
                const { bytes } = await renderPageToJpegBytes(i, scale, { ...renderOpts, quality: userQual });
                entries.push({ name: `page-${String(i + 1).padStart(2, '0')}.jpg`, data: bytes });
              }
              await ensureFontsAndBreath(40);
            }
            downloadBlob(E.buildZipBlob(entries), `smartlog-${state.mode}-${state.pages.length}pages-${dpiTag}${doSplit ? '-split' : ''}.zip`);
          } else if (fmt === 'psd') {
            const pNum = state.activePageIdx + 1;
            $('#exportProgress').textContent = `${L('Menyusun layer PSD','Building PSD layers')} (${state.exportDpi} DPI)...`;
            await ensureFontsAndBreath(30);
            const psdBlob = renderPageToPsdBlob(state.activePageIdx, scale);
            downloadBlob(psdBlob, `smartlog-${state.mode}-page-${pNum}-${dpiTag}.psd`);
          } else {
            const preset = getActivePreset();
            const jpegPages = [];
            for (let i = 0; i < state.pages.length; i++) {
              $('#exportProgress').textContent = `${L('Menyusun halaman PDF','Building PDF page')} ${i + 1}/${state.pages.length} (${state.exportDpi} DPI)...`;
              if (doSplit) {
                const [left, right] = await renderPageToSplitJpegBytes(i, scale, renderOpts);
                jpegPages.push(left, right);
              } else {
                jpegPages.push(await renderPageToJpegBytes(i, scale, { ...renderOpts, quality: userQual }));
              }
              await ensureFontsAndBreath(40);
            }
            const pdfW = (doSplit ? preset.cmW / 2 : preset.cmW) * 72 / 2.54;
            const pdf = E.buildPdfBlob(jpegPages, pdfW, preset.cmH * 72 / 2.54);
            downloadBlob(pdf, `smartlog-${state.mode}-${state.pages.length}pages-${dpiTag}${doSplit ? '-split' : ''}.pdf`);
          }
          $('#exportSettingsModal').classList.remove('open');
        } finally { setBusy(false); }
      });
    }
    if ($('#btnExportPsdQuick')) {
      $('#btnExportPsdQuick').addEventListener('click', () => {
        if ($('#expModalFormat')) $('#expModalFormat').value = 'psd';
        if ($('#btnRunUnifiedExport')) $('#btnRunUnifiedExport').click();
      });
    }
    async function renderPageToStory9x16JpegBytes(pgIndex, quality = 0.90) {
      const preset = getActivePreset();
      const targetW = 1080;
      const targetH = 1920;
      const srcMaxDim = 1440;
      const srcScale = Math.min(1.5, srcMaxDim / Math.max(preset.w, preset.h, 1));
      const src = document.createElement('canvas');
      const dst = document.createElement('canvas');
      src.width = Math.max(320, Math.round(preset.w * srcScale));
      src.height = Math.max(320, Math.round(preset.h * srcScale));
      dst.width = targetW;
      dst.height = targetH;
      try {
        E.renderPageToCanvas(src, state.pages[pgIndex], {
          preset, themeId: state.themeId, textureId: state.textureId,
          frameId: state.frameId, fontId: state.fontId,
          fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          photoMap: state.photoMap, customStickerMap: state.customStickerMap,
          brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
          pageNum: pgIndex + 1, totalPages: state.pages.length
        });
        const ctx = dst.getContext('2d');
        // Ambient cover backdrop
        ctx.fillStyle = '#141418';
        ctx.fillRect(0, 0, targetW, targetH);
        const covScale = Math.max(targetW / src.width, targetH / src.height);
        const covW = src.width * covScale;
        const covH = src.height * covScale;
        ctx.save();
        try { ctx.filter = 'blur(36px) saturate(1.1) brightness(0.62)'; } catch (_) {}
        ctx.drawImage(src, (targetW - covW) / 2, (targetH - covH) / 2, covW, covH);
        ctx.restore();
        ctx.fillStyle = 'rgba(14,14,18,0.28)';
        ctx.fillRect(0, 0, targetW, targetH);

        // Instagram Story Safe-Zone (top/bottom 250px margin, side 36px margin)
        const safePadX = 36;
        const safePadY = 250;
        const maxW = targetW - safePadX * 2;
        const maxH = targetH - safePadY * 2;
        const fitScale = Math.min(maxW / src.width, maxH / src.height);
        const drawW = Math.round(src.width * fitScale);
        const drawH = Math.round(src.height * fitScale);
        const drawX = Math.round((targetW - drawW) / 2);
        const drawY = Math.round((targetH - drawH) / 2);

        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.38)';
        ctx.shadowBlur = 42;
        ctx.shadowOffsetY = 16;
        const rad = 22;
        ctx.beginPath();
        ctx.moveTo(drawX + rad, drawY);
        ctx.lineTo(drawX + drawW - rad, drawY);
        ctx.quadraticCurveTo(drawX + drawW, drawY, drawX + drawW, drawY + rad);
        ctx.lineTo(drawX + drawW, drawY + drawH - rad);
        ctx.quadraticCurveTo(drawX + drawW, drawY + drawH, drawX + drawW - rad, drawY + drawH);
        ctx.lineTo(drawX + rad, drawY + drawH);
        ctx.quadraticCurveTo(drawX, drawY + drawH, drawX, drawY + drawH - rad);
        ctx.lineTo(drawX, drawY + rad);
        ctx.quadraticCurveTo(drawX, drawY, drawX + rad, drawY);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(drawX + rad, drawY);
        ctx.lineTo(drawX + drawW - rad, drawY);
        ctx.quadraticCurveTo(drawX + drawW, drawY, drawX + drawW, drawY + rad);
        ctx.lineTo(drawX + drawW, drawY + drawH - rad);
        ctx.quadraticCurveTo(drawX + drawW, drawY + drawH, drawX + drawW - rad, drawY + drawH);
        ctx.lineTo(drawX + rad, drawY + drawH);
        ctx.quadraticCurveTo(drawX, drawY + drawH, drawX, drawY + drawH - rad);
        ctx.lineTo(drawX, drawY + rad);
        ctx.quadraticCurveTo(drawX, drawY, drawX + rad, drawY);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(src, drawX, drawY, drawW, drawH);
        ctx.restore();

        const { blob, bytes } = await canvasToJpegBlobSafe(dst, quality);
        return { bytes, w: targetW, h: targetH, blob };
      } finally {
        src.width = 0; src.height = 0;
        dst.width = 0; dst.height = 0;
      }
    }

    function buildDeliveryKitCaptionTxt() {
      const tone = ($('#selCaptionTone') && $('#selCaptionTone').value) || 'warm';
      const brand = (state.brandTitle || 'Smart FG Studio').trim();
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
      const captionBlock = buildCarouselCaption(tone);
      const slideLines = (state.pages || []).map((pg, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const txt = pg && pg.texts ? pg.texts : {};
        const title = String(txt.title || txt.headline || '').trim();
        const sub = String(txt.subtitle || txt.sub || '').trim();
        const quote = String(txt.quote || txt.quoteBottom || '').trim();
        const parts = [title, sub, quote].filter(Boolean);
        return `Slide ${num}: ${parts.length ? parts.join(' — ') : '(Visual / Photo Slide)'}`;
      });
      return [
        `=== ALL-IN-ONE DELIVERY KIT ===`,
        `Studio : ${brand}`,
        `Tanggal: ${dateStr}`,
        `Mode   : ${state.mode === 'carousel' ? 'Carousel' : 'Magazine'} (${state.pages.length} halaman)`,
        `DPI    : ${state.exportDpi || 150} DPI`,
        ``,
        `--- CAPTION, HASHTAG & ALT-TEXT (SIAP TEMPEL) ---`,
        captionBlock,
        ``,
        `--- URUTAN SLIDE / SPREAD ---`,
        ...slideLines,
        ``
      ].join('\n');
    }

    if ($('#tabExpMaster')) $('#tabExpMaster').addEventListener('click', () => setExportModalMode('master'));
    if ($('#tabExpProof')) $('#tabExpProof').addEventListener('click', () => setExportModalMode('proof'));
    if ($('#tabExpKit')) $('#tabExpKit').addEventListener('click', () => setExportModalMode('kit'));
    if ($('#btnRunKitExport')) {
      $('#btnRunKitExport').addEventListener('click', async () => {
        const wantFeed = $('#chkKitFeed') ? !!$('#chkKitFeed').checked : true;
        const wantStory = state.mode === 'carousel' && $('#chkKitStory') ? !!$('#chkKitStory').checked : false;
        const wantProof = $('#chkKitProof') ? !!$('#chkKitProof').checked : true;
        const wantCaption = $('#chkKitCaption') ? !!$('#chkKitCaption').checked : true;
        if (!wantFeed && !wantStory && !wantProof && !wantCaption) return;

        const scale = getScaleForDpi(state.exportDpi || 150);
        const doSplit = state.mode === 'magazine' && state.splitSpread;
        const doCropMarks = state.mode === 'magazine' && !!state.cropMarks;
        const userQual = $('#rngModalQuality') ? Math.max(0.4, Math.min(1, (parseFloat($('#rngModalQuality').value) || 92) / 100)) : 0.92;
        const renderOpts = { cropMarks: doCropMarks, quality: userQual };
        const preset = getActivePreset();
        const clientName = ($('#inpProofClient')?.value || '').trim();
        const wmText = ($('#inpProofWatermark')?.value || `DRAFT REVIEW · ${state.brandTitle || 'Smart FG'}`).trim();
        const revNum = Math.max(1, parseInt($('#inpProofRev')?.value || '1', 10) || 1);
        const now = new Date();
        const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
        const fileSlug = slugifySafe(clientName || state.brandTitle || 'delivery-kit');
        const setProg = (msg) => { if ($('#exportProgress')) $('#exportProgress').textContent = msg; };

        setBusy(true, L('Langkah 1/4: Mempersiapkan Delivery Kit...', 'Step 1/4: Preparing Delivery Kit...'));
        try {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          if (typeof E.ensureAssetsForPages === 'function') {
            await E.ensureAssetsForPages(state.pages, { textureId: state.textureId, frameId: state.frameId });
          }

          const outerEntries = [];

          // Step 1/4: 01_Feed_Master.zip
          if (wantFeed) {
            const feedEntries = [];
            for (let i = 0; i < state.pages.length; i++) {
              setProg(L(`Langkah 1/4: Merender Feed Master (${i + 1}/${state.pages.length})...`, `Step 1/4: Rendering Feed Master (${i + 1}/${state.pages.length})...`));
              if (doSplit) {
                const [left, right] = await renderPageToSplitJpegBytes(i, scale, renderOpts);
                const pTag = String(i + 1).padStart(2, '0');
                feedEntries.push({ name: `page-${pTag}-L.jpg`, data: left.bytes });
                feedEntries.push({ name: `page-${pTag}-R.jpg`, data: right.bytes });
              } else {
                const { bytes } = await renderPageToJpegBytes(i, scale, renderOpts);
                feedEntries.push({ name: `page-${String(i + 1).padStart(2, '0')}.jpg`, data: bytes });
              }
              await ensureFontsAndBreath(60);
            }
            const feedZipBlob = E.buildZipBlob(feedEntries);
            outerEntries.push({ name: '01_Feed_Master.zip', data: new Uint8Array(await feedZipBlob.arrayBuffer()) });
            await ensureFontsAndBreath(60);
          }

          // Step 2/4: 02_Story_9x16.zip (non-destructive Magic Resize + Safe-Zone, Carousel only)
          if (wantStory) {
            const storyEntries = [];
            for (let i = 0; i < state.pages.length; i++) {
              setProg(L(`Langkah 2/4: Merender Story 9:16 (${i + 1}/${state.pages.length})...`, `Step 2/4: Rendering Story 9:16 (${i + 1}/${state.pages.length})...`));
              const { bytes } = await renderPageToStory9x16JpegBytes(i, 0.90);
              storyEntries.push({ name: `story-9x16-${String(i + 1).padStart(2, '0')}.jpg`, data: bytes });
              await ensureFontsAndBreath(60);
            }
            const storyZipBlob = E.buildZipBlob(storyEntries);
            outerEntries.push({ name: '02_Story_9x16.zip', data: new Uint8Array(await storyZipBlob.arrayBuffer()) });
            await ensureFontsAndBreath(60);
          }

          // Step 3/4: 03_Proofing_Klien_WA.pdf
          if (wantProof) {
            const proofPages = [];
            for (let i = 0; i < state.pages.length; i++) {
              setProg(L(`Langkah 3/4: Menyusun PDF Proofing Klien (${i + 1}/${state.pages.length})...`, `Step 3/4: Building Client Proof PDF (${i + 1}/${state.pages.length})...`));
              proofPages.push(await renderPageToProofJpegBytes(i, { wmText, diagonal: true, showTag: true, revNum, dateStr }));
              await ensureFontsAndBreath(60);
            }
            const pdfW = preset.cmW * 72 / 2.54;
            const pdfBlob = E.buildPdfBlob(proofPages, pdfW, preset.cmH * 72 / 2.54);
            outerEntries.push({ name: '03_Proofing_Klien_WA.pdf', data: new Uint8Array(await pdfBlob.arrayBuffer()) });
            await ensureFontsAndBreath(60);
          }

          // Step 4/4: 04_Caption_dan_Hashtag.txt & final pack
          if (wantCaption) {
            setProg(L('Langkah 4/4: Mengemas Delivery Kit...', 'Step 4/4: Packaging Delivery Kit...'));
            const txtContent = buildDeliveryKitCaptionTxt();
            const txtBytes = new TextEncoder().encode(txtContent);
            outerEntries.push({ name: '04_Caption_dan_Hashtag.txt', data: txtBytes });
            await ensureFontsAndBreath(60);
          } else {
            setProg(L('Langkah 4/4: Mengemas Delivery Kit...', 'Step 4/4: Packaging Delivery Kit...'));
          }

          const finalZip = E.buildZipBlob(outerEntries);
          downloadBlob(finalZip, `smartlog-delivery-kit-${fileSlug}-${state.pages.length}hal.zip`);
          if ($('#exportSettingsModal')) $('#exportSettingsModal').classList.remove('open');
        } finally {
          setBusy(false);
        }
      });
    }
    if ($('#btnRunProofExport')) {
      $('#btnRunProofExport').addEventListener('click', async () => {
        const clientName = ($('#inpProofClient')?.value || '').trim();
        const wmText = ($('#inpProofWatermark')?.value || `DRAFT REVIEW · ${state.brandTitle || 'Smart FG'}`).trim();
        const revNum = Math.max(1, parseInt($('#inpProofRev')?.value || '1', 10) || 1);
        const diagonal = $('#chkProofDiagonal') ? !!$('#chkProofDiagonal').checked : true;
        const showTag = $('#chkProofPageTag') ? !!$('#chkProofPageTag').checked : true;
        const now = new Date();
        const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
        const preset = getActivePreset();

        setBusy(true, L('Menyiapkan PDF Proofing Klien...', 'Preparing Client Proof PDF...'));
        try {
          await ensureFontsAndBreath(50);
          const jpegPages = [];
          for (let i = 0; i < state.pages.length; i++) {
            if ($('#exportProgress')) {
              $('#exportProgress').textContent = `${L('Merender Proofing', 'Rendering Proof')} ${i + 1}/${state.pages.length} (Rev ${revNum})...`;
            }
            jpegPages.push(await renderPageToProofJpegBytes(i, { wmText, diagonal, showTag, revNum, dateStr }));
            await ensureFontsAndBreath(35);
          }
          const pdfW = preset.cmW * 72 / 2.54;
          const pdf = E.buildPdfBlob(jpegPages, pdfW, preset.cmH * 72 / 2.54);
          const fileSlug = slugifySafe(clientName || state.brandTitle || 'album');
          const fileName = `smartlog-proof-${fileSlug}-rev${revNum}-${state.pages.length}hal.pdf`;
          downloadBlob(pdf, fileName);

          const mbSize = (pdf.size / (1024 * 1024)).toFixed(2);
          state.proofRev = revNum + 1;
          scheduleAutoSave();

          const greeting = clientName ? `Halo ${clientName},` : 'Halo Kak,';
          const unitLbl = state.mode === 'carousel' ? 'slide' : 'spread/halaman';
          const waMsg = [
            greeting,
            `Berikut *draft layout album Rev ${revNum}* (${state.pages.length} ${unitLbl}, ${mbSize} MB) untuk dicek dulu sebelum masuk cetak final.`,
            ``,
            `File: ${fileName}`,
            `Catatan: File ini ber-watermark khusus review (bukan versi cetak).`,
            ``,
            `Jika ada revisi, cukup balas dengan nomor halaman ya, contoh:`,
            `- Hal. 02 foto kanan diganti`,
            `- Semua sudah OK, lanjut cetak`,
            ``,
            `Terima kasih — ${state.brandTitle || 'Smart FG'}`
          ].join('\n');

          if ($('#txtProofWaMsg')) $('#txtProofWaMsg').value = waMsg;
          if ($('#proofDoneBox')) $('#proofDoneBox').classList.add('show');
          if ($('#inpProofRev')) $('#inpProofRev').value = String(revNum);
        } finally {
          setBusy(false);
        }
      });
    }
    if ($('#btnCopyProofWa')) {
      $('#btnCopyProofWa').addEventListener('click', async () => {
        const txt = $('#txtProofWaMsg')?.value || '';
        if (!txt) return;
        try {
          await navigator.clipboard.writeText(txt);
        } catch (_) {
          const el = $('#txtProofWaMsg');
          if (el) { el.focus(); el.select(); document.execCommand('copy'); }
        }
        const btn = $('#btnCopyProofWa');
        if (btn) {
          const prev = btn.textContent;
          btn.textContent = L('Tersalin ke Clipboard!', 'Copied to Clipboard!');
          setTimeout(() => { btn.textContent = prev; }, 1600);
        }
      });
    }


    const getModeKey = (mode) => (mode === 'magazine' ? 'active_magazine' : 'active_carousel');
    let studioTabId = 'tab_' + Math.random().toString(36).slice(2, 9);
    try {
      const existingTab = sessionStorage.getItem('sl_studio_tab_id');
      if (existingTab) studioTabId = existingTab;
      else sessionStorage.setItem('sl_studio_tab_id', studioTabId);
    } catch (_) {}
    let lastConflictToastAt = 0;
    if (typeof window !== 'undefined' && window.__SL_ACCESS_DENIED) return;
    const studioBus = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('smartlog_studio_bus') : null;
    if (studioBus && typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => { try { studioBus.close(); } catch (_) {} });
    }
    if (studioBus) {
      studioBus.onmessage = (ev) => {
        const msg = ev && ev.data;
        if (!msg || msg.type !== 'STUDIO_SAVED' || msg.tabId === studioTabId) return;
        const myKey = getModeKey(state.mode);
        if (msg.key === myKey) {
          const now = Date.now();
          const lbl = $('#saveStatus');
          if (lbl) lbl.textContent = L('⚠ Mode ini diedit di tab lain — Simpan Draf agar aman', '⚠ This mode is open in another tab — Save Draft');
          if (now - lastConflictToastAt > 12000 && typeof ctx.showToast === 'function') {
            lastConflictToastAt = now;
            ctx.showToast(L('Mode ini juga sedang diedit di tab lain. Gunakan Simpan Draf agar perubahan tidak saling menimpa.', 'This mode is also being edited in another tab. Save a Draft to avoid overwriting.'));
          }
        }
      };
    }

    function buildProjectPayload(modeOverride) {
      const m = modeOverride || state.mode;
      return {
        mode: m,
        presetId: state.presetId,
        magBasis: state.magBasis,
        bleedMm: state.bleedMm,
        themeId: state.themeId,
        textureId: state.textureId,
        frameId: state.frameId,
        fontId: state.fontId,
        fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
        seriesId: state.seriesId,
        momentType: state.momentType,
        location: state.location,
        brandTitle: state.brandTitle,
        exportDpi: state.exportDpi,
        splitSpread: state.splitSpread,
        cropMarks: !!state.cropMarks,
        pages: state.pages,
        activePageIdx: state.activePageIdx
      };
    }

    let autoSaveTimer = null;
    async function flushAutoSave(modeOverride) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
      if (ctx.isHydrating || !DB) return;
      const targetMode = modeOverride || state.mode;
      const key = getModeKey(targetMode);
      try {
        await DB.saveProjectState(buildProjectPayload(targetMode), key);
        try { sessionStorage.setItem('sl_studio_active_mode', targetMode); } catch (_) {}
        isDirty = false;
        if (studioBus) studioBus.postMessage({ type: 'STUDIO_SAVED', key, tabId: studioTabId, at: Date.now() });
        const lbl = $('#saveStatus');
        if (lbl) lbl.textContent = L('Tersimpan otomatis', 'Auto-saved');
      } catch (err) {
        const lbl = $('#saveStatus');
        if (lbl) lbl.textContent = L('Gagal menyimpan (cek penyimpanan)', 'Save failed (check storage)');
        console.warn('Auto-save failed:', err);
      }
    }

    function scheduleAutoSave() {
      if (ctx.isHydrating || !DB) return;
      isDirty = true;
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(() => { flushAutoSave(); }, 450);
    }


    if ($('#btnExportProjectJson')) {
      $('#btnExportProjectJson').addEventListener('click', () => {
        const payload = {
          version: '6.0.19',
          exportedAt: new Date().toISOString(),
          mode: state.mode,
          presetId: state.presetId,
          magBasis: state.magBasis,
          bleedMm: state.bleedMm,
          themeId: state.themeId,
          textureId: state.textureId,
          frameId: state.frameId,
          fontId: state.fontId,
          fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          seriesId: state.seriesId,
          momentType: state.momentType,
          location: state.location,
          brandTitle: state.brandTitle,
          exportDpi: state.exportDpi,
          splitSpread: state.splitSpread,
          cropMarks: !!state.cropMarks,
          autoTheme: state.autoTheme,
          brandKit: (() => { try { const r = localStorage.getItem('smartlog.studio.brandkit.v1'); return r ? JSON.parse(r) : null; } catch (_) { return null; } })(),
          pages: state.pages,
          photoManifest: state.photos.map(ph => ({
            id: ph.id, name: ph.name, w: ph.w, h: ph.h, exifTs: ph.exifTs, uploadSeq: ph.uploadSeq,
            faceBoxes: ph.faceBoxes || [], primaryFaceBox: ph.primaryFaceBox || null
          }))
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const slug = ($('#inpTitle').value || 'smartlog-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'smartlog-project';
        downloadBlob(blob, `${slug}-studio.json`);
      });
    }
    function updateRelinkBanner() {
      const b = $('#relinkBanner');
      if (!b) return;
      const missing = state.photos.filter(ph => ph.missing);
      if (!missing.length) { b.style.display = 'none'; b.textContent = ''; return; }
      b.style.display = 'block';
      b.textContent = L(
        `${missing.length} foto belum terhubung di perangkat ini. Klik "Hubungkan Ulang Foto" dan pilih folder foto aslinya.`,
        `${missing.length} photo(s) unlinked on this device. Click "Re-Link Photos" and select the original photo folder.`
      );
    }
    function revokePhotoUrls(keepUrls) {
      state.photos.forEach(p => {
        if (p && p.url && (!keepUrls || !keepUrls.has(p.url))) {
          try { URL.revokeObjectURL(p.url); } catch (_) {}
        }
      });
    }

    if ($('#btnImportProjectJson') && $('#importJsonInput')) {
      $('#btnImportProjectJson').addEventListener('click', () => $('#importJsonInput').click());
      $('#importJsonInput').addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        try {
          const data = JSON.parse(await f.text());
          if (!data || !Array.isArray(data.pages) || !data.pages.length) throw new Error('Invalid project JSON');
          state.mode = data.mode === 'magazine' ? 'magazine' : 'carousel';
          const modePresets = E.PRESETS[state.mode] || [];
          const hasPreset = modePresets.some(pr => pr.id === data.presetId);
          state.presetId = hasPreset ? data.presetId : (modePresets[0] ? modePresets[0].id : state.presetId);
          state.magBasis = data.magBasis || state.magBasis;
          state.bleedMm = Number(data.bleedMm) || 0;
          state.themeId = (data.themeId && E.THEMES[data.themeId]) ? data.themeId : state.themeId;
          state.textureId = data.textureId || state.textureId;
          state.frameId = data.frameId || state.frameId;
          state.fontId = (data.fontId && E.FONT_PAIRINGS[data.fontId]) ? data.fontId : state.fontId;
          if (data.fontMix && typeof data.fontMix === 'object') state.fontMix = Object.assign({ enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' }, data.fontMix);
          state.seriesId = data.seriesId || state.seriesId;
          state.momentType = data.momentType || 'general';
          state.location = data.location || '';
          state.brandTitle = data.brandTitle || state.brandTitle;
          state.exportDpi = Math.max(72, Math.min(600, Number(data.exportDpi) || 300));
          state.splitSpread = !!data.splitSpread;
          state.cropMarks = !!data.cropMarks;
          state.autoTheme = !!data.autoTheme;
          if (data.brandKit && typeof data.brandKit === 'object') {
            try { localStorage.setItem('smartlog.studio.brandkit.v1', JSON.stringify(data.brandKit)); } catch (_) {}
          }
          state.pages = data.pages.filter(pg => pg && typeof pg === 'object').map(pg => {
            const validTpl = E.getTemplate(state.mode, pg.tplId);
            pg.tplId = validTpl.id;
            if (!Array.isArray(pg.slots)) pg.slots = [];
            if (!Array.isArray(pg.extraTexts)) pg.extraTexts = [];
            if (!Array.isArray(pg.extraStickers)) pg.extraStickers = [];
            if (pg.slotBoxes && typeof pg.slotBoxes === 'object') {
              const cleanBoxes = {};
              Object.entries(pg.slotBoxes).forEach(([k, v]) => {
                if (Array.isArray(v) && v.length >= 4) {
                  const bx = Number(v[0]), by = Number(v[1]), bw = Number(v[2]), bh = Number(v[3]), br = Number(v[4]) || 0;
                  if ([bx, by, bw, bh].every(Number.isFinite)) {
                    cleanBoxes[k] = [Math.max(-1.5, Math.min(2.5, bx)), Math.max(-1.5, Math.min(2.5, by)), Math.max(0.04, Math.min(3.0, bw)), Math.max(0.04, Math.min(3.0, bh)), Number.isFinite(br) ? br : 0];
                  }
                }
              });
              pg.slotBoxes = cleanBoxes;
            }
            return pg;
          });
          if (!state.pages.length) throw new Error('Empty pages');
          state.activePageIdx = 0;
          state.activeSlotIdx = 0;
          const manifest = Array.isArray(data.photoManifest) ? data.photoManifest : [];
          const existingByName = new Map(state.photos.map(ph => [String(ph.name || '').toLowerCase(), ph]));
          const keptUrls = new Set();
          const nextPhotos = [];
          const nextMap = {};
          for (const m of manifest) {
            if (!m || !m.id) continue;
            const match = existingByName.get(String(m.name || '').toLowerCase());
            if (match && !match.missing) {
              if (match.url) keptUrls.add(match.url);
              const linked = { ...match, id: m.id, faceBoxes: m.faceBoxes || match.faceBoxes || [], primaryFaceBox: m.primaryFaceBox || match.primaryFaceBox || null };
              nextPhotos.push(linked);
              nextMap[linked.id] = linked;
            } else {
              const ph = { id: m.id, name: m.name || m.id, url: '', img: null, w: m.w || 1000, h: m.h || 1000, exifTs: m.exifTs || 0, uploadSeq: m.uploadSeq || 0, faceBoxes: m.faceBoxes || [], primaryFaceBox: m.primaryFaceBox || null, missing: true };
              nextPhotos.push(ph);
              nextMap[ph.id] = ph;
            }
          }
          revokePhotoUrls(keptUrls);
          state.photos = nextPhotos;
          state.photoMap = nextMap;
          $('#modeCarousel').classList.toggle('act', state.mode === 'carousel');
          $('#modeMagazine').classList.toggle('act', state.mode === 'magazine');
          syncSelectOptions();
          renderThemes();
          updateRelinkBanner();
          refreshAll();
        } catch (err) {
          { const _el = document.querySelector('#saveStatus'); if (_el) _el.textContent = (L('Gagal membaca file proyek .json.', 'Failed to parse project .json file.')); }
        }
      });
    }
    if ($('#btnRelinkPhotos') && $('#relinkFolderInput')) {
      $('#btnRelinkPhotos').addEventListener('click', () => $('#relinkFolderInput').click());
      $('#relinkFolderInput').addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
        e.target.value = '';
        if (!files.length) return;
        const byName = new Map(files.map(f => [f.name.toLowerCase(), f]));
        let relinked = 0;
        for (const ph of state.photos) {
          if (!ph.missing && ph.img) continue;
          const file = byName.get(String(ph.name || '').toLowerCase());
          if (!file) continue;
          if (ph.url) { try { URL.revokeObjectURL(ph.url); } catch (_) {} }
          const url = URL.createObjectURL(file);
          const img = new Image();
          await new Promise(res => { img.onload = res; img.onerror = res; img.src = url; });
          ph.url = url;
          ph.img = img;
          ph.w = img.naturalWidth || ph.w || 1000;
          ph.h = img.naturalHeight || ph.h || 1000;
          ph.missing = false;
          state.photoMap[ph.id] = ph;
          if (DB) DB.saveMediaItem({ id: ph.id, kind: 'photo', name: ph.name, w: ph.w, h: ph.h, exifTs: ph.exifTs || 0, uploadSeq: ph.uploadSeq || 0, faceBoxes: ph.faceBoxes || [], primaryFaceBox: ph.primaryFaceBox || null, blob: file }).catch(() => {});
          relinked++;
        }
        updateRelinkBanner();
        if (relinked > 0) {
          refreshAll();
          triggerCanvasAnim('canvas-drop-spring');
        }
      });
    }
    if ($('#btnSaveDraftNow')) {
      $('#btnSaveDraftNow').addEventListener('click', async () => {
        if (!DB) return;
        const defName = ($('#inpTitle').value || state.brandTitle || 'Draft Studio').trim();
        const maxD = DB.MAX_DRAFTS || 20;
        const existingDrafts = await DB.listDrafts().catch(() => []);
        if (existingDrafts.length >= maxD) {
          const oldest = existingDrafts[existingDrafts.length - 1];
          const oldLabel = (oldest && oldest.name) ? oldest.name : 'draf tertua';
          if (!(await studioConfirm(L(`Batas maksimal ${maxD} draf tercapai. Menyimpan draf baru akan menghapus draf tertua ("${oldLabel}"). Lanjutkan?`, `Maximum of ${maxD} drafts reached. Saving a new draft will delete the oldest draft ("${oldLabel}"). Continue?`), { danger: true }))) return;
        }
        const name = await studioPrompt(L('Nama draf proyek:', 'Project draft name:'), defName);
        if (name === null) return;
        await DB.saveDraftSnapshot(name.trim() || defName, {
          mode: state.mode, presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm,
          themeId: state.themeId, textureId: state.textureId, frameId: state.frameId, fontId: state.fontId,
          fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          seriesId: state.seriesId, momentType: state.momentType, location: state.location,
          brandTitle: state.brandTitle, exportDpi: state.exportDpi, splitSpread: state.splitSpread, cropMarks: !!state.cropMarks,
          pages: state.pages, activePageIdx: state.activePageIdx
        });
        await renderDraftModal();
      });
    }
    return {
      scheduleAutoSave,
      flushAutoSave,
      getModeKey,
      openExportModal,
      updateRelinkBanner,
      revokePhotoUrls,
      isExporting: () => isExporting
    };
  }

  global.SmartLogStudioIO = { init };
})(window);