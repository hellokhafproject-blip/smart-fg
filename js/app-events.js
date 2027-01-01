/* Smart FG V2 — Global Events, Delegated Actions & Form Handlers (v4.5.7) */
(function (global) {
  'use strict';

  function init(ctx) {
    const {
      $, L, t, rp, pct, esc, fmtNum, parseRp, glLabel, glText, uid, localDateStr, addDaysStr, normCat, kpFromDate, copyTextSafe, withLoader, setBtnBusy, setExportingGuard, showGlobalSplash, pushStack, logDiag, save, saveCalcSim, load, render, defaultState, defaultInv, defaultBrand, getBrand, syncBrandMirrors, findMoodboard, switchThemeSmooth, syncLaunchScreenVisuals, applyTabBranding, getDeviceProf, getSetupMetrics, computeMandiri, computeFreelance, computeVolume, computeBundling, calcCrewEstimate, computeJobOhShare, getSvcsForMode, getClientCtrl, getClientPortfolioList, syncClientDeck, renderClientCarousel, renderGlobalSearchPop, renderMobSearchPop, openSearchModal, closeSearchModal, renderMobDrawer, renderTabbar, syncMobCaret, patchFocusDeck, patchCalcResult, patchCatatPreview, patchInvPreview, syncCatatModeUI, syncCatatCrewBox, renderLogView, renderHelp, renderPricelistCanvas, showCatPkgModal, showConfirm, animateRemoveRow, updateInspectNetPreview, openWaBookModal, showRoleModal, showPinModal, showGearModal, showOfflineOverlay, stopPinLockTimer, syncPinLockUi, calcInvTotals, downloadInvoiceJpg, downloadInvoicePdf, triggerCanvasJpgDownload, canvasToPdfDownload, sendAiQuery, stripMdForCopy, getActiveAiModel, refreshAiModelsFromApi, getAppToken, copyDiagReport, runDeepSelfCheckClient, runAutoHeal, forceClearCacheReload, CloudAdapter, markDeletedId, reconcileLogsAndJobs, recordJob, seedInitialData, serverNow, getDeviceId, getStudioWaUrl, hashPin, genAccessKey, ensureSop, inferSopDefaults, parsePhotoNames, sopClientAction, toggleMobileIsland, isFeatOn, isGuest, Validate, BRAND_PRESET_ICONS, UMK_REGIONS
    } = ctx;
    const toast = (msg, kind = 'info') => (typeof pushStack === 'function' ? pushStack(String(msg || ''), '', kind === 'warn' ? 'wn' : kind) : undefined);

/* Events */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const cm = $('#confirmModal');
  if (cm && !cm.hidden) {
    ctx.CONFIRM_CB = null;
    cm.hidden = true;
    return;
  }
  const pm = $('#pinModal');
  if (pm && !pm.hidden) {
    if (ctx.CATPKG_DIRTY) {
      showConfirm(L('Perubahan Paket Belum Disimpan','Unsaved Package Changes'), L('Tutup jendela ini dan buang perubahan?','Close and discard unsaved changes?'), () => { ctx.CATPKG_DIRTY = false; stopPinLockTimer(); pm.hidden = true; });
      return;
    }
    if (pm.querySelector('.setup-modal-card')) {
      try { localStorage.setItem('sl_setup_dismissed', '1'); } catch (_) {}
    }
    if (typeof window.__slSetupVvhCleanup === 'function') window.__slSetupVvhCleanup();
    stopPinLockTimer();
    pm.classList.add('is-closing');
    setTimeout(() => {
      pm.hidden = true;
      pm.classList.remove('is-closing', 'has-kbd');
      if (window.__slPendingSwReload) {
        const vSw = String(window.__slPendingSwReload);
        window.__slPendingSwReload = '';
        try { sessionStorage.setItem('sl_sw_ver', vSw); } catch (_) {}
        location.reload();
      }
    }, 150);
  }
});
document.addEventListener('click', e => {
  if (!e.target.closest('.srch-wrap')) { const gp = $('#globalSearchPop'); if (gp) gp.hidden = true; }
  if (e.target.id === 'mobDrawerOv' || e.target.id === 'mobDrawer') { const dr=$('#mobDrawer'), ov=$('#mobDrawerOv'); if(dr) dr.hidden=true; if(ov) ov.hidden=true; renderTabbar(); return; }
  if (e.target.id === 'searchModal') { closeSearchModal(); return; }
  const btn = e.target.closest('[data-a]'); if (!btn) return;
  const { a, v } = btn.dataset;
  const OWNER_ONLY_ACTIONS = new Set(['delJob','saveActual','sync_push','quickSync','goSortirSmooth','goStudioSmooth','exportData','resetAll','wipeDeviceApp','copyGasCode','copyPairUrl','saveAiConfig','getPrompt','updatePrompt','archiveOldRecords','confirmDelGear','confirmDelOverhead','runDeepCheck','runAutoHeal','createGcalEvent','clearSwCachesOnly','restoreTrash','emptyTrash','sopUnlockSelection','goSortirWithClientPicks']);
  if ((isGuest() || ctx.IS_PUBLIC_BIO_MODE) && OWNER_ONLY_ACTIONS.has(a)) {
    return pushStack(L('Terkunci','Locked'), t('maskedNotice'), 'warn');
  }
  if (a === 'go') {
    if ((isGuest() || ctx.IS_PUBLIC_BIO_MODE) && (!['home','catalog','sched','inv','ai','help'].includes(v) || (v === 'inv' && !ctx.ACTIVE_PID))) return pushStack(L('Terkunci','Locked'), t('maskedNotice'), 'warn');
    const doGo = () => { ctx.CATAT_DIRTY=false; const dr=$('#mobDrawer'), ov=$('#mobDrawerOv'); if(dr) dr.hidden=true; if(ov) ov.hidden=true; if(v==='settings') ctx.SET_MOB_OPEN=false; ctx.V = v; window.scrollTo(0,0); render(); };
    if (ctx.V === 'catat' && ctx.CATAT_DIRTY && v !== 'catat') { showConfirm(L('Draf Belum Disimpan','Unsaved Draft'), L('Isian Catat Job belum disimpan. Tetap pindah halaman?','Job entry is not saved yet. Leave page anyway?'), doGo); return; }
    doGo();
  }
  else if (a === 'scrollClientSop') { const dr=$('#mobDrawer'), ov=$('#mobDrawerOv'); if(dr) dr.hidden=true; if(ov) ov.hidden=true; ctx.V='home'; render(); setTimeout(()=>{ const el=$('#clientSopCard')||$('.cl-stepper'); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); }, 60); }
  else if (a === 'contactStudioWa') { const dr=$('#mobDrawer'), ov=$('#mobDrawerOv'); if(dr) dr.hidden=true; if(ov) ov.hidden=true; const wa=String(ctx.S.vendor?.wa||'').replace(/[^0-9]/g,''); const studio=(ctx.S.vendor&&ctx.S.vendor.name)||'Studio'; if(wa) window.open(getStudioWaUrl(L(`Halo ${studio}, saya ingin berkonsultasi atau konfirmasi terkait sesi/tagihan saya.`,`Hello ${studio}, I would like to inquire or confirm regarding my session/invoice.`)), '_blank', 'noopener'); else { ctx.V='help'; render(); } }
  else if (a === 'contactExpiredWa') {
    const waNum = String(ctx.S.vendor?.wa || '').replace(/[^0-9]/g, '');
    const msg = L(
      `Halo ${(ctx.S.vendor && ctx.S.vendor.name) || 'Khaf Project'}, saya ingin meminta pembukaan kembali arsip galeri untuk sesi ${ctx.SESSION_EXPIRED_CLIENT || ctx.ACTIVE_PID}.`,
      `Hello ${(ctx.S.vendor && ctx.S.vendor.name) || 'Khaf Project'}, I would like to request reopening the gallery archive for session ${ctx.SESSION_EXPIRED_CLIENT || ctx.ACTIVE_PID}.`
    );
    if (waNum || typeof waUrl === 'function') {
      const target = typeof waUrl === 'function' ? waUrl(waNum, msg) : `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
      window.open(target, '_blank', 'noopener,noreferrer');
    } else {
      ctx.V = 'help'; render();
    }
  }
  else if (a === 'openMobMenu') { const dr=$('#mobDrawer'), ov=$('#mobDrawerOv'); if(dr){ if(!dr.hidden){ dr.hidden=true; if(ov) ov.hidden=true; renderTabbar(); return; } renderMobDrawer(); dr.hidden=false; if(ov) ov.hidden=false; renderTabbar(); requestAnimationFrame(syncMobCaret); setTimeout(syncMobCaret, 190); } }
  else if (a === 'closeMobMenu') { const dr=$('#mobDrawer'), ov=$('#mobDrawerOv'); if(dr) dr.hidden=true; if(ov) ov.hidden=true; renderTabbar(); }
  else if (a === 'spotPrev') { ctx.SPOT_IDX--; patchFocusDeck(); }
  else if (a === 'spotNext') { ctx.SPOT_IDX++; patchFocusDeck(); }
  else if (a === 'sumMetric') { ctx.SUM_METRIC = v; render(); }
  else if (a === 'quickSync') {
    if (btn.classList.contains('is-syncing')) return;
    const _tSync = Date.now();
    ctx.QUICK_SYNC_SPIN_UNTIL = _tSync + 650;
    btn.classList.add('is-syncing'); btn.disabled = true;
    const doneSync = () => setTimeout(() => {
      ctx.QUICK_SYNC_SPIN_UNTIL = 0;
      const b = document.querySelector('[data-a="quickSync"]');
      if (b) { const act = (typeof CloudAdapter!=='undefined'&&CloudAdapter.busy)||ctx.CONN_STATE==='syncing'; b.classList.toggle('is-syncing', act); b.disabled = act; }
    }, Math.max(0, 650 - (Date.now() - _tSync)));
    if (ctx.S.roleMode === 'owner') {
      if (!ctx.S.cfg.gasUrl && !ctx.S.cfg.webhookUrl) {
        save('manual_sync'); doneSync();
        pushStack(L('Tersimpan Lokal','Saved Locally'), L('Data aman di perangkat. Hubungkan URL Apps Script di Pengaturan untuk backup Cloud.','Saved locally. Add Apps Script URL in Settings for Cloud backup.'), 'ok');
      } else if ((ctx.S.syncQueue||[]).length > 0) {
        CloudAdapter.flush().then(() => CloudAdapter.bootPull(true)).then(() => {
          if (!(ctx.S.syncQueue||[]).length) pushStack(L('Backup & Sinkronisasi Berhasil','Cloud Sync Complete'), L('Data lokal dan Cloud sudah sinkron.','Local and Cloud data are in sync.'), 'ok');
          else pushStack(L('Tersimpan di Antrean Lokal','Queued Locally'), L('Koneksi terganggu — data tetap aman di perangkat dan akan tersinkron otomatis.','Connection issue — data stays safe locally and will auto-sync.'), 'warn');
        }).catch(()=>{}).finally(doneSync);
      } else {
        CloudAdapter.bootPull(true).then(() => {
          pushStack(L('Sinkronisasi Cloud Berhasil','Cloud Pull Complete'), L('Data terbaru dari Google Sheets sudah dimuat.','Latest data from Google Sheets loaded.'), 'ok');
        }).catch(()=>{}).finally(doneSync);
      }
    } else {
      if (!navigator.onLine) { doneSync(); return showOfflineOverlay(); }
      CloudAdapter.bootPull(true).finally(doneSync);
    }
  }
  else if (a === 'quickDoneTask') { const tk=ctx.S.tasks.find(x=>x.id===v); if(tk){tk.done=true;save('task_done');render();pushStack(L('Tugas Selesai','Task Done'),tk.title,'ok');} }
  else if (a === 'delBooking') { const b=ctx.S.bookings.find(x=>x.id===v); showConfirm(L('Hapus Jadwal','Delete Schedule'), L(`Hapus jadwal "${b?b.title:''}"?`,`Delete schedule "${b?b.title:''}"?`), () => { if(ctx.EDIT_BOOKING_ID===v) ctx.EDIT_BOOKING_ID=null; markDeletedId(v); ctx.S.bookings.filter(x=>x.id!==v); ctx.S.tasks.filter(t=>t.bookingId===v&&!t.done).forEach(t=>markDeletedId(t.id)); ctx.S.bookings=ctx.S.bookings.filter(x=>x.id!==v); ctx.S.tasks=ctx.S.tasks.filter(t=>!(t.bookingId===v && !t.done)); save('del_booking'); render(); pushStack(L('Jadwal Dihapus','Schedule Deleted'), b?b.title:'', 'ok'); }); }
  else if (a === 'schedView') { ctx.SCHED_VIEW = v; render(); }
  else if (a === 'pickSchedDate') { ctx.SCHED_DATE = v; render(); }
  else if (a === 'shiftSched') { const d=new Date(ctx.SCHED_DATE+'T00:00:00'); if (v==='prevMo'||v==='nextMo') { const targetMo=d.getMonth()+(v==='nextMo'?1:-1), day=d.getDate(); d.setDate(1); d.setMonth(targetMo); const maxD=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(); d.setDate(Math.min(day,maxD)); } else { d.setDate(d.getDate()+(+v)); } ctx.SCHED_DATE=localDateStr(d); render(); }
  else if (a === 'focusBookForm') { const el=$('#bf_title'); if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); setTimeout(()=>el.focus(),250); } }
  else if (a === 'bumpUmk') { ctx.S.cfg.umk=Math.round(ctx.S.cfg.umk*(+v||1.065)); save('umk'); render(); pushStack(L('UMK Disesuaikan','UMK Adjusted'),rp(ctx.S.cfg.umk),'ok'); }
  else if (a === 'setBrandPreset') {
    const b = getBrand(); b.mode = 'preset'; b.presetId = v;
    syncBrandMirrors(); syncLaunchScreenVisuals(); save('theme_update'); render();
  }
  else if (a === 'setBrandDot') {
    const b = getBrand(); b.dotColor = v;
    syncBrandMirrors(); syncLaunchScreenVisuals(); save('theme_update'); render();
  }
  else if (a === 'clearBrandCustomLogo') {
    const b = getBrand(); b.mode = 'preset'; b.customDataUrl = '';
    syncBrandMirrors(); syncLaunchScreenVisuals(); save('theme_update'); render();
    pushStack(L('Logo Kustom Dihapus','Custom Logo Removed'),'','ok');
  }
  else if (a === 'resetBrandIdentity') {
    ctx.S.brand = defaultBrand();
    syncBrandMirrors(); syncLaunchScreenVisuals(); save('theme_update'); render();
    pushStack(L('Identitas Brand Direset','Brand Identity Reset'),'','ok');
  }
  else if (a === 'downloadPwaIcons') {
    const b = getBrand();
    const src = (b.mode === 'upload' && b.customDataUrl)
      ? b.customDataUrl
      : ('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" color="#ffffff">${(BRAND_PRESET_ICONS.find(x=>x.id===b.presetId)||BRAND_PRESET_ICONS[0]).svg}</svg>`));
    const im = new Image();
    im.onload = () => {
      [512, 192].forEach((sz, idx) => {
        const cv = document.createElement('canvas'); cv.width = sz; cv.height = sz;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#121216'; ctx.fillRect(0, 0, sz, sz);
        const pad = Math.round(sz * 0.2), box = sz - pad * 2, rad = Math.round(box * 0.26);
        ctx.fillStyle = '#18181F';
        ctx.beginPath();
        ctx.moveTo(pad + rad, pad); ctx.arcTo(pad + box, pad, pad + box, pad + box, rad);
        ctx.arcTo(pad + box, pad + box, pad, pad + box, rad); ctx.arcTo(pad, pad + box, pad, pad, rad);
        ctx.arcTo(pad, pad, pad + box, pad, rad); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = Math.max(1, Math.round(sz * 0.004)); ctx.stroke();
        const innerPad = Math.round(box * 0.16), innerBox = box - innerPad * 2;
        const sc = Math.min(innerBox / Math.max(1, im.width), innerBox / Math.max(1, im.height));
        const dw = Math.round(im.width * sc), dh = Math.round(im.height * sc);
        ctx.drawImage(im, Math.round((sz - dw) / 2), Math.round((sz - dh) / 2), dw, dh);
        if (b.dotColor !== 'none') {
          const dotOff = Math.round(box * 0.14), dotR = Math.max(4, Math.round(box * 0.065));
          ctx.fillStyle = b.dotColor;
          ctx.beginPath(); ctx.arc(pad + box - dotOff, pad + dotOff, dotR, 0, Math.PI * 2); ctx.fill();
        }
        const link = document.createElement('a');
        link.href = cv.toDataURL('image/png');
        link.download = `icon-${sz}.png`;
        setTimeout(() => { link.click(); }, idx * 300);
      });
      pushStack(L('Ikon 512px & 192px Diunduh','512px & 192px Icons Downloaded'), 'Upload ke folder assets/', 'ok');
    };
    im.onerror = () => pushStack(L('Gagal Mengekspor Ikon','Failed to Export Icons'),'','er');
    im.src = src;
  }
  else if (a === 'setMood') { const mb=findMoodboard(v); if(mb){const R=document.documentElement; if(ctx.S.cfg.anim!=='none'){clearTimeout(ctx.THEME_XFADE_TMR);R.classList.add('theme-xfade');void R.offsetWidth;ctx.THEME_XFADE_TMR=setTimeout(()=>R.classList.remove('theme-xfade'),400);} if(mb.theme==='dark') ctx.S.cfg.lastDarkMoodboard=mb.id; ctx.S.cfg.moodboard=mb.id; ctx.S.theme=mb.theme; ctx.S.cfg.acc=mb.acc; ctx.S.cfg.heroIdx=mb.heroIdx; ctx.S.cfg.heroImg=''; ctx.S.cfg.heroColor=''; save('theme_update'); render(); pushStack(L('Tema Diterapkan','Theme Applied'),mb.name,'ok');} }
  else if (a === 'resetAppearance') { ctx.S.theme='dark'; ctx.S.cfg.moodboard='default_studio'; ctx.S.cfg.acc='#6a47e0'; ctx.S.cfg.heroIdx=0; ctx.S.cfg.heroImg=''; ctx.S.cfg.heroColor=''; ctx.S.cfg.heroOverlay=0.45; ctx.S.cfg.fz='15'; ctx.S.cfg.rad='20'; ctx.S.cfg.shadow='soft'; ctx.S.cfg.anim='on'; ctx.S.cfg.dense=''; ctx.S.cfg.tdense=''; ctx.S.cfg.collapsed=''; ctx.S.cfg.contentWidth='standard'; ctx.S.cfg.tabularNums=''; ctx.S.cfg.tabStyle='classic'; ctx.S.cfg.defaultLanding='home'; save('theme_update'); render(); pushStack(L('Tampilan Direset','Appearance Reset'),'','ok'); }
  else if (a === 'applyLayoutPreset') {
    const p = String(v || 'default');
    if (p === 'compact') {
      Object.assign(ctx.S.cfg, { fz:'14', rad:'12', shadow:'flat', anim:'reduced', dense:'1', tdense:'1', contentWidth:'wide', tabularNums:'1' });
      pushStack(L('Preset Diterapkan','Preset Applied'), L('Compact Pro — padat & efisien untuk kerja cepat.','Compact Pro — dense & crisp for fast work.'), 'ok');
    } else if (p === 'airy') {
      Object.assign(ctx.S.cfg, { fz:'16', rad:'20', shadow:'soft', anim:'on', dense:'', tdense:'', contentWidth:'wide', tabularNums:'1' });
      pushStack(L('Preset Diterapkan','Preset Applied'), L('Airy — lega & nyaman untuk presentasi klien.','Airy — spacious & polished for client view.'), 'ok');
    } else {
      Object.assign(ctx.S.cfg, { fz:'15', rad:'20', shadow:'soft', anim:'on', dense:'', tdense:'', contentWidth:'standard', tabularNums:'' });
      pushStack(L('Preset Diterapkan','Preset Applied'), L('Default — seimbang standar Smart FG.','Default — balanced Smart FG standard.'), 'ok');
    }
    save('theme_update'); render();
  }
  else if (a === 'showAllMenus') { ['showCalc','showCatalog','showCatat','showLog','showSched','showTasks','showInv','showPortal','showAi','showSum','showNotif','showHelp'].forEach(k=>ctx.S.cfg[k]=true); save('theme_update'); render(); pushStack(L('Semua Menu Ditampilkan','All Menus Shown'),'','ok'); }
  else if (a === 'close404Home') { $('#pinModal').hidden=true; if(!['home','calc','catalog','catat','log','sum','sched','tasks','inv','portal','ai','notif','help','settings'].includes(ctx.V)) ctx.V='home'; try{ if(location.search.includes('view=')||location.search.includes('v=')) history.replaceState(null,'',location.pathname); }catch(ex){} render(); }
  else if (a === 'retryConnCheck') { if (navigator.onLine) { $('#pinModal').hidden=true; CloudAdapter.flush(); pushStack(L('Koneksi Terhubung Kembali','Back Online'),'','ok'); } else { pushStack(L('Masih Offline','Still Offline'), L('Periksa Wi-Fi atau data seluler Anda.','Check your Wi-Fi or mobile data.'), 'warn'); } }
  else if (a === 'closeConfirm') { ctx.CONFIRM_CB=null; $('#confirmModal').hidden=true; }
  else if (a === 'doConfirm') { $('#confirmModal').hidden=true; if(ctx.CONFIRM_CB){const fn=ctx.CONFIRM_CB;ctx.CONFIRM_CB=null;fn();} }
  else if (a === 'copyAiIdx') { const m=ctx.AI_MSGS[+v]; if(m) copyTextSafe(stripMdForCopy(m.text), L('Draf bersih disalin ke clipboard','Clean draft copied to clipboard')); }
  else if (a === 'aiRefine') {
    const [idxStr, mode] = String(v||'').split(':');
    const m = ctx.AI_MSGS[+idxStr]; if (!m || !m.text) return;
    const promptMap = {
      variation: L('Kembangkan variasi baru dengan sudut pandang dan diksi berbeda untuk balasan sebelumnya.','Develop a fresh variation with different phrasing and angle for the previous reply.'),
      compact1p: L('Padatkan draf balasan sebelumnya menjadi 1 paragraf utuh siap kirim ke WhatsApp tanpa singkatan.','Condense the previous reply into 1 cohesive WhatsApp-ready paragraph with zero abbreviations.'),
      tone_toggle: L('Ubah nada balasan sebelumnya (jika lembut jadikan lebih tegas profesional, jika tegas jadikan lebih hangat empatik).','Flip the tone of the previous reply (soft to firm professional, or firm to warm empathetic).')
    };
    sendAiQuery(promptMap[mode] || promptMap.variation, { refineMode: mode, prevText: m.text });
  }
  else if (a === 'copyGasCode') { copyTextSafe("/**\n * Smart Log & Studio Suite V2 — RDBMS Backend Google Apps Script (Code.gs)\n * Arsitektur: GitHub Pages (index.html) <-> doPost(e) / doGet(e) <-> Google Sheets RDBMS + Gemini AI\n * RBAC: 2 Peran (Owner & Client) · Virtual Indexing (TextFinder + CacheService) · Auto-Archive\n *\n * CARA PASANG:\n * 1. Tempel kode ini ke Code.gs di Google Apps Script.\n * 2. Project Settings -> Script Properties:\n *    - GEMINI_API_KEY : &lt;API Key Gemini Anda&gt;\n *    - APP_TOKEN      : <Token pairing rahasia, samakan dengan Pengaturan web>\n *    - OWNER_PIN      : <Opsional, kosongkan jika dikelola dari Web App>\n * 3. Jalankan setupDatabase() sekali -> Deploy -> Kelola deployment -> Edit -> Versi baru.\n */\n\nconst BACKEND_VERSION = '6.2.6';\nconst DB_SHEET = 'SmartLog_DB';\nconst PROMPT_SHEET = 'AI_System_Prompt';\nconst TBL_USERS = 'Users';\nconst TBL_PACKAGES = 'Packages';\nconst TBL_PROJECTS = 'Projects';\nconst TBL_LOGS = 'Logs';\nconst TBL_TASKS = 'Tasks';\nconst TBL_CHAT = 'ChatHistory';\nconst TBL_ARCHIVE = 'Projects_Archive';\nconst TBL_SORTIR = 'Log_Sortir_Foto';\nconst TBL_META = 'Sync_Meta';\nconst TBL_ARCHIVE_HISTORY = 'Archive_History';\nconst TBL_ACCESS_GUARDS = 'Project_Access_Guards';\nconst TBL_SESSIONS = 'Active_Sessions';\n\nconst SCHEMA_SPECS = [\n  { name: DB_SHEET, headers: ['state_json', 'updated_at', 'version'] },\n  { name: PROMPT_SHEET, headers: ['parameter', 'content'] },\n  { name: TBL_USERS, headers: ['user_id', 'role', 'name', 'email', 'phone', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_PACKAGES, headers: ['package_id', 'category', 'name', 'mode', 'public_price', 'kuota_min', 'kuota_max', 'tipe_alur', 'show_public', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_PROJECTS, headers: ['project_id', 'client_id', 'package_id', 'title', 'event_date', 'event_time', 'status', 'paid', 'stage', 'link_gdrive_utama', 'sop_status', 'label_antrean', 'kuota_min', 'kuota_max', 'kuota_addon_edit', 'rincian_cetak_addon', 'jumlah_revisi', 'waktu_link_diserahkan', 'waktu_list_diterima', 'waktu_edit_diunggah', 'waktu_final_selesai', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_ARCHIVE, headers: ['project_id', 'client_id', 'package_id', 'title', 'event_date', 'event_time', 'status', 'paid', 'stage', 'link_gdrive_utama', 'sop_status', 'label_antrean', 'kuota_min', 'kuota_max', 'kuota_addon_edit', 'rincian_cetak_addon', 'jumlah_revisi', 'waktu_link_diserahkan', 'waktu_list_diterima', 'waktu_edit_diunggah', 'waktu_final_selesai', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_LOGS, headers: ['log_id', 'project_id', 'client_id', 'package_id', 'event_date', 'title', 'mode', 'hours_actual', 'direct_cost', 'income', 'net_profit', 'status', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_TASKS, headers: ['task_id', 'project_id', 'title', 'due_date', 'priority', 'done', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_CHAT, headers: ['chat_id', 'role', 'client_id', 'question', 'reply', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_SORTIR, headers: ['session_id', 'project_name', 'session_date', 'total_photos', 'passed_photos', 'rejected_photos', 'best_shots', 'created_at', 'updated_at', 'updated_by'] },\n  { name: TBL_META, headers: ['key', 'value', 'updated_at'] },\n  { name: TBL_ARCHIVE_HISTORY, headers: ['record_type', 'record_id', 'project_id', 'status', 'record_date', 'title_or_client', 'amount_or_info', 'archived_at', 'raw_payload_json'] },\n  { name: TBL_ACCESS_GUARDS, headers: ['project_id', 'max_devices', 'devices_json', 'require_wa4', 'updated_at'] },\n  { name: TBL_SESSIONS, headers: ['device_id', 'device_label', 'role', 'last_seen_at', 'status', 'updated_at'] }\n];\n\nfunction setupDatabase() {\n  const ss = SpreadsheetApp.getActiveSpreadsheet();\n  SCHEMA_SPECS.forEach(spec => {\n    let sh = ss.getSheetByName(spec.name);\n    if (!sh) {\n      sh = ss.insertSheet(spec.name);\n      sh.getRange(1, 1, 1, spec.headers.length).setValues([spec.headers]);\n      if (spec.name === DB_SHEET) {\n        sh.getRange('A2:C2').setValues([['{}', new Date(), 'V2-RDBMS']]);\n      } else if (spec.name === PROMPT_SHEET) {\n        sh.getRange('A2:B3').setValues([\n          ['System_Instruction', 'Kamu adalah Smart Assistant resmi studio fotografi. Jawab ramah, ringkas, berbasis data riil pada database, dan bantu hitung harga aman tanpa rugi.'],\n          ['Catatan_Tambahan', 'Selalu gunakan mata uang Rupiah (Rp) dan tawarkan opsi DP 30-50% saat klien ingin booking.']\n        ]);\n      }\n    } else if (sh.getLastRow() === 0) {\n      sh.getRange(1, 1, 1, spec.headers.length).setValues([spec.headers]);\n    }\n  });\n  const shProj = ss.getSheetByName(TBL_PROJECTS), shLogs = ss.getSheetByName(TBL_LOGS);\n  if (shProj && shLogs && shProj.getLastRow() < 2 && shLogs.getLastRow() < 2) {\n    try {\n      const rawDb = readDbJson_(ss);\n      if (rawDb && rawDb !== '{}') syncRelationalTables_(ss, JSON.parse(rawDb), 'auto_migration');\n    } catch (me) {}\n  }\n}\n\nfunction jsonOut(obj) {\n  return ContentService.createTextOutput(JSON.stringify(obj))\n    .setMimeType(ContentService.MimeType.JSON);\n}\n\nfunction normalizeRole(role) {\n  const r = String(role || 'client').toLowerCase();\n  return (r === 'admin' || r === 'owner') ? 'owner' : 'client';\n}\n\nfunction verifyAppToken(payload) {\n  payload = payload || {};\n  const serverTok = PropertiesService.getScriptProperties().getProperty('APP_TOKEN') || '';\n  if (!serverTok) return true;\n  const tok = String(payload.appToken || payload.token || '').trim();\n  return timingSafeEqual_(tok, String(serverTok).trim());\n}\n\nfunction timingSafeEqual_(a, b) {\n  const sa = String(a || '');\n  const sb = String(b || '');\n  const len = Math.max(sa.length, sb.length);\n  let diff = sa.length ^ sb.length;\n  for (let i = 0; i < len; i++) {\n    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);\n  }\n  return diff === 0;\n}\n\nfunction sha256Hex_(str) {\n  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(str || ''), Utilities.Charset.UTF_8);\n  return raw.map(b => ((b < 0 ? b + 256 : b).toString(16).padStart(2, '0'))).join('');\n}\n\nfunction verifyOwner(payload) {\n  payload = payload || {};\n  const serverPin = String(PropertiesService.getScriptProperties().getProperty('OWNER_PIN') || '');\n  if (normalizeRole(payload.role) !== 'owner') return false;\n  if (!serverPin) return true;\n  const expectedHash = serverPin.indexOf('sha256:') === 0\n    ? serverPin.slice(7).toLowerCase()\n    : sha256Hex_(serverPin);\n  const givenPin = String(payload.ownerPin || '');\n  if (givenPin) {\n    return timingSafeEqual_(sha256Hex_(givenPin), expectedHash);\n  }\n  const givenHash = String(payload.pinHash || '').trim().toLowerCase();\n  if (/^[a-f0-9]{64}$/.test(givenHash)) {\n    return timingSafeEqual_(givenHash, expectedHash);\n  }\n  return false;\n}\n\n/**\n * Editor-only emergency helper (TIDAK diekspos via doGet/doPost).\n * Jalankan manual dari Google Apps Script Editor jika Owner lupa PIN:\n *   resetOwnerPinHash('PIN_BARU_MIN_6_KARAKTER');\n */\nfunction resetOwnerPinHash(newPin) {\n  const clean = String(newPin || '').trim();\n  if (clean.length < 6) {\n    throw new Error('PIN baru wajib minimal 6 karakter.');\n  }\n  const hashed = 'sha256:' + sha256Hex_(clean);\n  PropertiesService.getScriptProperties().setProperty('OWNER_PIN', hashed);\n  try { CacheService.getScriptCache().removeAll(['pin_fail', 'pin_lock']); } catch (_) {}\n  Logger.log('OWNER_PIN berhasil diperbarui ke format sha256:<hex>. Tidak perlu redeploy.');\n  return { ok: true, format: 'sha256' };\n}\n\nfunction makePk_(prefix, seed) {\n  const clean = String(seed || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);\n  return prefix + '-' + (clean || Utilities.getUuid().slice(0, 8));\n}\n\n/* ==================== VIRTUAL INDEXING (TextFinder + ScriptCache) ==================== */\nfunction getIndexCacheKey_(sheetName) {\n  return 'vidx_' + sheetName;\n}\n\nfunction getRowMapFromCache_(sheetName) {\n  try {\n    const raw = CacheService.getScriptCache().get(getIndexCacheKey_(sheetName));\n    return raw ? JSON.parse(raw) : {};\n  } catch (e) {\n    return {};\n  }\n}\n\nfunction saveRowMapToCache_(sheetName, mapObj) {\n  try {\n    const keys = Object.keys(mapObj || {});\n    if (keys.length > 800) return; // Jaga batas 100KB CacheService\n    CacheService.getScriptCache().put(getIndexCacheKey_(sheetName), JSON.stringify(mapObj), 600); // 10 menit\n  } catch (e) {}\n}\n\nfunction updatePkIndexCache_(sheetName, pkValue, rowIdx) {\n  if (!sheetName || !pkValue || !(Number(rowIdx) >= 2)) return;\n  const rowMap = getRowMapFromCache_(sheetName);\n  rowMap[String(pkValue).trim()] = Number(rowIdx);\n  saveRowMapToCache_(sheetName, rowMap);\n}\n\nfunction invalidateIndexCache_(sheetName) {\n  try { CacheService.getScriptCache().remove(getIndexCacheKey_(sheetName)); } catch (e) {}\n}\n\nfunction findRowByPk_(sh, pkValue) {\n  if (!sh || !pkValue) return 0;\n  const pk = String(pkValue).trim();\n  const sName = sh.getName();\n  const rowMap = getRowMapFromCache_(sName);\n  const cachedRow = Number(rowMap[pk] || 0);\n  if (cachedRow >= 2 && cachedRow <= sh.getLastRow()) {\n    const curVal = String(sh.getRange(cachedRow, 1).getValue() || '').trim();\n    if (curVal === pk) return cachedRow;\n  }\n  const lastRow = sh.getLastRow();\n  if (lastRow < 2) return 0;\n  const finder = sh.getRange(2, 1, lastRow - 1, 1).createTextFinder(pk).matchEntireCell(true).findNext();\n  if (finder) {\n    const foundRow = finder.getRow();\n    rowMap[pk] = foundRow;\n    saveRowMapToCache_(sName, rowMap);\n    return foundRow;\n  }\n  return 0;\n}\n\n\nfunction mergeRecordFieldDelta_(existing, incoming) {\n  if (!existing || typeof existing !== 'object') return incoming;\n  if (!incoming || typeof incoming !== 'object') return existing;\n  const out = JSON.parse(JSON.stringify(existing));\n  const eFt = (existing._fieldTs && typeof existing._fieldTs === 'object') ? existing._fieldTs : {};\n  const iFt = (incoming._fieldTs && typeof incoming._fieldTs === 'object') ? incoming._fieldTs : {};\n  const outFt = Object.assign({}, eFt);\n  const eTs = toTimestampMs_(existing.updated_at || existing.ts);\n  const iTs = toTimestampMs_(incoming.updated_at || incoming.ts);\n\n  Object.keys(incoming).forEach(k => {\n    if (k === '_fieldTs' || k === '_deltaEvents' || k === 'sop') return;\n    if (k === 'paid') {\n      const ePaid = !!existing.paid, iPaid = !!incoming.paid;\n      if (iFt.paid && eFt.paid) {\n        if (Number(iFt.paid) >= Number(eFt.paid)) { out.paid = iPaid; outFt.paid = iFt.paid; }\n      } else {\n        out.paid = ePaid || iPaid;\n      }\n      return;\n    }\n    if (k === 'stage') {\n      if (iFt.stage && eFt.stage) {\n        if (Number(iFt.stage) >= Number(eFt.stage)) { out.stage = incoming.stage; outFt.stage = iFt.stage; }\n      } else {\n        out.stage = Math.max(Number(existing.stage || 0), Number(incoming.stage || 0));\n      }\n      return;\n    }\n    if (k === 'note' && typeof existing.note === 'string' && typeof incoming.note === 'string') {\n      const a = existing.note.trim(), b = incoming.note.trim();\n      if (a && b && a !== b) {\n        if (b.indexOf(a) !== -1) out.note = incoming.note;\n        else if (a.indexOf(b) !== -1) out.note = existing.note;\n        else out.note = a + '\\n[Sync]: ' + b;\n        outFt.note = Math.max(Number(eFt.note || eTs || 0), Number(iFt.note || iTs || 0));\n        return;\n      }\n    }\n    const lf = Number(iFt[k] || iTs || 0);\n    const sf = Number(eFt[k] || eTs || 0);\n    if (lf >= sf) {\n      out[k] = incoming[k];\n      if (iFt[k]) outFt[k] = iFt[k];\n    }\n  });\n\n  // Union-merge _deltaEvents\n  if (Array.isArray(existing._deltaEvents) || Array.isArray(incoming._deltaEvents)) {\n    const evMap = {};\n    (existing._deltaEvents || []).forEach(ev => { if (ev && ev.id) evMap[ev.id] = ev; });\n    (incoming._deltaEvents || []).forEach(ev => { if (ev && ev.id && !evMap[ev.id]) evMap[ev.id] = ev; });\n    out._deltaEvents = Object.keys(evMap).map(id => evMap[id]);\n  }\n\n  // Monotonic SOP merge if booking\n  if (existing.sop || incoming.sop) {\n    const ps = existing.sop || {}, ls = incoming.sop || {};\n    const msop = Object.assign({}, ps, ls);\n    ['waktu_link_diserahkan', 'waktu_list_diterima', 'waktu_edit_diunggah', 'waktu_final_selesai'].forEach(tk => {\n      msop[tk] = Math.max(Number(ps[tk] || 0), Number(ls[tk] || 0)) || 0;\n    });\n    msop.jumlah_revisi = Math.max(Number(ps.jumlah_revisi || 0), Number(ls.jumlah_revisi || 0));\n    if (!msop.link_gdrive_utama) msop.link_gdrive_utama = ps.link_gdrive_utama || ls.link_gdrive_utama || '';\n    if (!(msop.pilihan_foto || []).length && (ps.pilihan_foto || []).length) msop.pilihan_foto = ps.pilihan_foto;\n    if (!(msop.pilihan_addon_foto || []).length && (ps.pilihan_addon_foto || []).length) msop.pilihan_addon_foto = ps.pilihan_addon_foto;\n    out.sop = msop;\n  }\n\n  out._fieldTs = outFt;\n  out.updated_at = Math.max(eTs, iTs, Date.now());\n  return out;\n}\n\nfunction sanitizeCellText_(val) {\n  if (typeof val !== 'string') return val;\n  if (/^[=+\\-@]/.test(val.trimStart())) return \"'\" + val;\n  return val;\n}\n\nfunction toTimestampMs_(val) {\n  if (val instanceof Date) {\n    const t = val.getTime();\n    return Number.isFinite(t) ? t : 0;\n  }\n  if (typeof val === 'number') {\n    return Number.isFinite(val) && val > 0 ? val : 0;\n  }\n  if (typeof val === 'string') {\n    const trimmed = val.trim();\n    if (!trimmed) return 0;\n    if (/^\\d+$/.test(trimmed)) {\n      const n = Number(trimmed);\n      return Number.isFinite(n) && n > 0 ? n : 0;\n    }\n    const parsed = Date.parse(trimmed);\n    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;\n  }\n  return 0;\n}\n\nfunction upsertRowByPk_(sh, pkValue, rowArray, actor, incomingUpdatedAt) {\n  const nowIso = new Date().toISOString();\n  const rowIdx = findRowByPk_(sh, pkValue);\n  const sName = sh.getName();\n  const rawIncomingTs = incomingUpdatedAt !== undefined ? incomingUpdatedAt : rowArray[rowArray.length - 2];\n  const incomingMs = toTimestampMs_(rawIncomingTs);\n\n  if (rowIdx >= 2) {\n    const metaVals = sh.getRange(rowIdx, rowArray.length - 2, 1, 2).getValues()[0];\n    const createdAt = metaVals[0] || nowIso;\n    const existingMs = toTimestampMs_(metaVals[1]);\n    if (incomingMs > 0 && existingMs > incomingMs) {\n      return {\n        skipped: true,\n        reason: 'lww_conflict',\n        pk: String(pkValue),\n        existingUpdatedAt: existingMs,\n        incomingUpdatedAt: incomingMs,\n        rowIdx: rowIdx\n      };\n    }\n    const out = rowArray.map(v => sanitizeCellText_(v));\n    out[out.length - 3] = createdAt;\n    out[out.length - 2] = incomingMs > 0 ? new Date(incomingMs).toISOString() : nowIso;\n    out[out.length - 1] = actor || 'system';\n    sh.getRange(rowIdx, 1, 1, out.length).setValues([out]);\n    return { skipped: false, rowIdx: rowIdx };\n  }\n  const out = rowArray.map(v => sanitizeCellText_(v));\n  out[out.length - 3] = nowIso;\n  out[out.length - 2] = incomingMs > 0 ? new Date(incomingMs).toISOString() : nowIso;\n  out[out.length - 1] = actor || 'system';\n  sh.appendRow(out);\n  const newRow = sh.getLastRow();\n  const rowMap = getRowMapFromCache_(sName);\n  rowMap[String(pkValue)] = newRow;\n  saveRowMapToCache_(sName, rowMap);\n  return { skipped: false, rowIdx: newRow };\n}\n\n/* ==================== HARI KERJA & SOP ENGINE ==================== */\nfunction bizDaysBetween_(msA, msB) {\n  if (!msA || !msB || msB <= msA) return 0;\n  const d = new Date(msA); d.setHours(0, 0, 0, 0);\n  const end = new Date(msB); end.setHours(0, 0, 0, 0);\n  let cnt = 0;\n  while (d.getTime() < end.getTime()) {\n    d.setDate(d.getDate() + 1);\n    const day = d.getDay();\n    if (day !== 0 && day !== 6) cnt++;\n  }\n  return cnt;\n}\n\nfunction addBizDays_(ms, days) {\n  const d = new Date(ms || Date.now());\n  let rem = Math.max(0, Number(days) || 0);\n  while (rem > 0) {\n    d.setDate(d.getDate() + 1);\n    const day = d.getDay();\n    if (day !== 0 && day !== 6) rem--;\n  }\n  return d.getTime();\n}\n\nfunction sanitizeSopForClient_(b, defaultKeepDays) {\n  if (!b || !b.sop) return null;\n  const s = JSON.parse(JSON.stringify(b.sop));\n  const now = Date.now();\n  let finalMs = s.waktu_final_selesai || 0;\n  if (!finalMs && s.waktu_edit_diunggah && !s.revisi_paused && (s.jumlah_revisi || 0) === 0) {\n    if (bizDaysBetween_(s.waktu_edit_diunggah, now) > 2) finalMs = addBizDays_(s.waktu_edit_diunggah, 2);\n  }\n  const fallbackKeep = Math.min(365, Math.max(1, Number(defaultKeepDays) || 14));\n  const keepMax = s.tipe_alur === 'CUSTOM_FLOW' ? (Number(s.custom_keep_days) || fallbackKeep) : fallbackKeep;\n  const archived = !!(finalMs && bizDaysBetween_(finalMs, now) > keepMax);\n  if (!s.waktu_link_diserahkan || archived) s.link_gdrive_utama = '';\n  if (typeof s.daftar_kandidat_foto === 'string' && s.daftar_kandidat_foto.length > 24000) {\n    s.daftar_kandidat_foto = s.daftar_kandidat_foto.slice(0, 24000);\n  }\n  s.harga_addon_foto = Math.max(0, Math.round(Number(s.harga_addon_foto) || 25000));\n  if (!Array.isArray(s.pilihan_foto)) s.pilihan_foto = [];\n  if (!Array.isArray(s.pilihan_addon_foto)) s.pilihan_addon_foto = [];\n  if (!s.catatan_foto || typeof s.catatan_foto !== 'object' || Array.isArray(s.catatan_foto)) s.catatan_foto = {};\n  return s;\n}\n\n/* ==================== DCL (ACCESS CONTROL PER ROLE) ==================== */\nfunction filterStateByRole(state, role, clientId, pid, key) {\n  state = state || {};\n  role = normalizeRole(role);\n  if (role === 'owner') return state;\n  const safeVendor = {\n    name: state.vendor?.name || '', email: state.vendor?.email || '',\n    ig: state.vendor?.ig || '', addr: state.vendor?.addr || '',\n    logoText: state.vendor?.logoText || '', bank: state.vendor?.bank || ''\n  };\n  const safeCatalog = (state.katalogLayanan || [])\n    .filter(k => k.showPublic !== false)\n    .map(k => ({ id: k.id, category: k.category || 'Lainnya', name: k.name, shoot: k.shoot, fin: k.fin, publicPrice: k.publicPrice, deliverables: k.deliverables }));\n  const pId = String(pid || '').trim(), pKey = String(key || '').trim();\n  const cid = String(clientId || '').trim().toLowerCase();\n  const bookings = pId\n    ? (state.bookings || []).filter(b => String(b.id || '') === pId && (!b.accessKey || String(b.accessKey) === pKey))\n    : (cid ? (state.bookings || []).filter(b => String(b.client || '').toLowerCase().includes(cid) || String(b.title || '').toLowerCase().includes(cid)) : []);\n  return {\n    vendor: safeVendor,\n    cfg: {\n      brandName: (state.cfg && state.cfg.brandName) || 'Smart Log',\n      brandIcon: (state.cfg && state.cfg.brandIcon) || 'cam',\n      brandLogo: (state.cfg && state.cfg.brandLogo) || '',\n      clientCtrl: (state.cfg && state.cfg.clientCtrl) || { showProgress:true, showBilling:true, lockDownload:'auto', showPortfolio:true, showConcierge:true, sessionStage:2, deliveryUrl:'' }\n    },\n    portfolio: Array.isArray(state.portfolio) ? state.portfolio : [],\n    katalogLayanan: safeCatalog,\n    bookings: bookings.map(b => {\n      const lk = b.lockDl || (state.cfg && state.cfg.clientCtrl && state.cfg.clientCtrl.lockDownload) || 'auto';\n      const pd = !!(b.paid || b.status === 'Selesai' || b.status === 'Dibayar');\n      const allowUrl = lk === 'unlocked' || (lk === 'auto' && pd);\n      return { id: b.id, client: b.client || '', title: b.title, date: b.date, time: b.time, status: b.status, stage: b.stage || 0, lockDl: lk, paid: pd, dlUrl: allowUrl ? (b.dlUrl || '') : '', sop: sanitizeSopForClient_(b, state && state.cfg && state.cfg.sopKeepDays) };\n    })\n  };\n}\n\nfunction formatPublicDate_(val) {\n  if (!val) return '';\n  if ((val instanceof Date || Object.prototype.toString.call(val) === '[object Date]') && !isNaN(val.getTime())) {\n    try {\n      return Utilities.formatDate(val, Session.getScriptTimeZone() || 'Asia/Jakarta', 'yyyy-MM-dd');\n    } catch (_) {\n      return val.toISOString().slice(0, 10);\n    }\n  }\n  return String(val).trim();\n}\n\nfunction formatPublicIso_(val) {\n  if (!val) return '';\n  if ((val instanceof Date || Object.prototype.toString.call(val) === '[object Date]') && !isNaN(val.getTime())) return val.toISOString();\n  return String(val).trim();\n}\n\nfunction buildPublicSessionProject_(r) {\n  if (!r) return null;\n  const sopStatus = String(r[10] || '').trim();\n  const linkDiserahkan = formatPublicIso_(r[17]);\n  const isArchived = /^archived$/i.test(sopStatus);\n  return {\n    project_id: String(r[0] || '').trim(),\n    package_id: String(r[2] || '').trim(),\n    title: String(r[3] || '').trim(),\n    event_date: formatPublicDate_(r[4]),\n    event_time: String(r[5] || '').trim(),\n    status: String(r[6] || '').trim(),\n    stage: Number(r[8]) || 1,\n    link_gdrive_utama: (!isArchived && linkDiserahkan) ? String(r[9] || '').trim() : '',\n    sop_status: sopStatus,\n    label_antrean: String(r[11] || '').trim(),\n    kuota_min: Number(r[12]) || 0,\n    kuota_max: Number(r[13]) || 0,\n    kuota_addon_edit: Number(r[14]) || 0,\n    rincian_cetak_addon: String(r[15] || '').trim(),\n    jumlah_revisi: Number(r[16]) || 0,\n    waktu_link_diserahkan: linkDiserahkan,\n    waktu_list_diterima: formatPublicIso_(r[18]),\n    waktu_edit_diunggah: formatPublicIso_(r[19]),\n    waktu_final_selesai: formatPublicIso_(r[20])\n  };\n}\n\nfunction handlePublicPortal_(params) {\n  try {\n    const ss = SpreadsheetApp.getActiveSpreadsheet();\n    const publicPackages = [];\n    const shPkg = ss.getSheetByName(TBL_PACKAGES);\n    if (shPkg && shPkg.getLastRow() >= 2) {\n      const pkgVals = shPkg.getRange(2, 1, shPkg.getLastRow() - 1, 12).getValues();\n      for (let i = 0; i < pkgVals.length; i++) {\n        const r = pkgVals[i];\n        const showPublic = r[8] === true || String(r[8] || '').trim().toLowerCase() === 'true';\n        const pkgName = String(r[2] || '').trim();\n        if (!showPublic || !pkgName) continue;\n        publicPackages.push({\n          package_id: String(r[0] || '').trim(),\n          category: String(r[1] || 'Lainnya').trim(),\n          name: pkgName,\n          mode: String(r[3] || 'Mandiri').trim(),\n          public_price: Number(r[4]) || 0,\n          kuota_min: Number(r[5]) || 0,\n          kuota_max: Number(r[6]) || 0,\n          tipe_alur: String(r[7] || 'CLIENT_SELECT').trim()\n        });\n      }\n    }\n\n    const bookedDates = [];\n    const sessionIdRaw = String((params && params.sessionId) || '').trim();\n    const sessionIdLower = sessionIdRaw.toLowerCase();\n    const sessionPkLower = sessionIdRaw ? makePk_('PRJ', sessionIdRaw).toLowerCase() : '';\n    let matchedRow = null;\n\n    const inactiveRe = /^(selesai|lunas|completed|done|batal|dibatalkan|cancelled|canceled|archived)$/i;\n    const cancelledRe = /^(batal|dibatalkan|cancelled|canceled)$/i;\n    const finishedRe = /^(paid|lunas|selesai|completed|done|archived)$/i;\n    const sopFinishedRe = /^(selesai|archived|final)$/i;\n\n    const shProj = ss.getSheetByName(TBL_PROJECTS);\n    if (shProj && shProj.getLastRow() >= 2) {\n      const projVals = shProj.getRange(2, 1, shProj.getLastRow() - 1, 24).getValues();\n      for (let i = 0; i < projVals.length; i++) {\n        const r = projVals[i];\n        const prjId = String(r[0] || '').trim();\n        const eventDate = formatPublicDate_(r[4]);\n        const status = String(r[6] || '').trim();\n        const sopStatus = String(r[10] || '').trim();\n\n        if (eventDate && !inactiveRe.test(status) && !inactiveRe.test(sopStatus)) {\n          bookedDates.push({\n            event_date: eventDate,\n            status: status || 'Booked'\n          });\n        }\n\n        if (sessionIdLower && !matchedRow) {\n          const prjLower = prjId.toLowerCase();\n          if (prjLower === sessionIdLower || (sessionPkLower && prjLower === sessionPkLower)) {\n            matchedRow = r;\n          }\n        }\n      }\n    }\n\n    if (sessionIdLower && !matchedRow) {\n      const shArch = ss.getSheetByName(TBL_ARCHIVE);\n      if (shArch && shArch.getLastRow() >= 2) {\n        const archVals = shArch.getRange(2, 1, shArch.getLastRow() - 1, 24).getValues();\n        for (let i = 0; i < archVals.length; i++) {\n          const r = archVals[i];\n          const prjLower = String(r[0] || '').trim().toLowerCase();\n          if (prjLower === sessionIdLower || (sessionPkLower && prjLower === sessionPkLower)) {\n            matchedRow = r;\n            break;\n          }\n        }\n      }\n    }\n\n    let sessionProject = null;\n    let sessionExpired = false;\n    let expiredReason = '';\n    let resolvedClientName = '';\n\n    if (sessionIdLower) {\n      if (!matchedRow) {\n        sessionExpired = true;\n        expiredReason = 'not_found';\n      } else {\n        const clientId = String(matchedRow[1] || '').trim();\n        if (clientId) {\n          const shUsers = ss.getSheetByName(TBL_USERS);\n          if (shUsers && shUsers.getLastRow() >= 2) {\n            const uVals = shUsers.getRange(2, 1, shUsers.getLastRow() - 1, 8).getValues();\n            for (let u = 0; u < uVals.length; u++) {\n              if (String(uVals[u][0] || '').trim() === clientId) {\n                resolvedClientName = String(uVals[u][2] || '').trim();\n                break;\n              }\n            }\n          }\n        }\n        if (!resolvedClientName) resolvedClientName = String(matchedRow[3] || '').trim();\n\n        const rowStatus = String(matchedRow[6] || '').trim();\n        const rowPaid = matchedRow[7] === true || String(matchedRow[7] || '').trim().toLowerCase() === 'true';\n        const rowSopStatus = String(matchedRow[10] || '').trim();\n\n        if (cancelledRe.test(rowStatus)) {\n          sessionExpired = true;\n          expiredReason = 'cancelled';\n        } else if (rowPaid || finishedRe.test(rowStatus) || sopFinishedRe.test(rowSopStatus)) {\n          const updMs = toTimestampMs_(matchedRow[22]);\n          const evMs = toTimestampMs_(matchedRow[4]);\n          const finalMs = toTimestampMs_(matchedRow[20]);\n          const refMs = finalMs || updMs || evMs;\n          const sessDays = Math.min(365, Math.max(7, Number(PropertiesService.getScriptProperties().getProperty('CLIENT_SESSION_DAYS') || 60) || 60));\n          const sixtyDaysMs = sessDays * 24 * 60 * 60 * 1000;\n          const isOver60d = (refMs > 0 && (Date.now() - refMs) > sixtyDaysMs) || (evMs > 0 && (Date.now() - evMs) > sixtyDaysMs && (!updMs || (Date.now() - updMs) > sixtyDaysMs));\n          if (isOver60d) {\n            sessionExpired = true;\n            expiredReason = 'expired_60d';\n          } else {\n            sessionProject = buildPublicSessionProject_(matchedRow);\n          }\n        } else {\n          sessionProject = buildPublicSessionProject_(matchedRow);\n        }\n      }\n    }\n\n    // v6.2.3: Magic Link Guard (accessKey + WA last-4 + Device Seat Cap)\n    let sessionAuthRequired = false;\n    let authReason = '';\n    let guardMaxDev = 2;\n    let guardUsedDev = 0;\n    if (sessionProject && !sessionExpired) {\n      const dbRawG = safeParseJson_(readDbJson_(ss), {});\n      const ccG = (dbRawG && dbRawG.cfg && dbRawG.cfg.clientCtrl) ? dbRawG.cfg.clientCtrl : {};\n      const bkG = (Array.isArray(dbRawG.bookings) ? dbRawG.bookings : []).find(function(x) {\n        return x && (String(x.id || '').toLowerCase() === sessionIdLower || makePk_('PRJ', x.id || '').toLowerCase() === sessionPkLower);\n      }) || null;\n      const reqKey = String((params && params.key) || '').trim();\n      if (bkG && bkG.accessKey && reqKey !== String(bkG.accessKey).trim()) {\n        sessionProject = null;\n        sessionAuthRequired = true;\n        authReason = 'invalid_key';\n      } else {\n        const requireWa4 = ccG.requireWa4 !== false;\n        const maxDevCfg = (ccG.maxClientDevices !== undefined && ccG.maxClientDevices !== null) ? Number(ccG.maxClientDevices) : 2;\n        guardMaxDev = Math.max(0, Math.min(10, isNaN(maxDevCfg) ? 2 : Math.round(maxDevCfg)));\n        const rawPhone = String((bkG && (bkG.clientWa || bkG.phone || bkG.wa)) || '').replace(/[^0-9]/g, '');\n        const reqWa4 = String((params && params.wa4) || '').replace(/[^0-9]/g, '').slice(-4);\n        if (requireWa4 && rawPhone.length >= 4 && reqWa4 !== rawPhone.slice(-4)) {\n          sessionProject = null;\n          sessionAuthRequired = true;\n          authReason = reqWa4 ? 'invalid_wa4' : 'wa4_required';\n        } else if (guardMaxDev > 0) {\n          const devId = String((params && params.deviceId) || '').trim().slice(0, 64);\n          let shGuard = ss.getSheetByName(TBL_ACCESS_GUARDS);\n          if (!shGuard) {\n            shGuard = ss.insertSheet(TBL_ACCESS_GUARDS);\n            shGuard.getRange(1, 1, 1, 5).setValues([['project_id', 'max_devices', 'devices_json', 'require_wa4', 'updated_at']]);\n          }\n          const gPk = String(sessionProject.project_id || sessionIdRaw);\n          const gRow = findRowByPk_(shGuard, gPk);\n          let devList = [];\n          if (gRow >= 2) {\n            try { devList = JSON.parse(String(shGuard.getRange(gRow, 3).getValue() || '[]')); } catch (_) { devList = []; }\n            if (!Array.isArray(devList)) devList = [];\n          }\n          if (devId) {\n            if (devList.indexOf(devId) === -1) {\n              if (devList.length >= guardMaxDev) {\n                sessionProject = null;\n                sessionAuthRequired = true;\n                authReason = 'seat_limit';\n                guardUsedDev = devList.length;\n              } else {\n                devList.push(devId);\n                const nowIsoG = new Date().toISOString();\n                if (gRow >= 2) {\n                  shGuard.getRange(gRow, 2, 1, 4).setValues([[guardMaxDev, JSON.stringify(devList), requireWa4, nowIsoG]]);\n                } else {\n                  shGuard.appendRow([gPk, guardMaxDev, JSON.stringify(devList), requireWa4, nowIsoG]);\n                  updatePkIndexCache_(TBL_ACCESS_GUARDS, gPk, shGuard.getLastRow());\n                }\n                guardUsedDev = devList.length;\n              }\n            } else {\n              guardUsedDev = devList.length;\n            }\n          }\n        }\n      }\n    }\n\n    if (sessionExpired) {\n      return jsonOut({\n        ok: true,\n        success: true,\n        action: 'public_portal',\n        packages: publicPackages,\n        bookedDates: bookedDates,\n        sessionProject: null,\n        sessionExpired: true,\n        clientName: resolvedClientName,\n        expiredReason: expiredReason\n      });\n    }\n\n    return jsonOut({\n      ok: true,\n      success: true,\n      action: 'public_portal',\n      packages: publicPackages,\n      bookedDates: bookedDates,\n      sessionProject: sessionProject,\n      sessionExpired: false,\n      sessionAuthRequired: sessionAuthRequired,\n      authReason: authReason,\n      maxDevices: guardMaxDev,\n      usedDevices: guardUsedDev\n    });\n  } catch (err) {\n    return jsonOut({ ok: false, error: 'Gagal memuat data portal publik.' });\n  }\n}\n\nfunction doGet(e) {\n  const params = (e && e.parameter) || {};\n  if (params.action === 'PING') {\n    return jsonOut({ ok: true, success: true, backendVersion: BACKEND_VERSION, pong: Date.now() });\n  }\n  if (params.action === 'public_portal') {\n    return handlePublicPortal_(params);\n  }\n  return jsonOut({\n    ok: true,\n    status: 'Smart Log RDBMS API Active',\n    message: 'Akses langsung via browser (GET) dinonaktifkan demi keamanan data.'\n  });\n}\n\nfunction safeParseJson_(raw, fallback) {\n  if (raw && typeof raw === 'object') return raw;\n  let str = String(raw || '').trim();\n  if (!str) return fallback !== undefined ? fallback : {};\n  // Perbaiki artefak \"{}{...}\" jika sel A2 pernah berisi \"{}\" sebelum chunk\n  if (str.indexOf('{}{') === 0) str = str.slice(2);\n  for (let pass = 0; pass < 3; pass++) {\n    try {\n      const parsed = JSON.parse(str);\n      if (typeof parsed === 'string') {\n        str = parsed.trim();\n        continue;\n      }\n      return (parsed && typeof parsed === 'object') ? parsed : (fallback !== undefined ? fallback : {});\n    } catch (e) {\n      // Coba kupas kutip ganda berlebih (\"\"{...}\"\")\n      if (str.length >= 2 && str[0] === '\"' && str[str.length - 1] === '\"') {\n        str = str.slice(1, -1).replace(/\\\\\"/g, '\"');\n        continue;\n      }\n      break;\n    }\n  }\n  return fallback !== undefined ? fallback : {};\n}\n\nfunction safeStringifyJson_(val) {\n  if (typeof val === 'string') {\n    const obj = safeParseJson_(val, null);\n    return obj ? JSON.stringify(obj) : '{}';\n  }\n  try {\n    return JSON.stringify(val || {});\n  } catch (e) {\n    return '{}';\n  }\n}\n\nfunction getGlobalVersion_(ss) {\n  try {\n    const cached = CacheService.getScriptCache().get('sl_global_ver');\n    if (cached) return Number(cached) || 1;\n  } catch (_) {}\n  const sh = ss.getSheetByName(TBL_META);\n  if (!sh) return 1;\n  const rows = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 2).getValues();\n  for (let i = 0; i < rows.length; i++) {\n    if (String(rows[i][0]) === 'global_version') {\n      const v = Number(rows[i][1]) || 1;\n      try { CacheService.getScriptCache().put('sl_global_ver', String(v), 600); } catch (_) {}\n      return v;\n    }\n  }\n  sh.appendRow(['global_version', 1, new Date().toISOString()]);\n  try { CacheService.getScriptCache().put('sl_global_ver', '1', 600); } catch (_) {}\n  return 1;\n}\n\nfunction bumpGlobalVersion_(ss) {\n  let sh = ss.getSheetByName(TBL_META);\n  if (!sh) { setupDatabase(); sh = ss.getSheetByName(TBL_META); }\n  const nextVer = getGlobalVersion_(ss) + 1;\n  const rows = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 3).getValues();\n  for (let i = 0; i < rows.length; i++) {\n    if (String(rows[i][0]) === 'global_version') {\n      sh.getRange(i + 2, 2, 1, 2).setValues([[nextVer, new Date().toISOString()]]);\n      try { CacheService.getScriptCache().put('sl_global_ver', String(nextVer), 600); } catch (_) {}\n      return nextVer;\n    }\n  }\n  sh.appendRow(['global_version', nextVer, new Date().toISOString()]);\n  try { CacheService.getScriptCache().put('sl_global_ver', String(nextVer), 600); } catch (_) {}\n  return nextVer;\n}\n\nfunction readDbJson_(ss) {\n  const sh = ss.getSheetByName(DB_SHEET);\n  if (!sh) return '{}';\n  const lastRow = Math.max(2, sh.getLastRow());\n  const vals = sh.getRange(2, 1, lastRow - 1, 1).getValues().map(r => String(r[0] || '')).filter(Boolean);\n  let joined = vals.join('').trim();\n  if (!joined) return '{}';\n  const parsed = safeParseJson_(joined, null);\n  return parsed ? JSON.stringify(parsed) : '{}';\n}\n\nfunction writeDbJson_(ss, jsonInput) {\n  const sh = ss.getSheetByName(DB_SHEET);\n  if (!sh) return 0;\n  const jsonStr = safeStringifyJson_(jsonInput);\n  const CHUNK = 45000;\n  const parts = [];\n  for (let i = 0; i < jsonStr.length; i += CHUNK) parts.push(jsonStr.slice(i, i + CHUNK));\n  if (!parts.length) parts.push('{}');\n  const prevLast = Math.max(2, sh.getLastRow());\n  sh.getRange(2, 1, prevLast - 1, 3).clearContent();\n  const rows = parts.map((chunk, idx) => [chunk, idx === 0 ? new Date() : '', idx === 0 ? ('V2-RDBMS (' + parts.length + ' chunk)') : ('chunk_' + (idx + 1))]);\n  sh.getRange(2, 1, rows.length, 3).setValues(rows);\n  return parts.length;\n}\n\n/* ==================== RDBMS NORMALIZATION & SYNC ==================== */\nfunction batchSyncSheet_(sh, rows, pkColLen) {\n  if (!sh) return [];\n  const nowIso = new Date().toISOString();\n  const lastRow = sh.getLastRow();\n  const existingMap = {};\n  if (lastRow >= 2) {\n    const existing = sh.getRange(2, 1, lastRow - 1, pkColLen).getValues();\n    existing.forEach(r => {\n      const pk = String(r[0] || '').trim();\n      if (pk) existingMap[pk] = r;\n    });\n  }\n  const conflictsSkipped = [];\n  const out = (rows || []).map(r => {\n    const pk = String(r[0] || '').trim();\n    const existingRow = pk ? existingMap[pk] : null;\n    const incomingMs = toTimestampMs_(r[pkColLen - 2]);\n    const existingMs = existingRow ? toTimestampMs_(existingRow[pkColLen - 2]) : 0;\n\n    if (existingRow && incomingMs > 0 && existingMs > incomingMs) {\n      conflictsSkipped.push(pk);\n      return existingRow;\n    }\n\n    const copy = r.map(v => sanitizeCellText_(v));\n    copy[pkColLen - 3] = (existingRow && existingRow[pkColLen - 3]) ? existingRow[pkColLen - 3] : nowIso;\n    copy[pkColLen - 2] = incomingMs > 0 ? new Date(incomingMs).toISOString() : nowIso;\n    return copy;\n  });\n  if (lastRow > 1 + out.length) {\n    sh.getRange(2 + out.length, 1, lastRow - 1 - out.length, pkColLen).clearContent();\n  }\n  if (out.length) {\n    sh.getRange(2, 1, out.length, pkColLen).setValues(out);\n  }\n  invalidateIndexCache_(sh.getName());\n  return conflictsSkipped;\n}\n\nfunction syncRelationalTables_(ss, state, actor) {\n  const act = actor || 'owner';\n  const conflictsSkipped = [];\n  const pkgIdByName = {};\n  const pkgRows = [];\n  if (Array.isArray(state.katalogLayanan)) {\n    state.katalogLayanan.forEach(k => {\n      const pid = makePk_('PKG', k.id || k.name);\n      pkgIdByName[String(k.name || '').toLowerCase()] = pid;\n      const updMs = toTimestampMs_(k.updated_at || k.ts);\n      pkgRows.push([pid, k.category || 'Lainnya', k.name || '', 'Mandiri', Number(k.publicPrice) || 0, 20, 60, 'CLIENT_SELECT', k.showPublic !== false, '', updMs > 0 ? new Date(updMs).toISOString() : '', act]);\n    });\n    conflictsSkipped.push.apply(conflictsSkipped, batchSyncSheet_(ss.getSheetByName(TBL_PACKAGES), pkgRows, 12));\n  }\n\n  const clientMap = {};\n  const userRows = [];\n  const ensureUser = (name, updMs) => {\n    const nm = String(name || '').trim();\n    if (!nm || nm === '-') return '';\n    const key = nm.toLowerCase();\n    if (clientMap[key]) return clientMap[key];\n    const uid = makePk_('USR', nm);\n    clientMap[key] = uid;\n    userRows.push([uid, 'client', nm, '', '', '', updMs > 0 ? new Date(updMs).toISOString() : '', act]);\n    return uid;\n  };\n\n  if (Array.isArray(state.bookings)) {\n    const projRows = state.bookings.map(b => {\n      const prjId = makePk_('PRJ', b.id);\n      const updMs = toTimestampMs_(b.updated_at || b.ts);\n      const cliId = ensureUser(b.client, updMs);\n      const s = b.sop || {};\n      const pkgId = pkgIdByName[String(b.svc || '').toLowerCase()] || '';\n      return [\n        prjId, cliId, pkgId, b.title || '', b.date || '', b.time || '09:00', b.status || 'Booked',\n        !!b.paid, Number(b.stage) || 1, s.link_gdrive_utama || b.dlUrl || '', s.status_sop || '',\n        s.label_antrean || '', Number(s.kuota_min) || 0, Number(s.kuota_max) || 0, Number(s.kuota_addon_edit) || 0,\n        s.rincian_cetak_addon || '', Number(s.jumlah_revisi) || 0,\n        s.waktu_link_diserahkan ? new Date(s.waktu_link_diserahkan).toISOString() : '',\n        s.waktu_list_diterima ? new Date(s.waktu_list_diterima).toISOString() : '',\n        s.waktu_edit_diunggah ? new Date(s.waktu_edit_diunggah).toISOString() : '',\n        s.waktu_final_selesai ? new Date(s.waktu_final_selesai).toISOString() : '',\n        '', updMs > 0 ? new Date(updMs).toISOString() : '', act\n      ];\n    });\n    conflictsSkipped.push.apply(conflictsSkipped, batchSyncSheet_(ss.getSheetByName(TBL_PROJECTS), projRows, 24));\n  }\n\n  if (Array.isArray(state.jobs)) {\n    const logRows = state.jobs.map(j => {\n      const logId = makePk_('LOG', j.id);\n      const updMs = toTimestampMs_(j.updated_at || j.ts);\n      const cliId = ensureUser(j.client, updMs);\n      const pkgId = pkgIdByName[String(j.svc || '').toLowerCase()] || '';\n      const linkedBk = (state.bookings || []).find(b => b.jobId === j.id);\n      const prjId = linkedBk ? makePk_('PRJ', linkedBk.id) : '';\n      return [\n        logId, prjId, cliId, pkgId, j.eventDate || '', j.title || '', j.mode || 'Mandiri',\n        Number(j.hours) || 0, Number(j.cost) || 0, Number(j.income) || 0, Math.round(j.net || 0), j.status || '',\n        '', updMs > 0 ? new Date(updMs).toISOString() : '', act\n      ];\n    });\n    conflictsSkipped.push.apply(conflictsSkipped, batchSyncSheet_(ss.getSheetByName(TBL_LOGS), logRows, 15));\n  }\n\n  if (userRows.length) {\n    conflictsSkipped.push.apply(conflictsSkipped, batchSyncSheet_(ss.getSheetByName(TBL_USERS), userRows, 8));\n  }\n\n  if (Array.isArray(state.tasks)) {\n    const taskRows = state.tasks.map(tk => {\n      const tskId = makePk_('TSK', tk.id);\n      const updMs = toTimestampMs_(tk.updated_at || tk.ts);\n      const prjId = tk.bookingId ? makePk_('PRJ', tk.bookingId) : '';\n      return [tskId, prjId, tk.title || '', tk.due || '', tk.priority || 'Sedang', !!tk.done, '', updMs > 0 ? new Date(updMs).toISOString() : '', act];\n    });\n    conflictsSkipped.push.apply(conflictsSkipped, batchSyncSheet_(ss.getSheetByName(TBL_TASKS), taskRows, 9));\n  }\n\n  return { conflictsSkipped: conflictsSkipped };\n}\n\nfunction archiveExpiredProjects_(ss, defaultKeepDays) {\n  const shProj = ss.getSheetByName(TBL_PROJECTS);\n  const shArch = ss.getSheetByName(TBL_ARCHIVE);\n  if (!shProj || !shArch || shProj.getLastRow() < 2) return 0;\n  const keepDays = Math.min(365, Math.max(1, Number(defaultKeepDays) || Number(PropertiesService.getScriptProperties().getProperty('SOP_KEEP_DAYS') || 14) || 14));\n  const lastRow = shProj.getLastRow();\n  const cols = shProj.getLastColumn();\n  const vals = shProj.getRange(2, 1, lastRow - 1, cols).getValues();\n  let moved = 0;\n  for (let i = vals.length - 1; i >= 0; i--) {\n    const row = vals[i];\n    const sopStatus = String(row[10] || '');\n    const finalIso = row[20];\n    const expired = sopStatus === 'ARCHIVED' || (finalIso && bizDaysBetween_(new Date(finalIso).getTime(), Date.now()) > keepDays);\n    if (expired) {\n      row[10] = 'ARCHIVED';\n      row[cols - 2] = new Date().toISOString();\n      row[cols - 1] = 'auto_archive';\n      shArch.appendRow(row);\n      shProj.deleteRow(i + 2);\n      moved++;\n    }\n  }\n  if (moved > 0) invalidateIndexCache_(TBL_PROJECTS);\n  return moved;\n}\n\n/**\n * Utilitas Arsip Tahunan (dapat dijalankan manual atau via Time-Driven Trigger bulanan).\n * Memindahkan entri Logs dan Projects_Archive yang berstatus selesai & berusia > 365 hari ke Archive_History.\n */\nfunction archiveOldRecords() {\n  const lock = LockService.getScriptLock();\n  if (!lock.tryLock(15000)) return { ok: false, error: 'Server sibuk, coba lagi.' };\n  try {\n    const ss = SpreadsheetApp.getActiveSpreadsheet();\n    let shHist = ss.getSheetByName(TBL_ARCHIVE_HISTORY);\n    if (!shHist) {\n      shHist = ss.insertSheet(TBL_ARCHIVE_HISTORY);\n      shHist.appendRow(['record_type', 'record_id', 'project_id', 'status', 'record_date', 'title_or_client', 'amount_or_info', 'archived_at', 'raw_payload_json']);\n      shHist.setFrozenRows(1);\n    }\n\n    const cutoffMs = Date.now() - (365 * 24 * 60 * 60 * 1000);\n    const nowIso = new Date().toISOString();\n    const doneRe = /^(selesai|lunas|completed|done|archived)$/i;\n    const isOlderThanYear = (dateVal, fallbackVal) => {\n      const raw = dateVal || fallbackVal;\n      if (!raw) return false;\n      const ms = new Date(raw).getTime();\n      return !isNaN(ms) && ms > 0 && ms < cutoffMs;\n    };\n\n    let archivedLogs = 0;\n    const shLogs = ss.getSheetByName(TBL_LOGS);\n    if (shLogs && shLogs.getLastRow() >= 2) {\n      const cols = shLogs.getLastColumn();\n      const vals = shLogs.getRange(2, 1, shLogs.getLastRow() - 1, cols).getValues();\n      for (let i = vals.length - 1; i >= 0; i--) {\n        const r = vals[i];\n        const status = String(r[11] || '').trim();\n        if (doneRe.test(status) && isOlderThanYear(r[4], r[13])) {\n          shHist.appendRow([\n            'LOG',\n            sanitizeCellText_(String(r[0] || '')),\n            sanitizeCellText_(String(r[1] || '')),\n            sanitizeCellText_(status),\n            sanitizeCellText_(String(r[4] || r[13] || '')),\n            sanitizeCellText_(String(r[5] || '')),\n            Number(r[10]) || 0,\n            nowIso,\n            JSON.stringify(r)\n          ]);\n          shLogs.deleteRow(i + 2);\n          archivedLogs++;\n        }\n      }\n      if (archivedLogs > 0) invalidateIndexCache_(TBL_LOGS);\n    }\n\n    let archivedProjects = 0;\n    const shArch = ss.getSheetByName(TBL_ARCHIVE);\n    if (shArch && shArch.getLastRow() >= 2) {\n      const cols = shArch.getLastColumn();\n      const vals = shArch.getRange(2, 1, shArch.getLastRow() - 1, cols).getValues();\n      for (let i = vals.length - 1; i >= 0; i--) {\n        const r = vals[i];\n        const status = String(r[6] || '').trim();\n        const sopStatus = String(r[10] || '').trim();\n        if ((doneRe.test(status) || doneRe.test(sopStatus)) && isOlderThanYear(r[20] || r[4], r[22])) {\n          shHist.appendRow([\n            'PROJECT_ARCHIVE',\n            sanitizeCellText_(String(r[0] || '')),\n            sanitizeCellText_(String(r[0] || '')),\n            sanitizeCellText_(sopStatus || status),\n            sanitizeCellText_(String(r[20] || r[4] || '')),\n            sanitizeCellText_(String(r[3] || '')),\n            sanitizeCellText_(String(r[1] || '')),\n            nowIso,\n            JSON.stringify(r)\n          ]);\n          shArch.deleteRow(i + 2);\n          archivedProjects++;\n        }\n      }\n      if (archivedProjects > 0) invalidateIndexCache_(TBL_ARCHIVE);\n    }\n\n    return {\n      ok: true,\n      action: 'archiveOldRecords',\n      sheet: TBL_ARCHIVE_HISTORY,\n      archivedLogs: archivedLogs,\n      archivedProjects: archivedProjects,\n      totalArchived: archivedLogs + archivedProjects,\n      archivedAt: nowIso\n    };\n  } finally {\n    lock.releaseLock();\n  }\n}\n\nfunction appendChatLog_(ss, role, clientId, question, reply) {\n  const sh = ss.getSheetByName(TBL_CHAT);\n  if (!sh) return;\n  const nowIso = new Date().toISOString();\n  sh.appendRow([makePk_('CHT', ''), sanitizeCellText_(role), sanitizeCellText_(clientId || '-'), sanitizeCellText_(String(question || '').slice(0, 500)), sanitizeCellText_(String(reply || '').slice(0, 1500)), nowIso, nowIso, sanitizeCellText_(role)]);\n}\n\nfunction checkRateLimit_() {\n  try {\n    const cache = CacheService.getScriptCache();\n    const cur = Number(cache.get('sl_rate_60s') || '0') + 1;\n    cache.put('sl_rate_60s', String(cur), 60);\n    return cur;\n  } catch (err) {\n    return 0;\n  }\n}\n\n/* ==================== SCHEMA GUARD & DEEP SELF-CHECK ==================== */\nfunction runDeepSelfCheck(ss, payload, rateCount) {\n  ss = ss || SpreadsheetApp.getActiveSpreadsheet();\n  payload = payload || {};\n  rateCount = rateCount || 0;\n  const t0 = Date.now();\n  const checks = [];\n  let fallbackMode = false;\n\n  const tDb = Date.now();\n  const missingTabs = [];\n  const badHeaders = [];\n  let totalRows = 0, totalCells = 0;\n\n  SCHEMA_SPECS.forEach(spec => {\n    const sh = ss.getSheetByName(spec.name);\n    if (!sh) { missingTabs.push(spec.name); return; }\n    const hdr = sh.getRange(1, 1, 1, spec.headers.length).getValues()[0].map(v => String(v || '').trim());\n    if (spec.headers.some((h, idx) => hdr[idx] !== h)) badHeaders.push(spec.name);\n  });\n\n  ss.getSheets().forEach(sh => {\n    const r = sh.getLastRow(), c = Math.max(1, sh.getLastColumn());\n    totalRows += r; totalCells += r * c;\n  });\n\n  if (missingTabs.length) {\n    checks.push({ id: 'db_tabs', layer: 'L2 · RDBMS Schema', lvl: 'er', src: 'Sheets', msg: 'Tabel RDBMS hilang: ' + missingTabs.join(', '), detail: 'Klik Auto-Heal untuk membuat ulang tab dan header snake_case.', ms: Date.now() - tDb, fixId: 'heal_db_json' });\n  } else if (badHeaders.length) {\n    checks.push({ id: 'db_hdr', layer: 'L2 · RDBMS Schema', lvl: 'warn', src: 'Sheets', msg: 'Header kolom snake_case bergeser di: ' + badHeaders.join(', '), detail: 'Dilarang merge cell atau menggeser baris header 1.', ms: Date.now() - tDb, fixId: 'heal_sheets' });\n  } else {\n    checks.push({ id: 'db_tabs', layer: 'L2 · RDBMS Schema', lvl: 'ok', src: 'Sheets', msg: 'Skema RDBMS & header snake_case utuh (' + SCHEMA_SPECS.length + '/' + SCHEMA_SPECS.length + ' tabel)', detail: 'Users, Packages, Projects, Projects_Archive, Logs, Tasks, ChatHistory terverifikasi.', ms: Date.now() - tDb });\n  }\n\n  const capPct = (totalCells / 10000000) * 100;\n  const dbLen = readDbJson_(ss).length;\n  checks.push({\n    id: 'db_cap', layer: 'L2 · Database', lvl: (totalRows > 8000 || capPct > 60) ? 'warn' : 'ok', src: 'Capacity',\n    msg: 'Kapasitas RDBMS sehat (' + totalRows + ' baris · DB ' + dbLen + ' karakter, TextFinder + Cache aktif)',\n    detail: 'Total ' + totalCells + ' sel (batas 10 juta sel).', ms: 1\n  });\n\n  const tLock = Date.now();\n  const lock = LockService.getScriptLock();\n  if (lock.tryLock(1500)) {\n    lock.releaseLock();\n    checks.push({ id: 'db_lock', layer: 'L2 · Database', lvl: 'ok', src: 'LockService', msg: 'Transaction Lock normal (bebas deadlock)', detail: 'ScriptLock diperoleh dalam ' + (Date.now() - tLock) + 'ms.', ms: Date.now() - tLock });\n  } else {\n    checks.push({ id: 'db_lock', layer: 'L2 · Database', lvl: 'er', src: 'LockService', msg: 'LockService sibuk / antrean padat', detail: 'Gagal mendapatkan ScriptLock dalam 1500ms.', ms: Date.now() - tLock });\n  }\n\n  const tSec = Date.now();\n  const serverPin = PropertiesService.getScriptProperties().getProperty('OWNER_PIN') || '';\n  const rbacClientBlocked = !verifyOwner({ role: 'client', ownerPin: payload.ownerPin || '' });\n  let leakFound = false;\n  try {\n    const parsed = JSON.parse(readDbJson_(ss));\n    const clientView = filterStateByRole(parsed, 'client', '');\n    if (clientView.jobs || clientView.ownerPin || (clientView.cfg && clientView.cfg.geminiKey)) leakFound = true;\n  } catch (e) {\n    checks.push({ id: 'db_json', layer: 'L2 · Database', lvl: 'er', src: 'DB_JSON', msg: 'Data JSON di SmartLog_DB korup / tidak valid', detail: e.message, ms: 1, fixId: 'heal_sheets' });\n  }\n\n  if (rbacClientBlocked && !leakFound) {\n    checks.push({ id: 'sec_rbac', layer: 'L3 · Security DCL', lvl: 'ok', src: 'RBAC', msg: serverPin ? 'Isolasi DCL (Owner/Client) & PIN Server aman' : 'Isolasi DCL (Owner/Client) aman (PIN dikelola Web App)', detail: 'Akses Client tersaring dan data finansial tersembunyi.', ms: Date.now() - tSec });\n  } else {\n    checks.push({ id: 'sec_rbac', layer: 'L3 · Security DCL', lvl: 'er', src: 'RBAC', msg: 'Anomali isolasi DCL terdeteksi', detail: 'filterStateByRole mendeteksi kebocoran.', ms: Date.now() - tSec });\n  }\n\n  const srvAppTok = String(PropertiesService.getScriptProperties().getProperty('APP_TOKEN') || '').trim();\n  if (!serverPin || !srvAppTok) {\n    const missingProps = [!srvAppTok ? 'APP_TOKEN' : '', !serverPin ? 'OWNER_PIN' : ''].filter(Boolean).join(' & ');\n    checks.push({\n      id: 'sec_failopen', layer: 'L3 · Security DCL', lvl: 'warn', src: 'ScriptProps',\n      msg: 'Peringatan Fail-Open: ' + missingProps + ' belum disetel',\n      detail: 'Isi APP_TOKEN & OWNER_PIN di Project Settings → Script Properties agar akses Owner produksi terlindungi penuh.',\n      ms: 1\n    });\n  }\n\n  checks.push({\n    id: 'sec_rate', layer: 'L3 · Security', lvl: rateCount > 45 ? 'warn' : 'ok', src: 'RateLimit',\n    msg: 'Trafik doPost: ' + rateCount + ' req/menit', detail: rateCount > 45 ? 'Lonjakan request terdeteksi.' : 'Normal.', ms: 1,\n    fixId: rateCount > 45 ? 'reset_rate_cache' : undefined\n  });\n\n  const tAi = Date.now();\n  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';\n  if (!apiKey) {\n    fallbackMode = true;\n    checks.push({ id: 'ai_key', layer: 'L4 · Gemini AI', lvl: 'warn', src: 'GeminiAPI', msg: 'GEMINI_API_KEY belum diisi (Mode Fallback FAQ aktif)', detail: 'Smart Assistant berjalan memakai basis data lokal.', ms: Date.now() - tAi, fixId: 'enable_ai_fallback' });\n  } else {\n    try {\n      const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(apiKey), { method: 'get', muteHttpExceptions: true });\n      const code = res.getResponseCode();\n      const aiMs = Date.now() - tAi;\n      if (code === 200) checks.push({ id: 'ai_ping', layer: 'L4 · Gemini AI', lvl: 'ok', src: 'GeminiAPI', msg: 'Gemini API aktif (HTTP 200)', detail: 'Respons dalam ' + aiMs + 'ms.', ms: aiMs });\n      else {\n        fallbackMode = true;\n        checks.push({ id: 'ai_ping', layer: 'L4 · Gemini AI', lvl: code === 429 || code === 503 ? 'warn' : 'er', src: 'GeminiAPI', msg: 'Gemini API HTTP ' + code + ' — Fallback Aktif', detail: res.getContentText().slice(0, 180), ms: aiMs, fixId: 'enable_ai_fallback' });\n      }\n    } catch (err) {\n      fallbackMode = true;\n      checks.push({ id: 'ai_ping', layer: 'L4 · Gemini AI', lvl: 'er', src: 'GeminiAPI', msg: 'Gagal menghubungi Gemini API', detail: err.message, ms: Date.now() - tAi, fixId: 'enable_ai_fallback' });\n    }\n  }\n  return { ok: true, action: 'deep_self_check', serverMs: Date.now() - t0, checks: checks, fallbackMode: fallbackMode, totalRows: totalRows, totalCells: totalCells };\n}\n\nfunction autoHealSystem(ss, fixId) {\n  ss = ss || SpreadsheetApp.getActiveSpreadsheet();\n  const repaired = [];\n  if (fixId === 'heal_db_json' || fixId === 'all') {\n    const clean = safeParseJson_(readDbJson_(ss), {});\n    writeDbJson_(ss, clean);\n    bumpGlobalVersion_(ss); try { CacheService.getScriptCache().put('sl_srv_ms', String(Date.now()), 600); } catch (_) {}\n    repaired.push('SmartLog_DB JSON dibersihkan & dipulihkan');\n  }\n  if (fixId === 'heal_sheets' || fixId === 'all') {\n    setupDatabase();\n    SCHEMA_SPECS.forEach(sp => {\n      const sh = ss.getSheetByName(sp.name);\n      if (sh) {\n        const hdr = sh.getRange(1, 1, 1, sp.headers.length).getValues()[0].map(v => String(v || '').trim());\n        if (sp.headers.some((h, idx) => hdr[idx] !== h)) {\n          sh.getRange(1, 1, 1, sp.headers.length).setValues([sp.headers]);\n          repaired.push('Header ' + sp.name);\n        }\n        invalidateIndexCache_(sp.name);\n      }\n    });\n    const dbSh = ss.getSheetByName(DB_SHEET);\n    if (dbSh) {\n      const raw = dbSh.getRange('A2').getValue() || '';\n      try { JSON.parse(raw); } catch (e) { dbSh.getRange('A2:C2').setValues([['{}', new Date(), 'V2-RDBMS']]); repaired.push('Reset JSON korup'); }\n    }\n    repaired.push('Skema RDBMS');\n  }\n  if (fixId === 'reset_rate_cache' || fixId === 'all') {\n    try { CacheService.getScriptCache().remove('sl_rate_60s'); repaired.push('Rate limit cache'); } catch (e) {}\n  }\n  if (fixId === 'enable_ai_fallback') repaired.push('AI Fallback Mode');\n  return { ok: true, action: 'auto_heal', repaired: repaired, fallbackMode: fixId === 'enable_ai_fallback' };\n}\n\nfunction touchActiveSession_(ss, deviceId, deviceLabel, role) {\n  const devId = String(deviceId || '').trim().slice(0, 64);\n  if (!devId) return { revoked: false };\n  let sh = ss.getSheetByName(TBL_SESSIONS);\n  if (!sh) {\n    sh = ss.insertSheet(TBL_SESSIONS);\n    sh.getRange(1, 1, 1, 6).setValues([['device_id', 'device_label', 'role', 'last_seen_at', 'status', 'updated_at']]);\n  }\n  const nowIso = new Date().toISOString();\n  const label = sanitizeCellText_(String(deviceLabel || 'Perangkat Web').trim().slice(0, 60));\n  const rowIdx = findRowByPk_(sh, devId);\n  if (rowIdx >= 2) {\n    const curStatus = String(sh.getRange(rowIdx, 5).getValue() || 'ACTIVE').trim().toUpperCase();\n    if (curStatus === 'REVOKED') return { revoked: true };\n    sh.getRange(rowIdx, 2, 1, 5).setValues([[label, sanitizeCellText_(role || 'owner'), nowIso, 'ACTIVE', nowIso]]);\n    return { revoked: false };\n  }\n  sh.appendRow([sanitizeCellText_(devId), label, sanitizeCellText_(role || 'owner'), nowIso, 'ACTIVE', nowIso]);\n  updatePkIndexCache_(TBL_SESSIONS, devId, sh.getLastRow());\n  return { revoked: false };\n}\n\nfunction doPost(e) {\n  try {\n    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');\n    if (payload.action === 'PING') {\n      return jsonOut({ ok: true, success: true, pong: Date.now() });\n    }\n    const action = payload.action || 'sync_push';\n    if (action !== 'sop_client_action' && !verifyAppToken(payload)) {\n      return jsonOut({ ok: false, status: 'error', code: 'UNAUTHORIZED', error: 'UNAUTHORIZED: App Token tidak valid atau belum cocok dengan APP_TOKEN di Script Properties.', message: 'Akses ditolak: appToken tidak valid.' });\n    }\n    if (action === 'CHECK_VERSION') {\n      const cache = CacheService.getScriptCache();\n      const cVer = cache.get('sl_global_ver');\n      const cMs = cache.get('sl_srv_ms');\n      if (cVer && cMs) {\n        return jsonOut({ ok: true, success: true, cached: true, backendVersion: BACKEND_VERSION, globalVersion: Number(cVer), serverUpdatedAt: Number(cMs) });\n      }\n      const ssMeta = SpreadsheetApp.getActiveSpreadsheet();\n      const dbSh = ssMeta.getSheetByName(DB_SHEET);\n      const srvDt = dbSh ? dbSh.getRange('B2').getValue() : null;\n      const srvMs = srvDt instanceof Date ? srvDt.getTime() : 0;\n      const gVer = getGlobalVersion_(ssMeta);\n      try { cache.put('sl_srv_ms', String(srvMs), 600); } catch (_) {}\n      return jsonOut({ ok: true, success: true, backendVersion: BACKEND_VERSION, globalVersion: gVer, serverUpdatedAt: srvMs });\n    }\n    if (action === 'sync_check') {\n      const dbSh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DB_SHEET);\n      const srvDt = dbSh ? dbSh.getRange('B2').getValue() : null;\n      const srvMs = srvDt instanceof Date ? srvDt.getTime() : 0;\n      return jsonOut({ ok: true, backendVersion: BACKEND_VERSION, serverUpdatedAt: srvMs });\n    }\n    setupDatabase();\n    const rateCount = checkRateLimit_();\n    const role = normalizeRole(payload.role || 'client');\n\n    const ownerActions = ['sync_push', 'sync_pull_owner', 'create_gcal_event', 'deep_self_check', 'auto_heal', 'archive_expired', 'ARCHIVE_OLD_RECORDS', 'GET_PROMPT', 'UPDATE_PROMPT', 'simpan_log_sortir_foto', 'DELTA_PUSH', 'INCREMENTAL_PULL', 'SAVE_AI_CONFIG', 'RESET_PROJECT_GUARDS', 'LIST_SESSIONS', 'REVOKE_SESSION', 'REVOKE_OTHER_SESSIONS'];\n    if (ownerActions.indexOf(action) !== -1 && !verifyOwner(payload)) {\n      return jsonOut({ ok: false, status: 'error', message: 'Akses ditolak: hanya Mode Owner terverifikasi yang diizinkan.' });\n    }\n\n    const ss = SpreadsheetApp.getActiveSpreadsheet();\n\n    if (['sync_pull_owner', 'sync_push', 'DELTA_PUSH', 'INCREMENTAL_PULL', 'LIST_SESSIONS'].indexOf(action) !== -1 && payload.deviceId) {\n      const sessRes = touchActiveSession_(ss, payload.deviceId, payload.deviceLabel || '', role);\n      if (sessRes && sessRes.revoked) {\n        return jsonOut({ ok: false, status: 'error', code: 'SESSION_REVOKED', message: 'Sesi perangkat ini telah dicabut dari perangkat lain.' });\n      }\n    }\n\n    if (action === 'sync_pull' || action === 'sync_pull_owner') {\n      if (role === 'owner' && !verifyOwner(payload)) {\n        return jsonOut({ ok: false, status: 'error', code: 'UNAUTHORIZED', message: 'Akses ditolak: hanya Mode Owner terverifikasi yang diizinkan.' });\n      }\n      const effectiveRole = (role === 'owner' && verifyOwner(payload)) ? 'owner' : 'client';\n      const parsed = JSON.parse(readDbJson_(ss));\n      const srvDt = ss.getSheetByName(DB_SHEET).getRange('B2').getValue();\n      const srvMs = srvDt instanceof Date ? srvDt.getTime() : Date.now();\n      return jsonOut({ ok: true, backendVersion: BACKEND_VERSION, serverUpdatedAt: srvMs, state: filterStateByRole(parsed, effectiveRole, payload.clientId || '', payload.pid || '', payload.key || '') });\n    }\n\n    if (action === 'sync_push') {\n      const lock = LockService.getScriptLock();\n      if (!lock.tryLock(15000)) return jsonOut({ ok: false, status: 'busy', message: 'Server sedang menulis data lain, coba sesaat lagi.' });\n      try {\n        const state = JSON.parse(JSON.stringify(payload.state || payload));\n        delete state.ownerPin;\n        if (state.cfg) delete state.cfg.appToken;\n        const dbSh = ss.getSheetByName(DB_SHEET);\n        const srvDt = dbSh ? dbSh.getRange('B2').getValue() : null;\n        const srvMs = srvDt instanceof Date ? srvDt.getTime() : 0;\n        const baseMs = Number(payload.baseUpdatedAt || 0);\n        const existingRaw = readDbJson_(ss);\n        const serverHasData = existingRaw && existingRaw.length > 20;\n        if (!payload.forceOverwrite && serverHasData && ((baseMs === 0 && srvMs > 0) || (baseMs > 0 && srvMs > baseMs + 3000))) {\n          return jsonOut({ ok: false, status: 'conflict', serverUpdatedAt: srvMs, message: 'Data di Google Sheets lebih baru dari perangkat ini.' });\n        }\n        writeDbJson_(ss, state);\n        try {\n          const props = PropertiesService.getScriptProperties();\n          if (state && state.cfg) {\n            if (state.cfg.clientSessionDays) props.setProperty('CLIENT_SESSION_DAYS', String(Math.min(365, Math.max(7, Number(state.cfg.clientSessionDays) || 60))));\n            if (state.cfg.sopKeepDays) props.setProperty('SOP_KEEP_DAYS', String(Math.min(365, Math.max(1, Number(state.cfg.sopKeepDays) || 14))));\n          }\n        } catch (_) {}\n        bumpGlobalVersion_(ss); try { CacheService.getScriptCache().put('sl_srv_ms', String(Date.now()), 600); } catch (_) {}\n        syncRelationalTables_(ss, state, 'owner');\n        try {\n          const cArch = CacheService.getScriptCache();\n          if (!cArch.get('sl_auto_arch_6h')) {\n            archiveExpiredProjects_(ss, state && state.cfg && state.cfg.sopKeepDays);\n            cArch.put('sl_auto_arch_6h', '1', 21600);\n          }\n        } catch (ae) {}\n        const updMs = Date.now(); return jsonOut({ ok: true, action: 'sync_push', updatedAt: new Date(updMs).toISOString(), serverUpdatedAt: updMs });\n      } finally {\n        lock.releaseLock();\n      }\n    }\n\n    if (action === 'archive_expired') {\n      const lock = LockService.getScriptLock();\n      if (!lock.tryLock(5000)) return jsonOut({ ok: false, status: 'busy', message: 'Server sibuk.' });\n      try {\n        const moved = archiveExpiredProjects_(ss);\n        return jsonOut({ ok: true, action: 'archive_expired', moved: moved });\n      } finally {\n        lock.releaseLock();\n      }\n    }\n\n    if (action === 'ARCHIVE_OLD_RECORDS') {\n      return jsonOut(archiveOldRecords());\n    }\n\n    if (action === 'GET_PROMPT') {\n      const promptSh = ss.getSheetByName(PROMPT_SHEET);\n      const sysPrompt = promptSh ? String(promptSh.getRange('B2').getValue() || '') : '';\n      const extraNote = promptSh ? String(promptSh.getRange('B3').getValue() || '') : '';\n      return jsonOut({ ok: true, action: 'GET_PROMPT', systemInstruction: sysPrompt, extraNote: extraNote });\n    }\n\n    if (action === 'UPDATE_PROMPT') {\n      const lock = LockService.getScriptLock();\n      if (!lock.tryLock(5000)) return jsonOut({ ok: false, status: 'busy', message: 'Server sibuk.' });\n      try {\n        const promptSh = ss.getSheetByName(PROMPT_SHEET);\n        if (!promptSh) return jsonOut({ ok: false, error: 'Sheet AI_System_Prompt tidak ditemukan.' });\n        const sysVal = sanitizeCellText_(String(payload.systemInstruction || '').trim().slice(0, 4000));\n        const extraVal = sanitizeCellText_(String(payload.extraNote || '').trim().slice(0, 2000));\n        promptSh.getRange('A2:B3').setValues([\n          ['System_Instruction', sysVal],\n          ['Catatan_Tambahan', extraVal]\n        ]);\n        return jsonOut({ ok: true, action: 'UPDATE_PROMPT', systemInstruction: sysVal, extraNote: extraVal });\n      } finally {\n        lock.releaseLock();\n      }\n    }\n\n    if (action === 'sop_client_action') {\n      const lock = LockService.getScriptLock();\n      if (!lock.tryLock(5000)) return jsonOut({ ok: false, status: 'busy', message: 'Server sibuk, coba sesaat lagi.' });\n      try {\n        const state = JSON.parse(readDbJson_(ss) || '{}');\n        const bookings = Array.isArray(state.bookings) ? state.bookings : [];\n        const b = bookings.find(x => x.id === payload.bookingId);\n        if (!b) return jsonOut({ ok: false, error: 'Proyek booking tidak ditemukan.' });\n        if (b.accessKey && String(payload.key || '') !== String(b.accessKey).trim()) return jsonOut({ ok: false, error: 'Akses ditolak: kode proyek tidak valid.', authReason: 'invalid_key' });\n        const ccS = (state && state.cfg && state.cfg.clientCtrl) ? state.cfg.clientCtrl : {};\n        const reqWa4Flag = ccS.requireWa4 !== false;\n        const maxDevSCfg = (ccS.maxClientDevices !== undefined && ccS.maxClientDevices !== null) ? Number(ccS.maxClientDevices) : 2;\n        const guardMaxDevS = Math.max(0, Math.min(10, isNaN(maxDevSCfg) ? 2 : Math.round(maxDevSCfg)));\n        const rawPhoneS = String((b && (b.clientWa || b.phone || b.wa)) || '').replace(/[^0-9]/g, '');\n        const reqWa4S = String((payload && payload.wa4) || '').replace(/[^0-9]/g, '').slice(-4);\n        if (reqWa4Flag && rawPhoneS.length >= 4 && reqWa4S !== rawPhoneS.slice(-4)) {\n          return jsonOut({ ok: false, error: reqWa4S ? '4 digit terakhir WA tidak cocok.' : 'Verifikasi 4 digit terakhir WA diperlukan.', authReason: reqWa4S ? 'invalid_wa4' : 'wa4_required' });\n        }\n        if (guardMaxDevS > 0) {\n          const devIdS = String((payload && payload.deviceId) || '').trim().slice(0, 64);\n          let shGuardS = ss.getSheetByName(TBL_ACCESS_GUARDS);\n          if (!shGuardS) {\n            shGuardS = ss.insertSheet(TBL_ACCESS_GUARDS);\n            shGuardS.getRange(1, 1, 1, 5).setValues([['project_id', 'max_devices', 'devices_json', 'require_wa4', 'updated_at']]);\n          }\n          const gPkS = makePk_('PRJ', b.id || '');\n          const gRowS = findRowByPk_(shGuardS, gPkS);\n          let devListS = [];\n          if (gRowS >= 2) {\n            try { devListS = JSON.parse(String(shGuardS.getRange(gRowS, 3).getValue() || '[]')); } catch (_) { devListS = []; }\n            if (!Array.isArray(devListS)) devListS = [];\n          }\n          if (devIdS) {\n            if (devListS.indexOf(devIdS) === -1) {\n              if (devListS.length >= guardMaxDevS) {\n                return jsonOut({ ok: false, error: 'Batas perangkat klien untuk proyek ini telah tercapai.', authReason: 'seat_limit' });\n              }\n              devListS.push(devIdS);\n              const nowIsoGS = new Date().toISOString();\n              if (gRowS >= 2) {\n                shGuardS.getRange(gRowS, 2, 1, 4).setValues([[guardMaxDevS, JSON.stringify(devListS), reqWa4Flag, nowIsoGS]]);\n              } else {\n                shGuardS.appendRow([gPkS, guardMaxDevS, JSON.stringify(devListS), reqWa4Flag, nowIsoGS]);\n                updatePkIndexCache_(TBL_ACCESS_GUARDS, gPkS, shGuardS.getLastRow());\n              }\n            }\n          }\n        }\n        b.sop = b.sop || {};\n        const s = b.sop, sub = payload.subAction || '', now = Date.now();\n        if (sub === 'submit_selection') {\n          if (s.mode_seleksi === 'NO_SELECTION') return jsonOut({ ok: false, error: 'Paket ini tidak memerlukan seleksi foto.' });\n          if (s.waktu_list_diterima) return jsonOut({ ok: false, error: 'Pilihan utama sudah terkunci.' });\n          const cleanArr = function(arr) {\n            const seen = {};\n            const out = [];\n            (Array.isArray(arr) ? arr : []).forEach(function(x) {\n              const v = String(x || '').trim().slice(0, 120);\n              if (!v || seen[v] || out.length >= 1500) return;\n              seen[v] = true;\n              out.push(v);\n            });\n            return out;\n          };\n          const pkgIn = cleanArr(payload.photos);\n          const addonIn = cleanArr(payload.addonPhotos);\n          const minQ = Math.max(0, Number(s.kuota_min) || 1);\n          const baseMaxQ = Math.max(minQ, Number(s.kuota_max) || 60);\n          const addonCap = Math.max(0, Number(s.kuota_addon_edit) || 0);\n          const totalMaxQ = baseMaxQ + addonCap;\n          const merged = cleanArr(pkgIn.concat(addonIn));\n          if (merged.length < minQ || merged.length > totalMaxQ) {\n            return jsonOut({ ok: false, error: 'Jumlah foto di luar batas kuota (' + minQ + '–' + totalMaxQ + ').' });\n          }\n          const finalPkg = merged.slice(0, baseMaxQ);\n          const finalAddon = merged.slice(baseMaxQ, totalMaxQ);\n          const notesOut = {};\n          if (payload.notes && typeof payload.notes === 'object' && !Array.isArray(payload.notes)) {\n            const allowedSet = {};\n            merged.forEach(function(fn) { allowedSet[fn] = true; });\n            let nCnt = 0;\n            Object.keys(payload.notes).forEach(function(k) {\n              if (nCnt >= 200 || !allowedSet[k]) return;\n              const nv = String(payload.notes[k] || '').trim().slice(0, 120);\n              if (nv) { notesOut[k] = nv; nCnt++; }\n            });\n          }\n          const days = s.waktu_link_diserahkan ? bizDaysBetween_(s.waktu_link_diserahkan, now) : 0;\n          s.pilihan_foto = finalPkg;\n          s.pilihan_addon_foto = finalAddon;\n          s.catatan_foto = notesOut;\n          s.waktu_list_diterima = now;\n          s.label_antrean = days > 7 ? 'ANTREAN_PENYESUAIAN' : 'ANTREAN_NORMAL';\n          s.status_sop = 'EDITING';\n        } else if (sub === 'submit_addon') {\n          const addonMax = Number(s.kuota_addon_edit) || 0;\n          if (!s.waktu_list_diterima || addonMax <= 0) return jsonOut({ ok: false, error: 'Add-on susulan tidak tersedia.' });\n          const list = Array.isArray(payload.photos) ? payload.photos.map(x => String(x || '').trim()).filter(Boolean) : [];\n          if (!list.length || list.length > addonMax) return jsonOut({ ok: false, error: 'Jumlah add-on harus 1–' + addonMax + ' foto.' });\n          s.pilihan_addon_foto = list;\n        } else if (sub === 'submit_revision') {\n          const maxRev = (state.cfg && state.cfg.maxRevision != null) ? Math.min(20, Math.max(0, Math.round(Number(state.cfg.maxRevision)))) : 2;\n          const curRev = Number(s.jumlah_revisi) || 0;\n          if (curRev >= maxRev) return jsonOut({ ok: false, error: 'Kuota revisi minor (' + maxRev + 'x) sudah digunakan.' });\n          if (s.waktu_edit_diunggah && bizDaysBetween_(s.waktu_edit_diunggah, now) > 2) return jsonOut({ ok: false, error: 'Masa pengajuan revisi (2 hari kerja) sudah berakhir.' });\n          s.jumlah_revisi = curRev + 1;\n          s.catatan_revisi = String(payload.note || '').trim().slice(0, 1000);\n          s.revisi_paused = true;\n          s.status_sop = 'REVISION_WORK';\n        } else if (sub === 'approve_final') {\n          if (!s.waktu_final_selesai) s.waktu_final_selesai = now;\n          s.revisi_paused = false;\n          s.status_sop = 'FINAL_COMPLETED';\n        } else {\n          return jsonOut({ ok: false, error: 'Aksi SOP tidak dikenal.' });\n        }\n        writeDbJson_(ss, JSON.stringify(state));\n        bumpGlobalVersion_(ss); try { CacheService.getScriptCache().put('sl_srv_ms', String(Date.now()), 600); } catch (_) {}\n        const shP = ss.getSheetByName(TBL_PROJECTS); if (shP) { const s = b.sop || {}; upsertRowByPk_(shP, makePk_('PRJ', b.id), [makePk_('PRJ', b.id), makePk_('USR', b.client), '', b.title||'', b.date||'', b.time||'09:00', b.status||'Booked', !!b.paid, Number(b.stage)||1, s.link_gdrive_utama||b.dlUrl||'', s.status_sop||'', s.label_antrean||'', Number(s.kuota_min)||0, Number(s.kuota_max)||0, Number(s.kuota_addon_edit)||0, s.rincian_cetak_addon||'', Number(s.jumlah_revisi)||0, s.waktu_link_diserahkan?new Date(s.waktu_link_diserahkan).toISOString():'', s.waktu_list_diterima?new Date(s.waktu_list_diterima).toISOString():'', s.waktu_edit_diunggah?new Date(s.waktu_edit_diunggah).toISOString():'', s.waktu_final_selesai?new Date(s.waktu_final_selesai).toISOString():'', '', '', ''], 'client:' + (b.client || 'portal')); }\n        return jsonOut({ ok: true, sop: sanitizeSopForClient_(b, state && state.cfg && state.cfg.sopKeepDays) });\n      } finally {\n        lock.releaseLock();\n      }\n    }\n\n    if (action === 'LIST_MODELS') {\n      const props = PropertiesService.getScriptProperties();\n      const apiKey = props.getProperty('GEMINI_API_KEY') || (verifyOwner(payload) && payload.apiKey ? String(payload.apiKey).trim() : '');\n      if (!apiKey) return jsonOut({ ok: false, error: 'GEMINI_API_KEY belum tersimpan.' });\n      try {\n        const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(apiKey), { method: 'get', muteHttpExceptions: true });\n        const code = res.getResponseCode();\n        const data = safeParseJson_(res.getContentText() || '{}', {});\n        if (code === 200 && Array.isArray(data.models)) {\n          return jsonOut({ ok: true, action: 'LIST_MODELS', models: data.models });\n        }\n        return jsonOut({ ok: false, error: 'HTTP ' + code + ': ' + ((data && data.error && data.error.message) || 'Gagal mengambil daftar model.') });\n      } catch (lmErr) {\n        return jsonOut({ ok: false, error: lmErr && lmErr.message ? lmErr.message : String(lmErr) });\n      }\n    }\n\n    if (action === 'SAVE_AI_CONFIG') {\n      const props = PropertiesService.getScriptProperties();\n      if (payload.geminiApiKey && String(payload.geminiApiKey).trim()) {\n        props.setProperty('GEMINI_API_KEY', String(payload.geminiApiKey).trim());\n      }\n      if (payload.geminiModel) {\n        props.setProperty('GEMINI_MODEL', String(payload.geminiModel).trim());\n      }\n      if (payload.aiPersona) {\n        props.setProperty('AI_PERSONA', String(payload.aiPersona).trim());\n      }\n      const ver = bumpGlobalVersion_(ss); try { CacheService.getScriptCache().put('sl_srv_ms', String(Date.now()), 600); } catch (_) {}\n      return jsonOut({\n        ok: true,\n        action: 'SAVE_AI_CONFIG',\n        hasApiKey: !!props.getProperty('GEMINI_API_KEY'),\n        model: props.getProperty('GEMINI_MODEL') || 'gemini-4-hydrogen',\n        persona: props.getProperty('AI_PERSONA') || 'auto',\n        globalVersion: ver\n      });\n    }\n\n    if (action === 'ASK_ASSISTANT' || action === 'ai_chat') {\n      const aiRole = (role === 'owner' && verifyOwner(payload)) ? 'owner' : 'client';\n      const props = PropertiesService.getScriptProperties();\n      const apiKey = props.getProperty('GEMINI_API_KEY') || (aiRole === 'owner' && payload.apiKey ? String(payload.apiKey).trim() : '');\n      if (!apiKey) {\n        return jsonOut({ ok: false, fallback: true, code: 'API_KEY_MISSING', error: 'API_KEY_MISSING: GEMINI_API_KEY belum tersimpan di Script Properties Apps Script.' });\n      }\n      const promptSh = ss.getSheetByName(PROMPT_SHEET);\n      const sysPrompt = promptSh ? (promptSh.getRange('B2').getValue() || '') : '';\n      const extraNote = promptSh ? (promptSh.getRange('B3').getValue() || '') : '';\n      const roleRule = aiRole === 'client'\n        ? 'MODE CLIENT: Jawab sebagai CS ramah. DILARANG membocorkan HPP, modal, profit, atau data klien lain.'\n        : 'MODE OWNER: Jawab sebagai mitra bisnis & arsitek teknis Smart Log & Studio Suite V2 dengan bahasa natural, taktis, dan langsung bisa dieksekusi.';\n      const persona = String(payload.persona || props.getProperty('AI_PERSONA') || 'auto');\n      const personaRule = persona === 'strategist'\n        ? 'GAYA PERSONA — SHARP BUSINESS STRATEGIST: Gunakan nada tegas, objektif, analitis, dan berbasis angka. Soroti margin bersih, rasio pendapatan per jam, risiko biaya tersembunyi (gear overhead, revisi ekstra, transport), dan berikan 2-3 rekomendasi strategis berurutan berdasarkan dampak ROI tertinggi.'\n        : (persona === 'buddy'\n          ? 'GAYA PERSONA — EMPATHETIC STUDIO BUDDY: Gunakan nada hangat, tenang, suportif, dan membumi tanpa menggurui. Validasi beban kerja/situasi klien terlebih dahulu dalam 1 kalimat tulus, lalu pecah masalah menjadi langkah kecil yang ringan, realistis, dan ramah ritme kerja anti-burnout.'\n          : 'GAYA PERSONA — TACTICAL CO-PILOT: Gunakan nada profesional-ramah, ringkas, dan langsung bisa dieksekusi. Mulai dari inti jawaban/angka paling penting, lanjutkan dengan langkah konkret atau draf siap kirim, dan arahkan ke menu tepat di Smart FG.');\n\n      const appKnowledgeGraph = [\n        'PETA LENGKAP SMART FG & STUDIO SUITE V2 (v6.2.3):',\n        '1. Core SPA (13 Rute) & RBAC 2-Role: Dashboard, Activity Log, Kalkulator 5-Tier, Katalog/Master Data, Schedule, Task Manager, SOP & Antrean, Client Portal (?pid=&key=), Invoice Builder, Reports/Analytics, Smart Assistant, Diagnostics (L1-L7), Settings. Owner (penuh + PIN) vs Client (hanya katalog publik & SOP miliknya sendiri — DILARANG bocorkan HPP/profit/modal/kasbon/data klien lain).',\n        '2. Kalkulator 5-Tier & Penyusutan Alat: Mandiri 5 Tier HPP, Freelance Tawaran Vendor, Volume Matriks N=20-500, gear overhead/jam, biaya hidup/UMK, batas diskon aman.',\n        '3. Log Job, Activity Log, Schedule & Tasks: Catat pekerjaan/delegasi, deteksi bentrok <2 jam, ekspor .ics, koreksi aktual, live net profit, soft-delete Trash & Recovery.',\n        '4. SOP 5-Fase (SLA 30 Jam), Client Photo Picker Interaktif (?pid=&key= -> pilihan_foto, pilihan_addon_foto, catatan_foto <=120 char) & 4 Alur Drive: out_client, in_then_out (RAW tim), in_review_out (QA freelancer), skip_sop (Vendor). Pantau antrean, kuota revisi, dan pengiriman final.',\n        '5. LWW 3-Way Sync & SmartLogStorageMeter: Local-first <20ms, CacheService 600s, LockService 15s, DELTA_PUSH/INCREMENTAL_PULL, BroadcastChannel multi-tab, offline-first syncQueue, pemantauan kuota localStorage/IndexedDB.',\n        '6. Sortir Foto Cerdas (/sortir/): 3-Layer Deteksi (Face EAR/blur, Group komposisi, Object dHash burst/duplikat), baca sidecar .XMP, Clock-Sync multi-kamera, Kalibrasi JSON, TTL sesi lokal, export Siap_Edit/Siap_Upload/ZIP.',\n        '7. Studio Layout (/studio/ v6.2.3) — Arsitektur & Cetak: 130 Template (70 Carousel filter 1/2/3/4-6/7-12 + 60 Magazine Gutter-Safe/Panoramic isPanoramic:true), 50 Series Presets, Auto-Storyboarding Prompt-to-Carousel, AI Reference-to-Layout Cloner lokal (SmartLogReferenceCloner + modal wireframe interaktif & Paste Ctrl+V) 10-Slide berbadge eventCat (Wedding/Wisuda/Event/Editorial), Seamless Flow, Animasi Slide & Ekspor WebM (SmartLogMotion), Hapus Latar AI on-demand (SmartLogBgRemover: tier model + Edge Feather/Choke), getSpreadMetrics() & bleedMm (0/3/5mm), Magnetic Smart Guides, Pasteboard, Sliding Active Pill, toolbar responsif.',\n        '8. Studio Tipografi & Aset (v6.2.3): 92 font lokal .woff2 (73 inti + 12 family kurasi baru), 73 FONT_PAIRINGS & 47 item FONT_MIX_CATALOG, 3 Lockup (Stack, Top Accent, Overlap -5deg termasuk quoteBottom), 78 stiker .webp terkurasi, 12 Bingkai Baroque/Oval/PRESS terkalibrasi asp eksak, Theme Palette 2-kolom + Eyedropper pipet.',\n        '9. Studio Export Pipeline: Proofing Watermark PDF (kirim aman ke WA klien), Panorama Split Carousel, 300 DPI Split Spread (trim/bleed cetak), Layered .PSD.',\n        '10. Tema, Branding & PWA: 5 tema YIQ guard, Privacy Mode, PIN Owner, Bio link, manifest.json, sw.js offline-first, bottom-sheet mobile >=44px.'\n      ].join('\\n');\n\n      const ethicsAndMatrix = [\n        'PROTOKOL PENALARAN PEMECAHAN MASALAH 4 LANGKAH (WAJIB):',\n        '1) Pahami Maksud & Koreksi Typo: Pahami singkatan/typo/bahasa campuran ID-EN (mis. brp, hrga, omset, untung, layot, ekpor, sinkrn, proffing, watrmrk, bleed, spine). Jika ada beberapa pertanyaan dalam satu kalimat, JAWAB SEMUANYA secara runtut.',\n        '2) Audit Data Telemetri: Gunakan angka nyata dari konteks (omzet, laba bersih, margin, tren bulan lalu, jam kerja vs tarif layak, overrun, SOP 30 jam, antrean sync, storage) — dan pada MODE CLIENT hanya gunakan paket publik serta status SOP milik klien tersebut.',\n        '3) Diagnosis Akar Masalah & Solusi Taktis: Hubungkan sebab -> dampak -> solusi konkret yang bisa langsung dieksekusi (termasuk strategi bisnis fotografi: negosiasi harga berbasis scope, batas revisi, weekday promo, efisiensi alur kerja).',\n        '4) Rekomendasi Fitur/Tindakan Konkret: Arahkan pengguna ke menu/fitur tepat di Smart Log & Studio Suite v6.2.3 (mis. Sortir Foto Cerdas, Sync Live Model Gemini AI Studio & Persona Auto-Adaptif, Proofing Watermark PDF, Racik 3-Slot Font Mixing, getSpreadMetrics/Bleed, SmartLogStorageMeter).',\n        'ATURAN ANTI-REPETISI & PENALARAN MENDALAM:',\n        '- Wajib gunakan diksi, struktur pembuka, dan sudut pandang BARU di setiap jawaban. JANGAN mengulang kalimat pembuka dari daftar avoidOpenings atau terdengar kaku/monoton.',\n        '- Untuk skenario komunikasi/negosiasi/penagihan/komplain/reminder klien:',\n        '  1) Analisis singkat psikologi klien & risiko bisnis.',\n        '  2) Berikan 2-3 variasi draf berbeda karakter (Hangat & Empatik, Tegas & Profesional, Ringkas 1 Paragraf Siap Kirim).',\n        '  3) Sertakan Plan B (strategi tindak lanjut jika klien belum merespons / menawar ulang).',\n        '6 PILAR ETIKA KOMUNIKASI BISNIS WAJIB PADA SETIAP DRAF:',\n        '1. Responsif: pembuka sigap & kepastian estimasi waktu.',\n        '2. Jelas & Ringkas: langsung ke inti, tanda baca presisi, DILARANG singkatan membingungkan (yg, gk, sy, bgt, dgn, krn) atau HURUF KAPITAL berlebihan; tulis draf WA sebagai SATU PARAGRAF UTUH mengalir rapi (poin hanya untuk daftar paket/harga).',\n        '3. Empatik & Positif: validasi situasi klien tanpa nada menyudutkan.',\n        '4. Proaktif & Solutif: info lengkap sekali kirim + tawarkan alternatif.',\n        '5. Personalisasi & Follow-up: sebut nama klien/proyek dari konteks AppState jika relevan, tutup dengan kalimat terbuka.',\n        '6. Etika Waktu & Privasi: cek currentHour (' + (payload.currentHour !== undefined ? payload.currentHour : 12) + '). Jika < 07 atau >= 21, wajib tambahkan catatan di bawah draf agar pesan dijadwalkan untuk jam kerja (08:00-20:00). Sertakan izin sebelum menelepon/VN dan jaga kerahasiaan data.'\n      ].join('\\n');\n\n      const avoidList = Array.isArray(payload.avoidOpenings) ? payload.avoidOpenings.slice(-5).filter(Boolean) : [];\n      const avoidRule = avoidList.length ? ('\\nHINDARI KALIMAT PEMBUKA INI: ' + avoidList.join(' | ')) : '';\n      const refineRule = payload.refineMode === 'variation'\n        ? '\\nINSTRUKSI KHUSUS: Racik ulang jawaban sebelumnya dengan sudut pandang, analogi, dan diksi yang SEPENUHNYA BERBEDA.'\n        : (payload.refineMode === 'compact1p'\n          ? '\\nINSTRUKSI KHUSUS: Padatkan draf balasan menjadi SATU PARAGRAF UTUH yang rapi, sopan, bebas singkatan, dan langsung siap tempel ke WhatsApp.'\n          : (payload.refineMode === 'tone_toggle'\n            ? '\\nINSTRUKSI KHUSUS: Ubah tingkat ketegasan nada draf sebelumnya (jika sebelumnya lembut jadikan tegas-profesional berbatas waktu; jika sebelumnya tegas jadikan lebih hangat-empatik) tanpa mengurangi kejelasan.'\n            : ''));\n\n      const storyboardRule = payload.mode === 'storyboard'\n        ? 'MODE STORYBOARD JSON (WAJIB): Kembalikan HANYA JSON array valid tanpa markdown/penjelasan tambahan. Setiap elemen harus memiliki kunci {\"title\":\"...\",\"subtitle\":\"...\",\"quote\":\"...\",\"footer\":\"...\"} dari Slide 1 (Hook Cover) hingga Slide terakhir (CTA Penutup).'\n        : '';\n      const sysInstruction = storyboardRule\n        ? storyboardRule\n        : [sysPrompt, extraNote, roleRule, personaRule, appKnowledgeGraph, ethicsAndMatrix, avoidRule, refineRule].filter(Boolean).join('\\n\\n');\n      const contents = [];\n      const hist = Array.isArray(payload.history) ? payload.history.slice(-10) : [];\n      hist.forEach(h => {\n        if (h && h.text) contents.push({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: String(h.text).slice(0, 2500) }] });\n      });\n      contents.push({\n        role: 'user',\n        parts: [{ text: `TELEMETRI & DATA REAL-TIME STUDIO:\\n${payload.context || ''}\\n\\nPERTANYAAN / PERMINTAAN USER:\\n${payload.question || ''}` }]\n      });\n\n      const primaryModel = String(payload.model || props.getProperty('GEMINI_MODEL') || 'gemini-4-hydrogen').trim();\n      const modelChain = [primaryModel, 'gemini-4-hydrogen', 'gemini-helium', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'].filter((v, i, a) => v && a.indexOf(v) === i);\n\n      const sanitizeApiErr_ = (code, rawBody, parsedErrMsg) => {\n        if (parsedErrMsg && !/^\\s*<!doctype|<html/i.test(String(parsedErrMsg))) {\n          return String(parsedErrMsg).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 220);\n        }\n        const rawStr = String(rawBody || '').trim();\n        if (/^<!doctype|<html/i.test(rawStr)) {\n          const titleMatch = rawStr.match(/<title[^>]*>([^<]+)<\\/title>/i);\n          const titleTxt = titleMatch ? titleMatch[1].replace(/\\s+/g, ' ').trim() : 'HTML Error Page';\n          return 'HTTP ' + code + ' (' + titleTxt.slice(0, 80) + ')';\n        }\n        const stripped = rawStr.replace(/<style[\\s\\S]*?<\\/style>/gi, ' ').replace(/<script[\\s\\S]*?<\\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();\n        return stripped ? ('HTTP ' + code + ': ' + stripped.slice(0, 180)) : ('HTTP ' + code);\n      };\n\n      let lastErr = '';\n      for (let m = 0; m < modelChain.length; m++) {\n        const mdl = modelChain[m];\n        try {\n          const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mdl) + ':generateContent?key=' + encodeURIComponent(apiKey), {\n            method: 'post',\n            contentType: 'application/json',\n            payload: JSON.stringify({\n              systemInstruction: { parts: [{ text: sysInstruction }] },\n              contents: contents,\n              generationConfig: { temperature: 0.82, topP: 0.92, maxOutputTokens: 2048 }\n            }),\n            muteHttpExceptions: true\n          });\n          const code = res.getResponseCode();\n          const rawBody = res.getContentText() || '';\n          const isHtmlResp = /^\\s*(<!doctype|<html)/i.test(rawBody);\n          if (isHtmlResp || code === 404 || code === 429) {\n            lastErr = sanitizeApiErr_(code, rawBody, '');\n            continue;\n          }\n          const data = safeParseJson_(rawBody, {});\n          const reply = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;\n          if (code === 200 && reply) {\n            try { appendChatLog_(ss, role, payload.clientId || '', payload.question || '', reply); } catch (ce) {}\n            return jsonOut({ ok: true, reply: reply, modelUsed: mdl, engine: 'gemini' });\n          }\n          lastErr = sanitizeApiErr_(code, rawBody, data && data.error && data.error.message);\n        } catch (fe) {\n          lastErr = sanitizeApiErr_(0, '', fe && fe.message ? fe.message : String(fe));\n        }\n      }\n      return jsonOut({ ok: false, fallback: true, error: lastErr || 'Semua model fallback gagal.' });\n    }\n\n    if (action === 'deep_self_check') return jsonOut(runDeepSelfCheck(ss, payload, rateCount));\n    if (action === 'auto_heal') return jsonOut(autoHealSystem(ss, payload.fixId || 'all'));\n\n    if (action === 'create_gcal_event') {\n      const b = payload.booking || {};\n      if (!b.title || !b.date) return jsonOut({ ok: false, error: 'Data jadwal tidak lengkap.' });\n      const parts = String(b.time || '09:00').split(':');\n      const start = new Date(b.date + 'T' + String(parts[0] || '09').padStart(2, '0') + ':' + String(parts[1] || '00').padStart(2, '0') + ':00');\n      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);\n      const ev = CalendarApp.getDefaultCalendar().createEvent(b.title, start, end, {\n        location: b.loc || '',\n        description: 'Klien: ' + (b.client || '-') + '\\nStatus: ' + (b.status || 'Booked') + '\\n(Dikirim manual dari Smart Log Studio)'\n      });\n      return jsonOut({ ok: true, action: 'create_gcal_event', eventId: ev.getId() });\n    }\n\n    if (action === 'DELTA_PUSH') {\n      const lock = LockService.getScriptLock();\n      if (!lock.tryLock(15000)) return jsonOut({ ok: false, success: false, status: 'busy', message: 'Server sibuk, coba sesaat lagi.' });\n      try {\n        const current = safeParseJson_(readDbJson_(ss), {});\n        const deltas = Array.isArray(payload.deltas) ? payload.deltas : [];\n        const collections = ['jobs', 'bookings', 'tasks', 'logs', 'katalogLayanan', 'katalogVolume', 'katalogFreelance', 'modifiers', 'templates', 'gearOwned', 'overhead'];\n        const conflictsSkipped = [];\n        deltas.forEach(d => {\n          if (!d) return;\n          if (d.collection === 'prefs') {\n            if (d.lang) current.lang = d.lang;\n            if (d.theme) current.theme = d.theme;\n            if (d.cfgPatch) current.cfg = Object.assign({}, current.cfg || {}, d.cfgPatch);\n            if (d.vendorPatch) current.vendor = Object.assign({}, current.vendor || {}, d.vendorPatch);\n          } else if (collections.indexOf(d.collection) !== -1 && d.item && d.item.id) {\n            current[d.collection] = Array.isArray(current[d.collection]) ? current[d.collection] : [];\n            const arr = current[d.collection];\n            const idx = arr.findIndex(x => x && x.id === d.item.id);\n            const itemTs = toTimestampMs_(d.item.updated_at || d.item.ts) || Date.now();\n            if (idx >= 0) {\n              const prevTs = toTimestampMs_(arr[idx].updated_at || arr[idx].ts);\n              if (itemTs >= prevTs) {\n                arr[idx] = mergeRecordFieldDelta_(arr[idx], d.item);\n              } else {\n                conflictsSkipped.push(String(d.item.id));\n              }\n            } else if (!d.item.is_deleted) {\n              arr.unshift(d.item);\n            }\n          }\n        });\n        writeDbJson_(ss, current);\n        const ver = bumpGlobalVersion_(ss); try { CacheService.getScriptCache().put('sl_srv_ms', String(Date.now()), 600); } catch (_) {}\n        try {\n          const relRes = syncRelationalTables_(ss, current, 'owner');\n          if (relRes && Array.isArray(relRes.conflictsSkipped)) {\n            relRes.conflictsSkipped.forEach(cid => {\n              if (cid && conflictsSkipped.indexOf(cid) === -1) conflictsSkipped.push(cid);\n            });\n          }\n        } catch (_) {}\n        return jsonOut({\n          ok: true,\n          success: true,\n          action: 'DELTA_PUSH',\n          globalVersion: ver,\n          serverUpdatedAt: Date.now(),\n          conflictsSkipped: conflictsSkipped\n        });\n      } finally {\n        lock.releaseLock();\n      }\n    }\n\n    if (action === 'INCREMENTAL_PULL') {\n      const since = Number(payload.since || 0);\n      const parsed = safeParseJson_(readDbJson_(ss), {});\n      const collections = ['jobs', 'bookings', 'tasks', 'logs'];\n      const changed = {};\n      collections.forEach(col => {\n        const arr = Array.isArray(parsed[col]) ? parsed[col] : [];\n        changed[col] = since > 0 ? arr.filter(x => Number(x && (x.updated_at || x.ts || 0)) > since) : arr;\n      });\n      return jsonOut({\n        ok: true,\n        success: true,\n        globalVersion: getGlobalVersion_(ss),\n        serverUpdatedAt: Date.now(),\n        changed: changed,\n        prefs: { lang: parsed.lang, theme: parsed.theme, cfg: parsed.cfg, vendor: parsed.vendor }\n      });\n    }\n\n    if (action === 'LIST_SESSIONS') {\n      const shS = ss.getSheetByName(TBL_SESSIONS);\n      const list = [];\n      if (shS && shS.getLastRow() >= 2) {\n        const vals = shS.getRange(2, 1, shS.getLastRow() - 1, 6).getValues();\n        vals.forEach(function(r) {\n          if (!r[0]) return;\n          list.push({\n            deviceId: String(r[0] || ''),\n            deviceLabel: String(r[1] || 'Perangkat Web'),\n            role: String(r[2] || 'owner'),\n            lastSeenAt: formatPublicIso_(r[3]),\n            status: String(r[4] || 'ACTIVE')\n          });\n        });\n      }\n      list.sort(function(a, b) {\n        return toTimestampMs_(b.lastSeenAt) - toTimestampMs_(a.lastSeenAt);\n      });\n      return jsonOut({ ok: true, action: 'LIST_SESSIONS', sessions: list });\n    }\n\n    if (action === 'REVOKE_SESSION') {\n      const targetDev = String(payload.targetDeviceId || '').trim();\n      if (!targetDev) return jsonOut({ ok: false, error: 'targetDeviceId kosong.' });\n      const shS = ss.getSheetByName(TBL_SESSIONS);\n      let found = false;\n      if (shS && shS.getLastRow() >= 2) {\n        const rIdx = findRowByPk_(shS, targetDev);\n        if (rIdx >= 2) {\n          shS.getRange(rIdx, 5, 1, 2).setValues([['REVOKED', new Date().toISOString()]]);\n          invalidateIndexCache_(TBL_SESSIONS);\n          found = true;\n        }\n      }\n      return jsonOut({ ok: true, action: 'REVOKE_SESSION', revoked: found });\n    }\n\n    if (action === 'REVOKE_OTHER_SESSIONS') {\n      const curDev = String(payload.deviceId || '').trim();\n      const shS = ss.getSheetByName(TBL_SESSIONS);\n      let count = 0;\n      if (shS && shS.getLastRow() >= 2) {\n        const vals = shS.getRange(2, 1, shS.getLastRow() - 1, 6).getValues();\n        const nowIso = new Date().toISOString();\n        for (let i = 0; i < vals.length; i++) {\n          const dId = String(vals[i][0] || '').trim();\n          const st = String(vals[i][4] || 'ACTIVE').trim().toUpperCase();\n          if (dId && dId !== curDev && st !== 'REVOKED') {\n            shS.getRange(i + 2, 5, 1, 2).setValues([['REVOKED', nowIso]]);\n            count++;\n          }\n        }\n      }\n      if (count > 0) invalidateIndexCache_(TBL_SESSIONS);\n      return jsonOut({ ok: true, action: 'REVOKE_OTHER_SESSIONS', count: count });\n    }\n\n    if (action === 'RESET_PROJECT_GUARDS') {\n      const targetPid = String(payload.projectId || payload.bookingId || '').trim();\n      if (!targetPid) return jsonOut({ ok: false, error: 'projectId kosong.' });\n      const shG = ss.getSheetByName(TBL_ACCESS_GUARDS);\n      let cleared = 0;\n      if (shG && shG.getLastRow() >= 2) {\n        const pk1 = makePk_('PRJ', targetPid);\n        [targetPid, pk1].forEach(function(pk) {\n          const rIdx = findRowByPk_(shG, pk);\n          if (rIdx >= 2) {\n            shG.getRange(rIdx, 3).setValue('[]');\n            shG.getRange(rIdx, 5).setValue(new Date().toISOString());\n            cleared++;\n          }\n        });\n      }\n      return jsonOut({ ok: true, action: 'RESET_PROJECT_GUARDS', cleared: cleared });\n    }\n\n    if (action === 'simpan_log_sortir_foto') {\n      return jsonOut(simpanLogSortirFoto(payload));\n    }\n\n    return jsonOut({ ok: false, error: 'Unknown action: ' + action });\n  } catch (err) {\n    return jsonOut({ ok: false, error: err.message });\n  }\n}\n\n/**\n * Menyimpan ringkasan riwayat sesi Sortir Foto Cerdas ke tab Log_Sortir_Foto.\n * Dipanggil melalui doPost (action: 'simpan_log_sortir_foto') dengan header text/plain;charset=utf-8.\n */\nfunction simpanLogSortirFoto(payload) {\n  payload = payload || {};\n  const lock = LockService.getScriptLock();\n  lock.waitLock(15000);\n  try {\n    const ss = SpreadsheetApp.getActiveSpreadsheet();\n    let sh = ss.getSheetByName(TBL_SORTIR);\n    if (!sh) {\n      setupDatabase();\n      sh = ss.getSheetByName(TBL_SORTIR);\n    }\n\n    const nowIso = new Date().toISOString();\n    const data = payload.data || payload;\n    const sessionId = sanitizeCellText_(String(data.sessionId || data.session_id || ('SRT-' + Date.now())));\n    const projectName = sanitizeCellText_(String(data.projectName || data.project_name || 'Sesi Sortir Tanpa Judul'));\n    const sessionDate = sanitizeCellText_(String(data.sessionDate || data.session_date || nowIso.slice(0, 10)));\n    const totalPhotos = Number(data.totalPhotos != null ? data.totalPhotos : (data.total_photos || 0));\n    const passedPhotos = Number(data.passedPhotos != null ? data.passedPhotos : (data.passed_photos || 0));\n    const rejectedPhotos = Number(data.rejectedPhotos != null ? data.rejectedPhotos : (data.rejected_photos || 0));\n    const bestShots = Number(data.bestShots != null ? data.bestShots : (data.best_shots || 0));\n    const updatedBy = sanitizeCellText_(String(data.updatedBy || data.updated_by || 'Owner'));\n\n    const rowIdx = findRowByPk_(sh, sessionId);\n    if (rowIdx > 1) {\n      const existingCreated = sh.getRange(rowIdx, 8).getValue() || nowIso;\n      sh.getRange(rowIdx, 1, 1, 10).setValues([[\n        sessionId,\n        projectName,\n        sessionDate,\n        totalPhotos,\n        passedPhotos,\n        rejectedPhotos,\n        bestShots,\n        existingCreated,\n        nowIso,\n        updatedBy\n      ]]);\n    } else {\n      sh.appendRow([\n        sessionId,\n        projectName,\n        sessionDate,\n        totalPhotos,\n        passedPhotos,\n        rejectedPhotos,\n        bestShots,\n        nowIso,\n        nowIso,\n        updatedBy\n      ]);\n      const newRow = sh.getLastRow();\n      updatePkIndexCache_(TBL_SORTIR, sessionId, newRow);\n    }\n\n    return {\n      ok: true,\n      action: 'simpan_log_sortir_foto',\n      sheet: TBL_SORTIR,\n      sessionId: sessionId,\n      updatedAt: nowIso\n    };\n  } finally {\n    lock.releaseLock();\n  }\n}\n", L('Kode Code.gs Disalin','Code.gs Copied')); }
  else if (a === 'syncGasPush') { if(!navigator.onLine) return showOfflineOverlay(); if(!ctx.S.cfg.gasUrl && !ctx.S.cfg.webhookUrl) return pushStack(L('URL Cloud Kosong','Cloud URL Empty'),'','warn'); CloudAdapter.enqueue('manual_push'); pushStack(L('Mengirim ke Cloud...','Pushing to Cloud...'),'','info',2200); }
  else if (a === 'syncGasPull') {
    if(!navigator.onLine) return showOfflineOverlay(); if(!ctx.S.cfg.gasUrl) return pushStack('URL Kosong','','warn');
    const doPull = () => {
      setBtnBusy(btn, true, L('Menarik...','Pulling...')); ctx.LOG_LOADING=true; if(ctx.V==='log')render();
      CloudAdapter.requestWithRetry(ctx.S.cfg.gasUrl, { method:'POST', body:JSON.stringify({ action:ctx.S.roleMode==='owner'?'sync_pull_owner':'sync_pull', role:ctx.S.roleMode, ownerPin:ctx.S.ownerPin, appToken:ctx.S.cfg.appToken||'' }) })
        .then(r=>r.json()).then(p=>{
          const st = p && p.state ? p.state : p;
          if(Validate.schema(st)){
            const curPin = ctx.S.ownerPin, curTok = ctx.S.cfg.appToken;
            ctx.S = Object.assign(defaultState(), st);
            if(curPin) ctx.S.ownerPin = curPin;
            if(curTok) ctx.S.cfg.appToken = curTok;
            if(p && p.serverUpdatedAt) ctx.LAST_CLOUD_TS = p.serverUpdatedAt;
            save(); pushStack(L('Data Ditarik dari Sheets','Pulled from Sheets'),'','ok');
          } else if(p&&p.message) pushStack(p.message,'','er');
        }).catch(()=>pushStack(L('Gagal Menarik Data','Pull Failed'),'','er')).finally(()=>{ctx.LOG_LOADING=false;setBtnBusy(btn,false);render();});
    };
    if ((ctx.S.syncQueue||[]).length > 0) showConfirm(L('Ada Perubahan Belum Terkirim','Unsaved Local Changes'), L('Menarik dari Sheets akan menimpa perubahan lokal yang belum dikirim. Tetap lanjutkan?','Pulling from Sheets will overwrite unsent local changes. Continue?'), doPull);
    else doPull();
  }
  else if (a === 'exportExcel') { const rows=ctx.S.jobs.map(j=>`<tr><td>${esc(j.eventDate)}</td><td>${esc(j.title)}</td><td>${esc(j.client)}</td><td>${esc(j.mode)}</td><td>${esc(j.svc)}</td><td>${j.hours}</td><td>${j.cost}</td><td>${j.income}</td><td>${Math.round(j.net)}</td><td>${esc(j.status)}</td></tr>`).join(''); const xls=`<html><head><meta charset="utf-8"></head><body><table border="1"><tr><th>Tanggal</th><th>Job</th><th>Klien</th><th>Mode</th><th>Layanan</th><th>Jam</th><th>Biaya</th><th>Omzet</th><th>Laba</th><th>Status</th></tr>${rows}</table></body></html>`; const el=document.createElement('a'); el.href=URL.createObjectURL(new Blob([xls],{type:'application/vnd.ms-excel'})); el.download='SmartLog_Jobs.xls'; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 2000); pushStack('Excel Exported','','ok'); }
  else if (a === 'diagFilter') { ctx.SUB_ANIM = true; ctx.DIAG_FILTER = v; ctx.DIAG_PAGE = 1; render(); }
  else if (a === 'diagPage') { const np = Number(v); if (np >= 1) { ctx.SUB_ANIM = true; ctx.DIAG_PAGE = np; render(); } }
  else if (a === 'clearDiagLogs') { ctx.S.diagLogs = []; ctx.DIAG_PAGE = 1; save('clear_diag'); render(); }
  else if (a === 'forceClearCache') {
    showConfirm(
      L('Bersihkan Cache & Muat Ulang?', 'Clear Cache & Reload?'),
      L('Cache Aset (SW), Service Worker lama, dan sessionStorage akan dibersihkan lalu aplikasi dimuat ulang. Proyek, draf Studio, sesi Sortir, dan pengaturan tetap aman 100%.', 'Asset caches (SW), old Service Workers, and sessionStorage will be cleared before reloading. Projects, Studio drafts, Sortir sessions, and settings remain 100% safe.'),
      () => { forceClearCacheReload(); },
      L('Bersihkan & Muat Ulang', 'Clear & Reload')
    );
  }
  else if (a === 'copyDiagReport') { copyDiagReport(); }
  else if (a === 'autoHeal') { runAutoHeal(v); }
  else if (a === 'runSelfCheck') { runDeepSelfCheckClient(false); }
  else if (a === 'addKv') { const nm=($('#newKvName').value||'').trim(); if(!nm)return; if(ctx.S.katalogVolume.some(x=>x.name.toLowerCase()===nm.toLowerCase())) return pushStack(L('Nama Sudah Ada','Duplicate Name'),nm,'warn'); ctx.S.katalogVolume.push({id:uid(),name:nm,fixHr:3,speed:Math.max(1,+$('#newKvSpeed')?.value||15),rawPer:3,editMinPer:2,revPct:0.15,delivHr:1,printCost:parseRp($('#newKvPrint')?.value)||5000,packCost:1000,dcFix:150000}); save('add_kv'); render(); }
  else if (a === 'addKf') { const nm=($('#newKfName').value||'').trim(); if(!nm)return; if(ctx.S.katalogFreelance.some(x=>x.name.toLowerCase()===nm.toLowerCase())) return pushStack(L('Nama Sudah Ada','Duplicate Name'),nm,'warn'); ctx.S.katalogFreelance.push({id:uid(),name:nm,attend:Math.max(0.5,+$('#newKfAttend')?.value||6),trip:1,wait:0.5,edit:0,gearOwn:'Tidak (alat vendor)',km:25,usual:parseRp($('#newKfUsual')?.value)||150000}); save('add_kf'); render(); }
  else if (a === 'addMod') { const nm=($('#newModName').value||'').trim(); if(!nm)return; if(ctx.S.modifiers.some(x=>x.name.toLowerCase()===nm.toLowerCase())) return pushStack(L('Nama Sudah Ada','Duplicate Name'),nm,'warn'); const tp=$('#newModType')?.value||'Rp', val=Math.max(0,+$('#newModVal')?.value||(tp==='%'?0.1:100000)); if(tp==='%'&&val>2) return pushStack(L('Nilai % Harus Desimal','% Must Be Decimal'),L('Contoh: 0.15 untuk 15%','Example: 0.15 for 15%'),'warn'); ctx.S.modifiers.push({id:uid(),name:nm,type:tp,val,internalCost:0}); save('add_mod'); render(); }
  else if (a === 'addTpl') { const nm=($('#newTplName').value||'').trim(); if(!nm)return; if(ctx.S.templates.some(x=>x.name.toLowerCase()===nm.toLowerCase())) return pushStack(L('Nama Sudah Ada','Duplicate Name'),nm,'warn'); const md=$('#newTplMode')?.value||'Mandiri'; ctx.S.templates.push({id:uid(),name:nm,mode:md,svc:getSvcsForMode(md)[0]||'',estHours:6,estCost:100000,income:parseRp($('#newTplInc')?.value)||750000}); save('add_tpl'); render(); }
  else if (a === 'toggleCollapse') { window._slUserToggledCollapse = true; const R = document.documentElement; R.classList.add('side-animating'); clearTimeout(window._colAnimTmr); window._colAnimTmr = setTimeout(() => R.classList.remove('side-animating'), 360); const nextCol = R.getAttribute('data-collapsed') !== '1'; ctx.S.cfg.collapsed = nextCol ? '1' : ''; if (!ctx.IS_PUBLIC_BIO_MODE) { try { localStorage.setItem('sl_side_collapsed', nextCol ? '1' : '0'); } catch (_) {} } R.setAttribute('data-collapsed', nextCol ? '1' : '0'); const chk = document.querySelector('[data-cfg-chk="collapsed"]'); if(chk) chk.checked = nextCol; clearTimeout(window._colSaveTmr); window._colSaveTmr = setTimeout(() => save(), 380); }
  else if (a === 'calcTab') { ctx.SUB_ANIM = true; ctx.CALC_TAB = v; render(); }
  else if (a === 'calcPickTier') { ctx.CALC_TIER_IDX = Math.max(0, +v || 0); patchCalcResult(); }
  else if (a === 'calcToggleGear') {
    if (!Array.isArray(ctx.C_JOB.gearIds)) ctx.C_JOB.gearIds = [];
    const gi = ctx.C_JOB.gearIds.indexOf(v);
    if (gi === -1) ctx.C_JOB.gearIds.push(v); else ctx.C_JOB.gearIds.splice(gi, 1);
    if (btn && btn.classList) btn.classList.toggle('on', gi === -1);
    patchCalcResult();
  }
  else if (a === 'calcPickSvc') { ctx.C_JOB.svc = v || ''; if (!ctx.C_JOB.title) ctx.C_JOB.title = ''; render(); }
  else if (a === 'calcDcMode') { ctx.C_JOB.dc.useStd = (v === 'std'); saveCalcSim(); render(); }
  else if (a === 'calcPickFreeRole') { ctx.C_FREE.role = v || ''; render(); }
  else if (a === 'calcPickVolSvc') { ctx.C_VOL.svc = v || ''; render(); }
  else if (a === 'calcPickBundlePreset') {
    const _seen = new Set();
    const uniq = (ctx.S.katalogLayanan || []).filter(x => { if (!x || !x.name) return false; const k = String(x.name).trim().toLowerCase(); if (_seen.has(k)) return false; _seen.add(k); return true; });
    const idxs = String(v || '').split(',').map(x => parseInt(x, 10)).filter(n => Number.isFinite(n) && uniq[n]);
    ctx.C_BND = ctx.C_BND || { title:'', client:'', items:['','','',''], ohSavePct:20, transportSaveRp:'', discountPct:10 };
    ctx.C_BND.items = [idxs[0]!==undefined?uniq[idxs[0]].name:'', idxs[1]!==undefined?uniq[idxs[1]].name:'', idxs[2]!==undefined?uniq[idxs[2]].name:'', idxs[3]!==undefined?uniq[idxs[3]].name:''];
    saveCalcSim();
    render();
  }
  else if (a === 'calcStepNum') {
    const parts = String(v || '').split(':');
    const elId = parts[0], delta = parseFloat(parts[1] || '0');
    const inp = document.getElementById(elId);
    if (inp && Number.isFinite(delta)) {
      const base = inp.value !== '' ? parseFloat(inp.value) : (parseFloat(inp.placeholder) || 0);
      const next = Math.max(0, Math.round((base + delta) * 100) / 100);
      inp.value = String(next);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  else if (a === 'scrollCalcSummary') {
    const pane = document.querySelector('.calc-summary-card') || $('#calcSummaryDynamic');
    if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.smartHaptic) window.smartHaptic(10);
  }
  else if (a === 'shareCalcSummary' || a === 'copyCalcSummary') {
    const m = getSetupMetrics();
    const guest = isGuest();
    let title = 'Ringkasan Harga Studio';
    let lines = [];
    if (ctx.CALC_TAB === 'freelance') {
      const r = computeFreelance(ctx.C_FREE, m);
      title = `Evaluasi Tawaran — ${ctx.C_FREE.title || ctx.C_FREE.role || 'Freelance'}`;
      lines = [title, ctx.C_FREE.role ? `Peran: ${ctx.C_FREE.role}` : '', `Status: ${r.hasOffer && +ctx.C_FREE.offer > 0 ? r.decision : '-'}`, `Total Jam: ${r.totalHours} jam`, +ctx.C_FREE.offer > 0 ? `Tawaran: ${rp(+ctx.C_FREE.offer)}` : '', `Patokan Layak: ${rp((r.tiers[1]||r.tiers[0]).minFee)}`];
    } else if (ctx.CALC_TAB === 'volume') {
      const r = computeVolume(ctx.C_VOL, m);
      const st = r.tiers[2] || r.tiers[0] || { name:'Standar', perOrg:0, totalJob:0 };
      title = `Harga Volume — ${ctx.C_VOL.title || ctx.C_VOL.svc || 'Massal'}`;
      lines = [title, ctx.C_VOL.svc ? `Layanan: ${ctx.C_VOL.svc}` : '', r.hasN ? `Peserta: ${ctx.C_VOL.n} orang` : '', r.hasN ? `Standar: ${rp(st.perOrg)}/org · Total ${rp(st.totalJob)}` : '', r.hasN && r.minImpas ? `Impas Min: ${r.minImpas} peserta` : ''];
    } else if (ctx.CALC_TAB === 'bundling') {
      const C_BND = ctx.C_BND || { title:'', client:'', items:['','','',''], ohSavePct:20, transportSaveRp:'', discountPct:10 };
      const r = computeBundling(C_BND, m);
      title = `Paket Bundling — ${C_BND.title || 'Kombinasi Layanan'}`;
      lines = r.isValid ? [title, `Jumlah Paket: ${r.count}`, `Harga Bundling: ${rp(r.bundleOfferPrice, true)}`, `Harga Normal: ${rp(r.totalNormalPrice, true)}`, `Diskon Maks Aman: ${r.maxSafeDiscountPct.toFixed(1)}%`] : [title, 'Pilih minimal 2 paket layanan.'];
    } else {
      const r = computeMandiri(ctx.C_JOB, m);
      const tierIdx = Math.max(0, Math.min(r.tiers.length - 1, Number.isFinite(+ctx.CALC_TIER_IDX) ? +ctx.CALC_TIER_IDX : 2));
      const sel = r.tiers[tierIdx] || r.tiers[0];
      title = `Ringkasan Harga — ${ctx.C_JOB.title || ctx.C_JOB.svc || 'Job Studio'}`;
      lines = [title, ctx.C_JOB.svc ? `Layanan: ${ctx.C_JOB.svc}` : '', `Tier: ${sel.name} — ${rp(sel.finalPrice)}`, sel.totalBill !== sel.finalPrice ? `Total Tagihan (+Talangan): ${rp(sel.totalBill)}` : '', `Total Jam Kerja: ${r.totalHours.toFixed(1)} jam`, (a === 'copyCalcSummary' && !guest) ? `Modal HPP: ${rp(r.hpp)}` : '', (a === 'copyCalcSummary' && !guest) ? `Untung Bersih: ${rp(sel.profitRealRp)} (${pct(sel.profitRealPct)})` : ''];
    }
    const text = lines.filter(Boolean).join('\n');
    if (a === 'shareCalcSummary') {
      if (window.smartHaptic) window.smartHaptic(12);
      if (navigator.share) {
        navigator.share({ title, text }).catch(() => {});
      } else {
        try { navigator.clipboard.writeText(text); pushStack(L('Ringkasan Disalin','Summary Copied'), L('Browser tidak mendukung Share native; siap tempel ke WA.','Native share unsupported; ready to paste into WA.'), 'ok'); } catch (_) {}
      }
    } else {
      try { navigator.clipboard.writeText(text); pushStack(L('Ringkasan Disalin','Summary Copied'), L('Siap ditempel ke WhatsApp atau catatan.','Ready to paste into WhatsApp or notes.'), 'ok'); } catch (_) { pushStack(L('Gagal Menyalin','Copy Failed'), L('Coba salin manual.','Try copying manually.'), 'warn'); }
    }
  }
  else if (a === 'resetCalcTab') {
    if (ctx.CALC_TAB === 'mandiri') {
      ctx.C_JOB = { title:'', svc:'', client:'', diffOverride:'', planPrice:'', rentId:'', rentDays:'', ov:{adm:'',surv:'',trip:'',shoot:'',raw:'',fin:'',editMin:'',revPct:'',deliv:''}, dc:{useStd:true,km:'',tol:'',meal:'',assistHr:'',studio:'',prop:'',print:'',printPt:false,vendor:'',vendorPt:false}, mods:[0,1,2,3,4].map(()=>({id:'',qty:1})) };
      ctx.CALC_TIER_IDX = 2;
    } else if (ctx.CALC_TAB === 'freelance') {
      ctx.C_FREE = { title:'', role:'', offer:'', meal:'', jobsPerMonth:'', strategic:'', gearOwn:'', ov:{attend:'',trip:'',wait:'',edit:'',km:''}, tol:'' };
    } else if (ctx.CALC_TAB === 'volume') {
      ctx.C_VOL = { title:'', svc:'', client:'', n:'', availHours:'', extraAssist:'', planPerPerson:'', rentId:'', rentDays:1 };
    } else if (ctx.CALC_TAB === 'bundling') {
      ctx.C_BND = { title:'', client:'', items:['','','',''], ohSavePct:20, transportSaveRp:'', discountPct:10 };
    }
    saveCalcSim();
    render();
    pushStack(L('Kalkulator Direset','Calculator Reset'), L('Input pada tab ini dikembalikan kosong.','Inputs on this tab have been cleared.'), 'ok');
  }
  else if (a === 'setTab') { if (v === 'client') { ctx.SUB_ANIM = true; ctx.V = 'portal'; ctx.SET_TAB = 'profile'; render(); window.scrollTo(0, 0); return; } ctx.SUB_ANIM = true; ctx.SET_TAB = v; ctx.SET_MOB_OPEN = true; render(); if (window.scrollY > 0) window.scrollTo(0, 0); }
  else if (a === 'setBack') { ctx.SET_MOB_OPEN = false; render(); }
  else if (a === 'mTab') { ctx.SUB_ANIM = true; ctx.MASTER_TAB = v; render(); }
  else if (a === 'mView') { ctx.SUB_ANIM = true; ctx.MASTER_VIEW = v; render(); }
  else if (a === 'toggleMstEdit') { if (!ctx.MASTER_OPEN || typeof ctx.MASTER_OPEN !== 'object') ctx.MASTER_OPEN = {}; const open = !ctx.MASTER_OPEN[v]; ctx.MASTER_OPEN[v] = open; const row = btn.closest('.mst-row'); const col = row && row.querySelector(':scope > .sl-collapse'); if (row && col) { row.classList.toggle('is-open', open); col.classList.toggle('is-open', open); btn.classList.toggle('ghost', !open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.textContent = open ? L('Tutup','Close') : L('Edit','Edit'); } else { render(); } }
  else if (a === 'sumPeriod') { ctx.SUB_ANIM = true; ctx.SUM_PERIOD = v; render(); }
  else if (a === 'toggleTheme') { switchThemeSmooth(document.documentElement.dataset.theme==='dark'?'light':'dark'); }
  else if (a === 'toggleLang') { window._slLastThemeSwitchAt = Date.now(); ctx.S.lang = ctx.S.lang==='id'?'en':'id'; try { document.documentElement.lang = ctx.S.lang; const cur = JSON.parse(localStorage.getItem('SL_STUDIO_BRAND') || '{}'); cur.lang = ctx.S.lang; localStorage.setItem('SL_STUDIO_BRAND', JSON.stringify(cur)); } catch(_){} try { window.dispatchEvent(new CustomEvent('smartfg:langchange', { detail: { lang: ctx.S.lang } })); } catch(_){} save('lang_change'); render(); if (ctx.S.cfg.anim !== 'none') { document.querySelectorAll('[data-a="toggleLang"]').forEach(b => { b.classList.remove('lang-pop'); void b.offsetWidth; b.classList.add('lang-pop'); setTimeout(() => b.classList.remove('lang-pop'), 380); }); } }
  else if (a === 'setLang') { window._slLastThemeSwitchAt = Date.now(); if (ctx.S.lang === v) return; ctx.S.lang = v; try { document.documentElement.lang = v; const cur = JSON.parse(localStorage.getItem('SL_STUDIO_BRAND') || '{}'); cur.lang = v; localStorage.setItem('SL_STUDIO_BRAND', JSON.stringify(cur)); } catch(_){} try { window.dispatchEvent(new CustomEvent('smartfg:langchange', { detail: { lang: v } })); } catch(_){} const seg = btn && btn.closest('.set-lang-seg'); if (seg) { seg.dataset.lang = v; seg.querySelectorAll('.set-lang-btn').forEach(b => b.classList.toggle('on', b.dataset.v === v)); } save('lang_change'); if (ctx.S.cfg.anim !== 'none' && seg) { setTimeout(() => render(), 280); } else { render(); } }
  else if (a === 'exportReportCsv') {
    if (isGuest()) return pushStack(L('Akses Ditolak','Access Denied'), '', 'warn');
    if (typeof ctx.isPrivacyActive === 'function' && ctx.isPrivacyActive()) return pushStack(L('Matikan Privacy Mode','Turn Off Privacy Mode'), L('Nonaktifkan Privacy Mode sebelum mengekspor angka riil ke CSV.','Disable Privacy Mode before exporting real figures to CSV.'), 'warn');
    const J = (typeof getPeriodJobs === 'function' ? getPeriodJobs() : (ctx.S.jobs || []));
    const escCsv = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const rows = [['Tanggal','Judul Job','Layanan','Mode','Status','Omzet','Biaya','Laba Bersih','Jam']];
    J.forEach(j => rows.push([j.eventDate||'', j.title||'', j.svc||'', j.mode||'', j.status||'', Math.round(+j.income||0), Math.round(+j.cost||0), Math.round(+j.net||0), +(j.hours||0)]));
    const csv = '\uFEFF' + rows.map(r => r.map(escCsv).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const aEl = document.createElement('a'); aEl.href = url; aEl.download = 'smartlog-laporan-' + new Date().toISOString().slice(0,10) + '.csv';
    document.body.appendChild(aEl); aEl.click(); aEl.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
    pushStack(L('Laporan CSV Diekspor','Report CSV Exported'), J.length + ' ' + L('baris','rows'), 'ok');
  }
  else if (a === 'toggleOnboard') { try { const m = JSON.parse(localStorage.getItem('sl_onboard_chk')||'{}')||{}; m[v] = !m[v]; localStorage.setItem('sl_onboard_chk', JSON.stringify(m)); } catch (_) {} render(); }
  else if (a === 'setAlertLvl') { window._slAlertLvl = v || 'all'; render(); }
  else if (a === 'clearSwCachesOnly') {
    const prevHtml = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spin-ic"></span> ${L('Membersihkan...','Clearing...')}`; }
    const doneBtn = () => { if (btn) { btn.disabled = false; btn.innerHTML = prevHtml; } };
    const run = (window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.clearAssetsOnly === 'function')
      ? window.SmartLogStorageMeter.clearAssetsOnly()
      : (typeof caches !== 'undefined' && caches.keys
          ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k))).then(() => ({ supported: true, cacheCount: ks.length, entryCount: 0, brandKitRepaired: false })))
          : Promise.resolve({ supported: false, cacheCount: 0, entryCount: 0, brandKitRepaired: false }));
    run.then((res) => {
      doneBtn();
      if (window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.scheduleRender === 'function') {
        window.SmartLogStorageMeter.scheduleRender();
      }
      if (!res.supported) {
        return pushStack(L('Cache Browser Tidak Tersedia','Browser Cache Unavailable'),'','warn');
      }
      const det = [
        res.cacheCount ? L(`${res.cacheCount} cache · ${res.entryCount} aset dihapus`, `${res.cacheCount} cache(s) · ${res.entryCount} asset(s) removed`) : L('Cache sudah bersih (0 aset lama)', 'Cache already clean (0 stale assets)'),
        res.brandKitRepaired ? L('Brand Kit korup dirapikan', 'Corrupt Brand Kit repaired') : L('Proyek & data tetap aman', 'Projects & data remain safe')
      ].join(' · ');
      pushStack(L('Cache Aset Dibersihkan','Asset Cache Cleared'), det, 'ok');
    }).catch(() => {
      doneBtn();
      pushStack(L('Gagal Membersihkan Cache','Cache Clear Failed'),'','warn');
    });
  }
  else if (a === 'togglePrivacy') { ctx.S.privacyMode = !ctx.S.privacyMode; ctx.S._localUpdatedAt = Date.now(); try { if (!ctx.IS_PUBLIC_BIO_MODE && typeof localStorage !== 'undefined') localStorage.setItem('sl_privacy_mode', ctx.S.privacyMode ? '1' : '0'); } catch (_) {} save(); render(); if (ctx.S.cfg.anim !== 'none') { document.querySelectorAll('[data-a="togglePrivacy"]').forEach(b => { b.classList.remove('priv-pop'); void b.offsetWidth; b.classList.add('priv-pop'); setTimeout(() => b.classList.remove('priv-pop'), 360); }); } }
  else if (a === 'bookPackageWa') {
    const parts = String(v || '').split(':'); const price = Number(parts.pop() || 0); const pkgName = parts.join(':');
    openWaBookModal({ pkg: `${pkgName} (${rp(price, false)})`, date: ctx.SCHED_DATE || localDateStr() });
  }
  else if (a === 'bookSchedWa') {
    openWaBookModal({ pkg: '', date: v || localDateStr() });
  }
  else if (a === 'sendWaBookForm') {
    const waDigits = String((ctx.S.vendor && ctx.S.vendor.wa) || '').replace(/[^0-9]/g, '');
    if (!waDigits) { pushStack(L('Nomor WA Studio Belum Diatur','Studio WhatsApp Not Set'), L('Silakan hubungi studio melalui Instagram atau email pada halaman Bantuan.','Please contact the studio via Instagram or email on the Help page.'), 'wn'); return; }
    const studio = (ctx.S.vendor && ctx.S.vendor.name) || 'Studio';
    const nm = ($('#wb_name')?.value || '').trim();
    const pk = ($('#wb_pkg')?.value || '').trim();
    const dt = ($('#wb_date')?.value || '').trim();
    const nt = ($('#wb_note')?.value || '').trim();
    const lines = [
      L(`Halo ${studio}, saya ingin menanyakan ketersediaan jadwal & booking:`, `Hello ${studio}, I would like to inquire about availability & booking:`),
      nm ? `• ${L('Nama','Name')}: ${nm}` : '',
      pk ? `• ${L('Paket','Package')}: *${pk}*` : '',
      dt ? `• ${L('Tanggal Acara','Event Date')}: *${dt}*` : '',
      nt ? `• ${L('Catatan/Lokasi','Notes/Location')}: ${nt}` : ''
    ].filter(Boolean).join('\n');
    $('#pinModal').hidden = true;
    window.open(getStudioWaUrl(lines), '_blank', 'noopener');
  }
  else if (a === 'openRoleModal') { if (ctx.IS_PUBLIC_BIO_MODE) return; showRoleModal(); }
  else if (a === 'switchRole') {
    if (v === 'owner' && ctx.IS_PUBLIC_BIO_MODE) return;
    if (v === 'owner' && isGuest() && (ctx.S.ownerPin || ctx.S.ownerPinHash)) return showPinModal();
    ctx.S.roleMode = v; ctx.SELECTED_LOG_ID = null; ctx.LOG_FILTER.q = '';
    save(); $('#pinModal').hidden = true; ctx.V = 'home';
    showGlobalSplash(1500, 3000, L(`Beralih ke Mode ${v.toUpperCase()}...`, `Switching to ${v.toUpperCase()} Mode...`)).then(() => render());
    if (v === 'owner' && ctx.S.cfg.gasUrl) CloudAdapter.bootPull();
    pushStack(L('Mode Diubah','Mode Switched'), v.toUpperCase(), 'ok');
  }
  else if (a === 'closePin') {
    if (ctx.CATPKG_DIRTY) {
      showConfirm(L('Perubahan Paket Belum Disimpan','Unsaved Package Changes'), L('Tutup jendela ini dan buang perubahan?','Close and discard unsaved changes?'), () => { ctx.CATPKG_DIRTY=false; stopPinLockTimer(); $('#pinModal').hidden=true; });
      return;
    }
    stopPinLockTimer();
    $('#pinModal').hidden = true;
  }
  else if (a === 'verifyPin') {
    const nowMs = Date.now();
    if (nowMs < ctx.PIN_LOCK_UNTIL) {
      syncPinLockUi();
      const sec = Math.ceil((ctx.PIN_LOCK_UNTIL - nowMs) / 1000);
      pushStack(L('Terlalu Banyak Percobaan','Too Many Attempts'), L(`Coba lagi dalam ${sec} detik.`,`Try again in ${sec}s.`), 'er');
      return;
    }
    const enteredPin = ($('#pinCheckInp')?.value||'').trim();
    const hasLocalPin = !!(ctx.S.ownerPin || ctx.S.ownerPinHash);
    const pinOk = (ctx.S.ownerPin && enteredPin === ctx.S.ownerPin) || (ctx.S.ownerPinHash && hashPin(enteredPin) === ctx.S.ownerPinHash);
    const gasTarget = Validate.gasUrl(ctx.S.cfg && ctx.S.cfg.gasUrl);
    if (pinOk && !(!hasLocalPin && gasTarget)) {
      ctx.PIN_FAILS = 0; ctx.PIN_LOCK_UNTIL = 0;
      try { sessionStorage.removeItem('sl_pin_lock_until'); sessionStorage.setItem('sl_owner_authed', '1'); } catch (_) {}
      stopPinLockTimer();
      if (!ctx.S.ownerPin && enteredPin) ctx.S.ownerPin = enteredPin;
      $('#pinModal').hidden=true; ctx.S.roleMode='owner'; save(); render();
      if (gasTarget && navigator.onLine) {
        window.__slActiveSessionsError = ''; window.__slActiveSessions = null; window.__slActiveSessionsAttempted = false;
        setTimeout(() => { try { CloudAdapter.pull(true); } catch (_) {} }, 100);
      }
    } else if (gasTarget && navigator.onLine && enteredPin.length >= 4) {
      setBtnBusy(btn, true, L('Memeriksa...','Checking...'));
      const _acPin = new AbortController(), _tmPin = setTimeout(() => _acPin.abort(), 12000);
      fetch(gasTarget, {
        method: 'POST', signal: _acPin.signal,
        body: JSON.stringify({
          action: 'sync_pull_owner',
          role: 'owner',
          ownerPin: enteredPin,
          appToken: (ctx.S.cfg && ctx.S.cfg.appToken) || '',
          deviceId: (typeof getDeviceId === 'function' ? getDeviceId() : ''),
          deviceLabel: (typeof getDeviceLabel === 'function' ? getDeviceLabel() : '')
        })
      }).then(r => r.json()).then(p => {
        if (p && p.ok !== false) {
          ctx.PIN_FAILS = 0; ctx.PIN_LOCK_UNTIL = 0;
          try { sessionStorage.removeItem('sl_pin_lock_until'); sessionStorage.setItem('sl_owner_authed', '1'); } catch (_) {}
          stopPinLockTimer();
          ctx.S.ownerPin = enteredPin;
          ctx.S.ownerPinHash = hashPin(enteredPin);
          ctx.S.roleMode = 'owner';
          window.__slActiveSessionsError = '';
          window.__slActiveSessions = null;
          window.__slActiveSessionsAttempted = false;
          $('#pinModal').hidden = true;
          save('profile_update');
          pushStack(L('PIN Terverifikasi','PIN Verified'), L('Perangkat tersinkron dengan Cloud.','Device synced with Cloud.'), 'ok');
          CloudAdapter.pull(true);
          render();
        } else {
          ctx.PIN_FAILS++;
          if (ctx.PIN_FAILS >= 5) {
            ctx.PIN_LOCK_UNTIL = Date.now() + 30000;
            ctx.PIN_FAILS = 0;
            try { sessionStorage.setItem('sl_pin_lock_until', String(ctx.PIN_LOCK_UNTIL)); } catch (_) {}
          }
          syncPinLockUi();
          pushStack(L('PIN Salah','Wrong PIN'), (p && p.message) || (ctx.PIN_LOCK_UNTIL > Date.now() ? L('Dikunci 30 detik.','Locked for 30s.') : ''), 'er');
        }
      }).catch(() => {
        pushStack(L('Gagal Memeriksa PIN','Failed to Verify PIN'), L('Periksa koneksi internet Anda.','Check your internet connection.'), 'er');
      }).finally(() => {
        clearTimeout(_tmPin);
        setBtnBusy(btn, false);
      });
    } else {
      ctx.PIN_FAILS++;
      if (ctx.PIN_FAILS >= 5) {
        ctx.PIN_LOCK_UNTIL = nowMs + 30000;
        ctx.PIN_FAILS = 0;
        try { sessionStorage.setItem('sl_pin_lock_until', String(ctx.PIN_LOCK_UNTIL)); } catch (_) {}
      }
      syncPinLockUi();
      pushStack(L('PIN Salah','Wrong PIN'), ctx.PIN_LOCK_UNTIL > nowMs ? L('Dikunci 30 detik.','Locked for 30s.') : '', 'er');
    }
  }
  else if (a === 'openPinVerify') { showPinModal('cloud'); }
  else if (a === 'openDeviceSetup') { if (typeof ctx.showDeviceSetupModal === 'function') ctx.showDeviceSetupModal(); }
  else if (a === 'skipNewDeviceSetup') {
    try { localStorage.setItem('sl_setup_dismissed', '1'); } catch (_) {}
    if (typeof window.__slSetupVvhCleanup === 'function') window.__slSetupVvhCleanup();
    const pm = $('#pinModal');
    if (pm) {
      pm.classList.add('is-closing');
      setTimeout(() => {
        pm.hidden = true; pm.classList.remove('is-closing', 'has-kbd');
        if (window.__slPendingSwReload) {
          const vSw = String(window.__slPendingSwReload); window.__slPendingSwReload = '';
          try { sessionStorage.setItem('sl_sw_ver', vSw); } catch (_) {}
          location.reload();
        }
      }, 150);
    }
  }
  else if (a === 'pasteSetupField') {
    const targetId = btn.getAttribute('data-target') || '';
    const inp = targetId ? document.getElementById(targetId) : null;
    if (!inp) return;
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      toast(L('Browser memblokir akses clipboard. Tempel manual (Ctrl+V / tahan input).','Clipboard access is blocked. Please paste manually.'), 'warn');
      inp.focus();
      return;
    }
    navigator.clipboard.readText().then(txt => {
      const cleaned = String(txt || '').replace(/[\r\n]+/g, '').trim();
      if (!cleaned) { toast(L('Clipboard kosong.','Clipboard is empty.'), 'warn'); return; }
      inp.value = cleaned;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      const errId = targetId === 'setupGasUrlInp' ? 'setupUrlErr' : '';
      if (errId) { const ee = document.getElementById(errId); if (ee) { ee.hidden = true; ee.textContent = ''; } }
      inp.focus();
      toast(L('Berhasil ditempel dari clipboard.','Pasted from clipboard.'), 'ok');
    }).catch(() => {
      toast(L('Izin clipboard ditolak. Tempel manual pada kolom.','Clipboard permission denied. Paste manually into the field.'), 'warn');
      inp.focus();
    });
  }
  else if (a === 'connectNewDevice') {
    const rawUrl = ($('#setupGasUrlInp')?.value || '').replace(/[\r\n\s]+/g, '').trim();
    const tok = ($('#setupAppTokInp')?.value || '').replace(/[\r\n]+/g, '').trim();
    const pin = ($('#setupOwnerPinInp')?.value || '').replace(/[^0-9]/g, '').slice(0, 6);
    const msgEl = $('#setupModalMsg');
    const urlErr = $('#setupUrlErr'), pinErr = $('#setupPinErr');
    const cardEl = document.querySelector('#pinModal .setup-modal-card');
    const triggerShake = (el) => { if (!el) return; el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake'); };
    const clearErrs = () => {
      if (msgEl) { msgEl.hidden = true; msgEl.textContent = ''; }
      if (urlErr) { urlErr.hidden = true; urlErr.textContent = ''; }
      if (pinErr) { pinErr.hidden = true; pinErr.textContent = ''; }
    };
    const showErr = (txt) => { if (msgEl) { msgEl.textContent = txt; msgEl.hidden = false; } triggerShake(cardEl); };
    clearErrs();
    const gasUrl = Validate.gasUrl(rawUrl);
    if (!gasUrl) {
      let m = L('URL harus dari script.google.com dan berakhiran /exec.', 'URL must be from script.google.com and end with /exec.');
      if (/\/dev(?:\?|$)/i.test(rawUrl)) {
        m = L('Gunakan URL deployment /exec, bukan /dev (test deployment).', 'Use the /exec deployment URL, not /dev (test deployment).');
      } else if (rawUrl && !/^https:\/\//i.test(rawUrl)) {
        m = L('URL wajib diawali https:// dari script.google.com.', 'URL must start with https:// from script.google.com.');
      }
      if (urlErr) { urlErr.textContent = m; urlErr.hidden = false; } else showErr(m);
      triggerShake($('#setupGasUrlInp'));
      $('#setupGasUrlInp')?.focus();
      return;
    }
    if (pin && pin.length < 4) {
      const m = L('PIN Owner minimal 4 digit angka.', 'Owner PIN must be at least 4 digits.');
      if (pinErr) { pinErr.textContent = m; pinErr.hidden = false; } else showErr(m);
      triggerShake($('#setupOwnerPinInp'));
      $('#setupOwnerPinInp')?.focus();
      return;
    }
    if (!navigator.onLine) { showErr(L('Perangkat sedang offline. Sambungkan internet untuk menarik data.', 'Device is offline. Connect to the internet to pull data.')); return; }
    setBtnBusy(btn, true, L('Menghubungkan...','Connecting...'));
    const _acSet = new AbortController(), _tmSet = setTimeout(() => _acSet.abort(), 12000);
    fetch(gasUrl, {
      method: 'POST', signal: _acSet.signal,
      body: JSON.stringify({
        action: 'sync_pull_owner',
        role: 'owner',
        ownerPin: pin,
        appToken: tok,
        deviceId: (typeof getDeviceId === 'function' ? getDeviceId() : ''),
        deviceLabel: (typeof getDeviceLabel === 'function' ? getDeviceLabel() : '')
      })
    }).then(r => r.json()).then(p => {
      if (p && p.ok !== false) {
        ctx.S.cfg.gasUrl = gasUrl;
        ctx.S.cfg.appToken = tok;
        ctx.S.ownerPin = pin;
        ctx.S.ownerPinHash = pin ? hashPin(pin) : '';
        ctx.S.roleMode = 'owner';
        try { localStorage.removeItem('sl_setup_dismissed'); sessionStorage.setItem('sl_owner_authed', '1'); } catch (_) {}
        if (typeof window.__slSetupVvhCleanup === 'function') window.__slSetupVvhCleanup();
        const pm = $('#pinModal');
        if (pm) {
          pm.classList.add('is-closing');
          setTimeout(() => { pm.hidden = true; pm.classList.remove('is-closing', 'has-kbd'); }, 150);
        }
        save('profile_update');
        pushStack(L('Perangkat Terhubung','Device Connected'), L('Data studio siap digunakan di perangkat ini.','Studio data is ready on this device.'), 'ok');
        window.__slActiveSessions = null; window.__slActiveSessionsAttempted = false;
        if (p.state && typeof CloudAdapter?.applyServerState === 'function') {
          try { CloudAdapter.applyServerState(p.state); } catch (_) { CloudAdapter.pull(true); }
        } else {
          CloudAdapter.pull(true);
        }
        render();
      } else {
        const msgRaw = String((p && (p.message || p.error)) || '');
        if (p && p.code === 'UNAUTHORIZED') {
          showErr(L('App Token tidak cocok dengan Script Properties di Google Apps Script.', 'App Token does not match Script Properties in Google Apps Script.'));
        } else if (/pin|owner/i.test(msgRaw)) {
          showErr(L('PIN Owner salah atau tidak cocok dengan server.', 'Owner PIN is incorrect or does not match the server.'));
        } else {
          showErr(msgRaw || L('Koneksi ditolak. Periksa URL, App Token, dan PIN Owner.', 'Connection rejected. Check URL, App Token, and Owner PIN.'));
        }
      }
    }).catch(err => {
      if (err && err.name === 'AbortError') {
        showErr(L('Koneksi timeout (12 detik). Periksa jaringan lalu coba lagi.', 'Connection timed out (12s). Check your network and try again.'));
      } else {
        showErr(L('Gagal menghubungi server. Periksa URL dan koneksi internet.', 'Failed to contact server. Check the URL and internet connection.'));
      }
    }).finally(() => {
      clearTimeout(_tmSet);
      setBtnBusy(btn, false);
    });
  }
  else if (a === 'togglePinVis' || a === 'toggleCheckPinVis' || a === 'toggleSetupTokVis' || a === 'toggleSetupPinVis') { const idMap = { toggleCheckPinVis:'#pinCheckInp', toggleSetupTokVis:'#setupAppTokInp', toggleSetupPinVis:'#setupOwnerPinInp' }; const pi = $(idMap[a] || '#ownerPinInp'); if (pi) { const show = pi.type === 'password'; pi.type = show ? 'text' : 'password'; btn.classList.toggle('is-shown', show); if (typeof ic === 'function') btn.innerHTML = ic(show ? 'eyeOff' : 'eye', 15); } }
  else if (a === 'clearOwnerPin') { ctx.S.ownerPin = ''; ctx.S.ownerPinHash = ''; window.__slActiveSessionsError = ''; window.__slActiveSessions = null; window.__slActiveSessionsAttempted = false; save('profile_update'); render(); pushStack(L('PIN Dihapus','PIN Cleared'),'','ok'); }
  else if (a === 'clCarCat') {
    ctx.CL_CAR_CAT = v; ctx.CL_CAR_IDX = 0;
    const sec = document.querySelector('.cl-gallery-sec');
    if (sec) { sec.outerHTML = renderClientCarousel(); } else { render(); }
  }
  else if (a === 'clCarStep') {
    const items = getClientPortfolioList();
    if (items.length > 1) { ctx.CL_CAR_IDX = (ctx.CL_CAR_IDX + (+v) + items.length) % items.length; syncClientDeck(); }
  }
  else if (a === 'clSlideTo') {
    if (window.__clDeckJustDragged) return;
    const ti = +v;
    const items = getClientPortfolioList();
    if (ti === ctx.CL_CAR_IDX) {
      if (isFeatOn('showCatalog')) {
        const activeIt = items[ctx.CL_CAR_IDX];
        ctx.CAT_FILTER = (activeIt && activeIt.category) ? normCat(activeIt.category) : 'ALL';
        ctx.V = 'catalog'; render();
      }
    } else if (ti >= 0 && ti < items.length) {
      ctx.CL_CAR_IDX = ti; syncClientDeck();
    }
  }
  else if (a === 'addPortfolio') {
    const ttl = ($('#pf_title')?.value||'').trim(), cat = normCat($('#pf_cat')?.value), cap = ($('#pf_cap')?.value||'').trim(), img = ($('#pf_img')?.value||'').trim();
    if (!ttl) { pushStack(L('Judul Wajib Diisi','Title Required'),'','warn'); return; }
    if (img && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(img) && !Validate.url(img)) { pushStack(L('URL Foto Tidak Valid','Invalid Photo URL'),L('Gunakan https://, upload file, atau kosongkan.','Use https://, upload a file, or leave empty.'),'er'); return; }
    ctx.S.portfolio = ctx.S.portfolio || [];
    ctx.S.portfolio.push({ id:uid(), category:cat, title:ttl, caption:cap || L('Portofolio pilihan studio.','Curated studio portfolio.'), img:img.replace(/["'()\\]/g,''), grad:'linear-gradient(135deg,#2b2d42,#6a47e0)' });
    save('client_ctrl'); render(); pushStack(L('Portofolio Ditambahkan','Portfolio Added'), ttl, 'ok');
  }
  else if (a === 'pfUp') { const i=+v; if(ctx.S.portfolio && i>0 && i<ctx.S.portfolio.length){ [ctx.S.portfolio[i-1],ctx.S.portfolio[i]]=[ctx.S.portfolio[i],ctx.S.portfolio[i-1]]; save('client_ctrl'); render(); } }
  else if (a === 'pfDown') { const i=+v; if(ctx.S.portfolio && i>=0 && i<ctx.S.portfolio.length-1){ [ctx.S.portfolio[i],ctx.S.portfolio[i+1]]=[ctx.S.portfolio[i+1],ctx.S.portfolio[i]]; save('client_ctrl'); render(); } }
  else if (a === 'delPortfolio') { if(ctx.S.portfolio && ctx.S.portfolio[+v]){ ctx.S.portfolio.splice(+v,1); save('client_ctrl'); render(); } }
  else if (a === 'pfImgClear') { if(ctx.S.portfolio && ctx.S.portfolio[+v]){ ctx.S.portfolio[+v].img=''; save('client_ctrl'); render(); pushStack(L('Foto Slide Dihapus','Slide Photo Removed'),'','info'); } }
  else if (a === 'delFlRate') { if(ctx.S.freelancerRates && ctx.S.freelancerRates[v]){ delete ctx.S.freelancerRates[v]; save('edit_fl_rate'); render(); pushStack(L('Histori Tarif Dihapus','Crew Rate Deleted'),'','info'); } }
  else if (a === 'addTeamMember') {
    const nm = ($('#newTmName')?.value || '').trim();
    const rl = ($('#newTmRole')?.value || '').trim() || 'Kru';
    const pt = ($('#newTmPayType')?.value === 'pct') ? 'pct' : 'session';
    const rt = pt === 'pct' ? Math.max(0, Math.min(100, +($('#newTmRate')?.value || 0))) : Math.max(0, parseRp($('#newTmRate')?.value || '0'));
    if (!nm) { pushStack(L('Nama Kru Kosong','Empty Crew Name'), L('Isi nama anggota tim terlebih dahulu.','Please enter a team member name.'), 'warn'); return; }
    if (!Array.isArray(ctx.S.team)) ctx.S.team = [];
    ctx.S.team.push({ id: 'tm_' + uid(), name: nm, role: rl, payType: pt, rate: rt, active: true });
    save('team_update'); render(); pushStack(L('Anggota Tim Ditambahkan','Team Member Added'), nm, 'ok');
  }
  else if (a === 'addPayment') {
    const bkId = ($('#payBookingId')?.value || '').trim();
    const dt = ($('#payDate')?.value || '').trim() || localDateStr();
    const tp = ($('#payType')?.value || 'dp');
    const mt = ($('#payMethod')?.value || 'Transfer');
    const amt = Math.max(0, parseRp($('#payAmount')?.value || '0'));
    const nt = '';
    if (!bkId || amt <= 0) {
      pushStack(L('Data Pembayaran Belum Lengkap','Incomplete Payment'), L('Pilih booking dan isi nominal > 0.','Select a booking and enter amount > 0.'), 'warn');
      return;
    }
    if (!Array.isArray(ctx.S.payments)) ctx.S.payments = [];
    ctx.S.payments.unshift({ id: 'pay_' + uid(), bookingId: bkId, date: dt, type: tp, method: mt, amount: amt, note: nt, ts: Date.now() });
    save('payment_add'); render(); pushStack(L('Pembayaran Tercatat','Payment Recorded'), rp(amt), 'ok');
  }
  else if (a === 'delPayment') {
    const pid = String(v || '');
    const idxP = Array.isArray(ctx.S.payments) ? ctx.S.payments.findIndex(x => x && x.id === pid) : -1;
    if (idxP >= 0) {
      showConfirm(L('Hapus Catatan Pembayaran?','Delete Payment Entry?'), L('Hapus transaksi ini dari buku pembayaran?','Remove this entry from payment ledger?'), () => {
        ctx.S.payments.splice(idxP, 1); save('payment_del'); render();
      });
    }
  }
  else if (a === 'delTeamMember') {
    const idxT = +v;
    if (Array.isArray(ctx.S.team) && idxT >= 0 && idxT < ctx.S.team.length) {
      const nm = ctx.S.team[idxT].name || '';
      showConfirm(L('Hapus Anggota Tim?','Delete Team Member?'), L(`Hapus "${nm}" dari master tim?`,`Delete "${nm}" from team master?`), () => { ctx.S.team.splice(idxT, 1); save('team_update'); render(); });
    }
  }
  else if (a === 'toggleCrewPaid') {
    const parts = String(v || '').split('||');
    const bkId = parts[0] || '', cName = (parts[1] || '').toLowerCase();
    const bk = (ctx.S.bookings || []).find(x => x.id === bkId);
    const jb = bk && bk.jobId ? (ctx.S.jobs || []).find(x => x.id === bk.jobId) : null;
    let changed = false;
    if (bk && Array.isArray(bk.crew) && bk.crew.length) {
      bk.crew.forEach(c => { if (String(c.name||'').toLowerCase() === cName) { c.paid = !c.paid; c.paidAt = c.paid ? Date.now() : null; changed = true; } });
    } else if (jb && String(jb.crewName||'').toLowerCase() === cName) {
      jb.crewPaid = !jb.crewPaid; jb.crewPaidAt = jb.crewPaid ? Date.now() : null; changed = true;
    }
    if (changed) { save('crew_pay'); render(); pushStack(L('Status Honor Diperbarui','Crew Payment Updated'), parts[1] || '', 'ok'); }
  }
  else if (a === 'saveProfileSync') {
    const pi = $('#ownerPinInp');
    if (pi) {
      const pv = pi.value.replace(/[^0-9]/g,'').slice(0,6);
      if (pv && pv.length < 4) { pushStack(L('PIN Terlalu Pendek','PIN Too Short'), L('Gunakan 4–6 digit angka atau kosongkan.','Use 4–6 digits or leave empty.'), 'warn'); return; }
      if (pv) { ctx.S.ownerPin = pv; ctx.S.ownerPinHash = hashPin(pv); }
    }
    save('profile_update');
    if (ctx.S.cfg.gasUrl) { CloudAdapter.flush(); pushStack(L('Profil Disimpan & Disinkronkan','Profile Saved & Syncing'),'','ok'); }
    else pushStack(L('Profil Disimpan Lokal','Profile Saved Locally'), L('Hubungkan URL Apps Script di Kelola Data & Cloud untuk sync.','Connect Apps Script URL in Data & Cloud to sync.'), 'info');
  }
  else if (a === 'tip') { e.preventDefault(); e.stopPropagation(); const txt = (typeof glText === 'function' ? glText(v) : '') || ''; const lbl = (typeof glLabel === 'function' ? glLabel(v) : '') || L('Penjelasan Istilah','Glossary Info'); if (txt) pushStack(lbl, txt, 'info', 7500); }
  else if (a === 'selLog') { ctx.SELECTED_LOG_ID = v; render(); }
  else if (a === 'logLoadMore') { const ps = Math.max(10, Number(getDeviceProf().domPageSize) || 50); ctx.LOG_FILTER.limit = (ctx.LOG_FILTER.limit || ps) + ps; render(); }
  else if (a === 'cycleStatus') { const j=ctx.S.jobs.find(x=>x.id===v); if(!j)return; const q=['Draft','Selesai','Dibayar']; j.status=q[(q.indexOf(j.status)+1)%3]; ctx.S.logs.forEach(l=>{if(l.jobId===j.id)l.status=j.status;}); ctx.S.bookings.forEach(b=>{if(b.jobId===j.id)b.status=j.status;}); save('status'); render(); }
  else if (a === 'saveActual') {
    const j=ctx.S.jobs.find(x=>x.id===v); if(!j)return;
    if($('#md_title')) j.title=$('#md_title').value.trim()||j.title;
    if($('#md_client')) j.client=$('#md_client').value.trim()||'-';
    if($('#md_date')&&$('#md_date').value) j.eventDate=$('#md_date').value;
    if($('#md_time')&&$('#md_time').value) j.time=$('#md_time').value;
    if($('#md_status')) j.status=$('#md_status').value;
    if($('#md_mode')) j.mode=$('#md_mode').value;
    if($('#md_svc')) j.svc=$('#md_svc').value.trim()||j.svc;
    if($('#md_crew')) j.hasCrew=$('#md_crew').value;
    if($('#md_gear')) j.gearOwn=$('#md_gear').value;
    if($('#md_scope')) { if (j.mode==='Freelance') j.includeEdit=$('#md_scope').value; else j.includePrint=$('#md_scope').value; }
    if($('#md_esth')) j.estHours=+$('#md_esth').value||0;
    if($('#md_estc')) j.estCost=parseRp($('#md_estc').value);
    if($('#md_inc')) j.income=parseRp($('#md_inc').value);
    j.hours=+$('#md_hr').value||0; j.cost=parseRp($('#md_cost').value);
    if($('#md_crew_name')) j.crewName=$('#md_crew_name').value.trim();
    if($('#md_crew_fee')) j.crewFee=parseRp($('#md_crew_fee').value);
    if($('#md_sop_flow')) j.sopFlow=$('#md_sop_flow').value;
    if($('#md_note')) j.note=$('#md_note').value;
    const isDel = (j.mode==='Mandiri'||j.mode==='Volume') && (j.hasCrew==='del_photo'||j.hasCrew==='del_full');
    if (isDel && j.crewName && j.crewFee > 0) { if(!ctx.S.freelancerRates) ctx.S.freelancerRates={}; ctx.S.freelancerRates[j.crewName.toLowerCase()]={name:j.crewName,fee:j.crewFee,role:j.svc,updatedAt:Date.now()}; }
    j.ohShare = computeJobOhShare(j.mode, j.hasCrew, j.gearOwn, j.ohShare);
    const m=getSetupMetrics(); j.net=j.income*(1-(j.mode==='Freelance'?0:ctx.S.cfg.feePayment)-ctx.S.cfg.pajak)-j.cost-(+j.crewFee||0)-j.hours*m.overheadJam*(j.ohShare??1); j.nj=j.hours>0?j.net/j.hours:0;
    ctx.S.logs.forEach(l=>{if(l.jobId===j.id){l.title=`Catat: ${j.title}`;l.detail=`${j.mode} · ${j.svc} · ${j.hours} jam${j.crewFee?` · Tim ${rp(j.crewFee)}`:''}`;l.status=j.status;}});
    ctx.S.bookings.forEach(b=>{if(b.jobId===j.id){b.title=j.title;b.client=j.client;b.date=j.eventDate;b.time=j.time||'09:00';b.status=j.status;b.delegated=isDel; if(j.sopFlow){ b.skipSop=(j.sopFlow==='skip_sop'); if(b.sop) b.sop.arah_drive=j.sopFlow; }}});
    ctx.S.tasks.forEach(t=>{if(t.jobId===j.id) t.jobTitle=j.title;});
    save('actual'); render(); pushStack(L('Perubahan Job Tersimpan','Job Changes Saved'),j.title,'ok');
  }
  else if (a === 'delJob') {
    const j=ctx.S.jobs.find(x=>x.id===v); if(!j) return;
    showConfirm(L('Pindahkan ke Trash?','Move to Trash?'), L(`Job "${j.title}" akan dipindahkan ke Trash dan disembunyikan dari log & ringkasan.`,`Job "${j.title}" will be moved to Trash and hidden from logs & summaries.`), ()=>{
      j._rel={ tasks:ctx.S.tasks.filter(t=>t.jobId===j.id), bookings:ctx.S.bookings.filter(b=>b.jobId===j.id), logs:ctx.S.logs.filter(l=>l.jobId===j.id) };
      ctx.S.trash.unshift(j);
      ctx.S.jobs=ctx.S.jobs.filter(x=>x.id!==v); ctx.S.tasks=ctx.S.tasks.filter(t=>t.jobId!==v); ctx.S.bookings=ctx.S.bookings.filter(b=>b.jobId!==v); ctx.S.logs=ctx.S.logs.filter(l=>l.jobId!==v);
      if (ctx.SELECTED_LOG_ID && !ctx.S.logs.some(l=>l.id===ctx.SELECTED_LOG_ID)) ctx.SELECTED_LOG_ID = null;
      save('del_job'); render(); pushStack(L('Dipindahkan ke Trash','Moved to Trash'), j.title, 'ok');
    }, L('Pindah ke Trash','Move to Trash'));
  }
  else if (a === 'restoreTrash') {
    const j=ctx.S.trash.splice(+v,1)[0];
    if(j){ if(j._rel){ ctx.S.tasks.push(...(j._rel.tasks||[])); ctx.S.bookings.push(...(j._rel.bookings||[])); ctx.S.logs.push(...(j._rel.logs||[])); delete j._rel; } if(Array.isArray(ctx.S._deletedIds)) ctx.S._deletedIds=ctx.S._deletedIds.filter(x=>x&&x.id!==j.id); ctx.S.jobs.unshift(j); reconcileLogsAndJobs(ctx.S); }
    save('restore_job'); render(); pushStack(L('Data Dipulihkan','Item Restored'), j?.title||'', 'ok');
  }
  else if (a === 'purgeTrash') {
    const tj = ctx.S.trash[+v]; if(!tj) return;
    showConfirm(L('Hapus Permanen?','Delete Permanently?'), L(`"${tj.title}" akan dihapus permanen dari sistem dan tidak dapat dipulihkan.`,`"${tj.title}" will be permanently deleted and cannot be undone.`), ()=>{
      animateRemoveRow(btn, ()=>{
        const rm = ctx.S.trash.splice(+v,1)[0];
        if (rm) {
          markDeletedId(rm.id);
          if (rm._rel) { (rm._rel.tasks||[]).forEach(t=>markDeletedId(t.id)); (rm._rel.bookings||[]).forEach(b=>markDeletedId(b.id)); }
          ctx.S.logs = ctx.S.logs.filter(l => l.jobId !== rm.id);
          ctx.S.jobs = ctx.S.jobs.filter(j => j.id !== rm.id);
        }
        save('purge_trash'); render(); pushStack(L('Dihapus Permanen','Permanently Deleted'), rm?.title||'', 'ok');
      });
    }, L('Hapus Permanen','Delete Permanently'));
  }
  else if (a === 'applyTpl') { const tp=ctx.S.templates.find(x=>x.id===v); if(!tp)return; const m=tp.mode||'Mandiri'; const svcs=getSvcsForMode(m); const svc=svcs.includes(tp.svc)?tp.svc:(tp.svc||svcs[0]||''); ctx.S.draft={title:tp.name,client:'',mode:m,svc,eventDate:localDateStr(),time:'09:00',estHours:tp.estHours,hours:tp.estHours,estCost:tp.estCost,cost:tp.estCost,income:tp.income,status:'Draft',gearOwn:m==='Freelance'?'Tidak (alat vendor)':'Penuh (alat sendiri)',includeEdit:'0',includePrint:'1',hasCrew:'0'}; ctx.CATAT_DIRTY=false; render(); }
  else if (a === 'useCatalogInCalc') { ctx.C_JOB.svc = v; ctx.V = 'calc'; ctx.CALC_TAB = 'mandiri'; render(); }
  else if (a === 'useCatalogInCatat') {
    const pkg = ctx.S.katalogLayanan[+v]; if (!pkg) return;
    const m = getSetupMetrics(), res = computeMandiri({ svc:pkg.name, client:'Personal', mods:[], dc:{useStd:true} }, m);
    const pub = +pkg.publicPrice || res.tiers[2].finalPrice;
    ctx.S.draft = { title:pkg.name, client:'', mode:'Mandiri', svc:pkg.name, estHours:+res.totalHours.toFixed(1), hours:+res.totalHours.toFixed(1), estCost:Math.round(res.dcHpp), cost:Math.round(res.dcHpp), income:pub, status:'Draft' };
    ctx.V = 'catat'; save('cat_to_catat'); render();
  }
  else if (a === 'useCatalogInInv') {
    const sep = v.lastIndexOf(':'), nm = sep > 0 ? v.slice(0, sep) : v, pr = sep > 0 ? +v.slice(sep+1) : 0;
    const pkg = ctx.S.katalogLayanan.find(x => x.name === nm);
    const desc = pkg && pkg.deliverables ? `${nm} (${pkg.deliverables.split(',').slice(0,2).map(s=>s.trim()).join(', ')})` : nm;
    if (ctx.INV.items.length === 1 && !ctx.INV.items[0].desc && !ctx.INV.items[0].rate) ctx.INV.items[0] = { desc, qty:1, rate:pr||0 }; else ctx.INV.items.push({ desc, qty:1, rate:pr||0 });
    ctx.V='inv'; render(); pushStack(L('Paket Ditambahkan ke Invoice','Package Added to Invoice'), nm, 'ok');
  }
  else if (a === 'catFilter') { ctx.SUB_ANIM = true; ctx.CAT_FILTER = v; render(); }
  else if (a === 'addCatPkg') { showCatPkgModal(-1); }
  else if (a === 'editCatPkg') { showCatPkgModal(+v); }
  else if (a === 'toggleCatFeat') {
    const pkg = ctx.S.katalogLayanan[+v]; if (!pkg) return;
    const modes = ['auto', 'pin', 'none'];
    const next = modes[(modes.indexOf(pkg.featuredMode || 'auto') + 1) % modes.length];
    if (next === 'pin') ctx.S.katalogLayanan.forEach((x, xi) => { if (xi !== +v && x.featuredMode === 'pin') x.featuredMode = 'auto'; });
    pkg.featuredMode = next;
    save('toggle_pkg_feat'); render();
    pushStack(L('Mode Sorotan Diubah','Highlight Mode Changed'), next==='pin'?L('Disematkan sebagai Populer','Pinned as Popular'):next==='none'?L('Sorotan Dimatikan','Highlight Disabled'):L('Otomatis (Berdasarkan Terlaris)','Automatic (Best Seller)'), 'ok');
  }
  else if (a === 'cloneCatPkg') { const srcPkg = ctx.S.katalogLayanan[+v]; if(srcPkg){ const cp = JSON.parse(JSON.stringify(srcPkg)); cp.id = uid(); cp.name = srcPkg.name + ' (Copy)'; cp.featuredMode = 'auto'; ctx.S.katalogLayanan.splice(+v + 1, 0, cp); save('clone_pkg'); render(); pushStack(L('Paket Diduplikasi','Package Cloned'), cp.name, 'ok'); } }
  else if (a === 'toggleCatPub') { const pkg = ctx.S.katalogLayanan[+v]; if(pkg){ pkg.showPublic = pkg.showPublic === false; save('toggle_pkg_pub'); render(); pushStack(pkg.showPublic?L('Ditampilkan ke Publik','Shown to Public'):L('Disembunyikan (Internal)','Hidden (Internal)'), pkg.name, 'ok'); } }
  else if (a === 'saveCatPkg') {
    const idx = +v, nm = ($('#cp_name')?.value||'').trim();
    if (!nm) return pushStack(L('Nama Paket Wajib Diisi','Package Name Required'),'','warn');
    const featMode = $('#cp_feat')?.value || 'auto';
    if (featMode === 'pin') ctx.S.katalogLayanan.forEach((x, xi) => { if (xi !== idx && x.featuredMode === 'pin') x.featuredMode = 'auto'; });
    const obj = {
      id: idx >= 0 ? ctx.S.katalogLayanan[idx].id : uid(),
      name: nm,
      category: normCat($('#cp_cat')?.value),
      diff: $('#cp_diff')?.value || 'Standar',
      shoot: Math.max(0.5, +$('#cp_shoot')?.value || 2),
      fin: Math.max(0, +$('#cp_fin')?.value || 20),
      editMin: Math.max(0, +$('#cp_editMin')?.value || 5),
      dc: Math.max(0, parseRp($('#cp_dc')?.value || '0')),
      publicPrice: Math.max(0, parseRp($('#cp_pub')?.value || '0')),
      mLow: Math.max(0, parseRp($('#cp_mLow')?.value || '0')),
      mMid: Math.max(0, parseRp($('#cp_mMid')?.value || '0')),
      mHigh: Math.max(0, parseRp($('#cp_mHigh')?.value || '0')),
      deliverables: ($('#cp_deliv')?.value||'').trim(),
      showPublic: !!$('#cp_pubvis')?.checked,
      featuredMode: featMode,
      adm: idx >= 0 ? (ctx.S.katalogLayanan[idx].adm??1) : 1,
      surv: idx >= 0 ? (ctx.S.katalogLayanan[idx].surv??0.5) : 0.5,
      trip: idx >= 0 ? (ctx.S.katalogLayanan[idx].trip??1) : 1,
      raw: idx >= 0 ? (ctx.S.katalogLayanan[idx].raw??300) : 300,
      revPct: idx >= 0 ? (ctx.S.katalogLayanan[idx].revPct??0.2) : 0.2,
      deliv: idx >= 0 ? (ctx.S.katalogLayanan[idx].deliv??0.5) : 0.5
    };
    if (idx >= 0) {
      const oldName = ctx.S.katalogLayanan[idx].name;
      ctx.S.katalogLayanan[idx] = obj;
      if (oldName && oldName !== nm) {
        ctx.S.templates.forEach(tp => { if (tp.svc === oldName) tp.svc = nm; });
        if (ctx.C_JOB.svc === oldName) ctx.C_JOB.svc = nm;
      }
    } else ctx.S.katalogLayanan.push(obj);
    const pkgChk = computeMandiri({ svc:obj.name, client:'Personal', mods:[], dc:{useStd:true} }, getSetupMetrics());
    if (obj.publicPrice > 0 && obj.publicPrice < pkgChk.hpp) pushStack(L('Peringatan: Harga di Bawah HPP','Warning: Price Below COGS'), `${rp(obj.publicPrice)} < HPP ${rp(pkgChk.hpp)}`, 'warn', 5500);
    ctx.CATPKG_DIRTY = false; $('#pinModal').hidden = true; save('save_cat_pkg'); render();
    pushStack(L('Paket Katalog Disimpan','Catalog Package Saved'), nm, 'ok');
  }
  else if (a === 'exportCatalogJpg') {
    setExportingGuard(true);
    try {
      renderPricelistCanvas(c => {
        try {
          const fn = `${(ctx.S.vendor.name||'Studio').replace(/\s+/g,'_')}_Pricelist.jpg`;
          triggerCanvasJpgDownload(c, fn);
          pushStack(L('Pricelist JPEG Diunduh','Pricelist JPEG Downloaded'), fn, 'ok');
        } catch (err) {
          if (typeof logDiag === 'function') logDiag('er', 'ExportCatJpg', err && err.message ? err.message : String(err));
          pushStack(L('Gagal Ekspor Pricelist JPEG','Failed to Export Pricelist JPEG'), err && err.message ? err.message : 'Error', 'er', 5000);
        } finally {
          setExportingGuard(false);
        }
      });
    } catch (err) {
      setExportingGuard(false);
      if (typeof logDiag === 'function') logDiag('er', 'ExportCatJpg', err && err.message ? err.message : String(err));
      pushStack(L('Gagal Ekspor Pricelist JPEG','Failed to Export Pricelist JPEG'), err && err.message ? err.message : 'Error', 'er', 5000);
    }
  }
  else if (a === 'exportCatalogPdf') {
    setExportingGuard(true);
    try {
      renderPricelistCanvas(c => {
        try {
          const fn = `${(ctx.S.vendor.name||'Studio').replace(/\s+/g,'_')}_Pricelist.pdf`;
          canvasToPdfDownload(c, fn);
          pushStack(L('Pricelist PDF Diunduh','Pricelist PDF Downloaded'), fn, 'ok');
        } catch (err) {
          if (typeof logDiag === 'function') logDiag('er', 'ExportCatPdf', err && err.message ? err.message : String(err));
          pushStack(L('Gagal Ekspor Pricelist PDF','Failed to Export Pricelist PDF'), err && err.message ? err.message : 'Error', 'er', 5000);
        } finally {
          setExportingGuard(false);
        }
      });
    } catch (err) {
      setExportingGuard(false);
      if (typeof logDiag === 'function') logDiag('er', 'ExportCatPdf', err && err.message ? err.message : String(err));
      pushStack(L('Gagal Ekspor Pricelist PDF','Failed to Export Pricelist PDF'), err && err.message ? err.message : 'Error', 'er', 5000);
    }
  }
  else if (a === 'editBooking') { ctx.EDIT_BOOKING_ID = v; render(); const el = $('#bf_title'); if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); setTimeout(()=>el.focus(),220); } }
  else if (a === 'cancelEditBooking') { ctx.EDIT_BOOKING_ID = null; render(); }
  else if (a === 'confirmGcalPush') {
    if (!navigator.onLine) return showOfflineOverlay();
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    if (!ctx.S.cfg.gasUrl) return pushStack(L('URL Apps Script Belum Diisi','Apps Script URL Missing'), '', 'warn');
    showConfirm(
      L('Konfirmasi Tambah ke Google Calendar','Confirm Add to Google Calendar'),
      L(`Tambahkan "${b.title}" (${b.date} · ${b.time||'09:00'}) ke Google Calendar secara manual?`, `Manually add "${b.title}" (${b.date} · ${b.time||'09:00'}) to Google Calendar?`),
      () => {
        withLoader(L('Mengirim ke Google Calendar...','Sending to Google Calendar...'), () =>
          CloudAdapter.requestWithRetry(ctx.S.cfg.gasUrl, {
            method:'POST',
            body: JSON.stringify({ action:'create_gcal_event', role:ctx.S.roleMode, ownerPin:ctx.S.ownerPin, appToken:ctx.S.cfg.appToken||'', booking:b })
          }).then(r => r.json()).then(res => {
            if (res && res.ok) { b.gcalSynced = true; save('gcal_manual_sync'); render(); pushStack(L('Masuk ke Google Calendar','Added to Google Calendar'), b.title, 'ok'); }
            else pushStack(L('Gagal Kirim ke GCal','GCal Sync Failed'), (res && res.error) || (res && res.message) || '', 'er');
          }).catch(() => pushStack(L('Gagal Terhubung ke Apps Script','Apps Script Connection Failed'), '', 'er'))
        );
      }
    );
  }
  else if (a === 'openSearchModal') { openSearchModal(); }
  else if (a === 'closeSearchModal') { closeSearchModal(); }
  else if (a === 'clearMobSearch') {
    ctx.LOG_FILTER.q = ''; ctx.LOG_FILTER.page = 1; ctx.LOG_FILTER.limit = 0;
    const mi = $('#mobSearchInp'); if (mi) { mi.value = ''; mi.focus(); }
    const ti = $('#topSearch'); if (ti) ti.value = '';
    renderMobSearchPop('');
    if (ctx.V === 'log') render();
  }
  else if (a === 'toggleIsland') { toggleMobileIsland(); }
  else if (a === 'goSearch') {
    const [targetV, param] = v.split(':');
    const gp = $('#globalSearchPop'); if (gp) gp.hidden = true;
    closeSearchModal();
    if (targetV === 'catalog') { ctx.CAT_FILTER = param || 'ALL'; ctx.V = 'catalog'; }
    else if (targetV === 'sched') { if (param) ctx.SCHED_DATE = param; ctx.V = 'sched'; }
    else if (targetV === 'tasks') { ctx.V = 'tasks'; }
    else if (targetV === 'log') { if (param) ctx.SELECTED_LOG_ID = param; ctx.V = 'log'; }
    else if (targetV === 'settings') { ctx.SET_TAB = param || 'profile'; ctx.SET_MOB_OPEN = true; ctx.V = 'settings'; }
    window.scrollTo(0, 0); render();
  }
  else if (a === 'sendCalcToInv') { ctx.INV.items=[{desc:ctx.C_JOB.title+' ('+ctx.C_JOB.svc+')',qty:1,rate:+v||0}]; ctx.V='inv'; render(); }
  else if (a === 'openLogInspect') { ctx.LOG_FILTER.q=''; ctx.LOG_FILTER.type=''; ctx.LOG_FILTER.status=''; ctx.LOG_FILTER.page=1; ctx.SELECTED_LOG_ID = v; ctx.V = 'log'; window.scrollTo(0, 0); render(); }
  else if (a === 'jobToInv') { const j=ctx.S.jobs.find(x=>x.id===v); if(!j)return; const _dd=(ctx.S.cfg&&ctx.S.cfg.dueDays!=null)?Math.min(90,Math.max(0,Math.round(+ctx.S.cfg.dueDays))):7; const _dpPct=(ctx.S.cfg&&ctx.S.cfg.defaultDpPct!=null)?Math.min(100,Math.max(0,+ctx.S.cfg.defaultDpPct)):30; const _rate=parseRp(j.income); ctx.INV.jobId=j.id; ctx.INV.clientName=j.client||'-'; ctx.INV.date=j.eventDate||localDateStr(); ctx.INV.due=addDaysStr(ctx.INV.date, _dd); ctx.INV.dp=_dpPct>0?Math.round(_rate*_dpPct/100):0; ctx.INV.notes=j.note||''; ctx.INV.items=[{desc:j.title+' ('+j.svc+')',qty:1,rate:_rate}]; ctx.V='inv'; window.scrollTo(0,0); render(); pushStack(L('Data Job Dimuat ke Invoice','Job Loaded to Invoice'), j.title, 'ok'); }
  else if (a === 'toggleQuickAdjust') {
    const pnl = $('#md_quick_adjust_panel');
    if (pnl) {
      const opening = !pnl.classList.contains('is-open');
      pnl.classList.toggle('is-open', opening);
      if (opening) { const inp = $('#qa_amount'); if (inp) setTimeout(() => inp.focus(), 80); }
    }
  }
  else if (a === 'logResetFilter') {
    ctx.LOG_FILTER.q = '';
    ctx.LOG_FILTER.type = '';
    ctx.LOG_FILTER.status = '';
    ctx.LOG_FILTER.page = 1;
    ctx.LOG_FILTER.limit = 0;
    render();
  }
  else if (a === 'logQuickStatus') {
    ctx.LOG_FILTER.status = v || '';
    ctx.LOG_FILTER.page = 1;
    ctx.LOG_FILTER.limit = 0;
    render();
  }
  else if (a === 'logClearType') {
    ctx.LOG_FILTER.type = '';
    ctx.LOG_FILTER.page = 1;
    ctx.LOG_FILTER.limit = 0;
    render();
  }
  else if (a === 'applyQuickAdjust') {
    const qaType = $('#qa_type')?.value || 'expense';
    const qaAmt = parseRp($('#qa_amount')?.value);
    const qaDesc = ($('#qa_desc')?.value || '').trim();
    if (!qaAmt || qaAmt <= 0) {
      pushStack(L('Nominal Belum Valid','Invalid Amount'), L('Masukkan nominal lebih dari Rp0.','Enter an amount greater than 0.'), 'warn');
      return;
    }
    const noteEl = $('#md_note');
    if (qaType === 'expense') {
      const costEl = $('#md_cost');
      if (costEl) costEl.value = fmtNum(parseRp(costEl.value) + qaAmt);
      if (noteEl) {
        const tag = `[${L('Biaya/Kasbon Kru','Crew Expense')}: +${rp(qaAmt)}${qaDesc ? ' — ' + qaDesc : ''}]`;
        noteEl.value = noteEl.value.trim() ? `${noteEl.value.trim()}
${tag}` : tag;
      }
    } else {
      const incEl = $('#md_inc');
      if (incEl) incEl.value = fmtNum(parseRp(incEl.value) + qaAmt);
      if (noteEl) {
        const tag = `[${L('Overtime/Tambahan','Overtime/Add-on')}: +${rp(qaAmt)}${qaDesc ? ' — ' + qaDesc : ''}]`;
        noteEl.value = noteEl.value.trim() ? `${noteEl.value.trim()}
${tag}` : tag;
      }
    }
    const qaJob = ctx.S.jobs.find(x => x.id === v);
    if (qaJob) {
      qaJob._deltaEvents = Array.isArray(qaJob._deltaEvents) ? qaJob._deltaEvents : [];
      qaJob._deltaEvents.push({ id: 'de-' + uid(), type: qaType, amount: qaAmt, note: qaDesc, ts: serverNow(), dev: getDeviceId() });
    }
    updateInspectNetPreview();
    if ($('#qa_amount')) $('#qa_amount').value = '';
    if ($('#qa_desc')) $('#qa_desc').value = '';
    if ($('#md_quick_adjust_panel')) $('#md_quick_adjust_panel').hidden = true;
    pushStack(
      qaType === 'expense' ? L('Biaya / Kasbon Ditambahkan','Expense Added') : L('Overtime / Tambahan Diterapkan','Overtime Applied'),
      `${rp(qaAmt)}${qaDesc ? ' · ' + qaDesc : ''} (${L('Klik Simpan Perubahan untuk menyimpan permanen','Click Save Changes to persist')})`,
      'ok'
    );
  }
  else if (a === 'syncJobToInvoice') {
    const j = ctx.S.jobs.find(x => x.id === v); if (!j) return;
    const newInc = $('#md_inc') ? parseRp($('#md_inc').value) : parseRp(j.income);
    const matchInv = (inv) => inv && (inv.jobId === j.id || ((inv.clientName||'').trim().toLowerCase() === (j.client||'').trim().toLowerCase() && (inv.items||[]).some(it => String(it.desc||'').toLowerCase().includes(String(j.title||'').toLowerCase()))));
    let updatedCount = 0;
    const applyInvUpdate = (inv) => {
      inv.jobId = j.id;
      inv.items = Array.isArray(inv.items) ? inv.items : [];
      const idx = inv.items.findIndex(it => String(it.desc||'').toLowerCase().includes(String(j.title||'').toLowerCase()));
      if (idx >= 0) {
        inv.items[idx].qty = 1;
        inv.items[idx].rate = newInc;
      } else if (inv.items.length > 0) {
        inv.items[0].rate = newInc;
      } else {
        inv.items.push({ desc: j.title + ' (' + j.svc + ')', qty: 1, rate: newInc });
      }
      const sub = inv.items.reduce((acc, it) => acc + (+it.qty||0)*(+it.rate||0), 0);
      inv.total = Math.max(0, sub - (+inv.discount||0) - (+inv.dp||0));
      inv.updated_at = Date.now();
      updatedCount++;
    };
    if (matchInv(ctx.INV)) applyInvUpdate(ctx.INV);
    (ctx.S.invoices || []).forEach(inv => { if (matchInv(inv)) applyInvUpdate(inv); });
    if (updatedCount > 0) {
      save('inv_sync_amount');
      render();
      pushStack(L('Nominal Invoice Diperbarui','Invoice Amount Updated'), `${j.title} → ${rp(newInc)}`, 'ok');
    } else {
      pushStack(L('Arsip Invoice Tidak Ditemukan','Invoice Not Found'), L('Gunakan tombol Buat Invoice terlebih dahulu.','Use Create Invoice first.'), 'warn');
    }
  }
  else if (a === 'sendCalcToCatat') {
    const m = getSetupMetrics();
    if (v==='mandiri') { const r=computeMandiri(ctx.C_JOB,m); ctx.S.draft={title:ctx.C_JOB.title,client:ctx.C_JOB.client,mode:'Mandiri',svc:ctx.C_JOB.svc,estHours:+r.totalHours.toFixed(1),hours:+r.totalHours.toFixed(1),estCost:Math.round(r.dcHpp),cost:Math.round(r.dcHpp),income:ctx.C_JOB.planPrice||r.tiers[1].finalPrice,status:'Draft'}; }
    else if (v==='freelance') { const r=computeFreelance(ctx.C_FREE,m); ctx.S.draft={title:ctx.C_FREE.title,client:'',mode:'Freelance',svc:ctx.C_FREE.role,gearOwn:ctx.C_FREE.gearOwn,ohShare:r.ohShare,includeEdit:r.edit>0?'1':'0',estHours:r.totalHours,hours:r.totalHours,estCost:Math.round(r.dc),cost:Math.round(r.dc),income:ctx.C_FREE.offer,status:'Draft'}; }
    else if (v==='bundling') { const r=computeBundling(ctx.C_BND,m); ctx.S.draft={title:r.suggestedName,client:ctx.C_BND.client||'',mode:'Mandiri',svc:r.suggestedName,estHours:+r.bundleHours.toFixed(1),hours:+r.bundleHours.toFixed(1),estCost:Math.round(r.bundleDc),cost:Math.round(r.bundleDc),income:r.bundleOfferPrice,status:'Draft'}; }
    else { const r=computeVolume(ctx.C_VOL,m); ctx.S.draft={title:ctx.C_VOL.title,client:ctx.C_VOL.client,mode:'Volume',svc:ctx.C_VOL.svc,estHours:+r.totalHours.toFixed(1),hours:+r.totalHours.toFixed(1),estCost:Math.round(r.dcTotal),cost:Math.round(r.dcTotal),income:ctx.C_VOL.planPerPerson*ctx.C_VOL.n,status:'Draft'}; }
    ctx.V='catat'; save(); render();
  }
  else if (a === 'toggleAiExpand') { ctx.AI_EXPANDED = !ctx.AI_EXPANDED; render(); }
  else if (a === 'toggleAiDrawer') { ctx.AI_DRAWER_OPEN = !ctx.AI_DRAWER_OPEN; render(); }
  else if (a === 'goSettingsData') { ctx.V = 'settings'; ctx.SET_TAB = 'data'; ctx.SET_MOB_OPEN = true; render(); window.scrollTo(0, 0); }
  else if (a === 'refreshAiModels') { refreshAiModelsFromApi(); }
  else if (a === 'clearAiChat') { ctx.AI_MSGS = [{ role:'bot', text:L('Percakapan dibersihkan. Siap membantu analisa target, harga, draf WA, atau jadwal studio!','Chat cleared. Ready to help with targets, pricing, WA drafts, or studio schedule!') }]; render(); }
  else if (a === 'toggleGemKeyVis') { const gi = $('#cfgGemKeyInp'); if (gi) { const show = gi.type === 'password'; gi.type = show ? 'text' : 'password'; btn.classList.toggle('is-shown', show); if (typeof ic === 'function') btn.innerHTML = ic(show ? 'eyeOff' : 'eye', 15); } }
  else if (a === 'aiToInv') { const m = ctx.AI_MSGS[+v]; if (m) { ctx.INV.notes = m.text.slice(0, 260); ctx.V = 'inv'; render(); pushStack(L('Teks AI Diterapkan ke Catatan Invoice','Applied to Invoice Notes'),'','ok'); } }
  else if (a === 'copyErrLog') {
    const errs = (typeof window.SL_GET_ERRS === 'function') ? window.SL_GET_ERRS() : [];
    const txt = errs.map(e => `[${new Date(e.ts||0).toISOString()}] (${e.src||'app'}) ${e.msg||''}`).join('\n');
    copyTextSafe(txt || 'No runtime errors logged.', L('Log Error Disalin','Error Log Copied'));
  }
  else if (a === 'takeManualSnap') {
    if (typeof window.SL_SNAP_SAVE === 'function') {
      window.SL_SNAP_SAVE('manual', true).then((rec) => {
        if (rec) pushStack(L('Snapshot Disimpan','Snapshot Saved'), `${rec.sizeKb} KB · ${rec.jobsCount} job`, 'ok');
        else pushStack(L('Snapshot Gagal','Snapshot Failed'), 'IndexedDB unavailable', 'er');
      }).catch(() => {});
    }
  }
  else if (a === 'refreshSnapList') {
    const box = document.getElementById('slSnapList');
    if (box && typeof window.SL_SNAP_LIST === 'function') {
      window.SL_SNAP_LIST().then((rows) => {
        if (!rows.length) {
          box.textContent = L('Belum ada snapshot tersimpan.', 'No snapshots saved yet.');
          return;
        }
        box.innerHTML = rows.map(r => {
          const dt = new Date(r.ts || 0).toLocaleString('id-ID', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
          return `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:8px;border:1px solid var(--ln);background:var(--pn);color:var(--tx)"><span><b>${esc(dt)}</b> · ${esc(r.reason)} · ${r.jobsCount} job (${r.sizeKb} KB)</span><button type="button" class="btn sm ghost" data-a="restoreSnap" data-v="${esc(r.id)}" style="min-height:28px;padding:0 8px;font-size:11px">${L('Pulihkan','Restore')}</button></div>`;
        }).join('');
      }).catch(() => {});
    }
  }
  else if (a === 'restoreSnap') {
    if (!v || typeof window.SL_SNAP_RESTORE !== 'function') return;
    showConfirm(
      L('Pulihkan Snapshot?','Restore Snapshot?'),
      L('State lokal saat ini akan diganti dengan versi snapshot ini.', 'Current local state will be replaced with this snapshot.'),
      () => {
        window.SL_SNAP_RESTORE(v).then((ok) => {
          if (ok) pushStack(L('Snapshot Dipulihkan','Snapshot Restored'), '', 'ok');
          else pushStack(L('Gagal Pulihkan Snapshot','Snapshot Restore Failed'), '', 'er');
        }).catch((err) => {
          if (typeof window.SL_REPORT_ERR === 'function') window.SL_REPORT_ERR('Snapshot.restore', err);
          pushStack(L('Gagal Pulihkan Snapshot','Snapshot Restore Failed'), err?.message || '', 'er');
        });
      }
    );
  }
  else if (a === 'clearErrLog') {
    if (typeof window.SL_CLEAR_ERRS === 'function') window.SL_CLEAR_ERRS();
    render();
    pushStack(L('Log Error Dibersihkan','Error Log Cleared'), '', 'ok');
  }
  else if (a === 'installPwaApp') {
    if (ctx.DEFERRED_INSTALL_PROMPT) {
      ctx.DEFERRED_INSTALL_PROMPT.prompt();
      ctx.DEFERRED_INSTALL_PROMPT.userChoice.then(() => { ctx.DEFERRED_INSTALL_PROMPT = null; render(); }).catch(() => {});
    }
  }
  else if (a === 'saveAiConfig') {
    const gasUrl = Validate.gasUrl(ctx.S.cfg.gasUrl);
    save('ai_cfg');
    if (gasUrl && navigator.onLine) {
      (async () => {
        const _aiAc = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const _aiTm = _aiAc ? setTimeout(() => { try { _aiAc.abort(); } catch (_) {} }, 12000) : 0;
        try {
          const tok = getAppToken();
          const res = await fetch(gasUrl, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({ action:'SAVE_AI_CONFIG', role:ctx.S.roleMode, ownerPin:ctx.S.ownerPin, appToken:tok, token:tok, geminiApiKey:ctx.S.cfg.geminiKey||'', geminiModel:getActiveAiModel(), aiPersona:ctx.S.cfg.aiPersona||'tactical_copilot' }), signal: _aiAc ? _aiAc.signal : undefined });
          const dj = await res.json();
          if (dj?.ok) { ctx.S.cfg.hasBackendAiKey = !!dj.hasApiKey; if ('AI_ACTIVE_MODEL' in ctx) ctx.AI_ACTIVE_MODEL = ''; save(); pushStack(L('Konfigurasi AI Tersimpan di Cloud','AI Config Saved to Cloud'), dj.model, 'ok'); return; }
          pushStack(L('Gagal Simpan ke Cloud','Cloud Save Rejected'), (dj && (dj.error || dj.message)) || 'Cek App Token & Script Properties.', 'er'); return;
        } catch (err) {
          const emsg = err?.name === 'AbortError' ? L('Koneksi timeout (12 dtk).', 'Connection timeout (12s).') : (err?.message || 'Apps Script error');
          pushStack(L('Gagal Terhubung ke Cloud','Cloud Connection Failed'), emsg, 'er'); return;
        } finally {
          if (_aiTm) clearTimeout(_aiTm);
        }
      })();
    } else {
      pushStack(L('Konfigurasi AI Tersimpan Lokal','AI Config Saved Locally'), getActiveAiModel(), 'ok');
    }
  }
  else if (a === 'loadPromptSheet') {
    const gasUrl = Validate.gasUrl(ctx.S.cfg.gasUrl);
    if (!navigator.onLine) return showOfflineOverlay();
    if (!gasUrl) return pushStack(L('URL Cloud Kosong','Cloud URL Empty'), L('Isi Apps Script URL terlebih dahulu.','Enter Apps Script URL first.'), 'warn');
    setBtnBusy(btn, true, L('Memuat...','Loading...'));
    const tok = ctx.S.cfg.appToken || '';
    CloudAdapter.requestWithRetry(gasUrl, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({ action:'GET_PROMPT', role:ctx.S.roleMode, ownerPin:ctx.S.ownerPin, appToken:tok, token:tok }) })
      .then(r=>r.json()).then(res=>{
        if (res && res.ok) {
          ctx.S.cfg.aiPromptSys = res.systemInstruction || '';
          ctx.S.cfg.aiPromptExtra = res.extraNote || '';
          save('ai_prompt_load'); render();
          pushStack(L('Prompt Dimuat dari Sheets','Prompt Loaded from Sheets'),'','ok');
        } else {
          const msg = (res && (res.error || res.message)) || L('Gagal memuat prompt. Pastikan Code.gs sudah versi terbaru.','Failed to load prompt. Ensure Code.gs is updated.');
          pushStack(L('Gagal Memuat Prompt','Prompt Load Failed'), msg, 'er');
        }
      }).catch(()=>pushStack(L('Gagal Terhubung ke Cloud','Cloud Connection Failed'),'','er')).finally(()=>setBtnBusy(btn,false));
  }
  else if (a === 'savePromptSheet') {
    const gasUrl = Validate.gasUrl(ctx.S.cfg.gasUrl);
    if (!navigator.onLine) return showOfflineOverlay();
    if (!gasUrl) return pushStack(L('URL Cloud Kosong','Cloud URL Empty'), L('Isi Apps Script URL terlebih dahulu.','Enter Apps Script URL first.'), 'warn');
    const sysVal = ($('#aiPromptSysInp')?.value ?? ctx.S.cfg.aiPromptSys ?? '').trim();
    const extraVal = ($('#aiPromptExtraInp')?.value ?? ctx.S.cfg.aiPromptExtra ?? '').trim();
    ctx.S.cfg.aiPromptSys = sysVal; ctx.S.cfg.aiPromptExtra = extraVal; save('ai_prompt_save');
    setBtnBusy(btn, true, L('Menyimpan...','Saving...'));
    const tok = ctx.S.cfg.appToken || '';
    CloudAdapter.requestWithRetry(gasUrl, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({ action:'UPDATE_PROMPT', role:ctx.S.roleMode, ownerPin:ctx.S.ownerPin, appToken:tok, token:tok, systemInstruction:sysVal, extraNote:extraVal }) })
      .then(r=>r.json()).then(res=>{
        if (res && res.ok) pushStack(L('AI_System_Prompt Tersimpan','AI_System_Prompt Saved'), L('Berhasil diperbarui di Google Sheets.','Updated in Google Sheets.'), 'ok');
        else pushStack(L('Gagal Menyimpan Prompt','Prompt Save Failed'), (res && (res.error || res.message)) || L('Pastikan Code.gs sudah di-deploy versi terbaru.','Ensure Code.gs is deployed to the latest version.'), 'er');
      }).catch(()=>pushStack(L('Gagal Terhubung ke Cloud','Cloud Connection Failed'),'','er')).finally(()=>setBtnBusy(btn,false));
  }
  else if (a === 'runArchiveOldRecords') {
    const gasUrl = Validate.gasUrl(ctx.S.cfg.gasUrl);
    if (!navigator.onLine) return showOfflineOverlay();
    if (!gasUrl) return pushStack(L('URL Cloud Kosong','Cloud URL Empty'),'','warn');
    showConfirm(L('Arsipkan Data > 1 Tahun?','Archive Data > 1 Year?'), L('Log dan proyek selesai yang berumur lebih dari 365 hari di Google Sheets akan dipindahkan ke sheet Riwayat_Arsip.','Completed logs and projects older than 365 days in Google Sheets will be moved to Riwayat_Arsip.'), () => {
      setBtnBusy(btn, true, L('Mengarsipkan...','Archiving...'));
      const tok = ctx.S.cfg.appToken || '';
      CloudAdapter.requestWithRetry(gasUrl, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({ action:'ARCHIVE_OLD_RECORDS', role:ctx.S.roleMode, ownerPin:ctx.S.ownerPin, appToken:tok, token:tok }) })
        .then(r=>r.json()).then(res=>{
          if (res && res.ok) pushStack(L('Arsip Tahunan Selesai','Annual Archive Complete'), `${res.totalArchived||0} ${L('rekaman dipindahkan ke','records moved to')} ${res.sheet||'Riwayat_Arsip'}`, 'ok');
          else pushStack(L('Arsip Gagal','Archive Failed'), (res && (res.error || res.message)) || L('Pastikan Code.gs sudah di-deploy versi terbaru.','Ensure Code.gs is deployed to the latest version.'), 'er');
        }).catch(()=>pushStack(L('Gagal Terhubung ke Cloud','Cloud Connection Failed'),'','er')).finally(()=>setBtnBusy(btn,false));
    });
  }
  else if (a === 'saveBundleToCatalog') {
    const m = getSetupMetrics();
    const r = computeBundling(ctx.C_BND, m);
    if (!r.isValid) { pushStack(L('Pilih Min. 2 Paket','Select Min. 2 Packages'), '', 'warn'); return; }
    const obj = Object.assign({ id: uid() }, r.combinedServiceObj);
    const exists = (ctx.S.katalogLayanan || []).some(x => String(x.name || '').trim().toLowerCase() === obj.name.toLowerCase());
    if (exists) obj.name = obj.name + ' (' + new Date().toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }) + ')';
    ctx.S.katalogLayanan.push(obj);
    save('add_bundle_pkg');
    pushStack(L('Paket Bundling Disimpan ke Katalog','Bundle Saved to Catalog'), `${obj.name} · ${rp(obj.publicPrice, true)}`, 'ok');
    render();
  }
  else if (a === 'askLowSeasonPromo') {
    const bepVal = Number(btn && btn.dataset && btn.dataset.bep) || 0;
    const monthsTxt = String(v || L('bulan sepi mendatang','upcoming slow months'));
    const q = ctx.S.lang === 'en'
      ? `Draft a compelling Low Season promo campaign for ${monthsTxt}. Monthly BEP target is ${rp(bepVal, false)}. Include 2 bundle promo ideas that stay profitable above Tier 1 (Safe) margin and 1 ready-to-send WhatsApp broadcast draft.`
      : `Buatkan strategi promo Low Season untuk periode ${monthsTxt} dengan target BEP bulanan ${rp(bepVal, false)}. Sertakan 2 ide paket bundling pengisi jadwal yang tetap aman di atas margin Tier 1 (Aman) dan 1 draf pesan broadcast WhatsApp yang siap kirim.`;
    ctx.V = 'ai';
    render();
    setTimeout(() => { sendAiQuery(q); }, 80);
  }
  else if (a === 'askAi') { sendAiQuery(v); }
  else if (a === 'addInvItem') { ctx.INV.items.push({desc:'',qty:1,rate:0}); save('inv_edit'); render(); }
  else if (a === 'delInvItem') { ctx.INV.items.splice(+v,1); save('inv_edit'); render(); }
  else if (a === 'exportInvJpg') { downloadInvoiceJpg(); }
  else if (a === 'exportInvPdf') { downloadInvoicePdf(); }
  else if (a === 'saveInvArchive') { ctx.S.invoices = ctx.S.invoices || []; const snap = JSON.parse(JSON.stringify(ctx.INV)); snap.total = calcInvTotals().due; snap.savedAt = Date.now(); ctx.S.invoices.unshift(snap); if(ctx.S.invoices.length>40) ctx.S.invoices.length=40; save('inv_archive'); render(); pushStack(L('Invoice Diarsipkan','Invoice Archived'), snap.no, 'ok'); }
  else if (a === 'newInv') { ctx.INV = defaultInv(); save('inv_new'); render(); pushStack(L('Invoice Baru Dibuat','New Invoice Created'), ctx.INV.no, 'ok'); }
  else if (a === 'loadInvArchive') { const ai = (ctx.S.invoices||[])[+v]; if(ai){ ctx.INV = Object.assign(defaultInv(), JSON.parse(JSON.stringify(ai))); save(); render(); pushStack(L('Invoice Dimuat','Invoice Loaded'), ai.no, 'ok'); } }
  else if (a === 'delInvArchive') {
    const ai = (ctx.S.invoices||[])[+v]; if(!ai) return;
    showConfirm(L('Hapus Arsip Invoice?','Delete Invoice Archive?'), L(`Invoice "${ai.no}" akan dihapus permanen.`,`Invoice "${ai.no}" will be permanently deleted.`), ()=>{
      animateRemoveRow(btn, ()=>{ ctx.S.invoices.splice(+v,1); save('inv_del'); render(); pushStack(L('Arsip Invoice Dihapus','Invoice Archive Deleted'), ai.no, 'ok'); });
    }, L('Hapus Permanen','Delete Permanently'));
  }
  else if (a === 'taskFilter') { ctx.SUB_ANIM = true; ctx.TASK_FILTER = v; render(); }
  else if (a === 'fillTaskTpl') { const el=$('#tf_title'); if(el){ el.value=v; el.focus(); } }
  else if (a === 'clearDoneTasks') { showConfirm(L('Bersihkan Tugas Selesai','Clear Completed Tasks'), L('Hapus semua tugas yang sudah selesai?','Remove all completed tasks?'), () => { ctx.S.tasks = ctx.S.tasks.filter(x=>!x.done); save('clear_done_tasks'); render(); pushStack(L('Tugas Selesai Dibersihkan','Completed Tasks Cleared'),'','ok'); }); }
  else if (a === 'editTask') { ctx.EDIT_TASK_ID = v; render(); const el = $('#tf_title'); if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); setTimeout(()=>el.focus(),220); } }
  else if (a === 'cancelEditTask') { ctx.EDIT_TASK_ID = null; render(); }
  else if (a === 'delTask') { animateRemoveRow(btn, ()=>{ if(ctx.EDIT_TASK_ID===v) ctx.EDIT_TASK_ID=null; markDeletedId(v); ctx.S.tasks=ctx.S.tasks.filter(x=>x.id!==v); save('del_task'); render(); }); }
  else if (a === 'dlIcs') { const b=ctx.S.bookings.find(x=>x.id===v); if(!b)return; const dt=b.date.replace(/-/g,'')+'T'+(b.time||'09:00').replace(':','')+'00'; const el=document.createElement('a'); el.href=URL.createObjectURL(new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${b.title}\nDTSTART:${dt}\nDTEND:${dt}\nLOCATION:${b.loc}\nEND:VEVENT\nEND:VCALENDAR`],{type:'text/calendar'})); el.download=`${b.title}.ics`; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 2000); }
  else if (a === 'exportCatalog') { const el=document.createElement('a'); el.href=URL.createObjectURL(new Blob([JSON.stringify(ctx.S.katalogLayanan,null,2)],{type:'application/json'})); el.download='Katalog_Pricelist_V2.json'; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 2000); }
  else if (a === 'exportCsvLog') { const csv='waktu,pelaku,tipe,judul,detail,status\n'+(ctx.S.logs||[]).filter(l=>!l.isDeleted).map(l=>[new Date(l.ts||Date.now()).toISOString(),l.actor,l.type,l.title,l.detail,l.status].map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n'); const el=document.createElement('a'); el.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'})); el.download='SmartLog.csv'; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 2000); }
  else if (a === 'setAcc') { ctx.S.cfg.acc=v; save('theme_update'); render(); }
  else if (a === 'setHero') { ctx.S.cfg.heroIdx=+v; ctx.S.cfg.heroImg=''; ctx.S.cfg.heroColor=''; save('theme_update'); render(); }
  else if (a === 'clearHeroImg') { ctx.S.cfg.heroImg=''; ctx.S.cfg.heroColor=''; save('theme_update'); render(); pushStack(L('Latar Direset ke Gradien','Background Reset to Gradient'),'','ok'); }
  else if (a === 'enableGearFund') { const o=ctx.S.overhead.find(x=>x.name.toLowerCase().includes('ganti')); if(o){o.active=true;save('gear_fund');render();pushStack(L('Dana Ganti Alat Diaktifkan','Gear Fund Activated'),rp(o.amount)+'/bln','ok');} }
  else if (a === 'clearNotifs') { ctx.S.notifs=[]; save('clear_notifs'); render(); }
  else if (a === 'resolveConflictLocal' || a === 'resolveConflictServer') {
    const cfIdx = (ctx.S._conflicts || []).findIndex(x => x && x.id === v);
    if (cfIdx >= 0) {
      const cf = ctx.S._conflicts[cfIdx];
      const arr = ctx.S[cf.col];
      const item = Array.isArray(arr) ? arr.find(x => x && x.id === cf.itemId) : null;
      if (item) {
        item[cf.field] = (a === 'resolveConflictLocal') ? cf.localVal : cf.serverVal;
        item._fieldTs = item._fieldTs || {};
        item._fieldTs[cf.field] = serverNow();
        item.updated_at = serverNow();
        if (cf.col === 'jobs' && item.income !== undefined && item.cost !== undefined) {
          item.net = Number(item.income||0) - Number(item.cost||0) - Number(item.crewFee||0);
        }
      }
      ctx.S._conflicts.splice(cfIdx, 1);
      save('resolve_conflict');
      render();
      pushStack(L('Konflik Diselesaikan','Conflict Resolved'), `${cf.title} (${cf.field})`, 'ok');
    }
  }
  else if (a === 'addKl') { const nm=($('#newKlName').value||'').trim(); if(!nm)return; if(ctx.S.katalogLayanan.some(x=>x.name.toLowerCase()===nm.toLowerCase())) return pushStack(L('Nama Layanan Sudah Ada','Duplicate Service Name'),nm,'warn'); ctx.S.katalogLayanan.push({id:uid(),category:normCat($('#newKlCat')?.value),name:nm,adm:1,surv:0.5,trip:1,shoot:2,raw:300,fin:30,editMin:5,revPct:0.2,deliv:0.5,dc:75000,diff:'Standar',mLow:0,mMid:0,mHigh:0,publicPrice:parseRp($('#newKlPrice')?.value)||1000000,deliverables:'',showPublic:true}); save('add_kl'); render(); }
  else if (a === 'simVol') { ctx.C_VOL.svc = v; ctx.V = 'calc'; ctx.CALC_TAB = 'volume'; render(); }
  else if (a === 'simFree') { ctx.C_FREE.role = v; ctx.V = 'calc'; ctx.CALC_TAB = 'freelance'; render(); }
  else if (a === 'useTplCatat') { const tp=ctx.S.templates.find(x=>x.id===v); if(tp){ ctx.S.draft={title:tp.name,client:'',mode:tp.mode,svc:tp.svc,estHours:tp.estHours,hours:tp.estHours,estCost:tp.estCost,cost:tp.estCost,income:tp.income,status:'Draft'}; ctx.V='catat'; render(); } }
  else if (a === 'delKl') {
    if (ctx.S.katalogLayanan.length <= 1) return pushStack(L('Minimal 1 Layanan Wajib Ada','At Least 1 Service Required'),'','warn');
    const nm = ctx.S.katalogLayanan[+v]?.name || '';
    const refCnt = ctx.S.templates.filter(tp=>tp.svc===nm).length;
    showConfirm(L('Hapus Layanan Reguler?','Delete Regular Service?'), refCnt ? L(`"${nm}" sedang dipakai oleh ${refCnt} Template. Tetap hapus?`, `"${nm}" is used by ${refCnt} template(s). Delete anyway?`) : L(`Hapus "${nm}" dari katalog & master data?`, `Delete "${nm}" from catalog & master data?`), ()=>{ ctx.S.katalogLayanan.splice(+v,1); save('del_kl'); render(); });
  }
  else if (a === 'delKv') {
    if (ctx.S.katalogVolume.length <= 1) return pushStack(L('Minimal 1 Paket Volume Wajib Ada','At Least 1 Volume Package Required'),'','warn');
    const nm = ctx.S.katalogVolume[+v]?.name || '';
    showConfirm(L('Hapus Paket Volume?','Delete Volume Package?'), L(`Hapus "${nm}"?`, `Delete "${nm}"?`), ()=>{ ctx.S.katalogVolume.splice(+v,1); save('del_kv'); render(); });
  }
  else if (a === 'delKf') {
    if (ctx.S.katalogFreelance.length <= 1) return pushStack(L('Minimal 1 Peran Freelance Wajib Ada','At Least 1 Freelance Role Required'),'','warn');
    const nm = ctx.S.katalogFreelance[+v]?.name || '';
    showConfirm(L('Hapus Peran Freelance?','Delete Freelance Role?'), L(`Hapus "${nm}"?`, `Delete "${nm}"?`), ()=>{ ctx.S.katalogFreelance.splice(+v,1); save('del_kf'); render(); });
  }
  else if (a === 'delMod') {
    const nm = ctx.S.modifiers[+v]?.name || '';
    showConfirm(L('Hapus Modifier?','Delete Modifier?'), L(`Hapus add-on "${nm}"?`, `Delete add-on "${nm}"?`), ()=>{ ctx.S.modifiers.splice(+v,1); save('del_mod'); render(); });
  }
  else if (a === 'delTpl') {
    const nm = ctx.S.templates[+v]?.name || '';
    showConfirm(L('Hapus Template?','Delete Template?'), L(`Hapus template "${nm}"?`, `Delete template "${nm}"?`), ()=>{ ctx.S.templates.splice(+v,1); save('del_tpl'); render(); });
  }
  else if (a === 'addGear') {
    const nm = ($('#newGearName')?.value||'').trim();
    const pr = Math.max(0, parseRp($('#newGearPrice')?.value||'0'));
    const mode = ($('#newGearMode')?.value === 'session') ? 'session' : 'month';
    const lf = Math.max(1, Math.round(+$('#newGearLife')?.value || (mode === 'session' ? 1000 : 36)));
    if (!nm) { pushStack(L('Nama Alat Kosong','Empty Gear Name'), L('Isi nama alat terlebih dahulu.','Please enter a gear name.'), 'warn'); return; }
    const obj = {id:uid(),name:nm,cat:'Alat',price:pr,buyDate:localDateStr(),deprMode:mode,lifeMo:mode==='month'?lf:36,lifeSessions:mode==='session'?lf:1000,sessionsUsed:0,resPct:0.1,photoPct:1,active:true};
    ctx.S.gearOwned.push(obj);
    save('gear_update'); render(); pushStack(L('Alat Ditambahkan','Gear Added'), nm, 'ok');
  }
  else if (a === 'editGear') { showGearModal(+v); }
  else if (a === 'saveGearEdit') {
    const idx = +v, g = ctx.S.gearOwned[idx]; if (!g) return;
    const nm = ($('#eg_name')?.value||'').trim();
    if (!nm) { pushStack(L('Nama Alat Kosong','Empty Gear Name'),'','warn'); return; }
    g.name = nm;
    g.price = Math.max(0, parseRp($('#eg_price')?.value||'0'));
    g.buyDate = $('#eg_date')?.value || g.buyDate || localDateStr();
    g.deprMode = ($('#eg_mode')?.value === 'session') ? 'session' : 'month';
    g.lifeMo = Math.max(1, Math.round(+$('#eg_life')?.value||36));
    g.lifeSessions = Math.max(1, Math.round(+$('#eg_life_sess')?.value||1000));
    g.sessionsUsed = Math.max(0, Math.round(+$('#eg_used_sess')?.value||0));
    g.resPct = Math.min(0.9, Math.max(0, (+$('#eg_res')?.value||0)/100));
    $('#pinModal').hidden = true;
    save('gear_update'); render(); pushStack(L('Alat Diperbarui','Gear Updated'), nm, 'ok');
  }
  else if (a === 'delGear') {
    const idx = +v, g = ctx.S.gearOwned[idx]; if (!g) return;
    const m = $('#pinModal'); m.hidden = false;
    m.innerHTML = `<div class="modal-card"><h3 style="margin:0 0 8px">${L('Hapus Alat?','Delete Gear?')}</h3><p class="mu" style="margin:0 0 14px">${L('Yakin ingin menghapus','Are you sure you want to delete')} <b>${esc(g.name)}</b>?</p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn sm ghost" data-a="closePin">${L('Batal','Cancel')}</button><button type="button" class="btn sm" style="background:var(--er)" data-a="confirmDelGear" data-v="${idx}">${L('Hapus','Delete')}</button></div></div>`;
  }
  else if (a === 'confirmDelGear') {
    const idx = +v; if (idx >= 0 && idx < ctx.S.gearOwned.length) { ctx.S.gearOwned.splice(idx, 1); save('gear_update'); }
    $('#pinModal').hidden = true; render(); pushStack(L('Alat Dihapus','Gear Deleted'),'','ok');
  }
  else if (a === 'addOverhead') {
    const nm = ($('#newOhName')?.value||'').trim();
    const amt = Math.max(0, parseRp($('#newOhAmt')?.value||'0'));
    if (!nm) { pushStack(L('Nama Biaya Kosong','Empty Cost Name'), L('Isi nama biaya tetap terlebih dahulu.','Please enter a fixed cost name.'), 'warn'); return; }
    ctx.S.overhead.push({id:uid(), name:nm, amount:amt, active:true});
    save('overhead_update'); render(); pushStack(L('Biaya Tetap Ditambahkan','Fixed Cost Added'), nm, 'ok');
  }
  else if (a === 'delOverhead') {
    const idx = +v, o = ctx.S.overhead[idx]; if (!o) return;
    const m = $('#pinModal'); m.hidden = false;
    m.innerHTML = `<div class="modal-card"><h3 style="margin:0 0 8px">${L('Hapus Biaya Tetap?','Delete Fixed Cost?')}</h3><p class="mu" style="margin:0 0 14px">${L('Yakin ingin menghapus','Are you sure you want to delete')} <b>${esc(o.name)}</b>?</p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn sm ghost" data-a="closePin">${L('Batal','Cancel')}</button><button type="button" class="btn sm" style="background:var(--er)" data-a="confirmDelOverhead" data-v="${idx}">${L('Hapus','Delete')}</button></div></div>`;
  }
  else if (a === 'confirmDelOverhead') {
    const idx = +v; if (idx >= 0 && idx < ctx.S.overhead.length) { ctx.S.overhead.splice(idx, 1); save('overhead_update'); }
    $('#pinModal').hidden = true; render(); pushStack(L('Biaya Dihapus','Cost Deleted'),'','ok');
  }
  else if (a === 'exportData') { $('#dataBox').value = JSON.stringify(ctx.S, null, 2); pushStack(L('Backup Siap di Kotak Teks','Backup Ready in Textbox'),'','ok'); }
  else if (a === 'downloadJsonFile') {
    const cleanExp = JSON.parse(JSON.stringify(ctx.S)); delete cleanExp.ownerPin; if (cleanExp.cfg) delete cleanExp.cfg.appToken;
    const el = document.createElement('a');
    el.href = URL.createObjectURL(new Blob([JSON.stringify(cleanExp, null, 2)], { type:'application/json' }));
    el.download = `SmartLog_Backup_${localDateStr()}.json`;
    el.click();
    try { localStorage.setItem('sl_last_backup_at', String(Date.now())); } catch (_) {}
    setTimeout(() => URL.revokeObjectURL(el.href), 2000);
    pushStack(L('File Backup .JSON Diunduh','JSON Backup Downloaded'), el.download, 'ok');
  }
  else if (a === 'importJson') {
    try {
      const p = JSON.parse($('#dataBox').value);
      if (!Validate.schema(p)) return pushStack(L('Format Data Tidak Sesuai','Invalid Backup Schema'), L('Pastikan file berasal dari ekspor Smart FG.','Ensure this is a valid Smart FG backup.'), 'er');
      ctx.S = Object.assign(defaultState(), p); save('import_json'); render();
      pushStack(L('Impor Data Berhasil','Data Imported'),'','ok');
    } catch(err) { pushStack(L('JSON Tidak Valid','Invalid JSON'), err.message, 'er'); }
  }
  else if (a === 'clearSamples') { showConfirm(L('Kosongkan Job, Log & Jadwal?','Clear Jobs, Logs & Schedule?'), L('Pengaturan, Katalog, Alat, dan URL Cloud tetap aman tersimpan.','Settings, Catalogs, Gear, and Cloud URL will stay intact.'), ()=>{ ctx.S.seeded=true; ctx.S._clearedAt=Date.now(); ctx.S.jobs=[]; ctx.S.logs=[]; ctx.S.bookings=[]; ctx.S.tasks=[]; ctx.S.trash=[]; ctx.S.notifs=[]; ctx.INV=defaultInv(); save('clear_samples'); render(); pushStack(L('Siap Mulai dari Nol','Cleared for Fresh Start'),'','ok'); }); }
  else if (a === 'resetAll') { showConfirm(L('Reset Semua Data ke Bawaan?','Reset All Data to Default?'), L('Seluruh Job, Katalog, Alat, dan Pengaturan lokal akan dikembalikan ke data awal.','All local Jobs, Catalogs, Gear, and Settings will be reset to factory defaults.'), ()=>{ const _g=ctx.S.cfg.gasUrl,_t=ctx.S.cfg.appToken,_p=ctx.S.ownerPin,_ph=ctx.S.ownerPinHash; ctx.S=defaultState(); if(_g)ctx.S.cfg.gasUrl=_g; if(_t)ctx.S.cfg.appToken=_t; if(_p)ctx.S.ownerPin=_p; if(_ph)ctx.S.ownerPinHash=_ph; ctx.S.seeded=true; ctx.S._clearedAt=Date.now(); save('reset_all'); render(); pushStack(L('Data Direset ke Awal','Data Reset to Defaults'),'','ok'); }); }
  else if (a === 'wipeDeviceApp') {
    showConfirm(
      L('Keluar & Hapus Aplikasi?','Sign Out & Remove App Data?'),
      L('Semua data & login di HP/laptop ini akan dihapus bersih seperti baru pertama kali dibuka. Data kamu di Google Sheets tetap aman.','All data & login on this device will be wiped clean like a fresh install. Your Google Sheets data stays safe.'),
      async () => {
        try { localStorage.clear(); } catch (_) {}
        try { sessionStorage.clear(); } catch (_) {}
        const cleanupJobs = [];
        try {
          if (window.indexedDB) {
            const knownDbs = ['SmartLog_Snapshots', 'SmartLogSortirDB', 'SmartLogStudioDB'];
            if (typeof indexedDB.databases === 'function') {
              const dbs = await indexedDB.databases();
              (dbs || []).forEach(d => { if (d && d.name && !knownDbs.includes(d.name)) knownDbs.push(d.name); });
            }
            knownDbs.forEach(name => {
              cleanupJobs.push(new Promise(res => {
                try {
                  const req = indexedDB.deleteDatabase(name);
                  req.onsuccess = req.onerror = req.onblocked = () => res();
                } catch (_) { res(); }
              }));
            });
          }
        } catch (_) {}
        try {
          if (window.caches && caches.keys) {
            cleanupJobs.push(caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))).catch(() => {}));
          }
        } catch (_) {}
        try {
          if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
            cleanupJobs.push(navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.unregister()))).catch(() => {}));
          }
        } catch (_) {}
        try { await Promise.race([Promise.all(cleanupJobs), new Promise(r => setTimeout(r, 2500))]); } catch (_) {}
        location.reload();
      }
    );
  }
  else if (a === 'refreshIdbQuota') {
    if (window.SmartLogStorageMeter && typeof window.SmartLogStorageMeter.renderIntoDom === 'function') {
      const b = document.getElementById('idbQuotaBody');
      if (b) b.textContent = L('Memeriksa kapasitas penyimpanan IndexedDB...','Checking IndexedDB storage capacity...');
      window.SmartLogStorageMeter.renderIntoDom().then(() => {
        pushStack(L('Kuota Penyimpanan Diperbarui','Storage Quota Refreshed'), '', 'ok');
      });
    }
  }
  else if (a === 'pruneSortirDb') {
    showConfirm(
      L('Bersihkan Sesi Sortir Lama?','Prune Old Sortir Sessions?'),
      L('Menyimpan 3 sesi terbaru di SmartLogSortirDB dan menghapus sesi yang lebih lama beserta hasil fotonya.','Keeps the 3 newest sessions in SmartLogSortirDB and deletes older sessions and their photo results.'),
      async () => {
        if (!window.SmartLogStorageMeter) return;
        try {
          const res = await window.SmartLogStorageMeter.pruneSortirSessions(3);
          await window.SmartLogStorageMeter.renderIntoDom();
          if (res.missing) {
            pushStack(L('Tidak Ada Data Sortir','No Sortir Data'), L('Database SmartLogSortirDB belum dibuat.','SmartLogSortirDB has not been created yet.'), 'wn');
          } else if (res.removedSessions === 0) {
            pushStack(L('Sudah Ringkas','Already Clean'), L('Sesi yang tersimpan ≤ 3 sehingga tidak ada yang dihapus.','3 or fewer sessions are stored, nothing was deleted.'), 'ok');
          } else {
            pushStack(L('Sesi Sortir Dibersihkan','Sortir Sessions Pruned'), `${res.removedSessions} ${L('sesi','session(s)')} · ${res.removedResults} ${L('hasil foto dihapus','photo result(s) removed')}`, 'ok');
          }
        } catch (err) {
          pushStack(L('Gagal Membersihkan Sortir','Failed to Prune Sortir'), err.message || '', 'er');
        }
      },
      L('Bersihkan','Prune')
    );
  }
  else if (a === 'pruneStudioDb') {
    showConfirm(
      L('Bersihkan Draf Studio & Handoff?','Prune Studio Drafts & Handoff?'),
      L('Menyimpan draf aktif + 2 draf terbaru, mengosongkan antrean handoff sementara, dan menghapus media yatim di SmartLogStudioDB.','Keeps the active draft + 2 newest drafts, clears temporary handoff cache, and removes orphaned media in SmartLogStudioDB.'),
      async () => {
        if (!window.SmartLogStorageMeter) return;
        try {
          const res = await window.SmartLogStorageMeter.pruneStudioDrafts(2);
          await window.SmartLogStorageMeter.renderIntoDom();
          if (res.missing) {
            pushStack(L('Tidak Ada Data Studio','No Studio Data'), L('Database SmartLogStudioDB belum dibuat.','SmartLogStudioDB has not been created yet.'), 'wn');
          } else {
            pushStack(L('Penyimpanan Studio Dirapikan','Studio Storage Cleaned'), `${res.removedDrafts} ${L('draf','draft(s)')} · ${res.clearedHandoff} handoff · ${res.removedMedia} ${L('aset media dihapus','media item(s) removed')}`, 'ok');
          }
        } catch (err) {
          pushStack(L('Gagal Membersihkan Studio','Failed to Prune Studio'), err.message || '', 'er');
        }
      },
      L('Bersihkan','Prune')
    );
  }
  else if (a === 'emptyTrash') {
    showConfirm(L('Kosongkan Semua Trash?','Empty All Trash?'), L(`${ctx.S.trash.length} item di Trash akan dihapus permanen dan dibersihkan dari sinkronisasi.`,`${ctx.S.trash.length} item(s) in Trash will be permanently deleted.`), ()=>{
      ctx.S.trash.forEach(rm => { if (rm) { markDeletedId(rm.id); ctx.S.logs = ctx.S.logs.filter(l => l.jobId !== rm.id); ctx.S.jobs = ctx.S.jobs.filter(j => j.id !== rm.id); } });
      ctx.S.trash=[]; save('empty_trash'); render(); pushStack(L('Trash Dikosongkan','Trash Emptied'),'','ok');
    }, L('Hapus Permanen','Delete Permanently'));
  }
  else if (a === 'toggleTokenVis') { const ti = $('#appTokenInp'); if (ti) { const show = ti.type === 'password'; ti.type = show ? 'text' : 'password'; btn.classList.toggle('is-shown', show); if (typeof ic === 'function') btn.innerHTML = ic(show ? 'eyeOff' : 'eye', 15); } }
  else if (a === 'sopFilter') { ctx.SOP_FILTER = v || 'all'; render(); }
  else if (a === 'clBkIdx') { ctx.CL_BK_IDX = +v || 0; ctx.CL_REV_OPEN = false; render(); }
  else if (a === 'sopConfirmTeamLink') {
    const b = ctx.S.bookings.find(x => x.id === v), inp = document.getElementById('sop_team_url_' + v);
    if (!b || !inp) return;
    const raw = (inp.value || '').trim();
    if (!Validate.url(raw)) { pushStack(L('URL Tidak Valid','Invalid URL'), L('Masukkan link Google Drive https:// yang valid.','Enter a valid https:// Google Drive link.'), 'er'); return; }
    const s = ensureSop(b);
    s.link_gdrive_tim = raw; s.waktu_link_tim_diterima = Date.now();
    save('sop_confirm_team_link'); render();
    pushStack(L('Link Tim Diterima','Team Link Received'), L('Proyek berlanjut ke tahap kurasi/klien.','Project advanced to curation/client stage.'), 'ok');
  }
  else if (a === 'sopConfirmLink') {
    const b = ctx.S.bookings.find(x => x.id === v), inp = document.getElementById('sop_url_' + v);
    if (!b || !inp) return;
    const raw = (inp.value || '').trim();
    if (!Validate.url(raw)) { pushStack(L('URL Tidak Valid','Invalid URL'), L('Masukkan link Google Drive https:// yang valid.','Enter a valid https:// Google Drive link.'), 'er'); return; }
    const s = ensureSop(b);
    s.link_gdrive_utama = raw; b.dlUrl = raw;
    if (!s.waktu_link_diserahkan) s.waktu_link_diserahkan = Date.now();
    if (s.mode_seleksi === 'NO_SELECTION' && !s.waktu_edit_diunggah) { s.status_sop = 'EDITING'; b.stage = 3; }
    else if (!s.waktu_list_diterima) { s.status_sop = 'AWAITING_SELECTION'; b.stage = 2; }
    save('sop_confirm_link'); render();
    pushStack(L('Link Drive Dikonfirmasi','Drive Link Confirmed'), L('Portal Client telah dibuka untuk tahap berikutnya.','Client Portal unlocked for the next phase.'), 'ok');
  }
  else if (a === 'sopConfirmEdit') {
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    const s = ensureSop(b);
    s.waktu_edit_diunggah = Date.now();
    s.revisi_paused = false;
    s.status_sop = 'AWAITING_APPROVAL';
    b.stage = 4;
    save('sop_confirm_edit'); render();
    pushStack(L('Hasil Edit Dikonfirmasi','Edited Upload Confirmed'), L('Masa konfirmasi & revisi client (1–2 hari kerja) dimulai.','Client review window (1–2 business days) started.'), 'ok');
  }
  else if (a === 'sopConfirmFinal') {
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    const s = ensureSop(b);
    s.waktu_final_selesai = Date.now();
    s.revisi_paused = false;
    s.status_sop = 'FINAL_COMPLETED';
    b.stage = 4;
    save('sop_confirm_final'); render();
  }
  else if (a === 'sopReactivate') {
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    const s = ensureSop(b);
    s.dormant_reactivated = true;
    s.waktu_link_diserahkan = Date.now();
    save('sop_reactivate'); render();
  }
  else if (a === 'sopCopyPhotos') {
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    const s = ensureSop(b);
    const all = [...(s.pilihan_foto||[]), ...(s.pilihan_addon_foto||[])];
    copyTextSafe(all.join('\n'), L('Daftar Foto Disalin','Photo List Copied'));
  }
  else if (a === 'sopUnlockSelection') {
    if (isGuest()) return pushStack(L('Akses Ditolak','Access Denied'), '', 'warn');
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    const s = ensureSop(b);
    s.waktu_list_diterima = 0;
    s.status_sop = 'WAITING_SELECTION';
    if (b.stage > 2) b.stage = 2;
    save('sop_unlock_selection');
    pushStack(L('Kunci Pilihan Dibuka','Selection Unlocked'), L('Klien kini dapat memperbarui pilihan foto melalui Magic Link.','Client can now update photo selection via Magic Link.'), 'ok');
    render();
  }
  else if (a === 'goSortirWithClientPicks') {
    if (isGuest()) return pushStack(L('Akses Ditolak','Access Denied'), '', 'warn');
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    const s = ensureSop(b);
    const allPicks = [...(s.pilihan_foto||[]), ...(s.pilihan_addon_foto||[])];
    if (!allPicks.length) return pushStack(L('Belum Ada Pilihan','No Picks Yet'), L('Klien belum mengirimkan pilihan foto.','Client has not submitted any picks yet.'), 'wn');
    try {
      sessionStorage.setItem('sl_sortir_client_picks', JSON.stringify({
        project: b.title || b.client || '',
        bookingId: b.id,
        quota: Math.max(1, Number(s.kuota_max) || 20),
        picks: allPicks
      }));
    } catch (_) {}
    window.location.href = './sortir/';
  }
  else if (a === 'sopClientPickerFilter') {
    const sep = String(v || '').indexOf('|');
    if (sep < 0) return;
    const bid = v.slice(0, sep), fval = v.slice(sep + 1);
    const b = ctx.S.bookings.find(x => x.id === bid); if (!b) return;
    const dr = global.getClientPickerDraft(b);
    dr.filter = fval || 'all';
    render();
  }
  else if (a === 'sopClientPickerToggle') {
    const sep = String(v || '').indexOf('|');
    if (sep < 0) return;
    const bid = v.slice(0, sep), fn = v.slice(sep + 1);
    const b = ctx.S.bookings.find(x => x.id === bid); if (!b) return;
    const st = global.computeSopState(b), dr = global.getClientPickerDraft(b);
    const idx = dr.selected.indexOf(fn);
    if (idx >= 0) {
      dr.selected.splice(idx, 1);
    } else {
      if (dr.selected.length >= st.totalMaxQ) {
        pushStack(L('Batas Maksimal Tercapai','Max Quota Reached'), L(`Maksimal pilihan (Paket + Add-On) adalah ${st.totalMaxQ} foto.`,`Maximum selection (Package + Add-On) is ${st.totalMaxQ} photos.`), 'wn');
        return;
      }
      dr.selected.push(fn);
    }
    render();
  }
  else if (a === 'sopClientSubmitPicker') {
    const b = ctx.S.bookings.find(x => x.id === v); if (!b) return;
    const st = global.computeSopState(b), s = st.s, dr = global.getClientPickerDraft(b);
    const ack = document.getElementById('sopSelAck');
    if (st.bizSel > 7 && ack && !ack.checked) {
      pushStack(L('Konfirmasi Diperlukan','Confirmation Required'), L('Centang persetujuan ANTREAN_PENYESUAIAN terlebih dahulu.','Please check the adjusted queue agreement first.'), 'wn');
      return;
    }
    if (dr.selected.length < st.minQ || dr.selected.length > st.totalMaxQ) {
      pushStack(L('Kuota Tidak Sesuai','Invalid Quota'), L(`Pilih antara ${st.minQ} hingga ${st.totalMaxQ} foto.`,`Select between ${st.minQ} and ${st.totalMaxQ} photos.`), 'wn');
      return;
    }
    const pkgList = dr.selected.slice(0, st.maxQ);
    const addonList = dr.selected.slice(st.maxQ, st.totalMaxQ);
    const addonFee = Math.max(0, Math.round(Number(s.harga_addon_foto) || 25000));
    const addonTotal = addonList.length * addonFee;
    const msg = L(
      `Kunci & kirim ${pkgList.length} foto paket${addonList.length ? ` + ${addonList.length} add-on (${rp(addonTotal)})` : ''} ke studio? Setelah dikunci, perubahan perlu bantuan admin.`,
      `Lock & submit ${pkgList.length} package photos${addonList.length ? ` + ${addonList.length} add-on (${rp(addonTotal)})` : ''} to the studio? Once locked, changes require admin unlock.`
    );
    showConfirm(
      L('Kunci & Kirim Pilihan?','Lock & Submit Selection?'),
      msg,
      () => sopClientAction(v, 'submit_selection', { photos: pkgList, addonPhotos: addonList, notes: { ...dr.notes } })
    );
  }
  else if (a === 'sopClientSubmitSel') {
    const ta = document.getElementById('sopSelTxt');
    const list = parsePhotoNames(ta ? ta.value : '');
    sopClientAction(v, 'submit_selection', { photos: list });
  }
  else if (a === 'sopClientSubmitAddon') {
    const ta = document.getElementById('sopAddonTxt');
    const list = parsePhotoNames(ta ? ta.value : '');
    sopClientAction(v, 'submit_addon', { photos: list });
  }
  else if (a === 'sopClientToggleRev') { ctx.CL_REV_OPEN = !ctx.CL_REV_OPEN; render(); }
  else if (a === 'sopClientSubmitRev') {
    const ta = document.getElementById('sopRevNote'), note = ta ? ta.value.trim() : '';
    if (!note) { pushStack(L('Catatan Kosong','Empty Note'), L('Tuliskan detail revisi minor terlebih dahulu.','Please enter your revision details first.'), 'wn'); return; }
    sopClientAction(v, 'submit_revision', { note });
  }
  else if (a === 'sopClientApprove') { sopClientAction(v, 'approve_final'); }
  else if (a === 'openClientDrive') {
    const b = ctx.S.bookings.find(x => x.id === v);
    const u = Validate.url((b && b.sop && b.sop.link_gdrive_utama) || (b && b.dlUrl) || (getClientCtrl().deliveryUrl) || '');
    if (u) window.open(u, '_blank', 'noopener,noreferrer');
    else pushStack(L('Link Belum Tersedia','Link Not Ready'), L('Silakan hubungi studio.','Please contact studio.'), 'wn');
  }
  else if (a === 'submitClientWa4') {
    const inp = $('#slCliWa4Inp');
    const digits = String((inp && inp.value) || '').replace(/[^0-9]/g, '').slice(-4);
    if (digits.length !== 4) { toast(L('Masukkan 4 digit angka terakhir nomor WhatsApp','Enter the last 4 digits of your WhatsApp number'), 'warn'); return; }
    try { if (ctx.ACTIVE_PID) sessionStorage.setItem('sl_wa4_' + ctx.ACTIVE_PID, digits); } catch (_) {}
    if (ctx.CloudAdapter && typeof ctx.CloudAdapter.pullPublicPortal === 'function') ctx.CloudAdapter.pullPublicPortal();
  }
  else if (a === 'refreshSessions') {
    const gasTarget = Validate.gasUrl(ctx.S.cfg && ctx.S.cfg.gasUrl);
    if (!gasTarget || !navigator.onLine) { toast(L('Cloud belum terhubung / offline','Cloud not linked / offline'), 'warn'); return; }
    if (window.__slActiveSessionsLoading) return;
    window.__slActiveSessionsLoading = true;
    window.__slActiveSessionsAttempted = true;
    window.__slLastSessionsFetchAt = Date.now();
    window.__slActiveSessionsError = '';
    setBtnBusy(btn, true, L('Memuat...','Loading...'));
    const _acS = new AbortController(), _tmS = setTimeout(() => _acS.abort(), 12000);
    fetch(gasTarget, {
      method: 'POST', signal: _acS.signal,
      body: JSON.stringify({ action: 'LIST_SESSIONS', role: ctx.S.roleMode, ownerPin: ctx.S.ownerPin, appToken: ctx.S.cfg.appToken || '', deviceId: (typeof getDeviceId === 'function' ? getDeviceId() : ''), deviceLabel: (typeof getDeviceLabel === 'function' ? getDeviceLabel() : '') })
    }).then(r => r.json()).then(j => {
      if (j && j.ok) { window.__slActiveSessions = Array.isArray(j.sessions) ? j.sessions : []; window.__slActiveSessionsError = ''; }
      else {
        window.__slActiveSessionsError = (j && j.message) || L('Gagal memuat sesi perangkat','Failed to load device sessions');
        toast(window.__slActiveSessionsError, 'er');
      }
    }).catch(() => {
      window.__slActiveSessionsError = L('Gagal menghubungi server','Failed to contact server');
      toast(window.__slActiveSessionsError, 'er');
    }).finally(() => {
      clearTimeout(_tmS);
      window.__slActiveSessionsLoading = false;
      setBtnBusy(btn, false);
      render();
    });
  }
  else if (a === 'revokeSession') {
    const gasTarget = Validate.gasUrl(ctx.S.cfg && ctx.S.cfg.gasUrl);
    if (!gasTarget || !navigator.onLine) { toast(L('Cloud belum terhubung / offline','Cloud not linked / offline'), 'warn'); return; }
    const curDev = (typeof getDeviceId === 'function' ? getDeviceId() : '');
    if (!v || (curDev && v === curDev)) {
      toast(L('Perangkat ini tidak bisa mencabut dirinya sendiri','This device cannot revoke itself'), 'warn');
      return;
    }
    const targetItem = Array.isArray(window.__slActiveSessions) ? window.__slActiveSessions.find(x => x && x.deviceId === v) : null;
    const targetLabel = (targetItem && targetItem.deviceLabel) ? targetItem.deviceLabel : v;
    showConfirm(
      L('Cabut Sesi Perangkat?','Revoke Device Session?'),
      L(`Perangkat "${targetLabel}" (${v}) akan dikeluarkan dari Cloud dan perlu terhubung ulang.`, `Device "${targetLabel}" (${v}) will be signed out from Cloud and must reconnect.`),
      () => {
        setBtnBusy(btn, true, L('Mencabut...','Revoking...'));
        const _acV = new AbortController(), _tmV = setTimeout(() => _acV.abort(), 12000);
        fetch(gasTarget, {
          method: 'POST', signal: _acV.signal,
          body: JSON.stringify({ action: 'REVOKE_SESSION', role: ctx.S.roleMode, ownerPin: ctx.S.ownerPin, appToken: ctx.S.cfg.appToken || '', targetDeviceId: v })
        }).then(r => r.json()).then(j => {
          if (j && j.ok) {
            if (Array.isArray(window.__slActiveSessions)) window.__slActiveSessions = window.__slActiveSessions.filter(x => x && x.deviceId !== v);
            pushStack(L('Sesi Dicabut','Session Revoked'), targetLabel, 'ok');
            render();
          } else toast((j && j.message) || L('Gagal mencabut sesi','Failed to revoke session'), 'er');
        }).catch(() => toast(L('Gagal menghubungi server','Failed to contact server'), 'er')).finally(() => {
          clearTimeout(_tmV);
          setBtnBusy(btn, false);
        });
      },
      L('Ya, Cabut','Yes, Revoke')
    );
  }
  else if (a === 'revokeOtherSessions') {
    const gasTarget = Validate.gasUrl(ctx.S.cfg && ctx.S.cfg.gasUrl);
    if (!gasTarget || !navigator.onLine) { toast(L('Cloud belum terhubung / offline','Cloud not linked / offline'), 'warn'); return; }
    const curDev = (typeof getDeviceId === 'function' ? getDeviceId() : '');
    if (!curDev) { toast(L('ID perangkat lokal tidak ditemukan','Local device ID not found'), 'warn'); return; }
    showConfirm(
      L('Keluar dari Semua Perangkat Lain?','Sign Out Other Devices?'),
      L('Semua perangkat lain selain perangkat ini akan dicabut sesi Cloud-nya dan harus terhubung ulang.', 'All other devices except this device will be signed out from Cloud and must reconnect.'),
      () => {
        setBtnBusy(btn, true, L('Memproses...','Signing out...'));
        const _acO = new AbortController(), _tmO = setTimeout(() => _acO.abort(), 12000);
        fetch(gasTarget, {
          method: 'POST', signal: _acO.signal,
          body: JSON.stringify({ action: 'REVOKE_OTHER_SESSIONS', role: ctx.S.roleMode, ownerPin: ctx.S.ownerPin, appToken: ctx.S.cfg.appToken || '', deviceId: curDev })
        }).then(r => r.json()).then(j => {
          if (j && j.ok) {
            if (Array.isArray(window.__slActiveSessions)) window.__slActiveSessions = window.__slActiveSessions.filter(x => x && x.deviceId === curDev);
            pushStack(L('Perangkat Lain Dikeluarkan','Other Devices Signed Out'), L(`${j.count || 0} sesi lain telah dicabut.`, `${j.count || 0} other session(s) revoked.`), 'ok');
            render();
          } else toast((j && j.message) || L('Gagal mengeluarkan perangkat lain','Failed to sign out other devices'), 'er');
        }).catch(() => toast(L('Gagal menghubungi server','Failed to contact server'), 'er')).finally(() => {
          clearTimeout(_tmO);
          setBtnBusy(btn, false);
        });
      },
      L('Ya, Keluarkan','Yes, Sign Out')
    );
  }
  else if (a === 'resetClientAccess') {
    const gasTarget = Validate.gasUrl(ctx.S.cfg && ctx.S.cfg.gasUrl);
    if (!gasTarget) { toast(L('Cloud belum terhubung','Cloud not linked'), 'warn'); return; }
    if (!navigator.onLine) { toast(L('Sedang offline','Currently offline'), 'warn'); return; }
    const _acR = new AbortController(), _tmR = setTimeout(() => _acR.abort(), 12000);
    fetch(gasTarget, {
      method: 'POST',
      signal: _acR.signal,
      body: JSON.stringify({ action: 'RESET_PROJECT_GUARDS', role: ctx.S.roleMode, ownerPin: ctx.S.ownerPin, appToken: ctx.S.cfg.appToken || '', projectId: v })
    }).then(r => r.json()).then(j => {
      if (j && j.ok) pushStack(L('Akses Perangkat Direset','Device Access Reset'), L('Slot perangkat Magic Link proyek ini telah dikosongkan.','Claimed device slots for this project link were cleared.'), 'ok');
      else toast((j && j.message) || L('Gagal mereset akses','Failed to reset access'), 'er');
    }).catch(() => toast(L('Gagal menghubungi server','Failed to contact server'), 'er')).finally(() => clearTimeout(_tmR));
  }
  else if (a === 'copyClientLink') {
    const base = (location.origin && location.origin !== 'null') ? (location.origin + location.pathname) : 'https://hellokhafproject-blip.github.io/smart-fg/';
    const b = ctx.S.bookings.find(x => x.id === v || x.client === v || x.title === v);
    const qGas = ctx.S.cfg.gasUrl ? `&gas=${encodeURIComponent(ctx.S.cfg.gasUrl)}` : '';
    if (b) {
      if (!b.accessKey) { b.accessKey = genAccessKey(); save('client_key'); }
      copyTextSafe(`${base}?role=client&pid=${encodeURIComponent(b.id)}&key=${encodeURIComponent(b.accessKey)}${qGas}`, L('Magic Link Klien Disalin (Tanpa Token Admin)','Client Magic Link Copied (Token-Free)'));
    } else {
      copyTextSafe(`${base}?role=client&client=${encodeURIComponent(v||'')}${qGas}`, L('Link Portal Klien Disalin','Client Portal Link Copied'));
    }
  }
  else if (a === 'copyBioLink') {
    const base = (location.origin && location.origin !== 'null') ? (location.origin + location.pathname) : 'https://hellokhafproject-blip.github.io/smart-fg/';
    const qGas = ctx.S.cfg.gasUrl ? `&gas=${encodeURIComponent(ctx.S.cfg.gasUrl)}` : '';
    copyTextSafe(`${base}?role=client${qGas}`, L('Link Bio Global Disalin (Aman untuk Publik)','Global Bio Link Copied (Public-Safe)'));
  }
  else if (a === 'previewClientPortal') {
    const base = (location.origin && location.origin !== 'null') ? (location.origin + location.pathname) : 'https://hellokhafproject-blip.github.io/smart-fg/';
    const qGas = ctx.S.cfg.gasUrl ? `&gas=${encodeURIComponent(ctx.S.cfg.gasUrl)}` : '';
    window.open(`${base}?role=client${qGas}`, '_blank', 'noopener,noreferrer');
  }
  else if (a === 'portalTab') {
    ctx.SUB_ANIM = true;
    ctx.PORTAL_TAB = ['controls', 'sop', 'gallery'].includes(v) ? v : 'controls';
    render();
  }
  else if (a === 'copyPairUrl') {
    const base = (location.origin && location.origin !== 'null') ? (location.origin + location.pathname) : 'https://hellokhafproject-blip.github.io/smart-fg/';
    copyTextSafe(`${base}?gas=${encodeURIComponent(ctx.S.cfg.gasUrl)}`, L('Link Pairing Perangkat Disalin (Tanpa Token di URL)','Device Pairing Link Copied (Token-Free URL)'));
  }
});

document.addEventListener('input', e => {
  if (e.target && ['md_inc','md_hr','md_cost','md_crew_fee','md_mode','md_crew','md_gear'].includes(e.target.id)) updateInspectNetPreview();
  if (e.target && e.target.id === 'jf_crew_name' && ctx.S.freelancerRates) { const r = ctx.S.freelancerRates[String(e.target.value||'').trim().toLowerCase()]; const cf = $('#jf_crew_fee'); if (r && cf && (!cf.value || cf.dataset.autoFilled==='1')) { cf.value = fmtNum(r.fee); cf.dataset.autoFilled='1'; patchCatatPreview(true); } }
  if (e.target && (e.target.id === 'sopSelTxt' || e.target.id === 'sopAddonTxt')) { e.target.dispatchEvent(new Event('change', { bubbles:true })); return; }
  const el = e.target, id = el.id;
  if (id && id.startsWith('cp_')) ctx.CATPKG_DIRTY = true;
  if (el.hasAttribute && el.hasAttribute('required')) {
    const empty = !String(el.value || '').trim();
    el.classList.toggle('inp-err', empty);
    let em = el.parentElement && el.parentElement.querySelector('.err-msg');
    if (empty) {
      if (!em && el.parentElement) { em = document.createElement('small'); em.className = 'err-msg'; em.textContent = L('Kolom ini wajib diisi','This field is required'); el.parentElement.appendChild(em); }
    } else if (em) em.remove();
  }
  if (el.classList.contains('rp-inp')) { const digits = String(el.value||'').replace(/[^0-9]/g,''); const raw = parseRp(el.value); el.value = !digits ? (el.closest('#jobForm') ? '' : '0') : (raw ? fmtNum(raw) : '0'); }
  if (el.closest('#jobForm')) { patchCatatPreview(true); return; }
  if (id === 'topSearch') { ctx.LOG_FILTER.q = el.value; ctx.LOG_FILTER.page = 1; ctx.LOG_FILTER.limit = 0; renderGlobalSearchPop(el.value); if (ctx.V==='log') { const vEl=$('#view'); if(vEl) vEl.innerHTML=renderLogView(); } return; }
  if (id === 'logQ') { ctx.LOG_FILTER.q = el.value; ctx.LOG_FILTER.page = 1; ctx.LOG_FILTER.limit = 0; const pos = el.selectionStart; if (ctx.V==='log') { render(); const lq = $('#logQ'); if (lq) { lq.focus(); try{ lq.setSelectionRange(pos, pos); }catch(e){} } } return; }
  if (id === 'taskSearch') { ctx.TASK_Q = el.value; const pos = el.selectionStart; render(); const ts = $('#taskSearch'); if (ts) { ts.focus(); try { ts.setSelectionRange(pos, pos); } catch(ex){} } return; }
  if (id === 'catSearch') { ctx.CAT_Q = el.value; if (ctx.V==='catalog') { render(); const cs=$('#catSearch'); if(cs){ cs.focus(); cs.setSelectionRange(cs.value.length, cs.value.length); } } return; }
  if (id === 'masterSearch') { ctx.MASTER_Q = el.value; if (ctx.V==='settings'&&ctx.SET_TAB==='master') { render(); const ms=$('#masterSearch'); if(ms){ ms.focus(); ms.setSelectionRange(ms.value.length, ms.value.length); } } return; }
  if (id === 'helpSearch') { ctx.HELP_Q = el.value; if (ctx.V==='help') { const vEl=$('#view'); if(vEl) vEl.innerHTML=renderHelp(); const hs=$('#helpSearch'); if(hs){ hs.focus(); hs.setSelectionRange(hs.value.length, hs.value.length); } } return; }
  if (id === 'ownerPinInp') { el.value = el.value.replace(/[^0-9]/g,'').slice(0,6); const hint = $('#pinLenHint'); if (hint) { const len = el.value.length; if (len > 0 && len < 4) { hint.hidden = false; hint.textContent = L(`Minimal 4 digit (kurang ${4 - len} digit lagi)`, `Minimum 4 digits (${4 - len} more needed)`); } else { hint.hidden = true; hint.textContent = ''; } } return; }
  if (id === 'pinCheckInp') { el.value = el.value.replace(/[^0-9]/g,'').slice(0,6); return; }
  if (id && (id.startsWith('cj_') || id.startsWith('cjo_') || id.startsWith('cjd_'))) {
    ctx.C_JOB.title=$('#cj_title').value; ctx.C_JOB.svc=$('#cj_svc').value; ctx.C_JOB.client=$('#cj_cli').value;
    const _rpOrEmpty = el => (el && el.value.trim()!=='') ? parseRp(el.value) : '';
    const _numOrEmpty = el => (el && el.value.trim()!=='') ? (+el.value||0) : '';
    ctx.C_JOB.diffOverride=$('#cj_diff').value; ctx.C_JOB.planPrice=_rpOrEmpty($('#cj_plan')); ctx.C_JOB.rentId=$('#cj_rent').value; ctx.C_JOB.rentDays=_numOrEmpty($('#cj_rdays')); if($('#cj_simPct')) ctx.C_JOB.simPct=Math.max(1,Math.min(90,+$('#cj_simPct').value||30));
    ['adm','surv','trip','shoot','raw','fin','editMin','revPct','deliv'].forEach(k=>{ if($(`#cjo_${k}`)) ctx.C_JOB.ov[k]=$(`#cjo_${k}`).value; });
    if ($('#cjd_km')) { ctx.C_JOB.dc.useStd=$('#cjd_useStd').checked; ctx.C_JOB.dc.km=_numOrEmpty($('#cjd_km')); ctx.C_JOB.dc.tol=_rpOrEmpty($('#cjd_tol')); ctx.C_JOB.dc.meal=_rpOrEmpty($('#cjd_meal')); ctx.C_JOB.dc.assistHr=_numOrEmpty($('#cjd_assistHr')); ctx.C_JOB.dc.studio=_rpOrEmpty($('#cjd_studio')); ctx.C_JOB.dc.prop=_rpOrEmpty($('#cjd_prop')); ctx.C_JOB.dc.print=_rpOrEmpty($('#cjd_print')); ctx.C_JOB.dc.printPt=$('#cjd_printPt').value==='1'; ctx.C_JOB.dc.vendor=_rpOrEmpty($('#cjd_vendor')); ctx.C_JOB.dc.vendorPt=$('#cjd_vendorPt').value==='1'; }
    for (let i=0;i<5;i++) if($(`#cj_mod${i}`)) ctx.C_JOB.mods[i]={id:$(`#cj_mod${i}`).value,qty:+$(`#cj_mq${i}`).value||1};
    patchCalcResult();
  } else if (id && (id.startsWith('cf_') || id.startsWith('cfo_'))) {
    const _rpOrEmpty = el => (el && el.value.trim()!=='') ? parseRp(el.value) : '';
    const _numOrEmpty = el => (el && el.value.trim()!=='') ? (+el.value||0) : '';
    ctx.C_FREE.title=$('#cf_title').value; ctx.C_FREE.role=$('#cf_role').value; ctx.C_FREE.offer=_rpOrEmpty($('#cf_offer')); ctx.C_FREE.meal=$('#cf_meal').value; ctx.C_FREE.jobsPerMonth=_numOrEmpty($('#cf_jpm')); ctx.C_FREE.strategic=$('#cf_strat').value; ctx.C_FREE.gearOwn=$('#cf_gearown').value;
    ['attend','trip','wait','edit','km'].forEach(k=>{ if($(`#cfo_${k}`)) ctx.C_FREE.ov[k]=$(`#cfo_${k}`).value; });
    if($('#cf_tol')) ctx.C_FREE.tol=_rpOrEmpty($('#cf_tol'));
    patchCalcResult();
  } else if (id && id.startsWith('cv_')) {
    const _rpOrEmpty = el => (el && el.value.trim()!=='') ? parseRp(el.value) : '';
    const _numOrEmpty = el => (el && el.value.trim()!=='') ? (+el.value||0) : '';
    ctx.C_VOL.title=$('#cv_title').value; ctx.C_VOL.svc=$('#cv_svc').value; ctx.C_VOL.client=$('#cv_cli').value; ctx.C_VOL.n=_numOrEmpty($('#cv_n')); ctx.C_VOL.availHours=_numOrEmpty($('#cv_av')); ctx.C_VOL.extraAssist=_numOrEmpty($('#cv_ast')); ctx.C_VOL.planPerPerson=_rpOrEmpty($('#cv_plan')); ctx.C_VOL.rentId=$('#cv_rent').value; ctx.C_VOL.rentDays=+$('#cv_rdays').value||1;
    patchCalcResult();
  } else if (id && id.startsWith('cb_')) {
    const _rpOrEmpty = el => (el && el.value.trim()!=='') ? parseRp(el.value) : '';
    ctx.C_BND = ctx.C_BND || { title:'', client:'', items:['','','',''], ohSavePct:20, transportSaveRp:'', discountPct:10 };
    if ($('#cb_title')) ctx.C_BND.title = $('#cb_title').value;
    if ($('#cb_cli')) ctx.C_BND.client = $('#cb_cli').value;
    ctx.C_BND.items = [0,1,2,3].map(i => ($('#cb_s'+i) ? $('#cb_s'+i).value : ''));
    if ($('#cb_ohsave')) ctx.C_BND.ohSavePct = $('#cb_ohsave').value !== '' ? (+$('#cb_ohsave').value || 0) : 20;
    if ($('#cb_disc')) ctx.C_BND.discountPct = $('#cb_disc').value !== '' ? (+$('#cb_disc').value || 0) : 0;
    if ($('#cb_trsave')) ctx.C_BND.transportSaveRp = _rpOrEmpty($('#cb_trsave'));
    patchCalcResult();
  } else if (el.dataset && el.dataset.invi) {
    const [i, k] = el.dataset.invi.split(':');
    if (ctx.INV.items[+i]) {
      ctx.INV.items[+i][k] = k === 'desc' ? el.value : (k === 'rate' ? parseRp(el.value) : Math.max(1, +el.value || 1));
      save('inv_edit'); patchInvPreview();
    }
  } else if (id && id.startsWith('inv_')) {
    const pfxEsc = String((ctx.S.cfg && ctx.S.cfg.invPrefix) || 'KP-').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (id === 'inv_date' && new RegExp('^' + (pfxEsc || 'KP-') + '\\d{6}$').test($('#inv_no').value)) $('#inv_no').value = kpFromDate($('#inv_date').value);
    ctx.INV.no=$('#inv_no').value; ctx.INV.date=$('#inv_date').value; ctx.INV.due=$('#inv_due').value; ctx.INV.clientName=$('#inv_cn').value; ctx.INV.clientWa=$('#inv_cwa').value; ctx.INV.clientIg=$('#inv_cig').value; if($('#inv_caddr')) ctx.INV.clientAddr=$('#inv_caddr').value; if($('#inv_disc')) ctx.INV.discount=parseRp($('#inv_disc').value); if($('#inv_dp')) ctx.INV.dp=parseRp($('#inv_dp').value); ctx.INV.quote=$('#inv_quote').value; save('inv_edit'); patchInvPreview();
  }
});

function handleImageUpload(file, maxW, cb, preserveAlpha=false) {
  if (!file) return;
  const allowed = ['image/png','image/jpeg','image/webp','image/jpg'];
  if (!file.type || !allowed.includes(file.type.toLowerCase())) {
    pushStack(L('Format File Tidak Didukung','Unsupported File Format'), L('Gunakan gambar PNG, JPG, atau WEBP (bukan SVG/dokumen).','Use PNG, JPG, or WEBP images (no SVG/documents).'), 'er');
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    pushStack(L('File Terlalu Besar','File Too Large'), L('Maksimal ukuran file 8 MB.','Maximum file size is 8 MB.'), 'er');
    return;
  }
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const sc = Math.min(1, maxW / img.width), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const isAlphaSrc = preserveAlpha && (file.type === 'image/png' || file.type === 'image/webp');
      let out = isAlphaSrc ? c.toDataURL('image/png') : '';
      if (!out || out.length > 140000) {
        let q = 0.78; out = c.toDataURL('image/jpeg', q);
        while (out.length > 140000 && q > 0.35) { q -= 0.12; out = c.toDataURL('image/jpeg', q); }
      }
      if (out.length > 180000) pushStack(L('Gambar Terlalu Besar','Image Too Large'), L('Gunakan gambar lebih kecil agar penyimpanan hemat.','Use a smaller image to save storage.'), 'warn');
      cb(out);
    };
    img.onerror = () => pushStack(L('Gagal Membaca Gambar','Failed to Read Image'),'','er');
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

document.addEventListener('change', e => {
  if (e.target && e.target.id === 'md_mode') { const dl = $('#md_svc_list'); if (dl) dl.innerHTML = getSvcsForMode(e.target.value).map(s=>`<option value="${esc(s)}">`).join(''); }
  if (e.target && ['md_mode','md_crew','md_gear','md_crew_fee'].includes(e.target.id)) updateInspectNetPreview();
  const el = e.target, d = el.dataset;
  if (el.id==='uploadHeroImg') { withLoader(L('Memproses latar hero...','Processing hero background...'), ()=>handleImageUpload(el.files[0],1200,u=>{ctx.S.cfg.heroImg=u;save('theme_update');render();pushStack(L('Latar Hero Diperbarui','Hero Background Updated'),'','ok');})); return; }
  if (d && d.pfFile !== undefined && el.files && el.files[0]) {
    const idxPf = +d.pfFile;
    if (ctx.S.portfolio && ctx.S.portfolio[idxPf]) {
      withLoader(L('Mengompresi foto portofolio...','Compressing portfolio photo...'), () => handleImageUpload(el.files[0], 960, u => {
        ctx.S.portfolio[idxPf].img = u;
        save('client_ctrl'); render();
        pushStack(L('Foto Portofolio Diperbarui','Portfolio Photo Updated'), ctx.S.portfolio[idxPf].title || '', 'ok');
      }));
    }
    el.value = ''; return;
  }
  if ((el.id === 'pf_new_file' || el.id === 'pf_new_file_btn') && el.files && el.files[0]) {
    withLoader(L('Mengompresi foto baru...','Compressing new photo...'), () => handleImageUpload(el.files[0], 960, u => {
      const inp = $('#pf_img'); if (inp) inp.value = u;
      const pv = $('#pf_new_prev');
      if (pv) {
        const oldImg = pv.querySelector('img'); if (oldImg) oldImg.remove();
        const emp = pv.querySelector('.pf-thumb-empty'); if (emp) emp.style.display = 'none';
        const im = document.createElement('img'); im.src = u; im.alt = 'Preview'; pv.prepend(im);
      }
      pushStack(L('Foto Siap Ditambahkan','Photo Ready to Add'), L('Klik Tambah untuk menyimpan slide.','Click Add to save slide.'), 'ok');
    }));
    el.value = ''; return;
  }
  if (el.id==='uploadBrandPresetLogo') {
    const f = el.files && el.files[0]; if (!f) return;
    if (f.size > 8 * 1024 * 1024) { pushStack(L('File Terlalu Besar','File Too Large'), 'Maks 8 MB', 'er'); return; }
    withLoader(L('Mengompresi logo brand...','Compressing brand logo...'), () => {
      const rd = new FileReader();
      rd.onload = ev => {
        const im = new Image();
        im.onload = () => {
          const maxDim = 256;
          const sc = Math.min(1, maxDim / Math.max(1, im.width, im.height));
          let w = Math.max(1, Math.round(im.width * sc)), h = Math.max(1, Math.round(im.height * sc));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(im, 0, 0, w, h);
          let out = cv.toDataURL('image/png');
          if (out.length > 48000) {
            const sc2 = Math.min(1, 192 / Math.max(1, w, h));
            cv.width = Math.max(1, Math.round(w * sc2)); cv.height = Math.max(1, Math.round(h * sc2));
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            out = cv.toDataURL('image/webp', 0.85);
            if (!out.startsWith('data:image/webp') || out.length > 48000) {
              let q = 0.82; out = cv.toDataURL('image/webp', q);
              while (out.length > 48000 && q > 0.4) { q -= 0.14; out = cv.toDataURL('image/webp', q); }
              if (!out.startsWith('data:image/webp')) out = cv.toDataURL('image/jpeg', 0.8);
            }
          }
          const b = getBrand(); b.mode = 'upload'; b.customDataUrl = out;
          syncBrandMirrors(); syncLaunchScreenVisuals(); save('theme_update'); render();
          pushStack(L('Logo Brand Diperbarui','Brand Logo Updated'), `${Math.round(out.length*0.75/1024)} KB`, 'ok');
        };
        im.onerror = () => pushStack(L('Gagal Membaca Logo','Failed to Read Logo'),'','er');
        im.src = ev.target.result;
      };
      rd.readAsDataURL(f);
    });
    return;
  }
  if (el.id==='ownerPinInp') {
    const val = el.value.replace(/[^0-9]/g,'').slice(0,6); el.value = val;
    if (val && val.length < 4) { pushStack(L('PIN Terlalu Pendek','PIN Too Short'), L('Gunakan 4–6 digit angka atau kosongkan.','Use 4–6 digits or leave empty.'), 'warn'); return; }
    ctx.S.ownerPin = val; ctx.S.ownerPinHash = val ? hashPin(val) : ''; save('profile_update'); render();
    pushStack(val ? L('PIN Owner Diaktifkan','Owner PIN Enabled') : L('PIN Owner Dinonaktifkan','Owner PIN Disabled'), '', 'ok');
    return;
  }
  if (el.id==='importJsonFile') {
    const f = el.files && el.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { pushStack(L('File Terlalu Besar','File Too Large'), 'Maks 5 MB', 'er'); return; }
    const rd = new FileReader();
    rd.onload = ev => {
      try {
        const p = JSON.parse(ev.target.result);
        if (!Validate.schema(p)) return pushStack(L('Struktur JSON Tidak Valid','Invalid Backup Schema'),'','er');
        ctx.S = Object.assign(defaultState(), p); save('import_json_file'); render();
        pushStack(L('Backup .JSON Berhasil Dimuat','JSON Backup Loaded'), f.name, 'ok');
      } catch (err) { pushStack(L('Gagal Membaca File .JSON','Invalid JSON File'), err.message, 'er'); }
    };
    rd.readAsText(f);
    return;
  }
  if (el.id==='invFromJob') { const j=ctx.S.jobs.find(x=>x.id===el.value); if(j){ctx.INV.clientName=j.client||'';ctx.INV.items=[{desc:j.title+' ('+j.svc+')',qty:1,rate:+j.income||0}];save('inv_edit');render();} return; }
  if (el.id==='umkPresetSel') { if(el.value!=='custom'){ctx.S.cfg.umk=+el.value;const rg=UMK_REGIONS.find(r=>r.umk===ctx.S.cfg.umk);if(rg)ctx.S.cfg.wilayah=rg.name;save('edit_umk');render();} return; }
  if (el.id==='feePresetSel') { if(el.value!=='custom'){ctx.S.cfg.feePayment=+el.value;save('edit_fee');render();} return; }
  if (el.id==='sumStart') { ctx.SUM_START=el.value; render(); return; }
  if (el.id==='sumEnd') { ctx.SUM_END=el.value; render(); return; }
  if (el.id==='catSortSel') { ctx.SUB_ANIM=true; ctx.CAT_SORT=el.value; render(); return; }
  if (el.id === 'sopSelTxt' || el.id === 'sopSelAck') {
    const box = document.querySelector('.sop-box[data-min]');
    if (box) {
      const minQ = +box.dataset.min || 0, maxQ = +box.dataset.max || 0, isLate = box.dataset.late === '1';
      const cnt = parsePhotoNames((document.getElementById('sopSelTxt')||{}).value).length;
      const ack = !isLate || !!(document.getElementById('sopSelAck')||{}).checked;
      const stat = document.getElementById('sopSelStat'), btn = document.getElementById('sopSelBtn');
      const ok = cnt >= minQ && cnt <= maxQ && ack;
      if (stat) { stat.textContent = `${cnt} / ${minQ}–${maxQ}`; stat.className = 'bdg ' + (cnt >= minQ && cnt <= maxQ ? 's-ok' : 's-wn'); }
      if (btn) btn.disabled = !ok;
    }
    return;
  }
  if (el.id === 'sopAddonTxt') {
    const box = document.querySelector('.sop-box[data-addon-max]');
    if (box) {
      const maxA = +box.dataset.addonMax || 0, cnt = parsePhotoNames(el.value).length;
      const stat = document.getElementById('sopAddonStat'), btn = document.getElementById('sopAddonBtn');
      if (stat) { stat.textContent = `${cnt} / ${maxA}`; stat.className = 'bdg ' + (cnt > 0 && cnt <= maxA ? 's-ok' : 's-wn'); }
      if (btn) btn.disabled = !(cnt > 0 && cnt <= maxA);
    }
    return;
  }
  if (d.sopId && d.sopField) {
    const b = ctx.S.bookings.find(x => x.id === d.sopId);
    if (b) {
      const s = ensureSop(b);
      if (['kuota_min','kuota_max','kuota_addon_edit','custom_edit_days','custom_keep_days','harga_addon_foto'].includes(d.sopField)) {
        s[d.sopField] = Math.max(0, parseInt(el.value || '0', 10) || 0);
      } else {
        s[d.sopField] = el.value;
        if (d.sopField === 'tipe_alur') s.mode_seleksi = el.value === 'NO_SELECTION' ? 'NO_SELECTION' : 'CLIENT_SELECT';
      }
      save('sop_param');
      if (d.sopField === 'tipe_alur') render();
    }
    return;
  }
  if (el.id==='cc_bk_sel') { ctx.CC_BOOK_ID = el.value; render(); return; }
  if (el.id==='cc_bk_paid') { const bk = ctx.S.bookings.find(b=>b.id===ctx.CC_BOOK_ID); if(bk){ bk.paid = el.checked; save('client_ctrl'); } return; }
  if (el.id==='cc_stage') {
    const bk = ctx.CC_BOOK_ID!=='global' ? ctx.S.bookings.find(b=>b.id===ctx.CC_BOOK_ID) : null;
    if (bk) bk.stage = +el.value||2; else ctx.S.cfg.clientCtrl = Object.assign(getClientCtrl(), { sessionStage: +el.value||2 });
    save('client_ctrl'); return;
  }
  if (el.id==='cc_lock') {
    const bk = ctx.CC_BOOK_ID!=='global' ? ctx.S.bookings.find(b=>b.id===ctx.CC_BOOK_ID) : null;
    if (bk) bk.lockDl = el.value; else ctx.S.cfg.clientCtrl = Object.assign(getClientCtrl(), { lockDownload: el.value });
    save('client_ctrl'); return;
  }
  if (el.id==='cc_dlurl') {
    const raw = (el.value||'').trim();
    if (raw && !Validate.url(raw)) { pushStack(L('URL Tidak Valid','Invalid URL'),L('Gunakan https:// atau kosongkan.','Use https:// or leave empty.'),'er'); el.value=''; return; }
    const bk = ctx.CC_BOOK_ID!=='global' ? ctx.S.bookings.find(b=>b.id===ctx.CC_BOOK_ID) : null;
    if (bk) bk.dlUrl = raw; else ctx.S.cfg.clientCtrl = Object.assign(getClientCtrl(), { deliveryUrl: raw });
    save('client_ctrl'); return;
  }
  if (el.id === 'cc_max_dev') { ctx.S.cfg.clientCtrl = Object.assign(getClientCtrl(), { maxClientDevices: Number(el.value) }); save('client_ctrl'); return; }
  if (d.ccChk) { ctx.S.cfg.clientCtrl = Object.assign(getClientCtrl(), { [d.ccChk]: el.checked }); save('client_ctrl'); return; }
  if (el.id==='jf_mode') { syncCatatModeUI(); return; }
  if (el.id==='jf_has_crew' || (el.closest && el.closest('#jobForm') && el.name==='hasCrew')) { syncCatatCrewBox(); patchCatatPreview(false); return; }
  if (el.id==='jf_crew_role' || el.id==='jf_gear_own' || (el.closest && el.closest('#jobForm') && el.name==='gearOwn')) {
    const f = $('#jobForm'), fd = f ? Object.fromEntries(new FormData(f)) : {};
    if (fd.hasCrew === '1') { const cf = $('#jf_crew_fee'); if (cf) cf.value = fmtNum(calcCrewEstimate(fd.crewRole, fd.gearOwn)); }
    patchCatatPreview(false); return;
  }
  if (el.closest && el.closest('#jobForm') && (el.name==='gearOwn'||el.name==='includeEdit'||el.name==='hasCrew'||el.name==='includePrint')) { patchCatatPreview(false); return; }
  if (el.id==='setThemeSel') { switchThemeSmooth(el.value); return; }
  else if (el.id==='logType') { ctx.LOG_FILTER.type=el.value; ctx.LOG_FILTER.page=1; ctx.LOG_FILTER.limit=0; render(); }
  else if (el.id==='logStatus') { ctx.LOG_FILTER.status=el.value; ctx.LOG_FILTER.page=1; ctx.LOG_FILTER.limit=0; render(); }
  else if (d.tkdone) { const tk=ctx.S.tasks.find(x=>x.id===d.tkdone); if(tk){tk.done=el.checked;save('task_toggle');render();} }
  else if (d.sflt) { ctx.SCHED_FILTER[d.sflt]=el.checked; render(); }
  else if (d.invi) { const [i,k]=d.invi.split(':'); if (ctx.INV.items[+i]) { ctx.INV.items[+i][k]=k==='desc'?el.value:(k==='rate'?parseRp(el.value):Math.max(1,+el.value||1)); save('inv_edit'); patchInvPreview(); } }
  else if (d.vnd) { ctx.S.vendor[d.vnd]=el.value; save('profile_update'); if(ctx.V==='settings'&&ctx.SET_TAB==='profile') render(); }
  else if (d.cfgRp) { ctx.S.cfg[d.cfgRp]=Math.max(0,parseRp(el.value)); save('cfg_update'); render(); }
  else if (d.cfgChk) { ctx.S.cfg[d.cfgChk]=el.checked?'1':''; save('cfg_update'); render(); }
  else if (d.cfgChkBool) { ctx.S.cfg[d.cfgChkBool]=el.checked; save('cfg_update'); const card=el.closest('.sl-tog-card'); const col=card&&card.querySelector(':scope > .sl-collapse'); if(card&&col){ card.classList.toggle('is-active',!!el.checked); col.classList.toggle('is-open',!!el.checked); col.querySelectorAll('input,select').forEach(x=>{x.disabled=!el.checked;}); } else { render(); } }
  else if (d.brand) { const b = getBrand(); b[d.brand] = el.value; syncBrandMirrors(); syncLaunchScreenVisuals(); save('theme_update'); const pt = $('#brandPrevTitle'), ps = $('#brandPrevSub'); if (pt) pt.textContent = b.title || 'SMART FG'; if (ps) ps.textContent = b.subtitle || 'by KHAF PROJECT'; }
  else if (d.pf) { const [k,i]=d.pf.split(':'); if(ctx.S.portfolio && ctx.S.portfolio[+i]){ let val=el.value; if(k==='img'){ val=val.trim(); if(val && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(val) && !Validate.url(val)){ pushStack(L('URL Foto Tidak Valid','Invalid Photo URL'),L('Gunakan https:// atau tombol Upload.','Use https:// or Upload button.'),'er'); el.value=ctx.S.portfolio[+i].img && !/^data:image\//i.test(ctx.S.portfolio[+i].img) ? ctx.S.portfolio[+i].img : ''; return; } val=val.replace(/["'()\\]/g,''); } ctx.S.portfolio[+i][k]=val; save('client_ctrl'); if(k==='img') render(); } }
  else if (d.flr) { if(ctx.S.freelancerRates && ctx.S.freelancerRates[d.flr]){ ctx.S.freelancerRates[d.flr].fee=Math.max(0,parseRp(el.value)); ctx.S.freelancerRates[d.flr].updatedAt=Date.now(); save('edit_fl_rate'); } }
  else if (d.cfg) { let nv = el.type==='checkbox'?el.checked:(el.type==='number'&&el.value!==''?+el.value:el.value); if(d.cfg==='goalJobs') nv=Math.max(1,Math.round(+nv||1)); if(d.cfg==='hariKerja') nv=Math.min(31,Math.max(1,Math.round(+nv||22))); if(d.cfg==='jamHari') nv=Math.min(24,Math.max(1,+nv||8)); if(d.cfg==='detikCulling') nv=Math.max(0,+nv||0); if(d.cfg==='kontingensi'||d.cfg==='handlingPassThrough') nv=Math.min(1,Math.max(0,+nv||0)); if(d.cfg==='freelancePremiumMult') nv=Math.min(5,Math.max(1,+nv||1.25)); if(d.cfg==='maxRevision') nv=Math.min(20,Math.max(0,Math.round(+nv||0))); if(d.cfg==='defaultDpPct') nv=Math.min(100,Math.max(0,Math.round(+nv||0))); if(d.cfg==='dueDays') nv=Math.min(90,Math.max(0,Math.round(+nv||0))); if(d.cfg==='trashAutoPurgeDays') nv=Math.min(365,Math.max(7,Math.round(+nv||60))); if(d.cfg==='autoLockMin') nv=Math.min(240,Math.max(0,Math.round(+nv||0))); if(d.cfg==='studioDefaultDpi') nv=(+nv===150)?150:300; if(d.cfg==='studioDefaultBleedMm') nv=Math.min(15,Math.max(0,+nv||0)); if(d.cfg==='sortirLruLimit') nv=Math.min(500,Math.max(30,Math.round(+nv||120))); if(d.cfg==='sortirMaxFilesWarn') nv=Math.min(5000,Math.max(50,Math.round(+nv||300))); if(d.cfg==='backupReminderDays') nv=Math.min(90,Math.max(0,Math.round(+nv||0))); if(d.cfg==='aiTimeoutSec') nv=Math.min(60,Math.max(10,Math.round(+nv||25))); if(d.cfg==='workStartHour'||d.cfg==='workEndHour') nv=Math.min(23,Math.max(0,Math.round(+nv||0))); if(d.cfg==='clientSessionDays') nv=Math.min(365,Math.max(7,Math.round(+nv||60))); if(d.cfg==='sopKeepDays') nv=Math.min(365,Math.max(1,Math.round(+nv||14))); if(d.cfg==='invPrefix') nv=String(nv||'').trim().slice(0,12)||'KP-'; if(d.cfg==='heroImg'){ const raw=String(nv||'').trim(); if(raw&&!Validate.url(raw)){ pushStack(L('URL Gambar Tidak Valid','Invalid Image URL'),L('Gunakan URL diawali https:// atau http://','Use a URL starting with https:// or http://'),'er'); el.value=''; return; } nv=raw.replace(/["'()\\]/g,''); } ctx.S.cfg[d.cfg]=nv; save('cfg_update'); render(); }
  else if (d.tier) { ctx.S.cfg.tiers[d.tier]=+el.value||0; save('edit_tier'); render(); }
  else if (d.mkl) { const [k,i]=d.mkl.split(':'); const oldN=ctx.S.katalogLayanan[+i].name; ctx.S.katalogLayanan[+i][k]=k==='category'?normCat(el.value):(k==='name'||k==='deliverables'||k==='diff')?el.value.trim():Math.max(0,+el.value||0); if(k==='name'&&oldN!==el.value.trim()){ ctx.S.templates.forEach(tp=>{if(tp.svc===oldN)tp.svc=el.value.trim();}); if(ctx.C_JOB.svc===oldN)ctx.C_JOB.svc=el.value.trim(); } save('edit_kl'); if(ctx.V==='settings')render(); }
  else if (d.mklChk) { const [k,i]=d.mklChk.split(':'); ctx.S.katalogLayanan[+i][k]=el.checked; save('edit_kl_chk'); if(ctx.V==='settings')render(); }
  else if (d.mklRp) { const [k,i]=d.mklRp.split(':'); ctx.S.katalogLayanan[+i][k]=parseRp(el.value); save('edit_kl_rp'); if(ctx.V==='catalog'||ctx.V==='settings')render(); }
  else if (d.mkv) { const [k,i]=d.mkv.split(':'); const oldN=ctx.S.katalogVolume[+i].name; ctx.S.katalogVolume[+i][k]=k==='name'?el.value.trim():Math.max(0,+el.value||0); if(k==='name'&&oldN!==el.value.trim()&&ctx.C_VOL.svc===oldN)ctx.C_VOL.svc=el.value.trim(); save('edit_kv'); }
  else if (d.mkvRp) { const [k,i]=d.mkvRp.split(':'); ctx.S.katalogVolume[+i][k]=parseRp(el.value); save('edit_kv_rp'); }
  else if (d.mkf) { const [k,i]=d.mkf.split(':'); const oldN=ctx.S.katalogFreelance[+i].name; ctx.S.katalogFreelance[+i][k]=(k==='name'||k==='gearOwn')?el.value.trim():Math.max(0,+el.value||0); if(k==='name'&&oldN!==el.value.trim()){ ctx.S.templates.forEach(tp=>{if(tp.svc===oldN)tp.svc=el.value.trim();}); if(ctx.C_FREE.role===oldN)ctx.C_FREE.role=el.value.trim(); } save('edit_kf'); }
  else if (d.mkfRp) { const [k,i]=d.mkfRp.split(':'); ctx.S.katalogFreelance[+i][k]=parseRp(el.value); save('edit_kf_rp'); }
  else if (d.mmod) { const [k,i]=d.mmod.split(':'); ctx.S.modifiers[+i][k]=(k==='name'||k==='type')?el.value:Math.max(0,+el.value||0); if(ctx.S.modifiers[+i].type==='%'&&ctx.S.modifiers[+i].val>2) pushStack(L('Perhatian Nilai %','Check % Value'),L('Isi desimal (0.15 = 15%)','Use decimal (0.15 = 15%)'),'warn'); save('edit_mod'); if(ctx.V==='settings')render(); }
  else if (d.mmodRp) { const [k,i]=d.mmodRp.split(':'); ctx.S.modifiers[+i][k]=parseRp(el.value); save('edit_mod_rp'); }
  else if (d.mtpl) { const [k,i]=d.mtpl.split(':'); ctx.S.templates[+i][k]=(k==='name'||k==='mode'||k==='svc')?el.value:+el.value||0; if(k==='mode'){ const ms=getSvcsForMode(el.value); if(ms.length && !ms.includes(ctx.S.templates[+i].svc)) ctx.S.templates[+i].svc=ms[0]; } save('edit_tpl'); if(k==='mode'&&ctx.V==='settings') render(); }
  else if (d.mtplRp) { const [k,i]=d.mtplRp.split(':'); ctx.S.templates[+i][k]=parseRp(el.value); save('edit_tpl_rp'); }
  else if (d.gact!==undefined) { if(ctx.S.gearOwned[+d.gact]){ctx.S.gearOwned[+d.gact].active=el.checked; save('gear_update'); render();} }
  else if (d.ohact!==undefined) { if(ctx.S.overhead[+d.ohact]){ctx.S.overhead[+d.ohact].active=el.checked; save('overhead_update'); render();} }
  else if (d.ohamt!==undefined) { if(ctx.S.overhead[+d.ohamt]){ctx.S.overhead[+d.ohamt].amount=Math.max(0,parseRp(el.value)); save('overhead_update'); render();} }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const subBtn = e.target.querySelector('button[type="submit"]');
  if (subBtn && subBtn.disabled) return;
  if (subBtn) { setBtnBusy(subBtn, true, L('Menyimpan...','Saving...')); setTimeout(()=>setBtnBusy(subBtn, false), 900); }
  if (e.target.id === 'aiForm') {
    const q = ($('#aiInp').value||'').trim(); if(!q)return;
    sendAiQuery(q); return;
  }
  const fd = Object.fromEntries(new FormData(e.target));
  const findConflict = (dt, tmStr, exId=null) => {
    if (typeof window !== 'undefined' && window.SmartLogCalc && typeof window.SmartLogCalc.findScheduleConflicts === 'function') {
      const fake = { id: '__new__', date: dt, time: tmStr || '09:00', status: 'Booked', delegated: false, durationMin: 120 };
      const list = (ctx.S.bookings || []).filter(b => b.id !== exId).concat([fake]);
      const res = window.SmartLogCalc.findScheduleConflicts(list, ctx.S.jobs || []);
      const hit = res.pairs.find(p => p.a.id === '__new__' || p.b.id === '__new__');
      return hit ? (hit.a.id === '__new__' ? hit.b : hit.a) : null;
    }
    const toMin = s => { const [h,m]=(s||'09:00').split(':').map(Number); return (h||0)*60+(m||0); };
    const tMin = toMin(tmStr);
    return ctx.S.bookings.find(b => b.id !== exId && !b.delegated && b.date === dt && b.status !== 'Batal' && Math.abs(toMin(b.time) - tMin) < 120);
  };
  if (e.target.id === 'jobForm') {
    fd.title = String(fd.title||'').trim();
    if (!fd.title) { pushStack(L('Nama Job Wajib Diisi','Job Title Required'), L('Masukkan nama job sebelum menyimpan.','Please enter a job title before saving.'), 'warn'); return; }
    fd.estCost=parseRp(fd.estCost); fd.cost=parseRp(fd.cost); fd.income=parseRp(fd.income);
    const isJfDel = fd.mode==='Mandiri' && (fd.hasCrew==='del_photo' || fd.hasCrew==='del_full'); const cf = isJfDel ? null : findConflict(fd.eventDate || localDateStr(), fd.time || '09:00');
    recordJob(fd); ctx.S.draft=null; ctx.CATAT_DIRTY=false; try{sessionStorage.removeItem('sl_autodraft_catat');}catch(ex){} save('job_save'); render();
    pushStack('Job, Jadwal & Tugas Disimpan', fd.title, 'ok');
    if (cf) pushStack(L('Peringatan Bentrok Jadwal','Schedule Conflict Warning'), `${cf.title} (${cf.date} · ${cf.time||'09:00'})`, 'warn', 6500);
  } else if (e.target.id === 'bookForm') {
    const commitBook = () => {
      if (ctx.EDIT_BOOKING_ID) {
        const idx = ctx.S.bookings.findIndex(x=>x.id===ctx.EDIT_BOOKING_ID);
        if (idx >= 0) ctx.S.bookings[idx] = { ...S.bookings[idx], title:fd.title, client:fd.client||'-', date:fd.date, time:fd.time, loc:fd.loc, status:fd.status||'Booked' };
        ctx.EDIT_BOOKING_ID = null; save('edit_booking'); render();
        pushStack(L('Jadwal Diperbarui','Schedule Updated'), fd.title, 'ok');
      } else {
        const bkId = uid(), bkStatus = fd.status || 'Booked';
        ctx.S.bookings.unshift({id:bkId,accessKey:genAccessKey(),title:fd.title,client:fd.client||'-',date:fd.date,time:fd.time,loc:(fd.loc||'').trim()||'-',status:bkStatus,sop:inferSopDefaults(fd.title,'')});
        let addedTasks = 0;
        if (bkStatus !== 'Batal' && bkStatus !== 'Selesai') {
          ctx.S.tasks.unshift(
            { id:uid(), bookingId:bkId, jobTitle:fd.title, title:L('Backup & Serah Terima File Liputan','Backup & Deliver Coverage Files'), due:fd.date, priority:'normal', pic:'', done:false },
            { id:uid(), bookingId:bkId, jobTitle:fd.title, title:L('Persiapan Gear & Cek Lokasi','Prep Gear & Confirm Venue'), due:addDaysStr(fd.date,-1), priority:'high', pic:'', done:false }
          );
          addedTasks = 2;
        }
        save('add_booking'); render();
        pushStack(L('Jadwal Disimpan','Schedule Saved'), addedTasks ? `${fd.title} (+${addedTasks} ${L('tugas otomatis','auto tasks')})` : fd.title, 'ok');
      }
    };
    const cf = findConflict(fd.date, fd.time, ctx.EDIT_BOOKING_ID);
    if (cf) showConfirm(L('Jadwal Bentrok Terdeteksi','Schedule Conflict Detected'), L(`Tanggal ${fd.date} berdekatan dengan "${cf.title}" (${cf.time||'09:00'}). Tetap simpan jadwal ini?`, `Date ${fd.date} overlaps with "${cf.title}" (${cf.time||'09:00'}). Save anyway?`), commitBook);
    else commitBook();
  } else if (e.target.id === 'taskForm') {
    if (ctx.EDIT_TASK_ID) {
      const idx = ctx.S.tasks.findIndex(x=>x.id===ctx.EDIT_TASK_ID);
      if (idx >= 0) ctx.S.tasks[idx] = { ...S.tasks[idx], title:fd.title, jobTitle:fd.jobTitle, due:fd.due, priority:fd.priority||'normal', pic:(fd.pic||'').trim() };
      ctx.EDIT_TASK_ID = null; save('edit_task'); render(); pushStack(L('Tugas Diperbarui','Task Updated'), fd.title, 'ok');
    } else {
      ctx.S.tasks.unshift({id:uid(),title:fd.title,jobTitle:fd.jobTitle,due:fd.due,priority:fd.priority||'normal',pic:(fd.pic||'').trim(),done:false}); save('add_task'); render();
    }
  }
});


/* v5.8.0: Live Client Photo Picker search & note input (inside init(ctx), no focus loss on notes) */
document.addEventListener('input', (ev) => {
  const el = ev.target;
  if (!el || !el.dataset) return;
  const _getDraft = global.getClientPickerDraft;
  if (el.dataset.cpkNote && el.dataset.cpkBid) {
    const b = ctx.S && ctx.S.bookings ? ctx.S.bookings.find(x => x.id === el.dataset.cpkBid) : null;
    if (b && typeof _getDraft === 'function') {
      const dr = _getDraft(b);
      const val = String(el.value || '').trim().slice(0, 120);
      if (val) dr.notes[el.dataset.cpkNote] = val;
      else delete dr.notes[el.dataset.cpkNote];
    }
    return;
  }
  if (el.id === 'cpkSearch' && el.dataset.cpkBid) {
    const b = ctx.S && ctx.S.bookings ? ctx.S.bookings.find(x => x.id === el.dataset.cpkBid) : null;
    if (b && typeof _getDraft === 'function') {
      const dr = _getDraft(b);
      dr.q = String(el.value || '');
      const qLow = dr.q.trim().toLowerCase();
      document.querySelectorAll('#cpkGrid .cpk-card').forEach(card => {
        const fn = String(card.getAttribute('data-cpk-card') || '').toLowerCase();
        card.style.display = (!qLow || fn.includes(qLow)) ? '' : 'none';
      });
    }
  }
});


  // Tahap P0 (v5.8.7): Relocated from saveAiConfig async closure so Boot Privacy Guard, Trash Auto-Purge & Idle Auto-Lock run on startup
  try {
    if (!window._slIdlePrivacyInit) {
      window._slIdlePrivacyInit = true;
      let _slLastAct = Date.now();
      const _slTouch = () => { _slLastAct = Date.now(); };
      ['pointerdown', 'keydown', 'touchstart'].forEach(evName => document.addEventListener(evName, _slTouch, { passive: true }));
      setTimeout(() => {
        try {
          if (ctx.S && ctx.S.cfg && ctx.S.cfg.defaultPrivacyBoot && !ctx.S.privacyMode && ctx.S.roleMode === 'owner') {
            ctx.S.privacyMode = true;
            if (typeof render === 'function') render();
          }
          const _purgeDays = Number(ctx.S && ctx.S.cfg && ctx.S.cfg.trashAutoPurgeDays) || 0;
          if (_purgeDays >= 7 && ctx.S && Array.isArray(ctx.S.trash) && ctx.S.trash.length) {
            const _cutoff = Date.now() - _purgeDays * 86400000;
            const _before = ctx.S.trash.length;
            ctx.S.trash = ctx.S.trash.filter(it => {
              const _ts = Number(it && (it.deletedAt || it.ts)) || Date.parse(it && (it.deletedAt || it.date) || '') || Date.now();
              return _ts >= _cutoff;
            });
            if (ctx.S.trash.length !== _before && typeof save === 'function') save('trash_autopurge');
          }
        } catch (_) {}
      }, 600);
      setInterval(() => {
        try {
          const mins = Number(ctx.S && ctx.S.cfg && ctx.S.cfg.autoLockMin) || 0;
          if (mins > 0 && ctx.S && ctx.S.roleMode === 'owner' && !ctx.S.privacyMode && (Date.now() - _slLastAct) > mins * 60000) {
            ctx.S.privacyMode = true;
            if (typeof render === 'function') render();
            if (typeof pushStack === 'function') pushStack(L('Mode Privasi Aktif Otomatis', 'Privacy Mode Auto-Enabled'), L(`Idle > ${mins} menit`, `Idle > ${mins} min`), 'warn');
          }
        } catch (_) {}
      }, 30000);
    }
  } catch (_) {}

    return {
      handleImageUpload
    };
  }

  global.SmartLogAppEvents = { init };
})(typeof window !== 'undefined' ? window : globalThis);

/* === v6.1.7 Client Portfolio Gallery — 2D Free Pointer Drag-and-Drop + FLIP === */
(function initPortfolioDrag2D() {
  if (typeof document === 'undefined' || window._slPfDragInit) return;
  window._slPfDragInit = true;
  let drag = null;

  function getDraggableCards(grid) {
    return Array.from(grid.querySelectorAll(':scope > .pf-card[data-pf-idx]:not(.pf-card-new)'));
  }

  function swapWithFlip(grid, dragged, targetCard) {
    const cards = getDraggableCards(grid);
    const fromIdx = cards.indexOf(dragged);
    const toIdx = cards.indexOf(targetCard);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return false;

    const first = new Map();
    cards.forEach(c => { if (c !== dragged) first.set(c, c.getBoundingClientRect()); });

    const newCard = grid.querySelector(':scope > .pf-card-new');
    if (fromIdx < toIdx) {
      const after = targetCard.nextElementSibling;
      grid.insertBefore(dragged, (after && after !== newCard) ? after : (newCard || null));
    } else {
      grid.insertBefore(dragged, targetCard);
    }

    const draggedNewRect = dragged.getBoundingClientRect();
    drag.baseLeft = draggedNewRect.left - drag.dx;
    drag.baseTop = draggedNewRect.top - drag.dy;

    cards.forEach(c => {
      if (c === dragged) return;
      const f = first.get(c);
      if (!f) return;
      const l = c.getBoundingClientRect();
      const ix = f.left - l.left;
      const iy = f.top - l.top;
      if (Math.abs(ix) < 0.5 && Math.abs(iy) < 0.5) return;
      c.style.transition = 'none';
      c.style.transform = `translate3d(${ix}px, ${iy}px, 0)`;
      void c.offsetWidth;
      c.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
      c.style.transform = 'translate3d(0, 0, 0)';
    });
    return true;
  }

  document.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest && e.target.closest('.pf-drag-handle');
    if (!handle) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    const card = handle.closest('.pf-card[data-pf-idx]');
    const grid = card && card.closest('.pf-grid');
    if (!card || !grid) return;
    const cards = getDraggableCards(grid);
    if (cards.length < 2) return;

    e.preventDefault();
    try { handle.setPointerCapture(e.pointerId); } catch (_) {}

    const rect = card.getBoundingClientRect();
    const gRect = grid.getBoundingClientRect();
    const initOrder = cards.map(c => Number(c.getAttribute('data-pf-idx')));

    drag = {
      pointerId: e.pointerId,
      handle,
      card,
      grid,
      startX: e.clientX,
      startY: e.clientY,
      baseLeft: rect.left,
      baseTop: rect.top,
      minX: gRect.left - 10,
      maxX: gRect.right + 10 - rect.width,
      minY: gRect.top - 10,
      maxY: gRect.bottom + 10 - rect.height,
      dx: 0,
      dy: 0,
      initOrder,
      moved: false
    };

    card.classList.add('is-dragging');
    grid.classList.add('is-pf-sorting');
    card.style.transition = 'box-shadow 180ms ease, border-color 180ms ease';
    card.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
  });

  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    e.preventDefault();

    const rawLeft = drag.baseLeft + (e.clientX - drag.startX);
    const rawTop = drag.baseTop + (e.clientY - drag.startY);
    const clampedLeft = Math.max(drag.minX, Math.min(drag.maxX, rawLeft));
    const clampedTop = Math.max(drag.minY, Math.min(drag.maxY, rawTop));

    drag.dx = clampedLeft - drag.baseLeft;
    drag.dy = clampedTop - drag.baseTop;
    drag.card.style.transform = `translate3d(${drag.dx.toFixed(1)}px, ${drag.dy.toFixed(1)}px, 0) scale(1.02)`;

    const cRect = drag.card.getBoundingClientRect();
    const cx = cRect.left + cRect.width / 2;
    const cy = cRect.top + cRect.height / 2;

    const cards = getDraggableCards(drag.grid);
    let bestCard = null;
    let bestDist = Infinity;
    cards.forEach(other => {
      if (other === drag.card) return;
      const oRect = other.getBoundingClientRect();
      const ox = oRect.left + oRect.width / 2;
      const oy = oRect.top + oRect.height / 2;
      const dist = Math.hypot(cx - ox, cy - oy);
      const hitThreshold = Math.min(oRect.width, oRect.height) * 0.62;
      if (dist < hitThreshold && dist < bestDist) {
        bestDist = dist;
        bestCard = other;
      }
    });

    if (bestCard) {
      if (swapWithFlip(drag.grid, drag.card, bestCard)) {
        drag.moved = true;
        drag.startX = e.clientX - drag.dx;
        drag.startY = e.clientY - drag.dy;
      }
    }
  }, { passive: false });

  function finishDrag(e) {
    if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.pointerId)) return;
    const d = drag;
    drag = null;
    try { d.handle.releasePointerCapture(d.pointerId); } catch (_) {}

    const card = d.card;
    const grid = d.grid;
    const finalOrder = getDraggableCards(grid).map(c => Number(c.getAttribute('data-pf-idx')));
    const changed = d.moved && finalOrder.some((val, i) => val !== d.initOrder[i]);

    card.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease, border-color 200ms ease';
    card.style.transform = 'translate3d(0, 0, 0) scale(1)';

    setTimeout(() => {
      card.classList.remove('is-dragging');
      grid.classList.remove('is-pf-sorting');
      getDraggableCards(grid).forEach(c => {
        c.style.transition = '';
        c.style.transform = '';
      });
      if (changed && Array.isArray(ctx.S.portfolio)) {
        ctx.S.portfolio = finalOrder.map(i => ctx.S.portfolio[i]).filter(Boolean);
        save('client_ctrl');
        render();
        pushStack(L('Urutan Galeri Diperbarui','Gallery Order Updated'), L('Tersinkron ke carousel portal klien.','Synced to the client portal carousel.'), 'ok');
      }
    }, 225);
  }

  document.addEventListener('pointerup', finishDrag);
  document.addEventListener('pointercancel', finishDrag);
})();
