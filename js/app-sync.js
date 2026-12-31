/* Smart Log V2 — Sync, Offline Queue, CloudAdapter, Polling & Safe Storage (v4.5.4) */
(function (global) {
  'use strict';

  function init(ctx) {
    const $ = ctx.$;
    const L = ctx.L;
    const uid = ctx.uid;
    const Validate = ctx.Validate;
    const STORE_KEY = ctx.STORE_KEY;
    const SL_CACHE50_KEY = ctx.SL_CACHE50_KEY;
    const defaultState = ctx.defaultState;
    const defaultInv = ctx.defaultInv;
    const isClient = ctx.isClient;
    const logDiag = ctx.logDiag;
    const pushStack = ctx.pushStack;
    const toast = (msg, kind = 'info') => (typeof pushStack === 'function' ? pushStack(String(msg || ''), '', kind === 'warn' ? 'wn' : kind) : undefined);
    const render = ctx.render;
    const save = ctx.save;
    const setTopHairline = ctx.setTopHairline;
    const applyThemeTokens = ctx.applyThemeTokens;
    const applyTabBranding = ctx.applyTabBranding;
    const reconcileLogsAndJobs = ctx.reconcileLogsAndJobs;

    const PREF_ONLY_SYNC_REASONS = new Set([
      'theme_update', 'lang_change', 'setLang', 'ui_pref', 'view_pref',
      'sync_conflict_log', 'heal_fallback', 'self_check', 'manual_sync',
      'privacy_update', 'heal_key', 'heal_storage', 'heal_server', 'pair_url'
    ]);

    function hasActiveCoreBizQueue() {
      const S = ctx.S;
      if (typeof S === 'undefined' || !S || !Array.isArray(S.syncQueue) || !S.syncQueue.length) return false;
      return S.syncQueue.some(q => !PREF_ONLY_SYNC_REASONS.has(String((q && q.reason) || '')));
    }

    function updateBeforeUnloadGuard() {
      const exporting = Boolean(ctx._isExportingPdfOrInv);
      if (global.__slNavigatingOut && exporting !== true && !hasActiveCoreBizQueue()) {
        global.onbeforeunload = null;
        return;
      }
      const isSyncingQueue = Boolean(
        typeof CloudAdapter !== 'undefined' &&
        CloudAdapter.busy === true &&
        hasActiveCoreBizQueue()
      );
      if (isSyncingQueue || exporting === true) {
        global.onbeforeunload = (e) => {
          e.preventDefault();
          e.returnValue = '';
          return '';
        };
      } else {
        global.onbeforeunload = null;
      }
    }

    let ISLAND_EXPANDED = false;
    let ISLAND_TIMER = null;
    let ISLAND_DONE_TIMER = null;
    let LAST_SAVING_STATE = false;
    let WAS_ISLAND_BUSY = false;
    let ISLAND_JUST_DONE = false;

    function syncMobileIslandState(saving = LAST_SAVING_STATE) {
      LAST_SAVING_STATE = !!saving;
      const st = $('#topStatus');
      if (!st) return;
      const S = ctx.S;
      const qLen = (S && S.syncQueue ? S.syncQueue : []).length;
      const isBusy = !!saving || ctx.CONN_STATE === 'syncing';
      const hasGas = !!(S && S.cfg && S.cfg.gasUrl && Validate.gasUrl(S.cfg.gasUrl));
      const isOff = ctx.CONN_STATE === 'offline';
      const isUnlinked = !isOff && !isBusy && !hasGas;
      if (isBusy) {
        WAS_ISLAND_BUSY = true;
        ISLAND_JUST_DONE = false;
        clearTimeout(ISLAND_DONE_TIMER);
      } else if (WAS_ISLAND_BUSY && !isOff) {
        WAS_ISLAND_BUSY = false;
        ISLAND_JUST_DONE = true;
        clearTimeout(ISLAND_DONE_TIMER);
        ISLAND_DONE_TIMER = setTimeout(() => {
          ISLAND_JUST_DONE = false;
          syncMobileIslandState(LAST_SAVING_STATE);
        }, 950);
      } else if (isOff) {
        WAS_ISLAND_BUSY = false;
        ISLAND_JUST_DONE = false;
      }
      const hasQueue = qLen > 0;
      const isIdle = !isBusy && !isOff && !ISLAND_EXPANDED && !ISLAND_JUST_DONE;
      st.classList.toggle('is-idle', isIdle);
      st.classList.toggle('is-active', isBusy);
      st.classList.toggle('is-offline', isOff);
      st.classList.toggle('is-unlinked', isUnlinked);
      st.classList.toggle('is-expanded', ISLAND_EXPANDED || ISLAND_JUST_DONE);
      st.classList.toggle('is-done', ISLAND_JUST_DONE);
      st.classList.toggle('has-queue', hasQueue && isIdle);
      if (hasQueue && isIdle) st.setAttribute('data-q', String(qLen > 99 ? '99+' : qLen));
      else st.removeAttribute('data-q');
      st.setAttribute('aria-expanded', isIdle ? 'false' : 'true');
      st.title = isIdle ? L('Ketuk untuk lihat status sinkronisasi', 'Tap to view sync status') : L('Ketuk untuk ringkas', 'Tap to collapse');
    }

    function toggleMobileIsland() {
      if (global.innerWidth > 767) return;
      ISLAND_EXPANDED = !ISLAND_EXPANDED;
      clearTimeout(ISLAND_TIMER);
      syncMobileIslandState(LAST_SAVING_STATE);
      if (ISLAND_EXPANDED) {
        ISLAND_TIMER = setTimeout(() => {
          ISLAND_EXPANDED = false;
          syncMobileIslandState(LAST_SAVING_STATE);
        }, 2600);
      }
    }

    function updateConnBadge() {
      updateBeforeUnloadGuard();
      const qs = document.querySelector('[data-a="quickSync"]');
      if (qs) {
        const act = (typeof CloudAdapter !== 'undefined' && CloudAdapter.busy) || ctx.CONN_STATE === 'syncing' || Date.now() < Number(ctx.QUICK_SYNC_SPIN_UNTIL || 0);
        qs.classList.toggle('is-syncing', act);
        qs.disabled = act;
      }
      const b = $('#connBadge');
      if (!b) return;
      const S = ctx.S;
      const qLen = (S && S.syncQueue ? S.syncQueue : []).length;
      const hasGas = !!(S && S.cfg && S.cfg.gasUrl && Validate.gasUrl(S.cfg.gasUrl));
      const effState = ctx.CONN_STATE === 'offline' ? 'offline' : (!hasGas && ctx.CONN_STATE !== 'syncing' ? 'unlinked' : ctx.CONN_STATE);
      b.className = 'conn-pill ' + effState;
      const verTxt = S && S._globalVersion ? ` (v.${S._globalVersion})` : '';
      b.textContent = effState === 'syncing' ? L('↻ Menyimpan...', '↻ Saving...') :
        effState === 'offline' ? L(`● Mode Offline — Tersimpan Lokal${qLen ? ` (${qLen} antrean)` : ''}`, `● Offline — Saved Locally${qLen ? ` (${qLen})` : ''}`) :
        effState === 'unlinked' ? L('● Mode Lokal (Belum Terhubung Cloud)', '● Local Mode (Cloud Not Linked)') :
        `${L('● Tersinkronisasi', '● Synced')}${verTxt}${qLen ? ` (${qLen})` : ''}`;

      syncMobileIslandState(LAST_SAVING_STATE);
    }

    function isCanvasSandbox() {
      try {
        const h = (global.location && global.location.hostname) || '';
        return global.location.protocol === 'about:' || global.location.origin === 'null' || h.includes('gemini.google') || h.includes('usercontent.goog');
      } catch (e) { return true; }
    }

    let SL_SRV_OFFSET_MS = 0;
    function getDeviceId() {
      if (ctx.IS_PUBLIC_BIO_MODE || typeof localStorage === 'undefined') return 'bio-guest';
      try {
        let d = localStorage.getItem('sl_device_id');
        if (!d) { d = 'dev-' + Math.random().toString(36).slice(2, 8); localStorage.setItem('sl_device_id', d); }
        return d;
      } catch (_) { return 'dev-web'; }
    }

    function syncClockOffset(srvMs) {
      const n = Number(srvMs || 0);
      if (n > 1700000000000) SL_SRV_OFFSET_MS = Math.max(-86400000, Math.min(86400000, n - Date.now()));
    }

    function getDeviceLabel() {
      try {
        const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
        const os = /iPhone/i.test(ua) ? 'iPhone' : (/iPad/i.test(ua) ? 'iPad' : (/Android/i.test(ua) ? 'Android' : (/Win/i.test(ua) ? 'Windows' : (/Mac/i.test(ua) ? 'Mac' : (/Linux/i.test(ua) ? 'Linux' : 'Perangkat')))));
        const br = /Edg\//i.test(ua) ? 'Edge' : (/Chrome\//i.test(ua) ? 'Chrome' : (/Firefox\//i.test(ua) ? 'Firefox' : (/Safari\//i.test(ua) ? 'Safari' : 'Browser')));
        return br + ' · ' + os;
      } catch (_) { return 'Perangkat Web'; }
    }
    function serverNow() { return Date.now() + (Number(SL_SRV_OFFSET_MS) || 0); }

    let SL_SYNC_BASE_SNAP = {};
    function updateSyncBaseSnap(stateObj) {
      if (!stateObj || typeof stateObj !== 'object') return;
      const next = {};
      ['jobs', 'bookings', 'tasks', 'logs'].forEach(col => {
        next[col] = {};
        (Array.isArray(stateObj[col]) ? stateObj[col] : []).forEach(it => {
          if (it && it.id) next[col][it.id] = JSON.parse(JSON.stringify(it));
        });
      });
      SL_SYNC_BASE_SNAP = next;
    }

    function stampFieldChanges() {
      const S = ctx.S;
      if (ctx.IS_PUBLIC_BIO_MODE || typeof S !== 'object' || !S) return;
      const now = serverNow();
      const skipKeys = new Set(['_fieldTs', '_deltaEvents', 'updated_at', 'ts', 'sop']);
      ['jobs', 'bookings', 'tasks', 'logs'].forEach(col => {
        const baseMap = SL_SYNC_BASE_SNAP[col] || {};
        (Array.isArray(S[col]) ? S[col] : []).forEach(it => {
          if (!it || !it.id) return;
          const base = baseMap[it.id];
          it._fieldTs = (it._fieldTs && typeof it._fieldTs === 'object') ? it._fieldTs : {};
          let touched = false;
          Object.keys(it).forEach(k => {
            if (skipKeys.has(k)) return;
            const prevVal = base ? base[k] : undefined;
            if (!base || JSON.stringify(prevVal) !== JSON.stringify(it[k])) {
              if (!it._fieldTs[k] || JSON.stringify(prevVal) !== JSON.stringify(it[k])) {
                it._fieldTs[k] = now;
                touched = true;
              }
            }
          });
          if (touched || !it.updated_at) it.updated_at = now;
        });
      });
    }

    function markDeletedId(id) {
      if (!id) return;
      const S = ctx.S;
      S._deletedIds = Array.isArray(S._deletedIds) ? S._deletedIds : [];
      const ex = S._deletedIds.find(x => x && x.id === id);
      const now = serverNow();
      if (ex) ex.ts = now;
      else S._deletedIds.push({ id, ts: now });
      if (S._deletedIds.length > 100) S._deletedIds = S._deletedIds.slice(-100);
    }

    const CloudAdapter = {
      busy: false,
      _polling: false,
      _flushPromise: null,
      _lastAutoPull: 0,
      _prefDebounceTmr: null,
      async requestWithRetry(url, opts = {}, retries = 2, timeoutMs = 22000, silentFail = false) {
        setTopHairline(true);
        try {
          for (let attempt = 1; attempt <= retries; attempt++) {
            const ctrl = new AbortController(), tmr = setTimeout(() => ctrl.abort(new Error(`Timeout (${Math.round(timeoutMs / 1000)}d)`)), timeoutMs);
            try { const res = await fetch(url, { ...opts, signal: ctrl.signal }); clearTimeout(tmr); return res; }
            catch (err) {
              clearTimeout(tmr);
              if (!silentFail) logDiag('warn', 'CloudAdapter', `Gagal terhubung (${attempt}/${retries}): ${err && err.message ? err.message : 'Network/CORS'}`);
              if (attempt === retries) throw err;
              await new Promise(r => setTimeout(r, 400 * Math.pow(2, attempt - 1)));
            }
          }
        } finally { setTopHairline(false); }
      },
      mergeStatesById(loc, srv) {
        if (Number((srv && srv._clearedAt) || 0) > Number((loc && loc._clearedAt) || 0) && Number(srv._clearedAt || 0) >= Number((loc && loc._localUpdatedAt) || 0)) {
          const resetOut = Object.assign(defaultState(), JSON.parse(JSON.stringify(srv)));
          if (loc.ownerPin) resetOut.ownerPin = loc.ownerPin;
          if (loc.cfg && loc.cfg.appToken) { resetOut.cfg = resetOut.cfg || {}; resetOut.cfg.appToken = loc.cfg.appToken; }
          return resetOut;
        }
        const out = Object.assign(defaultState(), JSON.parse(JSON.stringify(srv || {})));
        if (loc.ownerPin) out.ownerPin = loc.ownerPin;
        if (loc.cfg && loc.cfg.appToken) { out.cfg = out.cfg || {}; out.cfg.appToken = loc.cfg.appToken; }
        try {
          const lp = (!ctx.IS_PUBLIC_BIO_MODE && typeof localStorage !== 'undefined') ? localStorage.getItem('sl_privacy_mode') : null;
          if (lp === '1' || lp === '0') out.privacyMode = (lp === '1');
          else if (typeof loc.privacyMode === 'boolean') out.privacyMode = loc.privacyMode;
        } catch (_) { if (typeof loc.privacyMode === 'boolean') out.privacyMode = loc.privacyMode; }
        const locNewerThanSrv = Number(loc._localUpdatedAt || 0) >= Number((srv && srv._localUpdatedAt) || 0);
        const themeRecentlyChanged = (Date.now() - (Number(global._slLastThemeSwitchAt || 0))) < 60000;
        if (locNewerThanSrv || themeRecentlyChanged) {
          if (loc.theme) out.theme = loc.theme;
          if (loc.lang) out.lang = loc.lang;
          if (loc.cfg) {
            out.cfg = out.cfg || {};
            if (loc.cfg.moodboard) out.cfg.moodboard = loc.cfg.moodboard;
            if (loc.cfg.acc) out.cfg.acc = loc.cfg.acc;
            if (loc.cfg.lastDarkMoodboard) out.cfg.lastDarkMoodboard = loc.cfg.lastDarkMoodboard;
            if (loc.cfg.collapsed !== undefined) out.cfg.collapsed = loc.cfg.collapsed;
          }
        }
        const delTsMap = new Map();
        [...(loc.trash || []), ...(srv.trash || []), ...(loc._deletedIds || []), ...(srv._deletedIds || [])].forEach(x => {
          if (x && x.id) delTsMap.set(x.id, Math.max(delTsMap.get(x.id) || 0, Number(x.ts || x.deletedAt || 0)));
        });
        const isTombstoned = (it) => {
          if (!it || !it.id || !delTsMap.has(it.id)) return false;
          const dTs = delTsMap.get(it.id) || 0;
          const iTs = Number(it.updated_at || it.ts || 0);
          return dTs === 0 || dTs >= iTs;
        };
        const nextConflicts = Array.isArray(loc._conflicts) ? loc._conflicts.slice(0, 30) : [];
        const criticalFields = new Set(['income', 'cost', 'hours', 'date', 'time', 'status', 'due', 'title']);
        const mergeArr = (aLoc, aSrv, isBooking = false, colName = '') => {
          const map = new Map();
          (Array.isArray(aSrv) ? aSrv : []).forEach(it => { if (it && it.id && !isTombstoned(it)) map.set(it.id, JSON.parse(JSON.stringify(it))); });
          const srvHasItems = Array.isArray(aSrv) && aSrv.length > 0;
          (Array.isArray(aLoc) ? aLoc : []).forEach(it => {
            if (!it || !it.id || isTombstoned(it)) return;
            if (it._isSeededSample && srvHasItems) return;
            if (!map.has(it.id)) { map.set(it.id, JSON.parse(JSON.stringify(it))); return; }
            const prev = map.get(it.id);
            const baseIt = (SL_SYNC_BASE_SNAP[colName] && SL_SYNC_BASE_SNAP[colName][it.id]) || null;
            const merged = JSON.parse(JSON.stringify(prev));
            const sFt = (prev._fieldTs && typeof prev._fieldTs === 'object') ? prev._fieldTs : {};
            const lFt = (it._fieldTs && typeof it._fieldTs === 'object') ? it._fieldTs : {};
            const outFt = Object.assign({}, sFt);
            const sItemTs = Number(prev.updated_at || prev.ts || 0);
            const lItemTs = Number(it.updated_at || it.ts || 0);

            Object.keys(it).forEach(k => {
              if (k === '_fieldTs' || k === '_deltaEvents' || k === 'sop') return;
              if (JSON.stringify(prev[k]) === JSON.stringify(it[k])) return;
              if (k === 'paid') {
                if (lFt.paid && sFt.paid) {
                  if (Number(lFt.paid) >= Number(sFt.paid)) { merged.paid = it.paid; outFt.paid = lFt.paid; }
                } else { merged.paid = Boolean(prev.paid) || Boolean(it.paid); }
                return;
              }
              if (k === 'stage') {
                if (lFt.stage && sFt.stage) {
                  if (Number(lFt.stage) >= Number(sFt.stage)) { merged.stage = it.stage; outFt.stage = lFt.stage; }
                } else { merged.stage = Math.max(Number(prev.stage || 0), Number(it.stage || 0)); }
                return;
              }
              if (k === 'note' && typeof prev.note === 'string' && typeof it.note === 'string') {
                const a = prev.note.trim(), b = it.note.trim();
                if (a && b && a !== b) {
                  if (baseIt && baseIt.note === prev.note) { merged.note = it.note; outFt.note = lFt.note || lItemTs; return; }
                  if (baseIt && baseIt.note === it.note) { merged.note = prev.note; return; }
                  if (b.includes(a)) merged.note = it.note;
                  else if (a.includes(b)) merged.note = prev.note;
                  else merged.note = a + '\n[Sync]: ' + b;
                  outFt.note = Math.max(Number(sFt.note || sItemTs || 0), Number(lFt.note || lItemTs || 0));
                  return;
                }
              }
              const onlyLocalChanged = baseIt && JSON.stringify(prev[k]) === JSON.stringify(baseIt[k]);
              const onlySrvChanged = baseIt && JSON.stringify(it[k]) === JSON.stringify(baseIt[k]);
              if (onlyLocalChanged) {
                merged[k] = it[k]; if (lFt[k]) outFt[k] = lFt[k]; return;
              }
              if (onlySrvChanged) {
                merged[k] = prev[k]; return;
              }
              const lt = Number(lFt[k] || lItemTs || 0);
              const st = Number(sFt[k] || sItemTs || 0);
              if (lt > 0 && st > 0 && criticalFields.has(k) && colName && ['jobs', 'bookings', 'tasks'].includes(colName)) {
                if (!nextConflicts.some(c => c.itemId === it.id && c.field === k)) {
                  nextConflicts.unshift({ id: uid(), col: colName, itemId: it.id, title: it.title || prev.title || it.id, field: k, localVal: it[k], serverVal: prev[k], localTs: lt, serverTs: st, ts: Date.now() });
                }
              }
              if (lt >= st) { merged[k] = it[k]; if (lFt[k]) outFt[k] = lFt[k]; }
            });

            if (Array.isArray(prev._deltaEvents) || Array.isArray(it._deltaEvents)) {
              const evMap = new Map();
              const baseIds = new Set(((baseIt && baseIt._deltaEvents) || []).map(e => e && e.id).filter(Boolean));
              (prev._deltaEvents || []).forEach(e => { if (e && e.id) evMap.set(e.id, e); });
              (it._deltaEvents || []).forEach(e => { if (e && e.id && !evMap.has(e.id)) evMap.set(e.id, e); });
              const srvOnlyNew = (prev._deltaEvents || []).filter(e => e && e.id && !baseIds.has(e.id) && !(it._deltaEvents || []).some(x => x && x.id === e.id));
              const locOnlyNew = (it._deltaEvents || []).filter(e => e && e.id && !baseIds.has(e.id) && !(prev._deltaEvents || []).some(x => x && x.id === e.id));
              if (srvOnlyNew.length && locOnlyNew.length) {
                let addCost = 0, addInc = 0;
                const adder = (merged.cost === it.cost) ? srvOnlyNew : locOnlyNew;
                adder.forEach(e => { if (e.type === 'expense') addCost += Number(e.amount || 0); else addInc += Number(e.amount || 0); });
                if (addCost) merged.cost = Number(merged.cost || 0) + addCost;
                if (addInc) merged.income = Number(merged.income || 0) + addInc;
                if (merged.income !== undefined && merged.cost !== undefined) {
                  merged.net = Number(merged.income || 0) - Number(merged.cost || 0) - Number(merged.crewFee || 0);
                }
              }
              merged._deltaEvents = Array.from(evMap.values());
            }
            merged._fieldTs = outFt;
            merged.updated_at = Math.max(sItemTs, lItemTs);
            if (isBooking && (prev.sop || it.sop)) {
              const ps = prev.sop || {}, ls = it.sop || {};
              merged.sop = Object.assign({}, ps, ls);
              ['waktu_link_diserahkan', 'waktu_list_diterima', 'waktu_edit_diunggah', 'waktu_final_selesai'].forEach(k => {
                merged.sop[k] = Math.max(Number(ps[k] || 0), Number(ls[k] || 0)) || 0;
              });
              const srvRev = Number(ps.jumlah_revisi || 0), locRev = Number(ls.jumlah_revisi || 0);
              merged.sop.jumlah_revisi = Math.max(srvRev, locRev);
              if (srvRev > locRev) {
                merged.sop.revisi_paused = !!ps.revisi_paused;
                merged.sop.catatan_revisi = ps.catatan_revisi || '';
                if (ps.status_sop) merged.sop.status_sop = ps.status_sop;
              }
              if (Number(ps.waktu_final_selesai || 0) > Number(ls.waktu_final_selesai || 0)) {
                merged.sop.status_sop = 'FINAL_COMPLETED';
                merged.sop.revisi_paused = false;
              }
              if (!merged.sop.link_gdrive_utama) merged.sop.link_gdrive_utama = ps.link_gdrive_utama || ls.link_gdrive_utama || '';
              if (!(merged.sop.pilihan_foto || []).length && (ps.pilihan_foto || []).length) merged.sop.pilihan_foto = ps.pilihan_foto;
              if (!(merged.sop.pilihan_addon_foto || []).length && (ps.pilihan_addon_foto || []).length) merged.sop.pilihan_addon_foto = ps.pilihan_addon_foto;
            }
            map.set(it.id, merged);
          });
          return Array.from(map.values());
        };
        ['jobs', 'logs', 'tasks', 'invoices', 'portfolio', 'katalogLayanan', 'katalogVolume', 'katalogFreelance', 'modifiers', 'templates', 'gearOwned', 'gearRent', 'overhead'].forEach(k => {
          out[k] = mergeArr(loc[k], srv[k], false, k);
        });
        if (Array.isArray(out.katalogLayanan) && out.katalogLayanan.length > 1) {
          const svcMap = new Map();
          out.katalogLayanan.forEach(item => {
            if (!item || !item.name) return;
            const nk = String(item.name).trim().toLowerCase();
            if (!svcMap.has(nk)) {
              svcMap.set(nk, item);
            } else {
              const ex = svcMap.get(nk);
              const exIsPkg = /^PKG-/i.test(String(ex.id || ''));
              const curIsPkg = /^PKG-/i.test(String(item.id || ''));
              const exRich = (Number(ex.mMid) || 0) + (Number(ex.dc) || 0) + (Number(ex.adm) || 0);
              const curRich = (Number(item.mMid) || 0) + (Number(item.dc) || 0) + (Number(item.adm) || 0);
              const keepCur = (exIsPkg && !curIsPkg) || (exIsPkg === curIsPkg && curRich > exRich);
              const base = keepCur ? Object.assign({}, ex, item) : Object.assign({}, item, ex);
              svcMap.set(nk, base);
            }
          });
          out.katalogLayanan = Array.from(svcMap.values());
        }
        out.bookings = mergeArr(loc.bookings, srv.bookings, true, 'bookings');
        out.trash = mergeArr(loc.trash, srv.trash, false, 'trash');
        out._conflicts = nextConflicts.slice(0, 30);
        if (typeof reconcileLogsAndJobs === 'function') reconcileLogsAndJobs(out);
        const delMap = new Map();
        [...(srv._deletedIds || []), ...(loc._deletedIds || [])].forEach(x => { if (x && x.id) delMap.set(x.id, x); });
        out._deletedIds = Array.from(delMap.values()).slice(-100);
        out._localUpdatedAt = Date.now();
        return out;
      },
      async pullPublicPortal() {
        const S = ctx.S;
        if (!navigator.onLine || !S.cfg.gasUrl) return false;
        const gasTarget = Validate.gasUrl(S.cfg.gasUrl);
        if (!gasTarget) return false;
        ctx.CONN_STATE = 'syncing'; updateConnBadge();
        try {
          const sep = gasTarget.includes('?') ? '&' : '?';
          let qs = ctx.ACTIVE_PID ? `&sessionId=${encodeURIComponent(ctx.ACTIVE_PID)}` : '';
          if (ctx.ACTIVE_PID) {
            if (ctx.ACTIVE_KEY) qs += `&key=${encodeURIComponent(ctx.ACTIVE_KEY)}`;
            let cDev = '';
            try {
              const dk = 'sl_cli_dev_' + ctx.ACTIVE_PID;
              cDev = localStorage.getItem(dk) || '';
              if (!cDev) { cDev = 'cdev-' + Math.random().toString(36).slice(2, 10); localStorage.setItem(dk, cDev); }
            } catch (_) { cDev = ''; }
            if (cDev) qs += `&deviceId=${encodeURIComponent(cDev)}`;
            try {
              const wa4Saved = sessionStorage.getItem('sl_wa4_' + ctx.ACTIVE_PID) || '';
              if (wa4Saved) qs += `&wa4=${encodeURIComponent(wa4Saved)}`;
            } catch (_) {}
          }
          const res = await this.requestWithRetry(`${gasTarget}${sep}action=public_portal${qs}`, { method: 'GET' }, 1, 18000, true);
          const data = await res.json();
          if (!data || data.ok === false) { ctx.CONN_STATE = 'online'; return false; }
          if (Array.isArray(data.packages)) {
            S.katalogLayanan = data.packages.map(pk => ({
              id: pk.package_id || uid(),
              category: pk.category || 'Lainnya',
              name: pk.name || '',
              mode: pk.mode || 'Mandiri',
              publicPrice: Number(pk.public_price) || 0,
              kuotaMin: Number(pk.kuota_min) || 0,
              kuotaMax: Number(pk.kuota_max) || 0,
              tipeAlur: pk.tipe_alur || 'CLIENT_SELECT',
              showPublic: true,
              shoot: 2, fin: Number(pk.kuota_min) || 30, editMin: 0, dc: 0, diff: 'Standar', deliverables: ''
            }));
          }
          if (data.sessionExpired === true) {
            ctx.SESSION_EXPIRED = true;
            ctx.SESSION_EXPIRED_REASON = data.expiredReason || 'expired_60d';
            ctx.SESSION_EXPIRED_CLIENT = data.clientName || '';
          } else {
            ctx.SESSION_EXPIRED = false;
            ctx.SESSION_EXPIRED_REASON = '';
            ctx.SESSION_EXPIRED_CLIENT = '';
          }
          global.__slSessionAuth = {
            required: data.sessionAuthRequired === true,
            reason: data.authReason || '',
            maxDevices: Number(data.maxDevices) || 2,
            usedDevices: Number(data.usedDevices) || 0
          };
          const nextBookings = [];
          if (!ctx.SESSION_EXPIRED && data.sessionProject && typeof data.sessionProject === 'object') {
            const sp = data.sessionProject;
            nextBookings.push({
              id: sp.project_id || ctx.ACTIVE_PID,
              title: sp.title || L('Sesi Foto Anda', 'Your Photo Session'),
              date: sp.event_date || '',
              time: sp.event_time || '09:00',
              status: sp.status || 'Booked',
              stage: Number(sp.stage) || 1,
              dlUrl: sp.link_gdrive_utama || '',
              sop: {
                status_sop: sp.sop_status || '',
                label_antrean: sp.label_antrean || '',
                kuota_min: Number(sp.kuota_min) || 0,
                kuota_max: Number(sp.kuota_max) || 0,
                kuota_addon_edit: Number(sp.kuota_addon_edit) || 0,
                rincian_cetak_addon: sp.rincian_cetak_addon || '',
                jumlah_revisi: Number(sp.jumlah_revisi) || 0,
                link_gdrive_utama: sp.link_gdrive_utama || '',
                waktu_link_diserahkan: sp.waktu_link_diserahkan || '',
                waktu_list_diterima: sp.waktu_list_diterima || '',
                waktu_edit_diunggah: sp.waktu_edit_diunggah || '',
                waktu_final_selesai: sp.waktu_final_selesai || ''
              }
            });
          }
          if (Array.isArray(data.bookedDates)) {
            data.bookedDates.forEach((bd, idx) => {
              if (!bd || !bd.event_date) return;
              if (data.sessionProject && data.sessionProject.event_date === bd.event_date) return;
              nextBookings.push({
                id: `PUB-SLOT-${idx}`,
                title: L('Jadwal Terisi', 'Booked Slot'),
                date: bd.event_date,
                time: '',
                status: bd.status || 'Booked',
                client: '',
                loc: ''
              });
            });
          }
          S.bookings = nextBookings;
          ctx.CONN_STATE = 'online';
          render();
          return true;
        } catch (e) {
          logDiag('warn', 'PublicPortal', e && e.message ? e.message : 'Gagal memuat portal publik');
          ctx.CONN_STATE = navigator.onLine ? 'online' : 'offline';
          return false;
        } finally { updateConnBadge(); }
      },
      async bootPull(manual = false) {
        let S = ctx.S;
        if (!navigator.onLine || !S.cfg.gasUrl) return;
        if (isClient()) return this.pullPublicPortal();
        if (!manual && isCanvasSandbox()) { ctx.CONN_STATE = 'online'; updateConnBadge(); return; }
        if (this.busy && this._flushPromise) { try { await this._flushPromise; } catch (e) {} }
        ctx.CONN_STATE = 'syncing'; updateConnBadge();
        try {
          const res = await this.requestWithRetry(S.cfg.gasUrl, {
            method: 'POST',
            body: JSON.stringify({
              action: S.roleMode === 'owner' ? 'sync_pull_owner' : 'sync_pull',
              role: S.roleMode,
              ownerPin: S.ownerPin,
              appToken: S.cfg.appToken || '',
              clientId: ctx.ACTIVE_CLIENT_ID,
              pid: ctx.ACTIVE_PID,
              key: ctx.ACTIVE_KEY,
              deviceId: getDeviceId(),
              deviceLabel: getDeviceLabel()
            })
          }, 1, 22000, !manual);
          const p = await res.json();
          if (p && p.ok === false) {
            if (p.code === 'SESSION_REVOKED') { try { S.cfg.gasUrl = ''; S.cfg.appToken = ''; localStorage.removeItem('smartlog.v4.auth'); } catch (_) {} pushStack(L('Sesi Dicabut','Session Revoked'), p.message || L('Perangkat ini dikeluarkan dari Cloud.','This device was signed out from Cloud.'), 'er'); updateConnBadge(); render(); return; }
            logDiag('er', 'CloudPull', p.message || 'Pull ditolak server');
            const _isPinErr = S.roleMode === 'owner' && (p.code === 'UNAUTHORIZED' || /akses ditolak|mode owner|pin/i.test(String(p.message || '')));
            if (_isPinErr) {
              const _nowP = Date.now();
              if (manual || (_nowP - (global.__slLastPinPromptAt || 0) >= 60000)) {
                global.__slLastPinPromptAt = _nowP;
                pushStack(L('Verifikasi PIN Owner Diperlukan', 'Owner PIN Required'), L('Masukkan PIN Owner yang sama dengan PC agar perangkat ini sinkron & tercatat di Perangkat Aktif.', 'Enter the same Owner PIN as PC so this device syncs & appears in Active Devices.'), 'wn', 6500);
                const _pm = $('#pinModal');
                const _openPin = typeof ctx.showPinModal === 'function' ? ctx.showPinModal : global.showPinModal;
                if (typeof _openPin === 'function' && (!_pm || _pm.hidden)) {
                  setTimeout(() => { try { _openPin('cloud'); } catch (_) {} }, 120);
                }
              }
            } else if (manual) {
              pushStack(L('Gagal Tarik Cloud', 'Cloud Pull Rejected'), p.message || 'Cek App Token & PIN.', 'er');
            }
            ctx.CONN_STATE = 'online'; return;
          }
          const st = p && p.state ? p.state : p;
          if (p && p.ok) recordBackendVersion(p.backendVersion || '');
          const srvTs = (p && p.serverUpdatedAt) ? Number(p.serverUpdatedAt) : 0;
          const hasLocalData = (S.jobs && S.jobs.some(j => j && !j._isSeededSample)) || (S.bookings && S.bookings.length > 0) || (S.tasks && S.tasks.length > 0);
          const serverEmpty = st && !st.seeded && !st._clearedAt && (!(st.jobs && st.jobs.length) && !(st.bookings && st.bookings.length) && !(st.tasks && st.tasks.length));
          if (Validate.schema(st)) {
            if (hasLocalData && serverEmpty) {
              if (S.roleMode === 'owner') await this.flush();
            } else if ((S.syncQueue || []).length > 0) {
              if (S.roleMode === 'owner') {
                savePreSyncSnapshot('pre_cloud_pull', S, false);
                S = this.mergeStatesById(S, st);
                ctx.S = S;
                if (srvTs) { syncClockOffset(srvTs); ctx.LAST_CLOUD_TS = srvTs; S._lastCloudTs = srvTs; }
                updateSyncBaseSnap(S);
                if (!ctx.IS_PUBLIC_BIO_MODE) { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); localStorage.setItem(SL_CACHE50_KEY, JSON.stringify((S.jobs || []).slice(0, 50))); } catch (e) { warnQuotaError_(e); } }
                render();
                await this.flush();
              }
            } else {
              const curPin = S.ownerPin, curTok = S.cfg.appToken, curPriv = Boolean(S.privacyMode);
              const curTheme = S.theme, curLang = S.lang, curMb = S.cfg && S.cfg.moodboard, curAcc = S.cfg && S.cfg.acc, curDarkMb = S.cfg && S.cfg.lastDarkMoodboard;
              const themeLocked = (Date.now() - Number(global._slLastThemeSwitchAt || 0)) < 60000 || (S.syncQueue || []).some(q => q && (q.reason === 'theme_update' || q.reason === 'lang_change'));
              S = Object.assign(defaultState(), st);
              ctx.S = S;
              if (curPin) S.ownerPin = curPin;
              if (curTok) S.cfg.appToken = curTok;
              try {
                const lp = (!ctx.IS_PUBLIC_BIO_MODE && typeof localStorage !== 'undefined') ? localStorage.getItem('sl_privacy_mode') : null;
                S.privacyMode = (lp === '1' || lp === '0') ? (lp === '1') : curPriv;
              } catch (_) { S.privacyMode = curPriv; }
              if (themeLocked) {
                if (curTheme) S.theme = curTheme;
                if (curLang) S.lang = curLang;
                S.cfg = S.cfg || {};
                if (curMb) S.cfg.moodboard = curMb;
                if (curAcc) S.cfg.acc = curAcc;
                if (curDarkMb) S.cfg.lastDarkMoodboard = curDarkMb;
              }
              if (typeof reconcileLogsAndJobs === 'function') reconcileLogsAndJobs(S);
              if (srvTs) { syncClockOffset(srvTs); ctx.LAST_CLOUD_TS = srvTs; S._lastCloudTs = srvTs; }
              updateSyncBaseSnap(S);
              if (!ctx.IS_PUBLIC_BIO_MODE) { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); localStorage.setItem(SL_CACHE50_KEY, JSON.stringify((S.jobs || []).slice(0, 50))); } catch (e) { warnQuotaError_(e); } }
              render();
            }
          }
          ctx.CONN_STATE = 'online';
        } catch (e) {
          logDiag('warn', 'CloudPull', e && e.message ? e.message : 'Gagal menarik data');
          ctx.CONN_STATE = navigator.onLine ? 'online' : 'offline';
        } finally { updateConnBadge(); }
      },
      enqueue(reason) {
        const S = ctx.S;
        if (reason === 'pair_url') { updateConnBadge(); return; }
        if (!S.cfg.gasUrl && !S.cfg.webhookUrl) return;
        if (S.cfg.autoSyncMode === 'manual') { updateConnBadge(); return; }
        S.syncQueue = (S.syncQueue || []).filter(q => q && typeof q === 'object' && q.reason);
        S.syncQueue.push({ ts: Date.now(), reason });
        if (S.syncQueue.length > 10) S.syncQueue = S.syncQueue.slice(-10);
        if (reason === 'lang_change' || reason === 'theme_update') {
          clearTimeout(this._prefDebounceTmr);
          this._prefDebounceTmr = setTimeout(() => this.flush(), 800);
          updateConnBadge();
          return;
        }
        this.flush();
      },
      async flush() {
        if (this.busy && this._flushPromise) return this._flushPromise;
        let S = ctx.S;
        if (!navigator.onLine || (!S.cfg.gasUrl && !S.cfg.webhookUrl)) { updateConnBadge(); return; }
        if (!(S.syncQueue || []).length) { ctx.CONN_STATE = 'online'; updateConnBadge(); return; }
        this.busy = true; ctx.CONN_STATE = 'syncing'; updateConnBadge();
        this._flushPromise = (async () => {
          try {
            S = ctx.S;
            const gasTarget = Validate.gasUrl(S.cfg.gasUrl);
            const hookTarget = Validate.url(S.cfg.webhookUrl);
            if (gasTarget) {
              if (S.roleMode !== 'owner') { S.syncQueue = []; ctx.CONN_STATE = 'online'; return; }
              const cleanState = JSON.parse(JSON.stringify(S));
              delete cleanState.ownerPin; if (cleanState.cfg) delete cleanState.cfg.appToken;
              const res = await this.requestWithRetry(gasTarget, {
                method: 'POST',
                body: JSON.stringify({ action: 'sync_push', role: S.roleMode, ownerPin: S.ownerPin, appToken: S.cfg.appToken || '', deviceId: getDeviceId(), deviceLabel: getDeviceLabel(), baseUpdatedAt: ctx.LAST_CLOUD_TS, ts: Date.now(), state: cleanState })
              });
              const p = await res.json();
              if (p && p.ok) {
                const skippedIds = Array.isArray(p.conflictsSkipped) ? p.conflictsSkipped.map(x => String(x || '').trim()).filter(Boolean) : [];
                if (skippedIds.length > 0) {
                  const skipSet = new Set();
                  skippedIds.forEach(id => { skipSet.add(id); skipSet.add(id.replace(/^(PRJ|LOG|TSK|PKG|USR)-/i, '')); });
                  S.syncQueue = (S.syncQueue || []).filter(q => q && q.id && !skipSet.has(String(q.id)) && !skipSet.has(String(q.id).replace(/^(PRJ|LOG|TSK|PKG|USR)-/i, '')));
                  try {
                    const incRes = await this.requestWithRetry(gasTarget, {
                      method: 'POST',
                      body: JSON.stringify({ action: 'INCREMENTAL_PULL', since: 0, role: S.roleMode, ownerPin: S.ownerPin, appToken: S.cfg.appToken || '', deviceId: getDeviceId(), deviceLabel: getDeviceLabel() })
                    }, 1, 22000, true);
                    const incJson = await incRes.json();
                    if (incJson && incJson.ok && incJson.changed) {
                      savePreSyncSnapshot('pre_cloud_inc', S, false);
                      S = this.mergeStatesById(S, incJson.changed);
                      ctx.S = S;
                      if (incJson.prefs) {
                        const _tLock = (Date.now() - Number(global._slLastThemeSwitchAt || 0)) < 60000;
                        if (incJson.prefs.lang && !_tLock) S.lang = incJson.prefs.lang;
                        if (incJson.prefs.theme && !_tLock) S.theme = incJson.prefs.theme;
                        if (incJson.prefs.cfg) {
                          const _keepCol = (S.cfg && S.cfg.collapsed !== undefined) ? S.cfg.collapsed : undefined;
                          const _keepMb = _tLock ? S.cfg.moodboard : undefined;
                          const _keepAcc = _tLock ? S.cfg.acc : undefined;
                          const _keepDark = _tLock ? S.cfg.lastDarkMoodboard : undefined;
                          S.cfg = Object.assign({}, S.cfg || {}, incJson.prefs.cfg);
                          if (_keepCol !== undefined) S.cfg.collapsed = _keepCol;
                          if (_keepMb !== undefined) S.cfg.moodboard = _keepMb;
                          if (_keepAcc !== undefined) S.cfg.acc = _keepAcc;
                          if (_keepDark !== undefined) S.cfg.lastDarkMoodboard = _keepDark;
                        }
                        if (incJson.prefs.vendor) S.vendor = Object.assign({}, S.vendor || {}, incJson.prefs.vendor);
                      }
                      ctx.LAST_CLOUD_TS = incJson.serverUpdatedAt ? Number(incJson.serverUpdatedAt) : Date.now();
                      S._lastCloudTs = ctx.LAST_CLOUD_TS;
                      if (!ctx.IS_PUBLIC_BIO_MODE) { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { warnQuotaError_(e); } }
                      render();
                    } else {
                      await this.bootPull(false);
                    }
                  } catch (_) {
                    await this.bootPull(false);
                  }
                  pushStack(
                    L('Sinkronisasi Diperbarui', 'Sync Aligned'),
                    L('Data diselaraskan dengan pembaruan terbaru dari perangkat lain', 'Data synced with newer updates from another device'),
                    'info'
                  );
                  logDiag('warn', 'CloudSync', `LWW conflict skipped (${skippedIds.join(', ')}) — pulled latest state`);
                } else {
                  S.syncQueue = [];
                  const nextTs = Math.max(ctx.LAST_CLOUD_TS, p.serverUpdatedAt ? Number(p.serverUpdatedAt) : (p.updatedAt ? new Date(p.updatedAt).getTime() : Date.now()));
                  ctx.LAST_CLOUD_TS = nextTs;
                  syncClockOffset(nextTs);
                  S._lastCloudTs = nextTs;
                  updateSyncBaseSnap(S);
                  logDiag('ok', 'CloudSync', 'Auto-sync ke Sheets OK');
                }
              } else if (p && p.status === 'conflict') {
                logDiag('warn', 'CloudSync', 'Konflik versi terdeteksi — menjalankan Smart Auto-Merge...');
                try {
                  const pullRes = await this.requestWithRetry(gasTarget, {
                    method: 'POST',
                    body: JSON.stringify({ action: 'sync_pull_owner', role: S.roleMode, ownerPin: S.ownerPin, appToken: S.cfg.appToken || '', deviceId: getDeviceId(), deviceLabel: getDeviceLabel() })
                  }, 1, 22000, true);
                  const pullJson = await pullRes.json();
                  const srvState = pullJson && pullJson.state ? pullJson.state : pullJson;
                  if (Validate.schema(srvState)) {
                    const merged = this.mergeStatesById(S, srvState);
                    S = merged;
                    ctx.S = S;
                    const cleanMerged = JSON.parse(JSON.stringify(merged));
                    delete cleanMerged.ownerPin; if (cleanMerged.cfg) delete cleanMerged.cfg.appToken;
                    const rePush = await this.requestWithRetry(gasTarget, {
                      method: 'POST',
                      body: JSON.stringify({ action: 'sync_push', role: S.roleMode, ownerPin: S.ownerPin, appToken: S.cfg.appToken || '', deviceId: getDeviceId(), deviceLabel: getDeviceLabel(), forceOverwrite: true, ts: Date.now(), state: cleanMerged })
                    }, 1, 22000, true);
                    const rpJson = await rePush.json();
                    if (rpJson && rpJson.ok) {
                      S.syncQueue = [];
                      const nextTs = rpJson.serverUpdatedAt ? Number(rpJson.serverUpdatedAt) : (rpJson.updatedAt ? new Date(rpJson.updatedAt).getTime() : Date.now());
                      ctx.LAST_CLOUD_TS = nextTs;
                      S._lastCloudTs = nextTs;
                      logDiag('ok', 'CloudSync', 'Smart Auto-Merge berhasil tanpa menimpa data perangkat lain');
                      pushStack(L('Sinkronisasi Gabungan OK', 'Smart Auto-Merge OK'), L('Perubahan dari perangkat lain digabung otomatis tanpa kehilangan data.', 'Changes from other devices merged safely.'), 'ok');
                      render();
                    }
                  }
                } catch (me) {
                  pushStack(L('Konflik Versi Cloud', 'Cloud Version Conflict'), L('Data di Sheets lebih baru. Klik Tarik dari Sheets sebelum menimpa.', 'Sheets data is newer. Pull from Sheets first.'), 'warn', 7000);
                }
              } else {
                if (p && p.code === 'SESSION_REVOKED') { try { S.cfg.gasUrl = ''; S.cfg.appToken = ''; localStorage.removeItem('smartlog.v4.auth'); } catch (_) {} S.syncQueue = []; pushStack(L('Sesi Dicabut','Session Revoked'), p.message || L('Perangkat ini dikeluarkan dari Cloud.','This device was signed out from Cloud.'), 'er'); render(); }
                logDiag('er', 'CloudSync', (p && p.message) || 'Ditolak server saat sync_push', '', null, 'L1 · Network');
              }
            } else if (hookTarget) {
              const cleanHook = JSON.parse(JSON.stringify(S));
              delete cleanHook.ownerPin; if (cleanHook.cfg) delete cleanHook.cfg.appToken;
              await this.requestWithRetry(hookTarget, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ ts: Date.now(), state: cleanHook }) });
              S.syncQueue = []; logDiag('ok', 'CloudSync', 'Webhook OK');
            }
            ctx.CONN_STATE = 'online';
          } catch (e) {
            ctx.CONN_STATE = navigator.onLine ? 'online' : 'offline';
            logDiag('warn', 'CloudSync', 'Sync deferred offline');
          } finally {
            this.busy = false;
            this._flushPromise = null;
            if (!ctx.IS_PUBLIC_BIO_MODE) { try { localStorage.setItem(STORE_KEY, JSON.stringify(ctx.S)); } catch (ex) { warnQuotaError_(ex); } }
            updateConnBadge();
            updateBeforeUnloadGuard();
          }
        })();
        return this._flushPromise;
      }
    };

    const triggerAutoPull = () => {
      const S = ctx.S;
      if ((S.cfg && S.cfg.autoSyncMode === 'manual') || !navigator.onLine || !S.cfg.gasUrl || CloudAdapter.busy || (S.syncQueue || []).length) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (Date.now() - (CloudAdapter._lastAutoPull || 0) < 15000) return;
      CloudAdapter._lastAutoPull = Date.now();
      CloudAdapter.bootPull(false);
    };


    // v5.8.13: IndexedDB Pre-Sync Snapshot Vault (auto-backup last 3 snapshots before Cloud merge)
    const SNAP_DB = 'SmartLog_Snapshots';
    const SNAP_STORE = 'snaps';
    let _lastAutoSnapMs = 0;
    const openSnapDb = () => new Promise((resolve, reject) => {
      try {
        if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
        const req = indexedDB.open(SNAP_DB, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(SNAP_STORE)) {
            db.createObjectStore(SNAP_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('IDB open failed'));
      } catch (e) { reject(e); }
    });
    const savePreSyncSnapshot = async (reason, stateObj, force = false) => {
      try {
        if (!stateObj) return null;
        const now = Date.now();
        if (!force && (now - _lastAutoSnapMs) < 300000) return null; // throttle 5m for auto snapshots
        if (!force) _lastAutoSnapMs = now;
        const json = JSON.stringify(stateObj);
        const rec = {
          id: 'snap_' + now + '_' + Math.random().toString(36).slice(2, 6),
          ts: now,
          reason: String(reason || 'auto').slice(0, 32),
          sizeKb: Math.max(1, Math.round(json.length / 1024)),
          jobsCount: Array.isArray(stateObj.jobs) ? stateObj.jobs.length : 0,
          data: json
        };
        const db = await openSnapDb();
        await new Promise((res, rej) => {
          const tx = db.transaction(SNAP_STORE, 'readwrite');
          tx.objectStore(SNAP_STORE).put(rec);
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        });
        // Rotate: keep only 5 newest snapshots (manual + auto)
        const all = await new Promise((res, rej) => {
          const tx = db.transaction(SNAP_STORE, 'readonly');
          const rq = tx.objectStore(SNAP_STORE).getAll();
          rq.onsuccess = () => res(rq.result || []);
          rq.onerror = () => rej(rq.error);
        });
        all.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        if (all.length > 5) {
          await new Promise((res) => {
            const tx = db.transaction(SNAP_STORE, 'readwrite');
            const st = tx.objectStore(SNAP_STORE);
            all.slice(5).forEach(old => st.delete(old.id));
            tx.oncomplete = () => res();
            tx.onerror = () => res();
          });
        }
        try { db.close(); } catch (_) {}
        return { id: rec.id, ts: rec.ts, reason: rec.reason, sizeKb: rec.sizeKb, jobsCount: rec.jobsCount };
      } catch (e) {
        if (typeof global.SL_REPORT_ERR === 'function') global.SL_REPORT_ERR('Snapshot.save', e);
        return null;
      }
    };
    global.SL_SNAP_SAVE = (reason, force = true) => savePreSyncSnapshot(reason, ctx.S, force);
    global.SL_SNAP_LIST = async () => {
      try {
        const db = await openSnapDb();
        const all = await new Promise((res, rej) => {
          const tx = db.transaction(SNAP_STORE, 'readonly');
          const rq = tx.objectStore(SNAP_STORE).getAll();
          rq.onsuccess = () => res(rq.result || []);
          rq.onerror = () => rej(rq.error);
        });
        try { db.close(); } catch (_) {}
        all.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        return all.map(r => ({ id: r.id, ts: r.ts, reason: r.reason, sizeKb: r.sizeKb, jobsCount: r.jobsCount }));
      } catch (_) { return []; }
    };
    global.SL_SNAP_RESTORE = async (id) => {
      const db = await openSnapDb();
      const rec = await new Promise((res, rej) => {
        const tx = db.transaction(SNAP_STORE, 'readonly');
        const rq = tx.objectStore(SNAP_STORE).get(id);
        rq.onsuccess = () => res(rq.result || null);
        rq.onerror = () => rej(rq.error);
      });
      try { db.close(); } catch (_) {}
      if (!rec || !rec.data) return false;
      const parsed = JSON.parse(rec.data);
      if (!parsed || typeof parsed !== 'object') return false;
      ctx.S = parsed;
      if (typeof save === 'function') save('');
      if (typeof render === 'function') render();
      return true;
    };

    const REQUIRED_BACKEND_VERSION = '6.2.6';
    const cmpVer = (a, b) => {
      const pa = String(a || '').split('.').map(n => parseInt(n, 10) || 0);
      const pb = String(b || '').split('.').map(n => parseInt(n, 10) || 0);
      for (let i = 0; i < 3; i++) {
        if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) < (pb[i] || 0) ? -1 : 1;
      }
      return 0;
    };
    const recordBackendVersion = (ver) => {
      const clean = ver ? String(ver).trim() : 'legacy';
      ctx.BACKEND_VERSION = clean;
      try { localStorage.setItem('sl_backend_ver', clean); } catch (_) {}
      try {
        global._slBackendStatus = {
          version: clean,
          required: REQUIRED_BACKEND_VERSION,
          outdated: clean === 'legacy' || cmpVer(clean, REQUIRED_BACKEND_VERSION) < 0
        };
      } catch (_) {}
    };
    try {
      const savedBv = localStorage.getItem('sl_backend_ver');
      if (savedBv) recordBackendVersion(savedBv);
    } catch (_) {}
    const pollCloudIfChanged = async () => {
      const S = ctx.S;
      if ((S.cfg && S.cfg.autoSyncMode === 'manual') || document.visibilityState !== 'visible' || !navigator.onLine || !S.cfg.gasUrl) return;
      if (CloudAdapter.busy || CloudAdapter._polling || (S.syncQueue || []).length) return;
      if (isClient() && !ctx.ACTIVE_CLIENT_ID && !ctx.ACTIVE_PID) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const pm = $('#pinModal'), cm = $('#confirmModal');
      if (ctx.V === 'catat' || (pm && !pm.hidden) || (cm && !cm.hidden)) return;
      CloudAdapter._polling = true;
      try {
        const ctrl = new AbortController(), tmr = setTimeout(() => ctrl.abort(new Error('Timeout (6.5d)')), 6500);
        const res = await fetch(S.cfg.gasUrl, {
          method: 'POST', signal: ctrl.signal,
          body: JSON.stringify({ action: 'sync_check', appToken: S.cfg.appToken || '' })
        });
        clearTimeout(tmr);
        const p = await res.json();
        if (p && p.ok) recordBackendVersion(p.backendVersion || '');
        const srvMs = p && p.serverUpdatedAt ? Number(p.serverUpdatedAt) : 0;
        if (p && p.ok && srvMs > (ctx.LAST_CLOUD_TS + 500) && !(S.syncQueue || []).length && !CloudAdapter.busy) {
          await CloudAdapter.bootPull(false);
        }
      } catch (e) {}
      finally { CloudAdapter._polling = false; }
    };

    function safeStorageGet(key, fallback) {
      try {
        let raw = localStorage.getItem(key);
        if (raw == null || raw === '' || raw === '[object Object]' || raw === 'undefined') return fallback;
        let str = String(raw).trim();
        if (str.indexOf('{}{') === 0) str = str.slice(2);
        for (let i = 0; i < 3; i++) {
          const parsed = JSON.parse(str);
          if (typeof parsed === 'string') { str = parsed.trim(); continue; }
          return (parsed && typeof parsed === 'object') ? parsed : fallback;
        }
        return fallback;
      } catch (e) {
        try { localStorage.removeItem(key); } catch (_) {}
        if (typeof logDiag === 'function') logDiag('warn', 'Storage', `Auto-recovery ${key}: ${e.message}`);
        return fallback;
      }
    }

    const warnQuotaError_ = (err) => {
      if (err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED' || err.code === 22 || err.code === 1014)) {
        if (typeof logDiag === 'function') logDiag('er', 'Storage', 'QuotaExceededError: ' + (err.message || 'Penyimpanan lokal penuh'));
        if (typeof toast === 'function') {
          const now = Date.now();
          if (!global._slLastQuotaToastAt || (now - global._slLastQuotaToastAt) > 15000) {
            global._slLastQuotaToastAt = now;
            toast('Penyimpanan lokal penuh — hapus cache lama atau sinkronkan ke Cloud.', 'warn');
          }
        }
      }
    };
    function safeStorageSet(key, val) {
      try {
        let jsonStr;
        if (typeof val === 'string') {
          safeStorageGet(key + '_tmp_noop', null);
          try { jsonStr = JSON.stringify(JSON.parse(val)); } catch (_) { jsonStr = JSON.stringify({ value: val }); }
        } else {
          jsonStr = JSON.stringify(val);
        }
        localStorage.setItem(key, jsonStr);
        return true;
      } catch (e) {
        warnQuotaError_(e);
        if (typeof logDiag === 'function') logDiag('er', 'Storage', e.message);
        return false;
      }
    }

    const SL_BUS = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('smartlog_realtime_bus') : null;
    if (SL_BUS && typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => { try { SL_BUS.close(); } catch (_) {} });
    }
    if (SL_BUS) {
      SL_BUS.onmessage = (ev) => {
        if (!ev?.data || ev.data.type !== 'STATE_UPDATED') return;
        const fresh = safeStorageGet(STORE_KEY, null);
        const S = ctx.S;
        if (fresh && typeof fresh === 'object' && Number(fresh._localUpdatedAt || 0) > Number((S && S._localUpdatedAt) || 0)) {
          const base = defaultState();
          const nextS = Object.assign(base, fresh);
          nextS.privacyMode = Boolean(nextS.privacyMode);
          nextS.cfg = Object.assign(base.cfg, fresh.cfg || {});
          nextS.vendor = Object.assign(base.vendor, fresh.vendor || {});
          ctx.S = nextS;
          if (fresh.inv) ctx.INV = Object.assign(defaultInv(), fresh.inv);
          applyThemeTokens();
          applyTabBranding();
          render();
        }
      };
    }

    function broadcastStateUpdate(ts) {
      if (SL_BUS) {
        try { SL_BUS.postMessage({ type: 'STATE_UPDATED', ts: ts || Date.now() }); } catch (_) {}
      }
    }

    global.addEventListener('smartlog:sync-toast', (ev) => {
      const d = ev && ev.detail;
      if (d && typeof pushStack === 'function') {
        pushStack(d.title || L('Sinkronisasi Diperbarui', 'Sync Aligned'), d.message || L('Data diselaraskan dengan pembaruan terbaru dari perangkat lain', 'Data synced with newer updates from another device'), d.type || 'info');
      }
      const S = ctx.S;
      if (d && Array.isArray(d.conflictsSkipped) && d.conflictsSkipped.length > 0 && typeof S === 'object' && S && Array.isArray(S.notifs)) {
        const previewIds = d.conflictsSkipped.slice(0, 3).join(', ') + (d.conflictsSkipped.length > 3 ? ', …' : '');
        S.notifs.unshift({
          id: (typeof uid === 'function' ? uid() : 'sync_' + Date.now()),
          ts: Date.now(),
          t: L('Sinkronisasi LWW (Perangkat Lain Lebih Baru)', 'LWW Sync (Newer Cloud Version)'),
          msg: L(
            `${d.conflictsSkipped.length} perubahan offline dilewati karena sudah ada versi lebih baru di Cloud (${previewIds}).`,
            `${d.conflictsSkipped.length} offline edit(s) skipped because a newer Cloud version exists (${previewIds}).`
          ),
          lvl: 'warn',
          read: false
        });
        if (S.notifs.length > 100) S.notifs.length = 100;
        if (typeof save === 'function') save('');
        if (typeof ctx.V === 'string' && ctx.V === 'notif' && typeof render === 'function') render();
      }
    });

    let __slSessionsWindowStart = 0;
    let __slWasInDataTab = false;
    const pollActiveSessionsIfOpen = (force) => {
      try {
        const inData = (ctx.V === 'settings' && ctx.SET_TAB === 'data');
        if (!inData) { __slWasInDataTab = false; return; }
        const now = Date.now();
        if (!__slWasInDataTab || force) { __slWasInDataTab = true; __slSessionsWindowStart = now; }
        if (document.visibilityState !== 'visible' || navigator.onLine === false) return;
        const S = ctx.S;
        if (!S || S.roleMode !== 'owner' || global.__slActiveSessionsLoading) return;
        const gasTarget = Validate.gasUrl(S.cfg && S.cfg.gasUrl);
        if (!gasTarget) return;
        const intervalMs = (now - __slSessionsWindowStart < 180000) ? 8000 : 30000;
        if (!force && (now - Number(global.__slLastSessionsFetchAt || 0)) < (intervalMs - 400)) return;
        global.__slActiveSessionsLoading = true;
        global.__slLastSessionsFetchAt = now;
        const _ac = new AbortController(), _tm = setTimeout(() => _ac.abort(), 12000);
        fetch(gasTarget, {
          method: 'POST', signal: _ac.signal,
          body: JSON.stringify({ action: 'LIST_SESSIONS', role: S.roleMode, ownerPin: S.ownerPin, appToken: (S.cfg && S.cfg.appToken) || '', deviceId: getDeviceId(), deviceLabel: getDeviceLabel() })
        }).then(r => r.json()).then(j => {
          if (j && j.ok) { global.__slActiveSessions = Array.isArray(j.sessions) ? j.sessions : []; global.__slActiveSessionsError = ''; }
        }).catch(() => {}).finally(() => {
          clearTimeout(_tm);
          global.__slActiveSessionsLoading = false;
          if (ctx.V === 'settings' && ctx.SET_TAB === 'data' && typeof render === 'function') render();
        });
      } catch (_) {}
    };
    setInterval(pollCloudIfChanged, 15000);
    setInterval(() => pollActiveSessionsIfOpen(false), 8000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        triggerAutoPull();
        pollActiveSessionsIfOpen(true);
      }
    });
    global.addEventListener('focus', triggerAutoPull);
    global.addEventListener('online', () => {
      ctx.CONN_STATE = 'online';
      updateConnBadge();
      const pm = $('#pinModal');
      if (pm && !pm.hidden && pm.querySelector('.status-scene.is-off')) {
        pm.hidden = true;
        pushStack(L('Koneksi Terhubung Kembali', 'Back Online'), '', 'ok');
      }
      CloudAdapter.flush();
    });
    global.addEventListener('offline', () => { ctx.CONN_STATE = 'offline'; updateConnBadge(); });

    return {
      PREF_ONLY_SYNC_REASONS,
      hasActiveCoreBizQueue,
      updateBeforeUnloadGuard,
      syncMobileIslandState,
      toggleMobileIsland,
      updateConnBadge,
      isCanvasSandbox,
      getDeviceId,
      getDeviceLabel,
      syncClockOffset,
      serverNow,
      updateSyncBaseSnap,
      stampFieldChanges,
      markDeletedId,
      CloudAdapter,
      triggerAutoPull,
      pollCloudIfChanged,
      safeStorageGet,
      safeStorageSet,
      broadcastStateUpdate
    };
  }

  global.SmartLogAppSync = { init };
})(typeof window !== 'undefined' ? window : globalThis);
