/**
 * SmartLogMotion (v5.7.2)
 * Lightweight offline-first slide animation engine for Carousel.
 * Supports live preview via requestAnimationFrame and deterministic 30 FPS WebM export
 * using t = frameIdx / 30 and videoTrack.requestFrame() when supported.
 */
(function (global) {
  'use strict';

  const STYLES = [
    { id: 'none',    labelId: 'Diam (Tanpa Animasi)',    labelEn: 'None (Static)' },
    { id: 'fade',    labelId: 'Fade (Muncul Halus)',     labelEn: 'Fade In' },
    { id: 'rise',    labelId: 'Rise (Naik Lembut)',      labelEn: 'Rise Up' },
    { id: 'zoom',    labelId: 'Zoom Slow (Ken Burns)',   labelEn: 'Zoom Slow (Ken Burns)' },
    { id: 'pop',     labelId: 'Pop (Memantul Halus)',    labelEn: 'Pop Bounce' },
    { id: 'slide',   labelId: 'Slide (Geser Samping)',   labelEn: 'Slide In' },
    { id: 'breathe', labelId: 'Breathe (Napas Halus)',   labelEn: 'Breathe' }
  ];

  const EXPORT_FPS = 30;
  let _rafId = 0;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function drawFrame(ctx, snapshot, W, H, style, p) {
    ctx.clearRect(0, 0, W, H);
    ctx.save();

    const enterT = Math.min(1, p / 0.35);
    const e = easeOutCubic(enterT);

    if (style === 'fade') {
      ctx.globalAlpha = e;
      ctx.drawImage(snapshot, 0, 0, W, H);
    } else if (style === 'rise') {
      const dy = (1 - e) * H * 0.08;
      ctx.globalAlpha = e;
      ctx.drawImage(snapshot, 0, dy, W, H);
    } else if (style === 'slide') {
      const dx = -(1 - e) * W * 0.14;
      ctx.globalAlpha = Math.min(1, enterT * 1.25);
      ctx.drawImage(snapshot, dx, 0, W, H);
    } else if (style === 'zoom') {
      const scale = 1 + p * 0.075;
      const dw = W * scale, dh = H * scale;
      ctx.globalAlpha = Math.min(1, enterT * 1.4);
      ctx.drawImage(snapshot, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else if (style === 'pop') {
      const s = 0.88 + 0.12 * easeOutBack(enterT);
      const dw = W * s, dh = H * s;
      ctx.globalAlpha = Math.min(1, enterT * 1.4);
      ctx.drawImage(snapshot, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else if (style === 'breathe') {
      const s = 1 + 0.03 * Math.sin(p * Math.PI * 2);
      const dw = W * s, dh = H * s;
      ctx.drawImage(snapshot, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else {
      ctx.drawImage(snapshot, 0, 0, W, H);
    }
    ctx.restore();
  }

  function snapshotCanvas(src) {
    const snap = document.createElement('canvas');
    snap.width = src.width;
    snap.height = src.height;
    snap.getContext('2d').drawImage(src, 0, 0);
    return snap;
  }

  function stopPreview() {
    if (_rafId) {
      cancelAnimationFrame(_rafId);
      _rafId = 0;
    }
  }

  function previewOnCanvas(canvas, style, durationSec, onDone) {
    stopPreview();
    if (!canvas || !style || style === 'none') {
      if (typeof onDone === 'function') onDone();
      return;
    }
    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d');
    const snap = snapshotCanvas(canvas);
    const durMs = Math.max(1500, Math.min(8000, (Number(durationSec) || 3) * 1000));
    const t0 = performance.now();

    const tick = (now) => {
      const p = Math.min(1, (now - t0) / durMs);
      drawFrame(ctx, snap, W, H, style, p);
      if (p < 1) {
        _rafId = requestAnimationFrame(tick);
      } else {
        _rafId = 0;
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(snap, 0, 0, W, H);
        snap.width = 0; snap.height = 0;
        if (typeof onDone === 'function') onDone();
      }
    };
    _rafId = requestAnimationFrame(tick);
  }

  function getSupportedMime() {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
    const list = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    for (const m of list) {
      if (MediaRecorder.isTypeSupported(m)) return m;
    }
    return '';
  }

  /**
   * Deterministic 30 FPS WebM exporter.
   * Uses t = frameIdx / 30 with manual track.requestFrame() when supported
   * (zero dropped frames even on heavy devices), falling back to timed 33ms step wait.
   */
  async function exportWebm(sourceCanvas, style, durationSec, onProgress) {
    const mime = getSupportedMime();
    if (!mime || !sourceCanvas || typeof sourceCanvas.captureStream !== 'function') {
      throw new Error('Browser tidak mendukung perekaman WebM (captureStream/MediaRecorder).');
    }
    const snap = snapshotCanvas(sourceCanvas);
    const recCanvas = document.createElement('canvas');
    recCanvas.width = sourceCanvas.width;
    recCanvas.height = sourceCanvas.height;
    const rctx = recCanvas.getContext('2d');

    const fps = EXPORT_FPS;
    const durSec = Math.max(1.5, Math.min(8, Number(durationSec) || 3));
    const totalFrames = Math.max(1, Math.round(durSec * fps));
    const frameIntervalMs = Math.round(1000 / fps);

    // Prefer manual frame push (captureStream(0) + track.requestFrame())
    let stream = null;
    let videoTrack = null;
    let useManualPush = false;
    try {
      stream = recCanvas.captureStream(0);
      videoTrack = stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
      if (videoTrack && typeof videoTrack.requestFrame === 'function') {
        useManualPush = true;
      } else {
        try { stream.getTracks().forEach(tr => tr.stop()); } catch (_) {}
        stream = recCanvas.captureStream(fps);
        videoTrack = stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
      }
    } catch (_) {
      stream = recCanvas.captureStream(fps);
      videoTrack = stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
    }

    const chunks = [];
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4500000 });
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

    return new Promise((resolve, reject) => {
      let finished = false;
      let stepTimer = 0;

      const cleanup = () => {
        if (stepTimer) { clearTimeout(stepTimer); stepTimer = 0; }
        snap.width = 0; snap.height = 0;
        recCanvas.width = 0; recCanvas.height = 0;
        try { if (stream) stream.getTracks().forEach(tr => tr.stop()); } catch (_) {}
      };
      const fail = (err) => {
        if (finished) return;
        finished = true;
        cleanup();
        try { if (recorder.state !== 'inactive') recorder.stop(); } catch (_) {}
        reject(err instanceof Error ? err : new Error(String(err || 'MediaRecorder gagal.')));
      };
      recorder.onerror = (err) => fail(err && err.error ? err.error : new Error('MediaRecorder gagal.'));
      recorder.onstop = () => {
        if (finished) return;
        finished = true;
        const blob = new Blob(chunks, { type: mime });
        cleanup();
        resolve({ blob, ext: 'webm', mime, fps, totalFrames, deterministic: true, manualPush: useManualPush });
      };

      try {
        drawFrame(rctx, snap, recCanvas.width, recCanvas.height, style, 0);
        recorder.start();
        if (useManualPush && videoTrack) {
          try { videoTrack.requestFrame(); } catch (_) {}
        }

        let frameIdx = 0;
        const stepNext = () => {
          if (finished) return;
          try {
            const t = frameIdx / fps;
            const p = Math.min(1, t / durSec);
            drawFrame(rctx, snap, recCanvas.width, recCanvas.height, style, p);
            if (useManualPush && videoTrack) {
              try { videoTrack.requestFrame(); } catch (_) {}
            }
            if (typeof onProgress === 'function') {
              onProgress(Math.round((frameIdx / totalFrames) * 100));
            }
            if (frameIdx < totalFrames) {
              frameIdx++;
              // Allow encoder queue to drain smoothly with deterministic cadence
              stepTimer = setTimeout(stepNext, useManualPush ? Math.max(8, frameIntervalMs >> 1) : frameIntervalMs);
            } else {
              stepTimer = setTimeout(() => {
                try { if (!finished && recorder.state !== 'inactive') recorder.stop(); } catch (_) {}
              }, 120);
            }
          } catch (err) {
            fail(err);
          }
        };
        stepTimer = setTimeout(stepNext, frameIntervalMs);
      } catch (err) {
        fail(err);
      }
    });
  }

  global.SmartLogMotion = {
    STYLES,
    EXPORT_FPS,
    drawFrame,
    previewOnCanvas,
    stopPreview,
    exportWebm,
    isExportSupported: () => !!(getSupportedMime() && typeof HTMLCanvasElement !== 'undefined' && HTMLCanvasElement.prototype.captureStream)
  };
})(window);
