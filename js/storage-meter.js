/**
 * SmartLogStorageMeter (v5.4.4)
 * Real-time browser quota meter, Cache Storage inspector, IndexedDB pruning
 * (SmartLogSortirDB & SmartLogStudioDB), Brand Kit JSON guard, and smooth
 * cache cleanup UX controller.
 */
(function (global) {
  'use strict';

  const SORTIR_DB = 'SmartLogSortirDB';
  const SORTIR_SESSIONS = 'sessions';
  const SORTIR_RESULTS = 'results';

  const STUDIO_DB = 'SmartLogStudioDB';
  const STUDIO_PROJECT = 'project';
  const STUDIO_MEDIA = 'media';
  const STUDIO_HANDOFF = 'handoff';
  const STUDIO_FONTS = 'fonts';

  const BRAND_KIT_KEY = 'smartlog.studio.brandkit.v1';

  let _renderTimer = 0;

  function lang() {
    try {
      const hLang = (document.documentElement.lang || '').toLowerCase();
      if (hLang.startsWith('en')) return 'en';
      if (global.SmartLogBrand && global.SmartLogBrand.lang) return global.SmartLogBrand.lang;
      const raw = JSON.parse(localStorage.getItem('SL_STUDIO_BRAND') || '{}');
      if (raw && raw.lang === 'en') return 'en';
    } catch (_) {}
    return 'id';
  }

  function L(id, en) {
    return lang() === 'en' ? en : id;
  }

  function fmtBytes(bytes) {
    const n = Math.max(0, Number(bytes) || 0);
    if (n < 1024) return n.toFixed(0) + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function noAnim() {
    try {
      if (document.documentElement.dataset.anim === 'none') return true;
      if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch (_) {}
    return false;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function dbExists(name) {
    if (typeof indexedDB === 'undefined') return false;
    try {
      if (typeof indexedDB.databases === 'function') {
        const list = await indexedDB.databases();
        return Array.isArray(list) && list.some(d => d && d.name === name);
      }
    } catch (_) {}
    return new Promise((resolve) => {
      let existed = true;
      try {
        const req = indexedDB.open(name);
        req.onupgradeneeded = () => {
          existed = false;
          try { req.transaction.abort(); } catch (_) {}
        };
        req.onsuccess = () => {
          try { req.result.close(); } catch (_) {}
          if (!existed) {
            try { indexedDB.deleteDatabase(name); } catch (_) {}
          }
          resolve(existed);
        };
        req.onerror = () => resolve(false);
        req.onblocked = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  function openExistingDb(name) {
    return new Promise((resolve, reject) => {
      try {
        const req = indexedDB.open(name);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open ' + name));
      } catch (e) {
        reject(e);
      }
    });
  }

  function countStore(db, storeName) {
    return new Promise((resolve) => {
      if (!db.objectStoreNames.contains(storeName)) return resolve(0);
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).count();
        req.onsuccess = () => resolve(Number(req.result) || 0);
        req.onerror = () => resolve(0);
      } catch (_) {
        resolve(0);
      }
    });
  }

  function getAllStore(db, storeName) {
    return new Promise((resolve) => {
      if (!db.objectStoreNames.contains(storeName)) return resolve([]);
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  function getLocalStorageBytes() {
    let bytes = 0;
    let keys = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        const v = localStorage.getItem(k) || '';
        bytes += (k.length + v.length) * 2;
        keys++;
      }
    } catch (_) {}
    return { bytes, keys };
  }

  function checkBrandKitHealth() {
    try {
      const raw = localStorage.getItem(BRAND_KIT_KEY);
      if (raw == null) return { exists: false, ok: true };
      const parsed = JSON.parse(raw);
      return { exists: true, ok: !!(parsed && typeof parsed === 'object' && !Array.isArray(parsed)) };
    } catch (_) {
      return { exists: true, ok: false };
    }
  }

  function repairCorruptBrandKit() {
    const h = checkBrandKitHealth();
    if (h.exists && !h.ok) {
      try { localStorage.removeItem(BRAND_KIT_KEY); } catch (_) {}
      return true;
    }
    return false;
  }

  async function inspectSwCaches() {
    const out = { supported: false, cacheCount: 0, entryCount: 0, names: [] };
    if (typeof caches === 'undefined' || !caches.keys) return out;
    out.supported = true;
    try {
      const names = await caches.keys();
      out.names = names;
      out.cacheCount = names.length;
      for (const name of names) {
        try {
          const c = await caches.open(name);
          const reqs = await c.keys();
          out.entryCount += reqs.length;
        } catch (_) {}
      }
    } catch (_) {}
    return out;
  }

  async function getStatus() {
    const ls = getLocalStorageBytes();
    const sw = await inspectSwCaches();
    const brandKit = checkBrandKitHealth();

    let usage = 0;
    let quota = 0;
    let estSupported = false;
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      try {
        const est = await navigator.storage.estimate();
        usage = Number(est.usage) || 0;
        quota = Number(est.quota) || 0;
        estSupported = quota > 0;
      } catch (_) {}
    }

    const sortir = { exists: false, sessions: 0, results: 0 };
    if (await dbExists(SORTIR_DB)) {
      sortir.exists = true;
      let db = null;
      try {
        db = await openExistingDb(SORTIR_DB);
        sortir.sessions = await countStore(db, SORTIR_SESSIONS);
        sortir.results = await countStore(db, SORTIR_RESULTS);
      } catch (_) {} finally {
        try { if (db) db.close(); } catch (_) {}
      }
    }

    const studio = { exists: false, projects: 0, drafts: 0, media: 0, handoff: 0, fonts: 0 };
    if (await dbExists(STUDIO_DB)) {
      studio.exists = true;
      let db = null;
      try {
        db = await openExistingDb(STUDIO_DB);
        const projs = await getAllStore(db, STUDIO_PROJECT);
        studio.projects = projs.length;
        studio.drafts = projs.filter(p => p && String(p.id || '').startsWith('draft_')).length;
        studio.media = await countStore(db, STUDIO_MEDIA);
        studio.handoff = await countStore(db, STUDIO_HANDOFF);
        studio.fonts = await countStore(db, STUDIO_FONTS);
      } catch (_) {} finally {
        try { if (db) db.close(); } catch (_) {}
      }
    }

    return {
      estSupported,
      usage,
      quota,
      pct: quota > 0 ? Math.min(100, (usage / quota) * 100) : 0,
      localStorage: ls,
      caches: sw,
      brandKit,
      sortir,
      studio
    };
  }

  function renderHtml(st) {
    const pct = st.estSupported ? st.pct : Math.min(100, (st.localStorage.bytes / (5 * 1024 * 1024)) * 100);
    const tone = pct > 80 ? 'var(--er,#d14343)' : (pct > 60 ? 'var(--wn,#d97706)' : 'var(--ok,#15803d)');
    const estLine = st.estSupported
      ? `<b>${fmtBytes(st.usage)}</b> / ${fmtBytes(st.quota)} (${pct.toFixed(1)}%)`
      : `localStorage: <b>${fmtBytes(st.localStorage.bytes)}</b> (${st.localStorage.keys} key)`;
    const swLine = st.caches.supported
      ? `${st.caches.cacheCount} cache · ${st.caches.entryCount} ${L('aset offline', 'offline asset(s)')}`
      : L('Cache API tidak tersedia', 'Cache API unavailable');
    const sortirLine = st.sortir.exists
      ? `${st.sortir.sessions} ${L('sesi', 'session(s)')} · ${st.sortir.results} ${L('foto', 'photo(s)')}`
      : L('Belum ada data', 'No data yet');
    const studioLine = st.studio.exists
      ? `${st.studio.drafts} ${L('draf', 'draft(s)')} · ${st.studio.media} media · ${st.studio.handoff} handoff · ${st.studio.fonts} font`
      : L('Belum ada data', 'No data yet');
    const bkWarn = (st.brandKit.exists && !st.brandKit.ok)
      ? `<div style="margin-top:6px;color:var(--wn,#d97706);font-size:11px">⚠ ${L('JSON Brand Kit tidak valid — akan dibersihkan otomatis saat pembersihan cache.', 'Brand Kit JSON invalid — will be cleaned automatically on cache clear.')}</div>`
      : '';

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;font-size:11.5px">
        <span>${L('Terpakai Browser', 'Browser Usage')}</span>
        <span>${estLine}</span>
      </div>
      <div class="sl-stor-bar"><div class="sl-stor-fill" style="transform:scaleX(${(pct / 100).toFixed(4)});background:${tone}"></div></div>
      <div class="sl-stor-grid">
        <div><span class="mu">Cache Aset (SW)</span><b>${escapeHtml(swLine)}</b></div>
        <div><span class="mu">localStorage</span><b>${fmtBytes(st.localStorage.bytes)} (${st.localStorage.keys} key)</b></div>
        <div><span class="mu">Sortir Foto</span><b>${escapeHtml(sortirLine)}</b></div>
        <div><span class="mu">Studio Layout</span><b>${escapeHtml(studioLine)}</b></div>
      </div>
      ${bkWarn}
    `;
  }

  async function renderIntoDom() {
    const body = document.getElementById('idbQuotaBody');
    if (!body) return null;
    const st = await getStatus();
    if (!document.body.contains(body)) return st;
    body.classList.remove('mu');
    body.innerHTML = renderHtml(st);
    return st;
  }

  function scheduleRender() {
    if (_renderTimer) clearTimeout(_renderTimer);
    _renderTimer = setTimeout(() => {
      _renderTimer = 0;
      renderIntoDom().catch(() => {});
    }, 60);
  }

  async function pruneSortirSessions(keepCount = 3) {
    const keep = Math.max(0, Number(keepCount) || 0);
    if (!(await dbExists(SORTIR_DB))) {
      return { missing: true, removedSessions: 0, removedResults: 0 };
    }
    const db = await openExistingDb(SORTIR_DB);
    try {
      const sessions = await getAllStore(db, SORTIR_SESSIONS);
      sessions.sort((a, b) => (Number(b.updatedAt || b.savedAt || b.createdAt || 0) - Number(a.updatedAt || a.savedAt || a.createdAt || 0)));
      const toRemove = sessions.slice(keep);
      if (!toRemove.length) {
        return { missing: false, removedSessions: 0, removedResults: 0 };
      }
      const removeIds = new Set(toRemove.map(s => s && s.sessionId).filter(Boolean));
      const allResults = await getAllStore(db, SORTIR_RESULTS);
      const resultUids = allResults.filter(r => r && removeIds.has(r.sessionId)).map(r => r.uid).filter(Boolean);

      await new Promise((resolve, reject) => {
        const tx = db.transaction([SORTIR_SESSIONS, SORTIR_RESULTS], 'readwrite');
        const sStore = tx.objectStore(SORTIR_SESSIONS);
        const rStore = tx.objectStore(SORTIR_RESULTS);
        removeIds.forEach(id => sStore.delete(id));
        resultUids.forEach(uid => rStore.delete(uid));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return { missing: false, removedSessions: removeIds.size, removedResults: resultUids.length };
    } finally {
      try { db.close(); } catch (_) {}
    }
  }

  function collectMediaRefs(node, outSet) {
    if (!node) return;
    if (typeof node === 'string') {
      if (node.startsWith('idb:')) outSet.add(node);
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) collectMediaRefs(node[i], outSet);
      return;
    }
    if (typeof node === 'object') {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const v = node[k];
        if ((k === 'blobRefId' || k === 'idbRef' || k === 'mediaId') && typeof v === 'string' && v) {
          outSet.add(v);
        } else {
          collectMediaRefs(v, outSet);
        }
      }
    }
  }

  async function pruneStudioDrafts(keepCount = 2) {
    const keep = Math.max(0, Number(keepCount) || 0);
    if (!(await dbExists(STUDIO_DB))) {
      return { missing: true, removedDrafts: 0, clearedHandoff: 0, removedMedia: 0 };
    }
    const db = await openExistingDb(STUDIO_DB);
    try {
      const hasProj = db.objectStoreNames.contains(STUDIO_PROJECT);
      const hasMedia = db.objectStoreNames.contains(STUDIO_MEDIA);
      const hasHandoff = db.objectStoreNames.contains(STUDIO_HANDOFF);

      const projects = hasProj ? await getAllStore(db, STUDIO_PROJECT) : [];
      const activeProjects = projects.filter(p => p && !String(p.id || '').startsWith('draft_'));
      const drafts = projects
        .filter(p => p && String(p.id || '').startsWith('draft_'))
        .sort((a, b) => (Number(b.updatedAt || b.savedAt || 0) - Number(a.updatedAt || a.savedAt || 0)));

      const keptDrafts = drafts.slice(0, keep);
      const dropDrafts = drafts.slice(keep);

      const keptRefs = new Set();
      [...activeProjects, ...keptDrafts].forEach(p => collectMediaRefs(p, keptRefs));

      const mediaRows = hasMedia ? await getAllStore(db, STUDIO_MEDIA) : [];
      const orphanMediaIds = mediaRows
        .map(m => m && m.id)
        .filter(id => id && !keptRefs.has(id));

      const handoffCount = hasHandoff ? await countStore(db, STUDIO_HANDOFF) : 0;

      const storeNames = [];
      if (hasProj && dropDrafts.length) storeNames.push(STUDIO_PROJECT);
      if (hasHandoff && handoffCount > 0) storeNames.push(STUDIO_HANDOFF);
      if (hasMedia && orphanMediaIds.length) storeNames.push(STUDIO_MEDIA);

      if (storeNames.length) {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(storeNames, 'readwrite');
          if (hasProj && dropDrafts.length) {
            const pStore = tx.objectStore(STUDIO_PROJECT);
            dropDrafts.forEach(d => pStore.delete(d.id));
          }
          if (hasHandoff && handoffCount > 0) {
            tx.objectStore(STUDIO_HANDOFF).clear();
          }
          if (hasMedia && orphanMediaIds.length) {
            const mStore = tx.objectStore(STUDIO_MEDIA);
            orphanMediaIds.forEach(id => mStore.delete(id));
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }

      return {
        missing: false,
        removedDrafts: dropDrafts.length,
        clearedHandoff: handoffCount,
        removedMedia: orphanMediaIds.length
      };
    } finally {
      try { db.close(); } catch (_) {}
    }
  }

  function createOverlay() {
    let ov = document.getElementById('slCacheOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'slCacheOverlay';
    ov.className = 'sl-cache-ov';
    ov.setAttribute('role', 'status');
    ov.setAttribute('aria-live', 'polite');
    ov.innerHTML = `
      <div class="sl-cache-card">
        <div class="sl-cache-ring" id="slCacheIcon"><span class="spin-ic"></span></div>
        <h3 id="slCacheTitle">${L('Membersihkan Cache...', 'Clearing Cache...')}</h3>
        <p id="slCacheStep" class="mu">${L('Menyiapkan pembersihan aset sementara...', 'Preparing temporary asset cleanup...')}</p>
        <div class="sl-stor-bar" style="margin-top:10px"><div id="slCacheFill" class="sl-stor-fill" style="transform:scaleX(0.08)"></div></div>
        <small id="slCacheNote" class="mu" style="display:block;margin-top:8px;font-size:11.5px">${L('Proyek, draf Studio, sesi Sortir, dan pengaturan tetap aman.', 'Projects, Studio drafts, Sortir sessions, and settings stay safe.')}</small>
      </div>
    `;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('is-open'));
    return ov;
  }

  function updateOverlay(pct, stepText, done = false, titleText = '') {
    const step = document.getElementById('slCacheStep');
    const fill = document.getElementById('slCacheFill');
    const icon = document.getElementById('slCacheIcon');
    const title = document.getElementById('slCacheTitle');
    if (step && stepText) step.textContent = stepText;
    if (title && titleText) title.textContent = titleText;
    if (fill) fill.style.transform = `scaleX(${Math.max(0.05, Math.min(1, pct / 100)).toFixed(4)})`;
    if (icon && done) {
      icon.classList.add('is-done');
      icon.innerHTML = '✓';
    }
  }

  function closeOverlay() {
    const ov = document.getElementById('slCacheOverlay');
    if (!ov) return;
    if (noAnim()) { ov.remove(); return; }
    ov.classList.remove('is-open');
    setTimeout(() => { try { ov.remove(); } catch (_) {} }, 220);
  }

  async function sleep(ms) {
    if (noAnim() || ms <= 0) return;
    return new Promise(r => setTimeout(r, ms));
  }

  async function clearAssetsOnly() {
    const summary = { cacheCount: 0, entryCount: 0, brandKitRepaired: false, supported: false };
    const before = await inspectSwCaches();
    summary.supported = before.supported;
    summary.cacheCount = before.cacheCount;
    summary.entryCount = before.entryCount;

    if (before.supported && before.names.length) {
      await Promise.all(before.names.map(k => caches.delete(k).catch(() => false)));
    }
    summary.brandKitRepaired = repairCorruptBrandKit();
    return summary;
  }

  async function clearAssetsAndReload(opts) {
    const cfg = Object.assign({ appVersion: '', unregisterSw: true, clearSession: true, reload: true }, opts || {});
    createOverlay();
    await sleep(140);

    updateOverlay(22, L('Memeriksa cache aset & validitas Brand Kit...', 'Checking asset caches & Brand Kit integrity...'));
    const before = await inspectSwCaches();
    const repairedBk = repairCorruptBrandKit();
    await sleep(160);

    updateOverlay(50, before.cacheCount
      ? L(`Menghapus ${before.cacheCount} cache (${before.entryCount} aset offline)...`, `Deleting ${before.cacheCount} cache(s) (${before.entryCount} offline assets)...`)
      : L('Tidak ada cache aset lama tersisa...', 'No stale asset caches remaining...'));
    if (before.supported && before.names.length) {
      await Promise.all(before.names.map(k => caches.delete(k).catch(() => false)));
    }
    if (cfg.appVersion) {
      try { localStorage.setItem('smartlog_app_ver', cfg.appVersion); } catch (_) {}
    }
    if (cfg.clearSession) {
      try { sessionStorage.clear(); } catch (_) {}
    }
    await sleep(180);

    let swRemoved = 0;
    if (cfg.unregisterSw && 'serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
      updateOverlay(80, L('Menyegarkan Service Worker offline...', 'Refreshing offline Service Worker...'));
      try {
        const regs = await navigator.serviceWorker.getRegistrations();
        swRemoved = regs.length;
        await Promise.all(regs.map(r => r.unregister().catch(() => false)));
      } catch (_) {}
      await sleep(180);
    }

    const doneNote = [
      L(`${before.entryCount} aset dibersihkan`, `${before.entryCount} asset(s) cleared`),
      swRemoved ? L(`${swRemoved} SW disegarkan`, `${swRemoved} SW refreshed`) : '',
      repairedBk ? L('Brand Kit korup dirapikan', 'Corrupt Brand Kit repaired') : ''
    ].filter(Boolean).join(' · ');

    updateOverlay(100, doneNote + (cfg.reload ? L(' — memuat ulang...', ' — reloading...') : ''), true, L('Cache Bersih!', 'Cache Cleared!'));

    if (cfg.reload) {
      await sleep(550);
      location.reload();
    } else {
      await sleep(650);
      closeOverlay();
      scheduleRender();
    }
    return { cacheCount: before.cacheCount, entryCount: before.entryCount, swRemoved, brandKitRepaired: repairedBk };
  }

  global.SmartLogStorageMeter = {
    getStatus,
    inspectSwCaches,
    renderIntoDom,
    scheduleRender,
    pruneSortirSessions,
    pruneStudioDrafts,
    checkBrandKitHealth,
    repairCorruptBrandKit,
    clearAssetsOnly,
    clearAssetsAndReload
  };
})(window);
