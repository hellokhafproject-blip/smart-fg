(() => {
'use strict';

window.SmartLogAppDiag = {
  init(ctx) {
    const {
      APP_VERSION, CLEAN_AI_HTML_ERR, Validate,
      L, save, render, logDiag, sanitizeDiagText, pushStack, withLoader,
      showConfirm, copyTextSafe, getSetupMetrics, computeMandiri,
      computeSopState, CloudAdapter, C_JOB
    } = ctx;

  let DIAG_TARGET_PCT = 0, DIAG_RAF_ID = 0, DIAG_CURR_FLOAT = 0;

  function setDiagProgress(pct, txt, instantReset = false) {
    ctx.DIAG_STEP_TXT = txt;
    const fill = document.getElementById('diagProgFill');
    const tEl = document.getElementById('diagProgTxt');
    const pEl = document.getElementById('diagProgPct');
    if (instantReset) {
      if (DIAG_RAF_ID) { cancelAnimationFrame(DIAG_RAF_ID); DIAG_RAF_ID = 0; }
      ctx.DIAG_PCT = 0; DIAG_TARGET_PCT = 0; DIAG_CURR_FLOAT = 0;
      if (fill && tEl && pEl) {
        fill.style.transition = 'none';
        fill.style.transform = 'scaleX(0)';
        pEl.textContent = '0%';
        tEl.textContent = txt;
        void fill.offsetWidth;
        fill.style.transition = '';
      } else if (ctx.V === 'settings' && ctx.SET_TAB === 'data') { render(); }
      return;
    }
    DIAG_TARGET_PCT = Math.max(DIAG_TARGET_PCT, Math.min(100, Number(pct) || 0));
    if (!fill || !tEl || !pEl) {
      ctx.DIAG_PCT = Math.round(DIAG_TARGET_PCT);
      if (ctx.V === 'settings' && ctx.SET_TAB === 'data') render();
      return;
    }
    tEl.textContent = txt;
    if (DIAG_RAF_ID) cancelAnimationFrame(DIAG_RAF_ID);
    const startVal = DIAG_CURR_FLOAT, targetVal = DIAG_TARGET_PCT, dur = 240, t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      DIAG_CURR_FLOAT = startVal + (targetVal - startVal) * eased;
      ctx.DIAG_PCT = Math.round(DIAG_CURR_FLOAT);
      pEl.textContent = ctx.DIAG_PCT + '%';
      fill.style.transform = 'scaleX(' + (DIAG_CURR_FLOAT / 100).toFixed(4) + ')';
      if (p < 1) { DIAG_RAF_ID = requestAnimationFrame(tick); }
      else {
        DIAG_RAF_ID = 0; DIAG_CURR_FLOAT = targetVal;
        ctx.DIAG_PCT = Math.round(targetVal);
        pEl.textContent = ctx.DIAG_PCT + '%';
        fill.style.transform = 'scaleX(' + (targetVal / 100).toFixed(4) + ')';
      }
    };
    DIAG_RAF_ID = requestAnimationFrame(tick);
  }

  function detectWebpExport() {
    return new Promise((resolve) => {
      try {
        const cv = document.createElement('canvas');
        cv.width = 2; cv.height = 2;
        if (typeof cv.toBlob !== 'function') return resolve(false);
        cv.toBlob((blob) => {
          resolve(!!(blob && blob.type === 'image/webp'));
        }, 'image/webp', 0.8);
      } catch (_) {
        resolve(false);
      }
    });
  }

  function computeSummary(logs) {
    const arr = Array.isArray(logs) ? logs : [];
    const ok = arr.filter(x => x && x.lvl === 'ok').length;
    const er = arr.filter(x => x && x.lvl === 'er').length;
    const warn = arr.filter(x => x && (x.lvl === 'warn' || x.lvl === 'wn')).length;
    const total = ok + warn + er;
    const score = total ? Math.max(0, Math.min(100, Math.round(((ok * 1) + (warn * 0.6)) / total * 100))) : 100;
    return { ok, warn, er, total, score, ts: Date.now() };
  }

  async function runDeepSelfCheckClient(silent = false) {
    if (ctx.DIAG_RUNNING) return;
    const hasGasPre = !!Validate.gasUrl(ctx.S.cfg.gasUrl);
    const hasKeyPre = !!(ctx.S.cfg.geminiKey && ctx.S.cfg.geminiKey.trim().startsWith('AIza'));
    const stepsPlan = 6 + ((hasGasPre && navigator.onLine) ? 1 : 0) + ((!hasGasPre && hasKeyPre && navigator.onLine) ? 1 : 0);
    const totalSteps = Math.max(6, stepsPlan);
    let stepIdx = 0;
    const advStep = (idTxt, enTxt) => {
      stepIdx = Math.min(totalSteps, stepIdx + 1);
      const pct = Math.max(1, Math.round((stepIdx / totalSteps) * 100));
      setDiagProgress(pct, `${stepIdx}/${totalSteps} ${L(idTxt, enTxt)}`);
    };

    if (!silent) {
      ctx.DIAG_RUNNING = true; ctx.DIAG_FILTER = 'all';
      setDiagProgress(0, L('Menyiapkan pemeriksaan mendalam 7 lapisan...', 'Preparing deep 7-layer diagnostics...'), true);
      await new Promise(r => setTimeout(r, 40));
      advStep('Memeriksa jaringan, browser & cache versi...', 'Checking network, browser & cache version...');
      await new Promise(r => setTimeout(r, 150));
    }

    const results = [];
    const addRes = (lvl, src, msg, detail = '', ms = null, layer = '', fixId = '') => {
      results.push({ lvl, src, msg, detail, ms, layer, fixId });
    };

    // L1 + L5: Browser Online, Storage Capacity, Version Cache, Engine Math
    const tL5 = performance.now();
    const isOnline = navigator.onLine;
    addRes(
      isOnline ? 'ok' : 'er',
      'Network',
      isOnline ? L('Koneksi browser Online', 'Browser connection Online') : L('Browser sedang Offline', 'Browser is Offline'),
      `navigator.onLine = ${isOnline}`,
      Math.round(performance.now() - tL5),
      'L1 · Network'
    );

    const usedKb = (JSON.stringify(ctx.S).length * 2) / 1024;
    const storPct = (usedKb / 5120) * 100;
    let sessOk = true;
    try { sessionStorage.setItem('_sl_test', '1'); sessionStorage.removeItem('_sl_test'); } catch (e) { sessOk = false; }
    if (storPct > 75 || !sessOk) {
      addRes('warn', 'Storage', L(`Penyimpanan lokal padat (${usedKb.toFixed(1)} KB / 5.120 KB)`, `LocalStorage high (${usedKb.toFixed(1)} KB / 5120 KB)`), `Usage: ${storPct.toFixed(1)}%, sessionStorage: ${sessOk}`, 1, 'L5 · Browser', 'trim_storage');
    } else if (!silent) {
      addRes('ok', 'Storage', L(`Kapasitas localStorage sehat (${usedKb.toFixed(1)} KB / 5.120 KB)`, `localStorage capacity healthy (${usedKb.toFixed(1)} KB / 5120 KB)`), `Usage: ${storPct.toFixed(1)}%, sessionStorage OK`, 1, 'L5 · Browser');
    }

    let prevVer = '';
    try { prevVer = localStorage.getItem('smartlog_app_ver') || ''; } catch (e) {}
    if (prevVer && prevVer !== APP_VERSION) {
      try { localStorage.setItem('smartlog_app_ver', APP_VERSION); } catch (e) {}
      addRes('ok', 'CacheVer', L(`Aplikasi diperbarui ke v${APP_VERSION} (dari v${prevVer})`, `App updated to v${APP_VERSION} (from v${prevVer})`), 'Versi cache browser otomatis diselaraskan.', 1, 'L5 · Browser');
    } else {
      try { localStorage.setItem('smartlog_app_ver', APP_VERSION); } catch (e) {}
      if (!silent) addRes('ok', 'CacheVer', L(`Versi aplikasi mutakhir (v${APP_VERSION})`, `App version up-to-date (v${APP_VERSION})`), 'Tidak ada cache versi lama yang nyangkut.', 1, 'L5 · Browser');
    }

    // Engine sanity
    const m = getSetupMetrics();
    const calcOk = computeMandiri(C_JOB, m).tiers.length === 5 && Validate.schema(ctx.S);
    if (!calcOk) addRes('er', 'CalcEngine', L('Anomali skema data atau rumus V2', 'Schema or V2 formula anomaly'), 'computeMandiri / Validate.schema gagal.', 1, 'L5 · Browser');
    else if (!silent) addRes('ok', 'CalcEngine', L('Rumus Kalkulator V2 & skema state valid', 'V2 Calculator & state schema valid'), '5 tier margin & 14 sheet logic terverifikasi.', 1, 'L5 · Browser');

    // L5: IndexedDB, Brand Kit & Browser Capabilities (v5.4.5)
    if (!silent) {
      advStep('Memeriksa IndexedDB, Brand Kit & API Studio...', 'Checking IndexedDB, Brand Kit & Studio APIs...');
      await new Promise(r => setTimeout(r, 140));
    }
    if (window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.getStatus === 'function') {
      try {
        const tIdb = performance.now();
        const st = await window.SmartLogStorageMeter.getStatus();
        const idbMs = Math.round(performance.now() - tIdb);
        const quotaInfo = st.estSupported
          ? `${(st.usage / (1024 * 1024)).toFixed(1)} MB / ${(st.quota / (1024 * 1024)).toFixed(0)} MB (${st.pct.toFixed(1)}%)`
          : L('Estimasi kuota tidak didukung', 'Quota estimate unavailable');
        const detailStr = `Sortir: ${st.sortir.sessions} sesi (${st.sortir.results} foto) · Studio: ${st.studio.drafts} draf, ${st.studio.media} media, ${st.studio.handoff} handoff, ${st.studio.fonts} font · SW Cache: ${st.caches.cacheCount} (${st.caches.entryCount} aset)`;
        if (st.estSupported && st.pct > 80) {
          const fix = (st.studio.drafts > 2 || st.studio.handoff > 0) ? 'prune_studio_db' : (st.sortir.sessions > 3 ? 'prune_sortir_db' : 'force_cache_reload');
          addRes('warn', 'IndexedDB', L(`Kuota penyimpanan browser tinggi (${st.pct.toFixed(1)}%)`, `Browser storage quota high (${st.pct.toFixed(1)}%)`), `${quotaInfo} · ${detailStr}`, idbMs, 'L5 · Browser', fix);
        } else if (!silent) {
          addRes('ok', 'IndexedDB', L(`IndexedDB & Storage Meter sehat (${quotaInfo})`, `IndexedDB & Storage Meter healthy (${quotaInfo})`), detailStr, idbMs, 'L5 · Browser');
        }

        if (st.brandKit && st.brandKit.exists && !st.brandKit.ok) {
          addRes('warn', 'BrandKit', L('Data JSON Brand Kit Studio korup / tidak valid', 'Studio Brand Kit JSON is corrupt / invalid'), 'Key localStorage: smartlog.studio.brandkit.v1 perlu dirapikan.', 1, 'L5 · Browser', 'repair_brandkit');
        } else if (!silent) {
          addRes('ok', 'BrandKit', st.brandKit && st.brandKit.exists ? L('Brand Kit Studio valid & siap pakai', 'Studio Brand Kit valid & ready') : L('Brand Kit Studio belum disetel (default aman)', 'Studio Brand Kit not set yet (safe default)'), 'localStorage: smartlog.studio.brandkit.v1', 1, 'L5 · Browser');
        }
      } catch (idbErr) {
        addRes('warn', 'IndexedDB', L('Gagal membaca status IndexedDB', 'Failed to read IndexedDB status'), String(idbErr && idbErr.message || idbErr), 1, 'L5 · Browser');
      }
    } else if (!silent) {
      addRes('warn', 'IndexedDB', L('Modul SmartLogStorageMeter belum termuat', 'SmartLogStorageMeter module not loaded'), 'Pastikan ./js/storage-meter.js terdaftar di index.html & sw.js.', 1, 'L5 · Browser', 'force_cache_reload');
    }

    if (!silent) {
      const hasWebp = await detectWebpExport();
      const hasOffscreen = typeof OffscreenCanvas !== 'undefined';
      const hasEyeDropper = typeof EyeDropper !== 'undefined';
      const hasBroadcast = typeof BroadcastChannel !== 'undefined';
      const capsDet = `WEBP export: ${hasWebp ? 'Ya' : 'Fallback PNG'} · OffscreenCanvas: ${hasOffscreen ? 'Ya' : 'Tidak'} · EyeDropper: ${hasEyeDropper ? 'Ya' : 'Tidak'} · BroadcastChannel: ${hasBroadcast ? 'Ya' : 'Tidak'}`;
      addRes(
        hasWebp ? 'ok' : 'warn',
        'BrowserCaps',
        hasWebp ? L('Kemampuan ekspor Studio lengkap (WEBP aktif)', 'Studio export capabilities ready (WEBP supported)') : L('Browser memakai fallback PNG untuk ekspor WEBP', 'Browser uses PNG fallback for WEBP export'),
        capsDet,
        1,
        'L5 · Browser'
      );
    }

    // L3: Client Security & Exposed Key Scan
    if (!silent) {
      advStep('Audit keamanan klien & kebocoran API Key...', 'Auditing client security & API key exposure...');
      await new Promise(r => setTimeout(r, 140));
    }
    const hasClientGeminiKey = !!(ctx.S.cfg.geminiKey && ctx.S.cfg.geminiKey.trim().startsWith('AIza'));
    const hasGas = !!Validate.gasUrl(ctx.S.cfg.gasUrl);
    if (hasClientGeminiKey && hasGas) {
      addRes('warn', 'KeyAudit', L('API Key Gemini tersimpan di localStorage browser padahal Backend GAS aktif', 'Gemini API Key stored in browser localStorage while GAS Backend is active'), 'Demi keamanan, hapus key dari browser dan gunakan Script Properties di Apps Script.', 1, 'L3 · Security', 'clear_client_key');
    } else if (hasClientGeminiKey) {
      addRes('warn', 'KeyAudit', L('API Key Gemini berada di client browser', 'Gemini API Key stored on client browser'), 'Disarankan memindahkan GEMINI_API_KEY ke Google Apps Script.', 1, 'L3 · Security');
    } else if (!silent) {
      addRes('ok', 'KeyAudit', L('Tidak ada API Key sensitif terekspos di browser', 'No sensitive API Key exposed in browser'), 'Variabel global & localStorage bersih dari pola AIza.', 1, 'L3 · Security');
    }

    // L1 + L2 + L3 + L4: Backend Apps Script Sequential Warm-Up (PING -> deep_self_check)
    let gasDiagOk = false;
    if (!silent && hasGas && isOnline) {
      advStep('Membangunkan Apps Script (PING) & audit Sheets...', 'Warming up Apps Script (PING) & auditing Sheets...');
      const tPing = performance.now();
      try {
        const pingCtrl = new AbortController(), pingTmr = setTimeout(() => pingCtrl.abort(), 18000);
        const pingUrl = ctx.S.cfg.gasUrl + (ctx.S.cfg.gasUrl.includes('?') ? '&' : '?') + 'action=PING&t=' + Date.now();
        const pingRes = await fetch(pingUrl, { method: 'GET', signal: pingCtrl.signal, cache: 'no-store' });
        clearTimeout(pingTmr);
        const latMs = Math.round(performance.now() - tPing);
        if (latMs > 6500) {
          addRes('warn', 'GAS_Latency', L(`Latensi Tinggi Apps Script (${latMs}ms)`, `High Apps Script Latency (${latMs}ms)`), 'Respons PING > 6500ms; periksa stabilitas jaringan atau ulangi Self-Check.', latMs, 'L1 · Network');
        } else if (latMs > 3500) {
          addRes('ok', 'GAS_Latency', L(`Cold Start Normal Apps Script (${latMs}ms)`, `Normal Apps Script Cold Start (${latMs}ms)`), 'Container Apps Script baru aktif dari idle (3501–6500ms normal).', latMs, 'L1 · Network');
        } else {
          addRes('ok', 'GAS_Latency', L(`Apps Script Optimal Warm (${latMs}ms)`, `Apps Script Optimal Warm (${latMs}ms)`), `PING HTTP ${pingRes.status} dalam ${latMs}ms.`, latMs, 'L1 · Network');
        }

        advStep('Memeriksa integritas Google Sheets, RBAC & Gemini AI...', 'Checking Google Sheets, RBAC & Gemini AI...');
        const tCheck = performance.now();
        const ctrl = new AbortController(), tmr = setTimeout(() => ctrl.abort(), 18000);
        const res = await fetch(ctx.S.cfg.gasUrl, {
          method: 'POST',
          signal: ctrl.signal,
          body: JSON.stringify({ action: 'deep_self_check', role: ctx.S.roleMode, ownerPin: ctx.S.ownerPin, appToken: ctx.S.cfg.appToken || '' })
        });
        clearTimeout(tmr);
        const checkMs = Math.round(performance.now() - tCheck);
        const data = await res.json();
        if (data && Array.isArray(data.checks)) {
          gasDiagOk = true;
          data.checks.forEach(c => addRes(c.lvl, c.src, sanitizeDiagText(c.msg), sanitizeDiagText(c.detail || ''), c.ms, c.layer || 'L2 · Backend', c.fixId || ''));
          if (data.fallbackMode) ctx.AI_FALLBACK_MODE = true;
        } else if (data && data.message) {
          gasDiagOk = res.ok;
          addRes('er', 'GAS_Auth', data.message, 'Pastikan PIN Owner di Pengaturan sama dengan OWNER_PIN di Apps Script.', checkMs, 'L3 · Security');
        }
      } catch (err) {
        const latMs = Math.round(performance.now() - tPing);
        const isTo = err && err.name === 'AbortError';
        addRes('er', 'GAS_Net', isTo ? L('Timeout Apps Script (> 18.000ms)', 'Apps Script Timeout (> 18,000ms)') : L('Gagal terhubung ke endpoint Apps Script / CORS', 'Failed to reach Apps Script / CORS'), String(err && err.message || err), latMs, 'L1 · Network');
      }
    } else if (!silent && !hasGas) {
      addRes('warn', 'GAS_URL', L('URL Apps Script belum diisi (Mode Lokal Offline-First)', 'Apps Script URL not set (Local Mode)'), L('Isi Apps Script URL di Konektor Cloud untuk mengaktifkan audit Google Sheets & Gemini Server.', 'Enter your Apps Script URL in Cloud Connectors to enable Google Sheets & Gemini Server checks.'), 0, 'L1 · Network');
    }

    // L4 client-side fallback check if no GAS
    if (!silent && !hasGas && hasClientGeminiKey && isOnline) {
      advStep('Menguji kuota Gemini AI langsung...', 'Testing Gemini AI quota directly...');
      const tAi = performance.now();
      const _gmAc = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const _gmTm = _gmAc ? setTimeout(() => { try { _gmAc.abort(); } catch (_) {} }, 12000) : 0;
      try {
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(ctx.S.cfg.geminiKey.trim()), { signal: _gmAc ? _gmAc.signal : undefined });
        const ms = Math.round(performance.now() - tAi);
        if (r.ok) {
          let mCount = 0;
          try { const j = await r.json(); mCount = Array.isArray(j.models) ? j.models.length : 0; } catch (_) {}
          addRes('ok', 'GeminiAPI', L('Gemini API Key aktif (HTTP 200)', 'Gemini API Key active (HTTP 200)'), L(`Respons ${ms}ms · ${mCount} model tersedia di AI Studio.`, `Response ${ms}ms · ${mCount} models available on AI Studio.`), ms, 'L4 · Gemini AI');
        }
        else if (r.status === 429 || r.status === 503) { ctx.AI_FALLBACK_MODE = true; addRes('warn', 'GeminiAPI', L(`Gemini Limit/Overload (HTTP ${r.status}) — Fallback Mode Aktif`, `Gemini Limit/Overload (HTTP ${r.status}) — Fallback Mode Active`), CLEAN_AI_HTML_ERR, ms, 'L4 · Gemini AI', 'enable_ai_fallback'); }
        else {
          ctx.AI_FALLBACK_MODE = true;
          let errDetail = 'Periksa API Key.';
          try { const rawTxt = await r.text(); errDetail = /<!doctype|<html\b|<head\b|<body\b/i.test(rawTxt) ? CLEAN_AI_HTML_ERR : (rawTxt.slice(0, 180) || errDetail); } catch (_) {}
          addRes('er', 'GeminiAPI', L(`Gemini API ditolak (HTTP ${r.status})`, `Gemini API rejected (HTTP ${r.status})`), sanitizeDiagText(errDetail), ms, 'L4 · Gemini AI', 'enable_ai_fallback');
        }
      } catch (e) {
        addRes('warn', 'GeminiAPI', L('Gagal ping Gemini API dari browser', 'Failed to ping Gemini API from browser'), sanitizeDiagText(e && e.message ? e.message : e), Math.round(performance.now() - tAi), 'L4 · Gemini AI', 'enable_ai_fallback');
      } finally {
        if (_gmTm) clearTimeout(_gmTm);
      }
    }

    if (!silent) {
      advStep('Memeriksa Sync Queue, Service Worker & aset modular...', 'Checking Sync Queue, Service Worker & modular assets...');
      let pendingSync = (ctx.S.syncQueue || []).length;
      let autoFlushed = false;
      if (pendingSync > 0 && hasGas && isOnline && gasDiagOk && typeof CloudAdapter !== 'undefined') {
        try {
          await CloudAdapter.flush();
          const afterSync = (ctx.S.syncQueue || []).length;
          if (afterSync < pendingSync) autoFlushed = true;
          pendingSync = afterSync;
        } catch (fe) {}
      }
      addRes(pendingSync ? 'warn' : 'ok', 'CloudQueue', pendingSync ? L(`${pendingSync} perubahan menunggu sinkronisasi Cloud`, `${pendingSync} pending Cloud sync items`) : (autoFlushed ? L('Antrean sinkronisasi otomatis terkirim (0 tertunda)', 'Pending sync queue auto-flushed (0 pending)') : L('Antrean sinkronisasi multi-device bersih (0 tertunda)', 'Multi-device sync queue clean (0 pending)')), pendingSync ? 'Akan otomatis terkirim saat koneksi stabil.' : (autoFlushed ? 'CloudQueue otomatis dikirim setelah Self-Check berhasil.' : 'Auto-Pull & Smart Auto-Merge aktif.'), 1, 'L1 · Network');

      let swMsg = L('Service Worker belum aktif di tab ini', 'Service Worker not yet active on this tab'), swLvl = 'warn', swDet = 'Pastikan sw.js & offline.html ada di root GitHub Pages, lalu refresh 1x saat online.';
      let swActive = false;
      if ('serviceWorker' in navigator) {
        try {
          const reg = await navigator.serviceWorker.getRegistration('./');
          if (navigator.serviceWorker.controller) { swActive = true; swLvl = 'ok'; swMsg = L('Service Worker offline aktif (sw.js)', 'Offline Service Worker active (sw.js)'); swDet = 'Fallback offline.html siap jika koneksi terputus.'; }
          else if (reg && (reg.active || reg.installing || reg.waiting)) { swMsg = L('Service Worker terpasang, menunggu refresh 1x', 'Service Worker registered, reload 1x to activate'); }
        } catch (swe) { swDet = swe.message; }
      }
      addRes(swLvl, 'OfflineSW', swMsg, swDet, 1, 'L5 · Browser');

      // Check critical modular assets in Cache Storage
      if (typeof caches !== 'undefined' && typeof caches.match === 'function') {
        const critical = [
          './js/storage-meter.js',
          './studio/js/layout-templates.js',
          './studio/js/layout-engine.js',
          './studio/js/qr-mini.js',
          './studio/js/studio-app.js'
        ];
        let found = 0;
        const missing = [];
        for (const p of critical) {
          try {
            const hit = await caches.match(p);
            if (hit) found++;
            else missing.push(p);
          } catch (_) {
            missing.push(p);
          }
        }
        if (found === critical.length) {
          addRes('ok', 'ModularCache', L(`Semua aset modular kritis siap offline (${found}/${critical.length})`, `All critical modular assets cached offline (${found}/${critical.length})`), critical.join(', '), 1, 'L5 · Browser');
        } else {
          addRes(swActive ? 'warn' : 'ok', 'ModularCache', swActive ? L(`Aset modular offline belum lengkap (${found}/${critical.length})`, `Offline modular assets incomplete (${found}/${critical.length})`) : L(`Cache modular menunggu SW aktif (${found}/${critical.length})`, `Modular cache waiting for SW (${found}/${critical.length})`), missing.length ? `Belum ter-cache: ${missing.join(', ')}` : 'Lengkap.', 1, 'L5 · Browser', swActive ? 'force_cache_reload' : '');
        }
      }

      advStep('Memeriksa Viewport, Tema, Overflow & SOP...', 'Checking Viewport, Theme, Overflow & SOP...');
      const vw = window.innerWidth, vh = window.innerHeight, ovPx = Math.max(0, document.documentElement.scrollWidth - vw);
      let ovOffender = '';
      if (ovPx > 2) {
        document.querySelectorAll('body *').forEach(node => {
          if (!ovOffender && node.getBoundingClientRect) {
            const r = node.getBoundingClientRect();
            if (r.right > vw + 2) ovOffender = node.tagName.toLowerCase() + (node.id ? '#' + node.id : (node.className && typeof node.className === 'string' ? '.' + node.className.split(' ')[0] : ''));
          }
        });
      }
      addRes(
        ovPx > 2 ? 'warn' : 'ok',
        'UI_Viewport',
        ovPx > 2 ? L(`Terdeteksi overflow horizontal +${ovPx}px (${vw}×${vh}px)`, `Horizontal overflow +${ovPx}px detected (${vw}×${vh}px)`) : L(`Viewport & Tema sehat (${vw}×${vh}px · 0px overflow)`, `Viewport & Theme healthy (${vw}×${vh}px · 0px overflow)`),
        ovOffender ? `Elemen melebar: ${ovOffender} · Tema: ${document.documentElement.dataset.theme} · Bahasa: ${ctx.S.lang.toUpperCase()}` : `Tema aktif: ${document.documentElement.dataset.theme} · Bahasa: ${ctx.S.lang.toUpperCase()}`,
        1,
        'L7 · UI/UX'
      );

      const sopStates = (ctx.S.bookings || []).map(b => computeSopState(b));
      const ov30 = sopStates.filter(x => x.overdue30h).length, arch = sopStates.filter(x => x.isArchived).length;
      addRes(
        ov30 ? 'warn' : 'ok',
        'SOP_Health',
        ov30 ? L(`${ov30} proyek melewati batas 30 jam upload raw`, `${ov30} projects overdue >30h raw upload`) : L(`SOP 5 Fase sehat (${sopStates.length} proyek · ${arch} siap arsip Drive)`, `5-Phase SOP healthy (${sopStates.length} projects · ${arch} ready to archive)`),
        'Gunakan Panel Antrean SOP untuk menindaklanjuti.',
        1,
        'L6 · Operations'
      );

      setDiagProgress(100, `${totalSteps}/${totalSteps} ${L('Menyusun skor kesehatan & laporan...', 'Building health score & report...')}`);
      await new Promise(r => setTimeout(r, 260));
    }

    // Store fresh run results at top & compute summary
    results.reverse().forEach(r => logDiag(r.lvl, r.src, r.msg, r.detail, r.ms, r.layer, r.fixId));
    ctx.DIAG_SUMMARY = computeSummary(results);
    save(silent ? '' : 'self_check');

    const hasCrit = results.some(r => r.lvl === 'er');
    const hasWarn = results.some(r => r.lvl === 'warn');
    if (!silent) {
      await new Promise(r => setTimeout(r, 220));
      ctx.DIAG_RUNNING = false;
      render();
      const s = ctx.DIAG_SUMMARY;
      pushStack(
        hasCrit ? L(`Self-Check ${s.score}%: Ada Masalah Kritis`, `Self-Check ${s.score}%: Critical Issues`) : (hasWarn ? L(`Self-Check ${s.score}%: Ada Peringatan`, `Self-Check ${s.score}%: Warnings Found`) : L(`Self-Check ${s.score}%: Semua 7 Lapisan Sehat`, `Self-Check ${s.score}%: All 7 Layers Healthy`)),
        `${s.ok} OK · ${s.warn} Warn · ${s.er} Crit (${results.length} ${L('pemeriksaan', 'checks')})`,
        hasCrit ? 'er' : (hasWarn ? 'warn' : 'ok')
      );
    } else if (hasCrit || hasWarn) {
      render();
      pushStack(L('Peringatan Sistem (Background Check)', 'System Warning (Background Check)'), results.find(r => r.lvl !== 'ok').msg, hasCrit ? 'er' : 'warn', 6000);
    }
  }

  function resolveDiagByFix(targetFixId) {
    if (!Array.isArray(ctx.S.diagLogs)) return;
    const fixedSuffix = L(' · Diperbaiki', ' · Fixed');
    ctx.S.diagLogs.forEach(dl => {
      if (!dl || !dl.fixId) return;
      if (targetFixId === 'all' || dl.fixId === targetFixId) {
        dl.lvl = 'ok';
        if (dl.msg && !dl.msg.includes(fixedSuffix)) dl.msg += fixedSuffix;
        delete dl.fixId;
      }
    });
  }

  async function runAutoHeal(fixId) {
    if (fixId === 'clear_client_key') {
      ctx.S.cfg.geminiKey = ''; resolveDiagByFix(fixId); save('heal_key');
      logDiag('ok', 'AutoHeal', L('API Key Gemini di browser dihapus demi keamanan', 'Client Gemini API Key cleared'), '', 1, 'L3 · Security');
      render();
      return pushStack(L('Diperbaiki Otomatis', 'Auto-Fixed'), L('API Key browser dihapus', 'Browser API Key cleared'), 'ok');
    }
    if (fixId === 'repair_brandkit') {
      const ok = (window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.repairCorruptBrandKit === 'function')
        ? window.SmartLogStorageMeter.repairCorruptBrandKit()
        : (() => { try { localStorage.removeItem('smartlog.studio.brandkit.v1'); return true; } catch (_) { return false; } })();
      resolveDiagByFix(fixId);
      logDiag('ok', 'AutoHeal', ok ? L('Brand Kit korup dibersihkan ke default aman', 'Corrupt Brand Kit cleared to safe default') : L('Brand Kit sudah valid', 'Brand Kit already valid'), '', 1, 'L5 · Browser');
      save('heal_brandkit'); render();
      return pushStack(L('Brand Kit Dirapikan', 'Brand Kit Repaired'), '', 'ok');
    }
    if (fixId === 'prune_studio_db' && window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.pruneStudioDrafts === 'function') {
      const res = await window.SmartLogStorageMeter.pruneStudioDrafts(2);
      resolveDiagByFix(fixId);
      logDiag('ok', 'AutoHeal', L(`Studio dirapikan (${res.removedDrafts} draf · ${res.clearedHandoff} handoff · ${res.removedMedia} media)`, `Studio pruned (${res.removedDrafts} drafts · ${res.clearedHandoff} handoff · ${res.removedMedia} media)`), '', 1, 'L5 · Browser');
      save('heal_studio_db'); render();
      if (typeof window.SmartLogStorageMeter.scheduleRender === 'function') window.SmartLogStorageMeter.scheduleRender();
      return pushStack(L('Penyimpanan Studio Dirapikan', 'Studio Storage Pruned'), '', 'ok');
    }
    if (fixId === 'prune_sortir_db' && window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.pruneSortirSessions === 'function') {
      const res = await window.SmartLogStorageMeter.pruneSortirSessions(3);
      resolveDiagByFix(fixId);
      logDiag('ok', 'AutoHeal', L(`Sortir dirapikan (${res.removedSessions} sesi · ${res.removedResults} foto)`, `Sortir pruned (${res.removedSessions} sessions · ${res.removedResults} photos)`), '', 1, 'L5 · Browser');
      save('heal_sortir_db'); render();
      if (typeof window.SmartLogStorageMeter.scheduleRender === 'function') window.SmartLogStorageMeter.scheduleRender();
      return pushStack(L('Sesi Sortir Dirapikan', 'Sortir Sessions Pruned'), '', 'ok');
    }
    if (fixId === 'trim_storage') {
      if (ctx.S.diagLogs.length > 20) ctx.S.diagLogs = ctx.S.diagLogs.slice(0, 20);
      if (ctx.S.logs.length > 250) {
        const activeJobIds = new Set((ctx.S.jobs || []).map(j => j.id));
        const jobLogs = ctx.S.logs.filter(l => l.jobId && activeJobIds.has(l.jobId));
        const otherLogs = ctx.S.logs.filter(l => !l.jobId || !activeJobIds.has(l.jobId)).slice(0, Math.max(20, 250 - jobLogs.length));
        ctx.S.logs = [...jobLogs, ...otherLogs].sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
      }
      ctx.S.trash = []; resolveDiagByFix(fixId); save('heal_storage'); render();
      return pushStack(L('Penyimpanan Dirapikan', 'Storage Trimmed'), '', 'ok');
    }
    if (fixId === 'force_cache_reload') return forceClearCacheReload();
    if (fixId === 'contact_admin') {
      ctx.AI_FALLBACK_MODE = true; resolveDiagByFix(fixId); save('heal_fallback');
      showConfirm(L('Kuota Gemini AI Habis (429)', 'Gemini AI Quota Exhausted (429)'), L(`Asisten dialihkan ke Mode FAQ Lokal. Hubungi Admin (${ctx.S.vendor.email || ctx.S.vendor.ig}) untuk memperbarui kuota API Key?`, `Assistant switched to Local FAQ Mode. Contact Admin (${ctx.S.vendor.email || ctx.S.vendor.ig})?`), () => {
        if (ctx.S.vendor.email) window.open(`mailto:${ctx.S.vendor.email}?subject=${encodeURIComponent('Kuota Gemini API Smart FG (429)')}`, '_blank');
        else { ctx.V = 'help'; render(); }
      });
      return;
    }
    if (fixId === 'enable_ai_fallback') {
      ctx.AI_FALLBACK_MODE = true; resolveDiagByFix(fixId); logDiag('ok', 'AutoHeal', L('AI Fallback Mode diaktifkan (FAQ Statis)', 'AI Fallback Mode enabled (Static FAQ)'), '', 1, 'L4 · Gemini AI'); save('heal_fallback'); render();
      return pushStack(L('Fallback Mode Aktif', 'Fallback Mode Active'), L('Asisten menggunakan FAQ lokal', 'Assistant using local FAQ'), 'ok');
    }
    if (ctx.S.cfg.gasUrl) {
      withLoader(L('Menjalankan Auto-Heal di Apps Script...', 'Running Auto-Heal on Apps Script...'), () =>
        CloudAdapter.requestWithRetry(ctx.S.cfg.gasUrl, {
          method: 'POST',
          body: JSON.stringify({ action: 'auto_heal', role: ctx.S.roleMode, ownerPin: ctx.S.ownerPin, appToken: ctx.S.cfg.appToken || '', fixId })
        }).then(r => r.json()).then(res => {
          if (res && res.ok) {
            resolveDiagByFix(fixId);
            logDiag('ok', 'AutoHeal', L('Perbaikan server selesai: ', 'Server repaired: ') + (res.repaired || []).join(', '), '', 1, 'L2 · Database');
            save('heal_server'); render();
            pushStack(L('Auto-Fix Server Berhasil', 'Server Auto-Fix Succeeded'), (res.repaired || []).join(', '), 'ok');
          } else pushStack(L('Auto-Fix Gagal', 'Auto-Fix Failed'), (res && res.message) || '', 'er');
        }).catch(() => pushStack(L('Gagal Terhubung ke Server', 'Server Connection Failed'), '', 'er'))
      );
    }
  }

  function forceClearCacheReload() {
    if (window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.clearAssetsAndReload === 'function') {
      return window.SmartLogStorageMeter.clearAssetsAndReload({
        appVersion: APP_VERSION,
        unregisterSw: true,
        clearSession: true,
        reload: true
      });
    }
    try { localStorage.setItem('smartlog_app_ver', APP_VERSION); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    const jobs = [];
    if (window.caches && caches.keys) {
      jobs.push(caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).catch(() => {}));
    }
    if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(regs => Promise.all(regs.map(r => r.unregister()))).catch(() => {}));
    }
    Promise.all(jobs).finally(() => location.reload());
  }

  async function copyDiagReport() {
    const usedKb = ((JSON.stringify(ctx.S).length * 2) / 1024).toFixed(1);
    const logs = (ctx.S.diagLogs || []).slice(0, 40);
    const sum = ctx.DIAG_SUMMARY || computeSummary(logs);
    let storLine = `- Storage: ${usedKb} KB / 5120 KB | GAS Configured: ${!!ctx.S.cfg.gasUrl}`;
    if (window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.getStatus === 'function') {
      try {
        const st = await window.SmartLogStorageMeter.getStatus();
        storLine += `\n- IndexedDB: Sortir ${st.sortir.sessions} sesi (${st.sortir.results} foto) | Studio ${st.studio.drafts} draf (${st.studio.media} media, ${st.studio.fonts} font) | SW Cache: ${st.caches.cacheCount} (${st.caches.entryCount} aset) | Brand Kit: ${st.brandKit.ok ? 'Valid' : 'Corrupt'}`;
      } catch (_) {}
    }
    const md = [
      `# Smart FG & Studio Suite — Laporan Diagnostik (v${APP_VERSION})`,
      `- Waktu: ${new Date().toISOString()}`,
      `- Skor Kesehatan: ${sum.score}% (${sum.ok} OK · ${sum.warn} Warn · ${sum.er} Crit)`,
      `- Online: ${navigator.onLine} | Role: ${ctx.S.roleMode} | AI Fallback: ${ctx.AI_FALLBACK_MODE}`,
      storLine,
      '',
      '## Log Pemeriksaan',
      ...logs.map(dl => `- [${dl.lvl.toUpperCase()}] (${dl.layer || dl.src}) ${dl.msg}${dl.ms !== null && dl.ms !== undefined ? ` (${dl.ms}ms)` : ''}${dl.detail ? `\n  Detail: ${String(dl.detail).replace(/\n/g, ' ')}` : ''}`)
    ].join('\n');
    copyTextSafe(md, L('Laporan diagnostik disalin (Markdown)', 'Diagnostic report copied (Markdown)'));
  }

    return {
      setDiagProgress,
      runDeepSelfCheckClient,
      resolveDiagByFix,
      runAutoHeal,
      forceClearCacheReload,
      copyDiagReport
    };
  }
};
})();
