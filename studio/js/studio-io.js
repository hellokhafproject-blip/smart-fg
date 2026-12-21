(function (global) {
  'use strict';

  function init(ctx) {
    const {
      E, DB, $, L, ic, state,
      getActivePreset, drawPreview, renderStrip, refreshAll,
      triggerCanvasAnim, openRightTab, syncAllCustomSelects,
      syncSelectOptions, renderThemes, renderDraftModal
    } = ctx;

    // ==================== Sequential High-Res Export Engine ====================
    async function canvasToJpegBlobSafe(cv, quality = 0.93) {
      const blob = await new Promise(res => {
        try {
          if (typeof cv.toBlob === 'function') cv.toBlob(res, 'image/jpeg', quality);
          else res(null);
        } catch (_) { res(null); }
      });
      if (blob && typeof blob.arrayBuffer === 'function') {
        const buf = await blob.arrayBuffer();
        return { blob, bytes: new Uint8Array(buf) };
      }
      const dataUrl = cv.toDataURL('image/jpeg', quality);
      const b64 = String(dataUrl || '').split(',')[1] || '';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { blob: new Blob([bytes], { type: 'image/jpeg' }), bytes };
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

    function setExportModalMode(mode) {
      const isProof = mode === 'proof';
      if ($('#tabExpMaster')) {
        $('#tabExpMaster').classList.toggle('act', !isProof);
        $('#tabExpMaster').setAttribute('aria-selected', String(!isProof));
      }
      if ($('#tabExpProof')) {
        $('#tabExpProof').classList.toggle('act', isProof);
        $('#tabExpProof').setAttribute('aria-selected', String(isProof));
      }
      if ($('#expMasterPanel')) $('#expMasterPanel').style.display = isProof ? 'none' : 'block';
      if ($('#expProofPanel')) $('#expProofPanel').style.display = isProof ? 'flex' : 'none';
      if ($('#btnExportPsdQuick')) $('#btnExportPsdQuick').style.display = isProof ? 'none' : 'inline-flex';
      if ($('#btnRunUnifiedExport')) $('#btnRunUnifiedExport').style.display = isProof ? 'none' : 'inline-flex';
      if ($('#btnRunProofExport')) $('#btnRunProofExport').style.display = isProof ? 'inline-flex' : 'none';
      if (isProof) updateProofEstimate();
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
          pageNum: pgIndex + 1, totalPages: state.pages.length
        });
        drawProofOverlays(off, { ...proofOpts, pageNum: pgIndex + 1, totalPages: state.pages.length });
        const { blob, bytes } = await canvasToJpegBlobSafe(off, 0.74);
        return { bytes, w: off.width, h: off.height, blob };
      } finally {
        off.width = 0; off.height = 0;
      }
    }

    async function renderPageToJpegBytes(pgIndex, scaleFactor = 1) {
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
        const { blob, bytes } = await canvasToJpegBlobSafe(off, 0.93);
        return { bytes, w: off.width, h: off.height, blob };
      } finally {
        off.width = 0; off.height = 0;
      }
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
    window.addEventListener('beforeunload', (e) => {
      if (isExporting) {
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

    async function renderPageToSplitJpegBytes(pgIndex, scaleFactor = 1) {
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
            const { blob, bytes } = await canvasToJpegBlobSafe(half, 0.93);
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
      if ($('#chkModalGuides')) $('#chkModalGuides').checked = !!state.showGuides;
      const pfBox = $('#exportPreFlightBox');
      if (pfBox) {
        const warns = E.runPreFlight(state.pages, getActivePreset(), state.photoMap);
        const flat = [];
        warns.forEach(w => {
          if (Array.isArray(w.items)) w.items.forEach(it => flat.push(it));
        });
        if (flat.length) {
          pfBox.className = 'pf-jump-wrap';
          pfBox.style.display = 'flex';
          const pgLbl = state.mode === 'carousel' ? 'Slide' : 'Spread';
          pfBox.innerHTML =
            `<div class="pf-jump-title">${ic('alert', 13)} ${L('Klik item untuk langsung perbaiki:', 'Click an item to jump & fix:')}</div>` +
            `<div class="pf-jump-list">` +
            flat.map(it => {
              const tag = it.type === 'empty'
                ? L('Kosong', 'Empty')
                : `${it.dpi || '?'} DPI`;
              return `<button type="button" class="pf-jump-chip" data-pfpage="${it.pageIdx}" data-pfslot="${it.slotIdx}">${pgLbl} ${it.pageIdx + 1} · Slot ${it.slotIdx + 1} (${tag})</button>`;
            }).join('') +
            `</div>`;
        } else {
          pfBox.style.display = 'none';
          pfBox.innerHTML = '';
        }
      }
      if ($('#inpProofWatermark') && !$('#inpProofWatermark').value.trim()) {
        const b = String(state.brandTitle || 'Smart Log').trim();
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
        if (Number.isNaN(pIdx) || Number.isNaN(sIdx)) return;
        const prevPg = state.activePageIdx;
      if (state.multiSelectUids) state.multiSelectUids.clear();
        state.activePageIdx = Math.max(0, Math.min(state.pages.length - 1, pIdx));
        state.activeSlotIdx = Math.max(0, sIdx);
        state.selectedLayerUid = 'slot:' + state.activeSlotIdx;
        $('#exportSettingsModal').classList.remove('open');
        refreshAll(true);
        if (state.activePageIdx !== prevPg) triggerCanvasAnim(state.activePageIdx > prevPg ? 'pg-anim-next' : 'pg-anim-prev');
        document.querySelector('.ws').classList.remove('hide-right');
        openRightTab('slot');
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
        setBusy(true, L('Mempersiapkan ekspor...', 'Preparing export...'));
        try {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          if (typeof E.ensureAssetsForPages === 'function') {
            const targetPages = (fmt === 'jpg' || fmt === 'psd') ? [state.pages[state.activePageIdx]] : state.pages;
            await E.ensureAssetsForPages(targetPages, { textureId: state.textureId, frameId: state.frameId });
          }
          if (fmt === 'jpg') {
            const pNum = state.activePageIdx + 1;
            if (doSplit) {
              const [left, right] = await renderPageToSplitJpegBytes(state.activePageIdx, scale);
              downloadBlob(left.blob, `smartlog-magazine-page-${pNum}L-${dpiTag}.jpg`);
              await ensureFontsAndBreath(240);
              downloadBlob(right.blob, `smartlog-magazine-page-${pNum}R-${dpiTag}.jpg`);
            } else {
              const { blob } = await renderPageToJpegBytes(state.activePageIdx, scale);
              downloadBlob(blob, `smartlog-${state.mode}-page-${pNum}-${dpiTag}.jpg`);
            }
          } else if (fmt === 'zip') {
            const entries = [];
            for (let i = 0; i < state.pages.length; i++) {
              $('#exportProgress').textContent = `${L('Merender','Rendering')} ${i + 1}/${state.pages.length} (${state.exportDpi} DPI)...`;
              if (doSplit) {
                const [left, right] = await renderPageToSplitJpegBytes(i, scale);
                const pTag = String(i + 1).padStart(2, '0');
                entries.push({ name: `page-${pTag}-L.jpg`, data: left.bytes });
                entries.push({ name: `page-${pTag}-R.jpg`, data: right.bytes });
              } else {
                const { bytes } = await renderPageToJpegBytes(i, scale);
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
                const [left, right] = await renderPageToSplitJpegBytes(i, scale);
                jpegPages.push(left, right);
              } else {
                jpegPages.push(await renderPageToJpegBytes(i, scale));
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
    if ($('#tabExpMaster')) $('#tabExpMaster').addEventListener('click', () => setExportModalMode('master'));
    if ($('#tabExpProof')) $('#tabExpProof').addEventListener('click', () => setExportModalMode('proof'));
    if ($('#btnRunProofExport')) {
      $('#btnRunProofExport').addEventListener('click', async () => {
        const clientName = ($('#inpProofClient')?.value || '').trim();
        const wmText = ($('#inpProofWatermark')?.value || `DRAFT REVIEW · ${state.brandTitle || 'Smart Log'}`).trim();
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
            `Terima kasih — ${state.brandTitle || 'Smart Log'}`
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


    let autoSaveTimer = null;
    function scheduleAutoSave() {
      if (ctx.isHydrating || !DB) return;
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(async () => {
        try {
          await DB.saveProjectState({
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
            pages: state.pages,
            activePageIdx: state.activePageIdx
          });
          const lbl = $('#saveStatus');
          if (lbl) lbl.textContent = L('Tersimpan otomatis', 'Auto-saved');
        } catch (err) {
          const lbl = $('#saveStatus');
          if (lbl) lbl.textContent = L('Gagal menyimpan (cek penyimpanan)', 'Save failed (check storage)');
          console.warn('Auto-save failed:', err);
        }
      }, 450);
    }


    if ($('#btnExportProjectJson')) {
      $('#btnExportProjectJson').addEventListener('click', () => {
        const payload = {
          version: '5.2.11',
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
          autoTheme: state.autoTheme,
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
          state.autoTheme = !!data.autoTheme;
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
          alert(L('Gagal membaca file proyek .json.', 'Failed to parse project .json file.'));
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
        const name = prompt(L('Nama draf proyek:', 'Project draft name:'), defName);
        if (name === null) return;
        await DB.saveDraftSnapshot(name.trim() || defName, {
          mode: state.mode, presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm,
          themeId: state.themeId, textureId: state.textureId, frameId: state.frameId, fontId: state.fontId,
          fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          seriesId: state.seriesId, momentType: state.momentType, location: state.location,
          brandTitle: state.brandTitle, exportDpi: state.exportDpi, splitSpread: state.splitSpread,
          pages: state.pages, activePageIdx: state.activePageIdx
        });
        await renderDraftModal();
      });
    }
    return {
      scheduleAutoSave,
      openExportModal,
      updateRelinkBanner,
      revokePhotoUrls
    };
  }

  global.SmartLogStudioIO = { init };
})(window);