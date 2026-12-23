/**
 * SmartLogBgRemover (v5.5.7)
 * On-demand, non-destructive, full-resolution client-side background removal
 * for "Text Behind Subject" & "3D Cutout" layering in Studio Layout.
 * Supports model quality tier (fast/balanced/detail), alpha feathering, and
 * edge choke (halo removal) inspired by Photoshop "Select and Mask".
 */
(function (global) {
  'use strict';

  const MODEL_CDN = 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm';
  const MODEL_MAP = {
    fast: 'isnet_quint8',
    balanced: 'isnet_fp16',
    detail: 'isnet'
  };
  let _modPromise = null;
  let _modelReady = false;

  function isSupported() {
    return typeof WebAssembly !== 'undefined'
      && typeof HTMLCanvasElement !== 'undefined'
      && typeof Blob !== 'undefined';
  }

  function checkStatus() {
    return {
      supported: isSupported(),
      online: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
      ready: _modelReady,
      engine: 'imgly-wasm-ondemand',
      models: Object.keys(MODEL_MAP)
    };
  }

  /**
   * Pure alpha-channel choke/tightening helper (removes thin bright edge halos).
   * chokePx: 0..4 (0 = untouched). Shifts alpha ramp inward proportionally.
   */
  function refineAlphaData(rgba, chokePx) {
    const c = Math.max(0, Math.min(4, Number(chokePx) || 0));
    if (!c || !rgba || rgba.length < 4) return rgba;
    const low = c * 30;       // cut faint halo below this alpha (0..120)
    const span = Math.max(20, 255 - low);
    for (let i = 3; i < rgba.length; i += 4) {
      const a = rgba[i];
      if (a <= low) rgba[i] = 0;
      else if (a >= 250) rgba[i] = 255;
      else rgba[i] = Math.min(255, Math.round(((a - low) / span) * 255));
    }
    return rgba;
  }

  async function loadEngine() {
    if (_modPromise) return _modPromise;
    _modPromise = import(/* @vite-ignore */ MODEL_CDN)
      .then(mod => {
        const fn = mod.removeBackground || (mod.default && mod.default.removeBackground) || mod.default;
        if (typeof fn !== 'function') throw new Error('API removeBackground tidak ditemukan.');
        _modelReady = true;
        return fn;
      })
      .catch(err => {
        _modPromise = null;
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        throw new Error(
          offline
            ? 'Model AI belum tersimpan di cache browser. Hubungkan internet 1× untuk mengunduh model, atau gunakan "Impor Cutout PNG".'
            : 'Gagal memuat model AI hapus latar: ' + (err && err.message ? err.message : String(err))
        );
      });
    return _modPromise;
  }

  /**
   * Apply alpha mask from cutout blob onto original full-resolution image with optional
   * edge feather (0..4px blur on mask) and choke (0..4 halo trimming).
   */
  async function compositeFullRes(origImg, maskBlob, opts) {
    const W = origImg.naturalWidth || origImg.width || 0;
    const H = origImg.naturalHeight || origImg.height || 0;
    if (!W || !H) return maskBlob;

    const feather = Math.max(0, Math.min(4, Number(opts && opts.featherPx) || 0));
    const choke = Math.max(0, Math.min(4, Number(opts && opts.chokePx) || 0));

    const mUrl = URL.createObjectURL(maskBlob);
    try {
      const mImg = new Image();
      mImg.crossOrigin = 'anonymous';
      await new Promise((res, rej) => {
        mImg.onload = res;
        mImg.onerror = () => rej(new Error('Gagal membaca mask cutout.'));
        mImg.src = mUrl;
      });

      const out = document.createElement('canvas');
      out.width = W;
      out.height = H;
      const ctx = out.getContext('2d');

      if (feather > 0 && 'filter' in ctx) {
        ctx.filter = `blur(${(feather * 0.85).toFixed(2)}px)`;
      }
      ctx.drawImage(mImg, 0, 0, W, H);
      ctx.filter = 'none';

      if (choke > 0) {
        try {
          const id = ctx.getImageData(0, 0, W, H);
          refineAlphaData(id.data, choke);
          ctx.putImageData(id, 0, 0);
        } catch (_) {}
      }

      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(origImg, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';

      const fullBlob = await new Promise((res, rej) => {
        out.toBlob(b => b ? res(b) : rej(new Error('Gagal mengonversi PNG transparan.')), 'image/png');
      });
      out.width = 0; out.height = 0;
      return fullBlob;
    } finally {
      URL.revokeObjectURL(mUrl);
    }
  }

  /**
   * Non-destructive background removal: never mutates the source image or file.
   * opts: { quality: 'fast'|'balanced'|'detail', featherPx: 0..4, chokePx: 0..4 }
   */
  async function removeBgFromImage(photoEntry, onProgress, opts) {
    if (!isSupported()) {
      throw new Error('Browser ini tidak mendukung WebAssembly untuk hapus latar AI.');
    }
    if (!photoEntry || !photoEntry.url) {
      throw new Error('Pilih slot yang sudah terisi foto terlebih dahulu.');
    }
    const q = (opts && opts.quality) || 'balanced';
    const modelName = MODEL_MAP[q] || MODEL_MAP.balanced;

    if (typeof onProgress === 'function') onProgress({ stage: 'load', pct: 8, text: `Menyiapkan model (${q})...` });
    const removeBackground = await loadEngine();

    if (typeof onProgress === 'function') onProgress({ stage: 'infer', pct: 25, text: 'Mendeteksi siluet subjek...' });
    const maskBlob = await removeBackground(photoEntry.url, {
      model: modelName,
      output: { format: 'image/png', quality: 1 },
      progress: (key, cur, total) => {
        if (typeof onProgress === 'function' && total > 0) {
          const pct = Math.min(92, Math.max(25, Math.round(25 + (cur / total) * 65)));
          onProgress({ stage: key, pct, text: `Memproses (${pct}%)...` });
        }
      }
    });

    if (typeof onProgress === 'function') onProgress({ stage: 'compose', pct: 95, text: 'Menghaluskan tepi & resolusi penuh...' });
    let finalBlob = maskBlob;
    if (photoEntry.img && (photoEntry.img.naturalWidth || photoEntry.img.width)) {
      finalBlob = await compositeFullRes(photoEntry.img, maskBlob, opts);
    }

    const url = URL.createObjectURL(finalBlob);
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = () => {
        try { URL.revokeObjectURL(url); } catch (_) {}
        rej(new Error('Gagal memuat hasil cutout PNG.'));
      };
      img.src = url;
    });

    if (typeof onProgress === 'function') onProgress({ stage: 'done', pct: 100, text: 'Cutout siap!' });
    return {
      blob: finalBlob,
      url,
      img,
      model: modelName,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height
    };
  }

  async function importCutoutFile(file) {
    if (!file) throw new Error('File cutout tidak ditemukan.');
    const url = URL.createObjectURL(file);
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('File bukan gambar valid.')); };
      img.src = url;
    });
    return {
      blob: file,
      url,
      img,
      name: file.name || 'cutout.png',
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height
    };
  }

  global.SmartLogBgRemover = {
    MODEL_CDN,
    MODEL_MAP,
    isSupported,
    checkStatus,
    refineAlphaData,
    removeBgFromImage,
    importCutoutFile
  };
})(window);
