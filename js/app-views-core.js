/* Smart FG V2 — Core Shell, SOP Engine & Primary Route Views (v4.5.5) */
(function (global) {
  'use strict';

  function init(ctx) {
    const {
      $, ic, L, t, tStatus, rp, hp, pct, esc, fmtNum, fmtInp, fmtInvDate, parseRp,
      localDateStr, normCat, emptyState, getBrand, renderBrandBadgeHtml, HERO_GRADS,
      STD_CATS, Validate, getDeviceProf, getSystemAlertsAndSOPs, getSetupMetrics,
      computeMandiri, computeFreelance, computeVolume, computeBundling, calcCrewEstimate,
      computeJobOhShare, getSvcsForMode, getFreelanceBenchmark, calcInvTotals,
      syncMobileIslandState, CloudAdapter, pushStack, logDiag, save, saveCalcSim,
      render, enhanceCustomSelects, refreshCustomSelect, renderPricelistCanvas,
      canvasesToPdfDownload, canvasToPdfDownload, isGuest, isClient, isBioGlobal,
      isFeatOn, safeVal
    } = ctx;

function buildNavItemsHtml() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const nav = (v, icon, label, badge='') => `<button class="ni ${V===v?'on':''}" data-a="go" data-v="${v}" title="${label}">${ic(icon)}<span>${label}</span>${badge}</button>`;
  const gMode = isGuest(), alertsCount = gMode ? 0 : (getSystemAlertsAndSOPs().length + S.notifs.filter(n=>!n.read).length);
  const openTasks = S.tasks.filter(tk => !tk.done).length;
  const ops = [
    nav('home','home',t('navOverview')),
    (!gMode && isFeatOn('showCatat')) ? nav('catat','plus',t('navCatat')) : '',
    (!gMode && isFeatOn('showLog')) ? nav('log','list',t('navLog')) : '',
    (!gMode && isFeatOn('showSum')) ? nav('sum','chart',t('navSum')) : ''
  ].filter(Boolean);
  const sales = [
    (!gMode && isFeatOn('showCalc')) ? nav('calc','calc',t('navCalc')) : '',
    isFeatOn('showCatalog') ? nav('catalog','tag',t('navCatalog')) : '',
    isFeatOn('showInv') ? nav('inv','file',t('navInv')) : ''
  ].filter(Boolean);
  const clients = [
    isFeatOn('showSched') ? nav('sched','cal',t('navSched')) : '',
    (!isClient() && isFeatOn('showTasks')) ? nav('tasks','tasks',t('navTasks'), openTasks?`<span class="dot">${openTasks}</span>`:'') : '',
    (!gMode && isFeatOn('showPortal')) ? nav('portal','eye',t('navPortal')) : ''
  ].filter(Boolean);
  const creative = [
    !gMode ? `<a class="ni" href="./sortir/" style="text-decoration:none" onclick="return goSortirSmooth(event)" title="${L('Sortir Foto Cerdas','Smart Photo Culling')}">${ic('cam')}<span>${L('Sortir Foto','Photo Culling')}</span></a>` : '',
    !gMode ? `<a class="ni" href="./studio/" style="text-decoration:none" onclick="return goStudioSmooth(event)" title="${L('Studio Magazine & Carousel','Magazine & Carousel Studio')}">${ic('grid')}<span>${L('Studio Layout','Studio Layout')}</span></a>` : '',
    (!gMode && isFeatOn('showAi')) ? nav('ai','bot',t('navAi')) : ''
  ].filter(Boolean);
  const sys = [
    (!gMode && isFeatOn('showNotif')) ? nav('notif','bell',t('navNotif'), alertsCount?`<span class="dot">${alertsCount}</span>`:'') : '',
    isFeatOn('showHelp') ? nav('help','help',t('navHelp')) : ''
  ].filter(Boolean);
  const grp = (cls, label, items) => items.length ? `<div class="side-grp ${cls}"><div class="lbl">${label}</div>${items.join('')}</div>` : '';
  const body = [
    grp('is-first', t('secOps'), ops),
    grp('', t('secSales'), sales),
    grp('', t('secClient'), clients),
    grp('', t('secCreative'), creative),
    grp('', t('secSys'), sys)
  ].filter(Boolean).join('');
  return `<div class="side-scroll" role="navigation" aria-label="${L('Navigasi Utama','Main Navigation')}">${body}</div>${gMode ? '' : `<div class="side-foot">${nav('settings','gear',t('navSet'))}</div>`}`;
}
function renderBrandLogo(sz=22) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const b = getBrand();
  const nm = esc(S.cfg.brandName || b.title || 'Smart FG');
  const badge = renderBrandBadgeHtml(sz + 8, Math.max(7, Math.round((sz + 8) * 0.28)));
  return `${badge}<span class="logo-txt">${nm}</span>`;
}
function renderSide() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  $('#side').innerHTML = `<div class="logo"><button type="button" class="side-tog" data-a="toggleCollapse" title="${L('Ciutkan / Perluas Sidebar','Collapse / Expand Sidebar')}" aria-label="${L('Ciutkan / Perluas Sidebar','Collapse / Expand Sidebar')}">${ic('menu',20)}</button><div class="logo-brand">${renderBrandLogo(20)}</div></div>${buildNavItemsHtml()}`;
}
function renderMobDrawer() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const dr = $('#mobDrawer'); if (!dr) return;
  const gMode = isGuest();
  const alertsCount = gMode ? 0 : (getSystemAlertsAndSOPs().length + S.notifs.filter(n=>!n.read).length);
  const openTasks = S.tasks.filter(tk => !tk.done).length;
  const item = (v, icon, label, badge='') => `<button type="button" class="ni ${V===v?'on':''}" data-a="go" data-v="${v}">${ic(icon,17)}<span style="flex:1">${label}</span>${badge}</button>`;
  const { s2, s3, s4 } = getMobTabSlots();
  const tabHas = new Set(['home', s2&&s2[0], s3&&s3[0], s4&&s4[0]].filter(Boolean));

  const bioGlob = isBioGlobal();
  const rows = gMode ? [
    (!tabHas.has('catalog') && isFeatOn('showCatalog')) ? item('catalog','tag',L('Paket & Harga','Packages')) : '',
    (!bioGlob && !tabHas.has('inv') && isFeatOn('showInv')) ? item('inv','file','Invoice') : '',
    (!tabHas.has('sched') && isFeatOn('showSched')) ? item('sched','cal',L('Jadwal','Schedule')) : '',
    !bioGlob ? `<button type="button" class="ni" data-a="scrollClientSop">${ic('cam',17)}<span style="flex:1">${L('Pilih Foto & Revisi','Photo Selection')}</span></button>` : '',
    (!tabHas.has('help') && isFeatOn('showHelp')) ? item('help','help',L('Panduan Klien','Client Guide')) : '',
    `<button type="button" class="ni" data-a="contactStudioWa">${ic('msg',17)}<span style="flex:1">${L('Hubungi Studio','Contact Studio')}</span></button>`
  ].filter(Boolean).join('') : [
    (!tabHas.has('catalog') && isFeatOn('showCatalog')) ? item('catalog','tag',t('navCatalog')) : '',
    (!tabHas.has('inv') && isFeatOn('showInv')) ? item('inv','file',t('navInv')) : '',
    (!tabHas.has('calc') && isFeatOn('showCalc')) ? item('calc','calc',t('navCalc')) : '',
    isFeatOn('showLog') ? item('log','list',t('navLog')) : '',
    (!tabHas.has('sched') && isFeatOn('showSched')) ? item('sched','cal',t('navSched')) : '',
    (!tabHas.has('tasks') && isFeatOn('showTasks')) ? item('tasks','tasks',t('navTasks'), openTasks?`<span class="nb">${openTasks}</span>`:'') : '',
    (!tabHas.has('portal') && isFeatOn('showPortal')) ? item('portal','eye',t('navPortal')) : '',
    `<a class="ni" href="./sortir/" style="text-decoration:none" onclick="return goSortirSmooth(event)">${ic('cam',17)}<span style="flex:1">${L('Sortir Foto','Photo Culling')}</span></a>`,
    `<a class="ni" href="./studio/" style="text-decoration:none" onclick="return goStudioSmooth(event)">${ic('grid',17)}<span style="flex:1">${L('Studio Layout','Studio Layout')}</span></a>`,
    isFeatOn('showSum') ? item('sum','chart',t('navSum')) : '',
    isFeatOn('showAi') ? item('ai','bot',t('navAi')) : '',
    isFeatOn('showNotif') ? item('notif','bell',t('navNotif'), alertsCount?`<span class="nb">${alertsCount}</span>`:'') : '',
    isFeatOn('showHelp') ? item('help','help',t('navHelp')) : '',
    item('settings','gear',t('navSet'))
  ].filter(Boolean).join('');

  dr.innerHTML = `<div class="mob-pop-wrap"><div class="mob-drawer" role="menu">
    <div class="mob-pop-head">
      <div style="display:flex;align-items:center;gap:8px;color:var(--pr);font-weight:800;font-size:15px">${renderBrandLogo(18)}</div>
      <button type="button" class="ib" style="width:30px;height:30px" data-a="closeMobMenu" aria-label="${L('Tutup','Close')}">${ic('x',15)}</button>
    </div>
    <div class="mob-drawer-grid">${rows}</div>
  </div><svg class="mob-pop-caret" width="16" height="8" viewBox="0 0 16 8" aria-hidden="true"><path d="M0 0 L8 7.5 L16 0 Z" fill="var(--pn)"/><path d="M0.5 0 L8 7.5 L15.5 0" fill="none" stroke="var(--ln)" stroke-width="1" stroke-linejoin="round"/></svg></div>`;
}
let FAB_RO = null;
function syncFabSvg() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const tb = $('#tabbar'), svg = $('#fabSvg');
  if (!tb || !svg) return;
  if (!FAB_RO && window.ResizeObserver) {
    FAB_RO = new ResizeObserver(() => requestAnimationFrame(syncFabSvg));
    FAB_RO.observe(tb);
  }
  const W = tb.clientWidth || window.innerWidth || 375;
  const H = Math.max(60, tb.clientHeight || 60);
  const cx = W / 2;
  const x0 = cx - 56, x1 = cx - 30.74, x2 = cx + 30.74, x3 = cx + 56;
  const topD = `M 0,0.5 L ${x0},0.5 C ${cx - 40},0.5 ${cx - 35},10 ${x1},21 A 33,33 0 0 0 ${x2},21 C ${cx + 35},10 ${cx + 40},0.5 ${x3},0.5 L ${W},0.5`;
  const fillD = `${topD} L ${W},${H} L 0,${H} Z`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<path d="${fillD}" fill="var(--pn)"/><path d="${topD}" fill="none" stroke="var(--ln)" stroke-width="1"/>`;
}
function syncMobCaret() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const mb = $('#mobMenuBtn'), pw = $('.mob-pop-wrap'), dr = $('#mobDrawer'), tb = $('#tabbar');
  if (!mb || !pw || !dr || dr.hidden) return;
  const isFab = (S.cfg.tabStyle || 'classic') === 'fab';
  const gapAboveBar = isFab ? 26 : 16;
  if (tb && dr) {
    const tr = tb.getBoundingClientRect(), vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight || document.documentElement.clientHeight;
    if (tr.top > 0 && vh > tr.top) {
      const bottomPx = Math.max(isFab ? 94 : 84, Math.round(vh - tr.top + 8));
      dr.style.bottom = bottomPx + 'px';
      const md = dr.querySelector('.mob-drawer');
      if (md) md.style.maxHeight = Math.min(Math.round(vh * 0.72), Math.max(220, Math.round(tr.top - 22))) + 'px';
    }
  }
  const br = mb.getBoundingClientRect();
  const pr = pw.getBoundingClientRect();
  if (br.width > 0 && pr.width > 0) {
    const menuCenter = br.left + br.width / 2;
    const cr = Math.max(15, Math.min(pr.width - 32, pr.right - menuCenter - 8));
    pw.style.setProperty('--caret-right', cr.toFixed(1) + 'px');
  }
}
function getMobTabSlots() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const gMode = isGuest();
  if (!gMode) {
    if (typeof global !== 'undefined') {
      global.expandCandidatePhotoList = expandCandidatePhotoList;
      global.getClientPickerDraft = getClientPickerDraft;
      global.computeSopState = computeSopState;
    }
    return {
      s2: isFeatOn('showCalc') ? ['calc','calc',L('Harga','Price')] : (isFeatOn('showCatalog') ? ['catalog','tag',L('Katalog','Catalog')] : null),
      s3: isFeatOn('showCatat') ? ['catat','plus',L('Catat','Log')] : (isFeatOn('showSched') ? ['sched','cal',L('Jadwal','Schedule')] : null),
      s4: isFeatOn('showInv') ? ['inv','file','Invoice'] : (isFeatOn('showSched') ? ['sched','cal',L('Jadwal','Schedule')] : null)
    };
  }
  const cc = getClientCtrl(), bioGlob = isBioGlobal();
  if (bioGlob) {
    return {
      s2: isFeatOn('showCatalog') ? ['catalog','tag',L('Katalog','Catalog')] : null,
      s3: isFeatOn('showSched') ? ['sched','cal',L('Jadwal','Schedule')] : null,
      s4: isFeatOn('showHelp') ? ['help','help',L('Bantuan','Help')] : null
    };
  }
  return {
    s2: isFeatOn('showCatalog') ? ['catalog','tag',L('Katalog','Catalog')] : null,
    s3: (cc.showBilling && isFeatOn('showInv')) ? ['inv','file','Invoice'] : (isFeatOn('showSched') ? ['sched','cal',L('Jadwal','Schedule')] : null),
    s4: isFeatOn('showSched') ? ['sched','cal',L('Jadwal','Schedule')] : null
  };
}
function renderTabbar() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const dr = $('#mobDrawer'), menuOpen = !!(dr && !dr.hidden);
  const { s2, s3, s4 } = getMobTabSlots();
  const tabViews = new Set(['home', s2&&s2[0], s3&&s3[0], s4&&s4[0]].filter(Boolean));
  const menuActive = menuOpen || !tabViews.has(V);
  const isFab = (S.cfg.tabStyle || 'classic') === 'fab';
  const btn = (slot) => slot ? `<button type="button" class="${!menuOpen && V===slot[0] ? 'on' : ''}" data-a="go" data-v="${slot[0]}">${ic(slot[1],22)}<span>${slot[2]}</span></button>` : '';
  const centerBtn = (slot) => !slot ? '' : isFab
    ? `<button type="button" class="tab-fab ${!menuOpen && V===slot[0] ? 'on' : ''}" data-a="go" data-v="${slot[0]}" aria-label="${slot[2]}"><div class="fab-orb">${ic(slot[1],24)}</div><span>${slot[2]}</span></button>`
    : btn(slot);
  const fabBg = isFab ? `<svg class="fab-svg" id="fabSvg" aria-hidden="true"></svg>` : '';
  $('#tabbar').innerHTML = fabBg +
    btn(['home','home',L('Beranda','Home')]) +
    btn(s2) +
    centerBtn(s3) +
    btn(s4) +
    `<button type="button" id="mobMenuBtn" class="${menuActive?'on':''}" data-a="openMobMenu" aria-expanded="${menuOpen?'true':'false'}">${ic('menu',22)}<span>${L('Menu','More')}</span></button>`;
  if (isFab) { syncFabSvg(); requestAnimationFrame(syncFabSvg); }
}

function getClientCtrl() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  return Object.assign({ showProgress:true, showBilling:true, lockDownload:'auto', showPortfolio:true, showConcierge:true, sessionStage:2, deliveryUrl:'' }, (S.cfg && S.cfg.clientCtrl) || {});
}
function renderTop() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  if (isClient()) {
    const cc = getClientCtrl();
    const navBtn = (v, lbl) => `<button type="button" class="${V===v?'on':''}" data-a="go" data-v="${v}">${lbl}</button>`;
    $('#top').innerHTML = `<div class="cl-nav-bar" style="width:100%">
      <div class="cl-brand">${renderBrandLogo(20)}${IS_PUBLIC_BIO_MODE ? `<span class="role-pill client" style="font-size:10.5px">${L('Portal Client','Client Portal')}</span>` : ''}</div>
      <nav class="cl-nav-pills" aria-label="Client navigation">
        ${navBtn('home', L('Beranda','Home'))}
        ${isFeatOn('showCatalog') ? navBtn('catalog', L('Paket & Harga','Packages')) : ''}
        ${isFeatOn('showSched') ? navBtn('sched', L('Jadwal','Schedule')) : ''}
        ${(!isBioGlobal() && cc.showBilling && isFeatOn('showInv')) ? navBtn('inv', 'Invoice') : ''}
        ${(cc.showConcierge && isFeatOn('showHelp')) ? navBtn('help', L('Bantuan','Help')) : ''}
      </nav>
      <div class="cl-actions" style="display:flex;align-items:center;gap:6px">
        ${IS_PUBLIC_BIO_MODE ? '' : `<button type="button" class="role-pill client" data-a="openRoleModal" title="${L('Ganti Mode Akses','Switch Access Mode')}">${ic('lock',12)} ${L('Mode Client','Client')}</button>`}
        <button type="button" class="ib" data-a="toggleLang" style="font-size:11px;font-weight:800">${S.lang.toUpperCase()}</button>
        <button type="button" class="ib" data-a="toggleTheme" aria-label="Theme">${ic(document.documentElement.dataset.theme==='dark'?'sun':'moon',16)}</button>
      </div>
    </div>`;
    return;
  }
  const titles = { home:t('navOverview'), calc:t('navCalc'), catalog:t('navCatalog'), catat:t('navCatat'), log:t('navLog'), sum:t('navSum'), sched:t('navSched'), tasks:t('navTasks'), inv:t('navInv'), portal:t('navPortal'), ai:t('navAi'), notif:t('navNotif'), help:t('navHelp'), settings:t('navSet') };
  const alertsCount = getSystemAlertsAndSOPs().length + S.notifs.filter(n=>!n.read).length;
  const gMode = isGuest();
  $('#top').innerHTML = `
    <div class="ttl">
      <div class="eye"><span>${esc(S.vendor.name)}</span><button type="button" class="role-pill ${isClient()?'client':''}" data-a="openRoleModal">${ic(gMode?'lock':'eye',13)} ${isClient()?L('Mode Client','Client Mode'):t('ownerMode')}</button></div>
      <h1>${titles[V] || 'Smart FG'}</h1>
    </div>
    <div class="top-actions">
      ${gMode?'':`<div class="top-status is-idle" id="topStatus" data-a="toggleIsland" role="button" tabindex="0" aria-expanded="false"><span class="save-pill" id="saveBadge">● ${L('Tersimpan','Saved')}</span><span class="conn-pill online" id="connBadge">● ${L('Terhubung','Connected')}</span></div>`}
      <div class="top-ctrl-row"><button type="button" class="ib mob-srch-btn" data-a="openSearchModal" aria-label="${L('Cari Cepat','Quick Search')}" title="${L('Cari Cepat','Quick Search')}">${ic('search',18)}</button><div class="srch-wrap"><label class="srch" style="margin:0">${ic('search',16)}<input id="topSearch" autocomplete="off" placeholder="${(typeof window!=='undefined'&&window.innerWidth<=420)?L('Cari...','Search...'):L('Cari cepat...','Quick search...')}" value="${esc(LOG_FILTER.q)}"></label><div id="globalSearchPop" class="srch-pop" hidden></div></div>
      ${!gMode?`<button type="button" class="ib ${(typeof CloudAdapter!=='undefined'&&CloudAdapter.busy)||CONN_STATE==='syncing'||Date.now()<QUICK_SYNC_SPIN_UNTIL?'is-syncing':''}" data-a="quickSync" title="${L('Sinkronkan Data Cloud','Sync Cloud Data')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg></button>`:""}${!gMode?`<button type="button" class="ib privacy-btn ${S.privacyMode?'is-active':''}" data-a="togglePrivacy" aria-label="${L('Mode Privasi Keuangan','Financial Privacy Mode')}" aria-pressed="${S.privacyMode?'true':'false'}" title="${S.privacyMode?L('Tampilkan Nominal (Privasi Aktif)','Show Figures (Privacy On)'):L('Sembunyikan Nominal (Mode Privasi)','Hide Figures (Privacy Mode)')}">${ic(S.privacyMode?'eyeOff':'eye',18)}</button>`:''}<button type="button" class="ib lang-btn" data-a="toggleLang">${S.lang.toUpperCase()}</button>
      <button type="button" class="ib" data-a="toggleTheme" aria-label="${L('Ganti Tema Terang/Gelap','Toggle Light/Dark Theme')}" title="${L('Ganti Tema Terang/Gelap','Toggle Light/Dark Theme')}">${ic(document.documentElement.dataset.theme==='dark'?'sun':'moon',18)}</button>
      <button type="button" class="ib" data-a="go" data-v="notif">${ic('bell',18)}${alertsCount?`<span class="dot">${alertsCount}</span>`:''}</button></div>
    </div>`;
  syncMobileIslandState();
}

function buildGlobalSearchResultsHtml(qRaw) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const q = String(qRaw || '').trim().toLowerCase();
  if (!q) return '';
  const owner = !isGuest();
  const sections = [];

  // 1. Katalog Paket (RBAC: Client/Crew see only showPublic !== false; Crew hides price)
  const catHits = S.katalogLayanan
    .filter(k => (owner || k.showPublic !== false) && ((k.name||'').toLowerCase().includes(q) || (k.category||'').toLowerCase().includes(q) || (k.deliverables||'').toLowerCase().includes(q)))
    .slice(0, 4)
    .map(k => `<button type="button" class="srch-hit" data-a="goSearch" data-v="catalog:${esc(k.category||'ALL')}"><div><b>${esc(k.name)}</b><small>${esc(k.category||'Lainnya')}${' · '+rp(k.publicPrice||0)}</small></div><span class="bdg s-mu">${L('Katalog','Catalog')}</span></button>`);
  if (catHits.length) sections.push(`<div class="srch-grp">${L('Katalog Paket','Service Catalog')}</div>${catHits.join('')}`);

  // 2. Jadwal / Agenda
  const bkHits = S.bookings
    .filter(b => (b.title||'').toLowerCase().includes(q) || (b.client||'').toLowerCase().includes(q) || (b.loc||'').toLowerCase().includes(q) || (b.date||'').includes(q))
    .slice(0, 4)
    .map(b => `<button type="button" class="srch-hit" data-a="goSearch" data-v="sched:${esc(b.date)}"><div><b>${esc(b.title)}</b><small>${esc(b.date)} · ${esc(b.time||'')} · ${esc(b.client||'')}</small></div><span class="bdg s-ok">${L('Jadwal','Schedule')}</span></button>`);
  if (bkHits.length) sections.push(`<div class="srch-grp">${L('Jadwal & Booking','Schedule & Bookings')}</div>${bkHits.join('')}`);

  // 3. Tugas (Owner & Crew only)
  if (owner) {
    const tkHits = S.tasks
      .filter(tk => (tk.title||'').toLowerCase().includes(q) || (tk.jobTitle||'').toLowerCase().includes(q))
      .slice(0, 4)
      .map(tk => `<button type="button" class="srch-hit" data-a="goSearch" data-v="tasks:"><div><b>${esc(tk.title)}</b><small>${esc(tk.jobTitle||'')} · ${L('Tenggat','Due')}: ${esc(tk.due||'-')}</small></div><span class="bdg ${tk.done?'s-ok':'s-wn'}">${tk.done?L('Selesai','Done'):L('Aktif','Open')}</span></button>`);
    if (tkHits.length) sections.push(`<div class="srch-grp">${L('Tugas','Tasks')}</div>${tkHits.join('')}`);
  }

  // 4. Riwayat Job & Pengaturan (Owner only)
  if (owner) {
    const jobHits = S.jobs
      .filter(j => (j.title||'').toLowerCase().includes(q) || (j.client||'').toLowerCase().includes(q) || (j.svc||'').toLowerCase().includes(q))
      .slice(0, 5)
      .map(j => `<button type="button" class="srch-hit" data-a="goSearch" data-v="log:${esc(j.id)}"><div><b>${esc(j.title)}</b><small>${esc(j.eventDate||'')} · ${esc(j.client||'')} · ${rp(j.income)}</small></div><span class="bdg s-mu">${esc(j.status)}</span></button>`);
    if (jobHits.length) sections.push(`<div class="srch-grp">${L('Riwayat Job','Job Log')}</div>${jobHits.join('')}`);

    const setNavItems = [
      ['profile', L('Profil Bisnis, Brand, Logo, UMK, Pajak','Business Profile, Brand, Logo, UMK, Tax')],
      ['pricing', L('Pengaturan Harga V2, Tier Profit, Kontingensi','V2 Pricing, Profit Tiers, Contingency')],
      ['master', L('Master Data, Patokan Pasar, Template, Modifier','Master Data, Market Benchmarks, Templates, Modifiers')],
      ['gear', L('Alat, Penyusutan Gear, Overhead Bulanan','Gear, Depreciation, Monthly Overhead')],
      ['theme', L('Tampilan, Tema, Warna Aksen, Visibilitas Menu','Appearance, Theme, Accent Color, Feature Visibility')],
      ['data', L('Kelola Data, Backup JSON/Excel, Cloud Apps Script, Self-Check','Data Backup, Cloud Apps Script, Diagnostics')]
    ];
    const setHits = setNavItems
      .filter(([k, kw]) => k.includes(q) || kw.toLowerCase().includes(q))
      .map(([k, kw]) => `<button type="button" class="srch-hit" data-a="goSearch" data-v="settings:${k}"><div><b>${esc(kw.split(',')[0])}</b><small>${esc(kw)}</small></div><span class="bdg s-mu">${L('Pengaturan','Settings')}</span></button>`);
    if (setHits.length) sections.push(`<div class="srch-grp">${L('Pengaturan Sistem','System Settings')}</div>${setHits.join('')}`);
  }

  return sections.length ? sections.join('') : `<div class="mu" style="padding:14px 10px;font-size:12.5px;text-align:center">${L('Tidak ada hasil cocok untuk','No matching results for')} "<b>${esc(qRaw)}</b>"</div>`;
}
function renderGlobalSearchPop(qRaw) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const pop = $('#globalSearchPop'); if (!pop) return;
  const html = buildGlobalSearchResultsHtml(qRaw);
  if (!html) { pop.hidden = true; pop.innerHTML = ''; return; }
  pop.innerHTML = html;
  pop.hidden = false;
}
function renderMobSearchPop(qRaw) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const pop = $('#mobSearchPop'); if (!pop) return;
  const q = String(qRaw || '').trim();
  const clr = $('#mobSearchClear');
  if (clr) clr.hidden = !q;
  if (!q) {
    pop.innerHTML = `<div class="mu srch-empty-hint">${L('Ketik nama paket, klien, jadwal, tugas, atau pengaturan...','Type a package, client, schedule, task, or setting...')}</div>`;
    return;
  }
  pop.innerHTML = buildGlobalSearchResultsHtml(qRaw);
}
function openSearchModal() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const m = $('#searchModal'); if (!m) return;
  m.innerHTML = `<div class="modal-card srch-modal-card" role="dialog" aria-modal="true" aria-label="${L('Pencarian Cepat','Quick Search')}">
    <div class="srch-modal-bar">
      <label class="srch srch-modal-inp-wrap">${ic('search',17)}<input id="mobSearchInp" type="search" autocomplete="off" placeholder="${L('Cari paket, jadwal, job, pengaturan...','Search packages, schedule, jobs, settings...')}" value="${esc(LOG_FILTER.q)}"></label>
      <button type="button" class="ib srch-modal-clr" id="mobSearchClear" data-a="clearMobSearch" aria-label="${L('Hapus','Clear')}" ${LOG_FILTER.q?'':'hidden'}>✕</button>
      <button type="button" class="btn sm ghost" data-a="closeSearchModal">${L('Tutup','Close')}</button>
    </div>
    <div id="mobSearchPop" class="srch-modal-pop"></div>
  </div>`;
  m.hidden = false;
  renderMobSearchPop(LOG_FILTER.q);
  const inp = $('#mobSearchInp');
  if (inp) {
    inp.addEventListener('input', () => {
      LOG_FILTER.q = inp.value; LOG_FILTER.page = 1; LOG_FILTER.limit = 0;
      const topInp = $('#topSearch'); if (topInp) topInp.value = inp.value;
      renderMobSearchPop(inp.value);
      if (ctx.V === 'log') render();
    });
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        const firstHit = $('#mobSearchPop .srch-hit');
        if (firstHit) { ev.preventDefault(); firstHit.click(); }
        else inp.blur();
      }
    });
    setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 35);
  }
}
function closeSearchModal() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const m = $('#searchModal'); if (!m) return;
  m.hidden = true;
  m.innerHTML = '';
}

/* Overview + Business Goal Tracker */
function buildFocusDeckHtml() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const drafts = S.jobs.filter(j=>j.status==='Draft'), openTasks = S.tasks.filter(tk=>!tk.done);
  const todayStr = localDateStr();
  const nextBook = S.bookings.find(b => b.date >= todayStr) || S.bookings[0];
  const slides = [];
  if (drafts.length && !isGuest()) slides.push({ tag:L('Tagihan Belum Lunas','Unbilled Draft'), title:drafts[0].title, sub:`${drafts[0].client} · ${rp(drafts[0].income)}`, act:'jobToInv', val:drafts[0].id, btn:L('Buat Invoice','Create Invoice') });
  if (openTasks.length) slides.push({ tag:L('Tugas Prioritas','Priority Task'), title:openTasks[0].title, sub:`${openTasks[0].jobTitle} · ${L('Tenggat','Due')}: ${openTasks[0].due}`, act:'quickDoneTask', val:openTasks[0].id, btn:L('Tandai Selesai','Mark Done') });
  if (nextBook) slides.push({ tag:L('Liputan Terdekat','Next Shoot'), title:nextBook.title, sub:`${nextBook.date} · ${nextBook.time} · ${nextBook.client}`, act:'go', val:'sched', btn:L('Buka Kalender','Open Calendar') });
  if (!slides.length) slides.push({ tag:L('Status Studio','Studio Status'), title:L('Semua Terkendali!','All Caught Up!'), sub:L('Belum ada tugas atau tagihan tertunda.','No pending tasks or invoices.'), act:'go', val:'catat', btn:L('Catat Job Baru','New Job') });
  const idx = ((SPOT_IDX % slides.length) + slides.length) % slides.length, cur = slides[idx];
  return `<div class="deck-card deck-fade"><div class="deck-top"><span class="deck-tag">${esc(cur.tag)}</span><div class="deck-nav"><span style="font-size:11px;opacity:.85">${idx+1}/${slides.length}</span>${slides.length>1?`<button type="button" data-a="spotPrev" aria-label="Prev">&lsaquo;</button><button type="button" data-a="spotNext" aria-label="Next">&rsaquo;</button>`:''}</div></div><h3 style="margin:0 0 4px;font-size:17px;color:#fff">${esc(cur.title)}</h3><div style="font-size:12.5px;opacity:.9;margin-bottom:14px">${esc(cur.sub)}</div><button type="button" class="btn sm dark" data-a="${cur.act}" data-v="${esc(cur.val)}">${esc(cur.btn)}</button></div>`;
}
function patchFocusDeck() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;
 const el=$('#focusDeck'); if(el) el.innerHTML = buildFocusDeckHtml(); }

function getClientPortfolioList() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const items = Array.isArray(S.portfolio) && S.portfolio.length ? S.portfolio : [];
  return CL_CAR_CAT === 'ALL' ? items : items.filter(x => (x.category || 'Lainnya') === CL_CAR_CAT);
}
function computeClSlideStyle(i, activePos, n, hoverIdx = -1) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  let off = i - activePos;
  if (n > 2) {
    while (off > n / 2) off -= n;
    while (off < -n / 2) off += n;
  }
  const abs = Math.abs(off);
  const vis = abs <= 2.6;
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 520;
  const stepX = isMobile ? 64 : 114;
  const sign = off === 0 ? 0 : (off > 0 ? 1 : -1);
  const tx = sign * (abs * stepX - Math.min(abs, 2.5) * abs * (isMobile ? 6 : 10));
  const sc = Math.max(0.7, 1 - abs * 0.115);
  const rotY = Math.max(-14, Math.min(14, -off * 4.5));
  const ty = (hoverIdx === i && abs > 0.25) ? -10 : 0;
  const op = !vis ? 0 : Math.max(0, 1 - abs * 0.26);
  const br = Math.max(0.68, 1 - abs * 0.14);
  const z = Math.round(30 - abs * 6);
  const active = abs < 0.35 ? '1' : '0';
  return {
    transform: `translate(-50%,-50%) translate3d(${tx.toFixed(1)}px,${ty}px,0) rotateY(${rotY.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
    opacity: op.toFixed(3),
    filter: `brightness(${br.toFixed(2)})`,
    zIndex: z,
    pointerEvents: vis ? 'auto' : 'none',
    active
  };
}
function syncClientDeck(dragDeltaPx = 0, hoverIdx = -1) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const stage = $('#clStage');
  if (!stage) return;
  const list = getClientPortfolioList();
  const n = list.length;
  if (!n) return;
  if (CL_CAR_IDX >= n) { CL_CAR_IDX = 0; ctx.CL_CAR_IDX = 0; }
  if (CL_CAR_IDX < 0) { CL_CAR_IDX = n - 1; ctx.CL_CAR_IDX = CL_CAR_IDX; }
  const dragStep = (typeof window !== 'undefined' && window.innerWidth <= 520) ? 140 : 180;
  const activePos = CL_CAR_IDX - (dragDeltaPx / dragStep);
  const slides = stage.querySelectorAll('.cl-slide');
  slides.forEach((el, i) => {
    const st = computeClSlideStyle(i, activePos, n, hoverIdx);
    el.style.transform = st.transform;
    el.style.opacity = st.opacity;
    el.style.filter = st.filter;
    el.style.zIndex = String(st.zIndex);
    el.style.pointerEvents = st.pointerEvents;
    el.setAttribute('data-active', st.active);
  });
  const countEl = $('#clGalCount');
  if (countEl) countEl.textContent = `${CL_CAR_IDX + 1} / ${n}`;
  document.querySelectorAll('.cl-gal-dot').forEach((d, idx) => d.classList.toggle('on', idx === CL_CAR_IDX));
}
function renderClientCarousel() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const items = Array.isArray(S.portfolio) && S.portfolio.length ? S.portfolio : [];
  const cats = ['ALL', ...new Set(items.map(x => x.category || 'Lainnya'))];
  if (!cats.includes(CL_CAR_CAT)) { CL_CAR_CAT = 'ALL'; ctx.CL_CAR_CAT = 'ALL'; }
  const list = getClientPortfolioList();
  if (!list.length) return '';
  if (CL_CAR_IDX >= list.length) { CL_CAR_IDX = 0; ctx.CL_CAR_IDX = 0; }
  if (CL_CAR_IDX < 0) { CL_CAR_IDX = list.length - 1; ctx.CL_CAR_IDX = CL_CAR_IDX; }
  const n = list.length;

  const cardsHtml = list.map((it, i) => {
    const st = computeClSlideStyle(i, CL_CAR_IDX, n, -1);
    const bgStyle = it.img ? `background-image:url('${esc(it.img)}')` : `background:${it.grad || 'linear-gradient(135deg,#3b1d5e,#6a47e0)'}`;
    return `<div class="cl-slide" data-a="clSlideTo" data-v="${i}" data-active="${st.active}" style="transform:${st.transform};opacity:${st.opacity};filter:${st.filter};z-index:${st.zIndex};pointer-events:${st.pointerEvents}">
      <div class="cl-slide-bg" style="${bgStyle}"></div>
      <div class="cl-slide-ov"></div>
      <div class="cl-slide-body">
        <span class="cl-slide-cat">${esc(it.category||'Studio')}</span>
        <h4>${esc(it.title)}</h4>
        <p>${esc(it.caption||'')}</p>
      </div>
    </div>`;
  }).join('');

  return `<section class="cl-gallery-sec">
    <div class="cl-gal-eyebrow">${L('GALERI & PORTOFOLIO STUDIO','STUDIO VISUAL DIARY')}</div>
    <h3 class="cl-gal-title">${L('Inspirasi Karya & Pilihan Layanan','Explore Our Visual Portfolio')}</h3>
    <p class="cl-gal-sub">${L('Geser kartu di bawah untuk melihat gaya visual tiap kategori sebelum memilih paket acaramu.','Swipe through our curated work across categories before picking your package.')}</p>
    <div class="pills cl-gal-pills">
      ${cats.map(ct=>`<button type="button" class="pill ${CL_CAR_CAT===ct?'on':''}" data-a="clCarCat" data-v="${esc(ct)}">${ct==='ALL'?L('Semua','All'):esc(ct)}</button>`).join('')}
      ${isFeatOn('showCatalog')?`<button type="button" class="pill" data-a="go" data-v="catalog">${L('Lihat Semua Paket →','View All Packages →')}</button>`:''}
    </div>
    <div class="cl-stage" id="clStage" tabindex="0" aria-label="${L('Galeri Portofolio Interaktif','Interactive Portfolio Deck')}"><div class="cl-deck-shadow" aria-hidden="true"></div>${cardsHtml}</div>
    ${n > 1 ? `<div class="cl-gal-nav">
      <button type="button" class="cl-gal-btn" data-a="clCarStep" data-v="-1" aria-label="${L('Sebelumnya','Previous')}">&larr;</button>
      <div class="cl-gal-dots">${list.map((_,i)=>`<button type="button" class="cl-gal-dot ${i===CL_CAR_IDX?'on':''}" data-a="clSlideTo" data-v="${i}" aria-label="${L('Kartu','Slide')} ${i+1}"></button>`).join('')}</div>
      <span id="clGalCount" class="mu" style="font-size:12px;font-weight:700;min-width:34px">${CL_CAR_IDX + 1} / ${n}</span>
      <button type="button" class="cl-gal-btn" data-a="clCarStep" data-v="1" aria-label="${L('Berikutnya','Next')}">&rarr;</button>
    </div>` : `<div class="mu" style="font-size:12px;margin-top:4px">${L('Ketuk kartu untuk melihat paket kategori ini →','Tap card to view packages in this category →')}</div>`}
  </section>`;
}


/* 5-Phase Documentation Vendor SOP Engine (Hari Kerja + 1 Link Drive Utama + Kuota Dinamis) */
function bizDaysBetween(msA, msB) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  if (!msA || !msB || msB <= msA) return 0;
  const d = new Date(msA); d.setHours(0,0,0,0);
  const end = new Date(msB); end.setHours(0,0,0,0);
  let cnt = 0;
  while (d.getTime() < end.getTime()) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) cnt++;
  }
  return cnt;
}
function addBizDays(ms, days) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const d = new Date(ms || Date.now());
  let rem = Math.max(0, Number(days) || 0);
  while (rem > 0) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) rem--;
  }
  return d.getTime();
}
function parsePhotoNames(raw) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  return String(raw || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
}
function inferSopDefaults(title, svc) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const s = `${title || ''} ${svc || ''}`.toLowerCase();
  if (/raport|pas foto|cetak|print|ktp|ijazah/.test(s)) {
    return { tipe_alur:'NO_SELECTION', mode_seleksi:'NO_SELECTION', kuota_min:0, kuota_max:1, kuota_addon_edit:0, rincian_cetak_addon:'Cetak 3x4 / 4x6 sesuai paket', custom_edit_days:7, custom_keep_days:14 };
  }
  if (/wedding|akad|resepsi/.test(s)) {
    return { tipe_alur:'CLIENT_SELECT', mode_seleksi:'CLIENT_SELECT', kuota_min:60, kuota_max:80, kuota_addon_edit:0, rincian_cetak_addon:'', custom_edit_days:10, custom_keep_days:14 };
  }
  if (/engagement|lamaran|ngunduh/.test(s)) {
    return { tipe_alur:'CLIENT_SELECT', mode_seleksi:'CLIENT_SELECT', kuota_min:40, kuota_max:60, kuota_addon_edit:0, rincian_cetak_addon:'', custom_edit_days:10, custom_keep_days:14 };
  }
  if (/wisuda|grad/.test(s)) {
    return { tipe_alur:'CLIENT_SELECT', mode_seleksi:'CLIENT_SELECT', kuota_min:20, kuota_max:30, kuota_addon_edit:0, rincian_cetak_addon:'', custom_edit_days:7, custom_keep_days:14 };
  }
  return { tipe_alur:'CLIENT_SELECT', mode_seleksi:'CLIENT_SELECT', kuota_min:20, kuota_max:60, kuota_addon_edit:0, rincian_cetak_addon:'', custom_edit_days:10, custom_keep_days:14 };
}
const genAccessKey = () => Math.random().toString(36).slice(2, 10);
function ensureSop(b) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  if (!b) return null;
  if (!b.accessKey) b.accessKey = genAccessKey();
  if (!b.sop) b.sop = {};
  const def = inferSopDefaults(b.title, b.svc);
  const s = b.sop;
  if (!s.tipe_alur) s.tipe_alur = def.tipe_alur;
  if (!s.mode_seleksi) s.mode_seleksi = s.tipe_alur === 'NO_SELECTION' ? 'NO_SELECTION' : (s.tipe_alur === 'CUSTOM_FLOW' ? (s.mode_seleksi || 'CLIENT_SELECT') : 'CLIENT_SELECT');
  if (s.kuota_min === undefined) s.kuota_min = def.kuota_min;
  if (s.kuota_max === undefined) s.kuota_max = def.kuota_max;
  if (s.kuota_addon_edit === undefined) s.kuota_addon_edit = def.kuota_addon_edit;
  if (s.rincian_cetak_addon === undefined) s.rincian_cetak_addon = def.rincian_cetak_addon;
  if (s.custom_edit_days === undefined) s.custom_edit_days = def.custom_edit_days;
  if (s.custom_keep_days === undefined) s.custom_keep_days = def.custom_keep_days;
  if (!s.link_gdrive_utama && b.dlUrl) s.link_gdrive_utama = b.dlUrl;
  if (s.link_gdrive_utama && !b.dlUrl) b.dlUrl = s.link_gdrive_utama;
  if (!s.waktu_acara_selesai && b.date) {
    const dt = new Date(`${b.date}T${b.time || '09:00'}:00`);
    if (!isNaN(dt.getTime())) s.waktu_acara_selesai = dt.getTime() + 3 * 3600000;
  }
  if (!Array.isArray(s.pilihan_foto)) s.pilihan_foto = [];
  if (!Array.isArray(s.pilihan_addon_foto)) s.pilihan_addon_foto = [];
  if (typeof s.daftar_kandidat_foto !== 'string') s.daftar_kandidat_foto = '';
  if (s.harga_addon_foto === undefined || s.harga_addon_foto === null || s.harga_addon_foto === '') s.harga_addon_foto = 25000;
  s.harga_addon_foto = Math.max(0, Math.round(Number(s.harga_addon_foto) || 0));
  if (!s.catatan_foto || typeof s.catatan_foto !== 'object' || Array.isArray(s.catatan_foto)) s.catatan_foto = {};
  if (s.jumlah_revisi === undefined) s.jumlah_revisi = 0;
  return s;
}

function expandCandidatePhotoList(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return [];
  const out = [];
  const seen = new Set();
  const MAX_ITEMS = 1500;
  const pushItem = (val) => {
    const v = String(val || '').trim().slice(0, 120);
    if (!v || seen.has(v) || out.length >= MAX_ITEMS) return;
    seen.add(v);
    out.push(v);
  };
  const tokens = txt.split(/[\n,;]+/).map(t => t.trim()).filter(Boolean);
  for (const tok of tokens) {
    if (out.length >= MAX_ITEMS) break;
    const m = tok.match(/^([A-Za-z_\-]*)(\d{1,6})\s*(?:\.\.|–|-)\s*([A-Za-z_\-]*)(\d{1,6})(\.[A-Za-z0-9]{2,5})?$/);
    if (m) {
      const p1 = m[1] || '', s1 = m[2], p2 = m[3] || p1, s2 = m[4], ext = m[5] || '';
      const a = parseInt(s1, 10), b = parseInt(s2, 10);
      if (p1.toLowerCase() === p2.toLowerCase() && Number.isFinite(a) && Number.isFinite(b) && b >= a && (b - a) < MAX_ITEMS) {
        const pad = Math.max(s1.length, s2.length);
        for (let n = a; n <= b && out.length < MAX_ITEMS; n++) {
          pushItem(p1 + String(n).padStart(pad, '0') + ext);
        }
        continue;
      }
    }
    pushItem(tok);
  }
  return out;
}

function getClientPickerDraft(b) {
  const s = ensureSop(b);
  if (typeof window !== 'undefined') {
    if (!window._slPickerDraft) window._slPickerDraft = {};
    if (!window._slPickerDraft[b.id]) {
      const initSelected = [];
      const seen = new Set();
      [...(s.pilihan_foto || []), ...(s.pilihan_addon_foto || [])].forEach(fn => {
        if (fn && !seen.has(fn)) { seen.add(fn); initSelected.push(fn); }
      });
      const initNotes = {};
      if (s.catatan_foto && typeof s.catatan_foto === 'object') {
        Object.keys(s.catatan_foto).forEach(k => { initNotes[k] = String(s.catatan_foto[k] || '').slice(0, 120); });
      }
      window._slPickerDraft[b.id] = { selected: initSelected, notes: initNotes, filter: 'all', q: '' };
    }
    return window._slPickerDraft[b.id];
  }
  return { selected: [...(s.pilihan_foto || []), ...(s.pilihan_addon_foto || [])], notes: { ...(s.catatan_foto || {}) }, filter: 'all', q: '' };
}
function computeSopState(b) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const s = ensureSop(b);
  const now = Date.now();
  const isNoSel = s.mode_seleksi === 'NO_SELECTION';
  const minQ = Math.max(0, Number(s.kuota_min) || 0);
  const maxQ = Math.max(minQ, Number(s.kuota_max) || 0);
  const addonQ = Math.max(0, Number(s.kuota_addon_edit) || 0);
  const totalMaxQ = maxQ + addonQ;
  const editMax = s.tipe_alur === 'CUSTOM_FLOW' ? (Number(s.custom_edit_days) || 10) : 10;
  const keepMax = s.tipe_alur === 'CUSTOM_FLOW' ? (Number(s.custom_keep_days) || 14) : 14;

  const hoursSinceEvent = s.waktu_acara_selesai ? Math.max(0, (now - s.waktu_acara_selesai) / 3600000) : 0;
  const isSkippedSop = s.arah_drive === 'skip_sop' || !!b.skipSop;
  const needsTeamLink = (s.arah_drive === 'in_then_out' || s.arah_drive === 'in_review_out') && !s.waktu_link_tim_diterima && !s.waktu_link_diserahkan;
  const overdue30h = !isSkippedSop && !needsTeamLink && !s.waktu_link_diserahkan && s.waktu_acara_selesai && hoursSinceEvent > 30;
  const remHours30 = s.waktu_acara_selesai ? Math.max(0, 30 - hoursSinceEvent) : 30;

  let finalMs = s.waktu_final_selesai || 0;
  let autoConfirmed = false;
  if (!finalMs && s.waktu_edit_diunggah && !s.revisi_paused && (Number(s.jumlah_revisi) || 0) === 0) {
    if (bizDaysBetween(s.waktu_edit_diunggah, now) > 2) {
      finalMs = addBizDays(s.waktu_edit_diunggah, 2);
      autoConfirmed = true;
    }
  }
  const bizSel = s.waktu_link_diserahkan ? bizDaysBetween(s.waktu_link_diserahkan, now) : 0;
  const editStart = isNoSel ? s.waktu_link_diserahkan : s.waktu_list_diterima;
  const bizEdit = editStart ? bizDaysBetween(editStart, now) : 0;
  const bizRevWindow = s.waktu_edit_diunggah ? bizDaysBetween(s.waktu_edit_diunggah, now) : 0;
  const bizKeep = finalMs ? bizDaysBetween(finalMs, now) : 0;

  const isDormant = !isNoSel && !!s.waktu_link_diserahkan && !s.waktu_list_diterima && !s.dormant_reactivated && bizSel > 30;
  const isArchived = !!(finalMs && bizKeep > keepMax);

  let phase = 1, badgeCls = 's-wn', badgeText = L('Fase 1: Upload Raw','Phase 1: Raw Upload');
  if (isSkippedSop) {
    phase = 0; badgeCls = 's-mu'; badgeText = L('Tanpa SOP Klien (Vendor/Internal)','No Client SOP (Vendor/Internal)');
  } else if (needsTeamLink) {
    phase = 0; badgeCls = 's-wn'; badgeText = s.arah_drive === 'in_review_out' ? L('Fase 0: Tunggu Edit Freelancer','Phase 0: Awaiting Freelancer Edits') : L('Fase 0: Tunggu RAW Kru/Freelancer','Phase 0: Awaiting Team RAW Link');
  } else if (isArchived) {
    phase = 5; badgeCls = 's-mu'; badgeText = 'ARCHIVED';
  } else if (finalMs) {
    phase = 5; badgeCls = bizKeep >= (keepMax - 2) ? 's-wn' : 's-ok';
    badgeText = `FINAL_COMPLETED · ${L('Retensi','Retention')} ${bizKeep}/${keepMax} ${L('HK','BD')}`;
  } else if (s.revisi_paused) {
    phase = 4; badgeCls = 's-wn'; badgeText = L('Fase 4: Pengerjaan Revisi (Timer Dijeda)','Phase 4: Revision In Progress (Paused)');
  } else if (s.waktu_edit_diunggah) {
    phase = 4; badgeCls = 's-ok'; badgeText = `${L('Fase 4: Konfirmasi & Revisi','Phase 4: Confirm & Revision')} (${bizRevWindow}/2 ${L('HK','BD')})`;
  } else if (editStart) {
    phase = 3; badgeCls = s.label_antrean === 'ANTREAN_PENYESUAIAN' ? 's-wn' : 's-ok';
    badgeText = `${L('Fase 3: Editing','Phase 3: Editing')} (${bizEdit}/${editMax} ${L('HK','BD')})`;
  } else if (s.waktu_link_diserahkan) {
    phase = 2;
    if (isDormant) { badgeCls = 's-er'; badgeText = 'DORMANT (>30 HK)'; }
    else { badgeCls = bizSel > 7 ? 's-wn' : 's-ok'; badgeText = `${L('Fase 2: Pilih Foto','Phase 2: Select Photos')} (${bizSel}/7 ${L('HK','BD')})`; }
  } else if (overdue30h) {
    phase = 1; badgeCls = 's-er'; badgeText = 'OVERDUE >30J';
  }

  return {
    s, phase, badgeCls, badgeText, isNoSel, isSkippedSop, needsTeamLink, minQ, maxQ, addonQ, totalMaxQ, editMax, keepMax,
    hoursSinceEvent, remHours30, overdue30h, bizSel, bizEdit, bizRevWindow, bizKeep, finalMs, autoConfirmed,
    isDormant, isArchived,
    linkVisible: !!s.waktu_link_diserahkan && !isArchived && !!s.link_gdrive_utama,
    canSelect: !isNoSel && !!s.waktu_link_diserahkan && !s.waktu_list_diterima && !isDormant && !isArchived,
    canAddon: !isNoSel && !!s.waktu_list_diterima && addonQ > 0 && s.pilihan_addon_foto.length === 0 && !isArchived,
    maxRev: (typeof S !== 'undefined' && S.cfg && S.cfg.maxRevision != null) ? Math.min(20, Math.max(0, Math.round(+S.cfg.maxRevision))) : 2,
    canRevise: !!s.waktu_edit_diunggah && !finalMs && !s.revisi_paused && (Number(s.jumlah_revisi) || 0) < ((typeof S !== 'undefined' && S.cfg && S.cfg.maxRevision != null) ? Math.min(20, Math.max(0, Math.round(+S.cfg.maxRevision))) : 2) && bizRevWindow <= 2,
    canApprove: !!s.waktu_edit_diunggah && !finalMs && !s.revisi_paused
  };
}
async function sopClientAction(bookingId, subAction, extra = {}) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const b = S.bookings.find(x => x.id === bookingId);
  if (!b) return;
  const st = computeSopState(b), s = st.s, now = Date.now();
  if (subAction === 'submit_selection') {
    const pkgIn = Array.isArray(extra.photos) ? extra.photos.map(x => String(x || '').trim()).filter(Boolean) : [];
    const addonIn = Array.isArray(extra.addonPhotos) ? extra.addonPhotos.map(x => String(x || '').trim()).filter(Boolean) : [];
    const seen = new Set();
    const merged = [...pkgIn, ...addonIn].filter(fn => { if (!fn || seen.has(fn)) return false; seen.add(fn); return true; });
    if (merged.length < st.minQ || merged.length > st.totalMaxQ) {
      pushStack(L('Kuota Tidak Sesuai','Invalid Quota'), L(`Pilih antara ${st.minQ} hingga ${st.totalMaxQ} nama foto.`,`Select between ${st.minQ} and ${st.totalMaxQ} photo names.`), 'wn');
      return;
    }
    const finalPkg = merged.slice(0, st.maxQ);
    const finalAddon = merged.slice(st.maxQ, st.totalMaxQ);
    const notesOut = {};
    if (extra.notes && typeof extra.notes === 'object') {
      const allowed = new Set(merged);
      Object.keys(extra.notes).slice(0, 200).forEach(k => {
        if (!allowed.has(k)) return;
        const nv = String(extra.notes[k] || '').trim().slice(0, 120);
        if (nv) notesOut[k] = nv;
      });
    }
    s.pilihan_foto = finalPkg;
    s.pilihan_addon_foto = finalAddon;
    s.catatan_foto = notesOut;
    s.waktu_list_diterima = now;
    s.label_antrean = st.bizSel > 7 ? 'ANTREAN_PENYESUAIAN' : 'ANTREAN_NORMAL';
    s.status_sop = 'EDITING';
    b.stage = 3;
    extra = { ...extra, photos: finalPkg, addonPhotos: finalAddon, notes: notesOut };
  } else if (subAction === 'submit_addon') {
    const list = extra.photos || [];
    if (!list.length || list.length > st.addonQ) {
      pushStack(L('Kuota Add-On','Add-On Quota'), L(`Masukkan 1–${st.addonQ} nama foto add-on.`,`Enter 1–${st.addonQ} add-on photo names.`), 'wn');
      return;
    }
    s.pilihan_addon_foto = list;
  } else if (subAction === 'submit_revision') {
    const _curRev = Number(s.jumlah_revisi) || 0;
    const _maxRev = (typeof st.maxRev === 'number') ? st.maxRev : 2;
    if (_curRev >= _maxRev) {
      pushStack(L('Kuota Revisi Habis','Revision Quota Reached'), L(`Batas maksimal revisi (${_maxRev}x) telah tercapai.`,`Maximum revisions (${_maxRev}x) reached.`), 'wn');
      return;
    }
    s.jumlah_revisi = _curRev + 1;
    s.catatan_revisi = String(extra.note || '').trim().slice(0, 1000);
    s.revisi_paused = true;
    s.status_sop = 'REVISION_WORK';
    CL_REV_OPEN = false; ctx.CL_REV_OPEN = false;
  } else if (subAction === 'approve_final') {
    s.waktu_final_selesai = now;
    s.revisi_paused = false;
    s.status_sop = 'FINAL_COMPLETED';
    b.stage = 4;
  }
  save('sop_client_' + subAction);
  const gasUrl = Validate.gasUrl(S.cfg.gasUrl);
  if (gasUrl && navigator.onLine) {
    const _sopAc = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const _sopTm = _sopAc ? setTimeout(() => { try { _sopAc.abort(); } catch (_) {} }, 12000) : 0;
    try {
      let _wa4 = '', _devId = '';
      try { _wa4 = sessionStorage.getItem('sl_wa4_' + bookingId) || ''; } catch (_) {}
      try { _devId = localStorage.getItem('sl_cli_dev_' + bookingId) || ''; } catch (_) {}
      const res = await fetch(gasUrl, { method:'POST', body: JSON.stringify({ action:'sop_client_action', role:'client', bookingId, key:ACTIVE_KEY, wa4:_wa4, deviceId:_devId, subAction, appToken:S.cfg.appToken||'', ...extra }), signal: _sopAc ? _sopAc.signal : undefined });
      const data = await res.json();
      if (data && data.ok && data.sop) { b.sop = data.sop; save('sop_sync'); }
    } catch (e) {
      logDiag('warn','SOP_SYNC', e && e.name === 'AbortError' ? 'Timeout 12s saat sinkronisasi SOP' : (e && e.message || String(e)));
    } finally {
      if (_sopTm) clearTimeout(_sopTm);
    }
  }
  pushStack(L('Tersimpan','Saved'), L('Status proyek berhasil diperbarui.','Project status updated.'), 'ok');
  render();
}
function renderSopAdminPanel(compact = false) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const bks = S.bookings || [];
  const enriched = bks.map(b => ({ b, st: computeSopState(b) }));
  const activeSop = enriched.filter(x => !x.st.isSkippedSop);
  const counts = {
    all: activeSop.length,
    overdue: activeSop.filter(x => x.st.overdue30h).length,
    editing: activeSop.filter(x => x.st.phase === 3).length,
    revision: activeSop.filter(x => x.st.s.revisi_paused || x.st.phase === 4).length,
    dormant: activeSop.filter(x => x.st.isDormant).length,
    archived: activeSop.filter(x => x.st.isArchived).length,
    skipped: enriched.filter(x => x.st.isSkippedSop).length
  };
  const filtered = enriched.filter(x => {
    if (SOP_FILTER === 'skipped') return x.st.isSkippedSop;
    if (x.st.isSkippedSop) return false;
    if (SOP_FILTER === 'overdue') return x.st.overdue30h;
    if (SOP_FILTER === 'editing') return x.st.phase === 3;
    if (SOP_FILTER === 'revision') return x.st.s.revisi_paused || x.st.phase === 4;
    if (SOP_FILTER === 'dormant') return x.st.isDormant;
    if (SOP_FILTER === 'archived') return x.st.isArchived;
    return true;
  });
  const list = compact ? filtered.slice(0, 5) : filtered;
  const pills = [
    ['all', `${L('Semua','All')} (${counts.all})`],
    ['overdue', `${L('Overdue >30J','Overdue >30h')} (${counts.overdue})`],
    ['editing', `${L('Editing','Editing')} (${counts.editing})`],
    ['revision', `${L('Konfirmasi/Revisi','Confirm/Rev')} (${counts.revision})`],
    ['dormant', `${L('Dormant','Dormant')} (${counts.dormant})`],
    ['archived', `${L('Siap Hapus Drive','Ready to Delete')} (${counts.archived})`],
    ...(counts.skipped ? [['skipped', `${L('Tanpa SOP','No SOP')} (${counts.skipped})`]] : [])
  ];
  return `<div class="card" style="${compact?'margin:0':''}">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div><h3 style="margin:0">${ic('tasks',16)} ${L('Antrean Produksi & SOP Studio','Studio SOP & Production Queue')} ${hp('sopStudio')}</h3><small class="mu">${L('1 Link Drive Utama · Hitungan Hari Kerja (Senin–Jumat) · Kuota Dinamis','1 Primary Drive Link · Business Days (Mon–Fri) · Dynamic Quota')}</small></div>
      ${counts.overdue ? `<span class="bdg s-er">${counts.overdue} ${L('Terlambat >30 Jam','Overdue >30h')}</span>` : `<span class="bdg s-ok">${L('Antrean Terkendali','Queue Healthy')}</span>`}
    </div>
    <div class="sop-pills">${pills.map(([id,lb])=>`<button type="button" class="sop-pill ${SOP_FILTER===id?'on':''}" data-a="sopFilter" data-v="${id}">${lb}</button>`).join('')}</div>
    ${list.length ? list.map(({b, st}) => {
      const s = st.s;
      return `<div class="sop-item">
        <div class="sop-head">
          <div><b>${esc(b.title)}</b> <small class="mu">· ${esc(b.client||'-')} · ${b.date||''}</small><br><small class="mu">${s.label_antrean ? `<span class="bdg ${s.label_antrean==='ANTREAN_PENYESUAIAN'?'s-wn':'s-ok'}" style="font-size:10.5px">${esc(s.label_antrean)}</span> ` : ''}${L('Hak Edit','Edit Quota')}: ${st.minQ}–${st.maxQ}${st.addonQ?` (+${st.addonQ} Add-on)`:''}${s.rincian_cetak_addon?` · ${L('Cetak','Print')}: ${esc(s.rincian_cetak_addon)}`:''}</small></div>
          <span class="bdg ${st.badgeCls}">${esc(st.badgeText)}</span>
        </div>
        ${(s.arah_drive==='in_then_out'||s.arah_drive==='in_review_out') ? `<label style="font-size:11.5px;display:block;margin-bottom:8px">${s.arah_drive==='in_review_out'?L('Link Drive Masuk dari Freelancer (Hasil Edit)','Inbound Drive Link from Freelancer (Edited)'):L('Link Drive Masuk dari Kru/Freelancer (RAW)','Inbound Drive Link from Team/Freelancer (RAW)')}
          <div class="sop-url-row">
            <input type="url" id="sop_team_url_${esc(b.id)}" value="${esc(s.link_gdrive_tim||'')}" placeholder="https://drive.google.com/drive/folders/...">
            <button type="button" class="btn sm ${s.waktu_link_tim_diterima?'ghost':''}" style="white-space:nowrap" data-a="sopConfirmTeamLink" data-v="${esc(b.id)}">${s.waktu_link_tim_diterima ? L('Update Link Tim','Update Team') : L('Terima Link Tim','Receive Link')}</button>
          </div>
        </label>` : ''}
        ${!st.isSkippedSop ? `<label style="font-size:11.5px;display:block;margin-bottom:8px">${L('Link Google Drive Utama ke Klien (Raw + Folder "Edited")','Primary Google Drive Link to Client (Raw + "Edited" Folder)')}
          <div class="sop-url-row">
            <input type="url" id="sop_url_${esc(b.id)}" value="${esc(s.link_gdrive_utama||'')}" placeholder="https://drive.google.com/drive/folders/...">
            <button type="button" class="btn sm" style="white-space:nowrap" data-a="sopConfirmLink" data-v="${esc(b.id)}">${s.waktu_link_diserahkan ? L('Update Link','Update') : L('Konfirmasi Link','Confirm Link')}</button>
          </div>
        </label>` : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          ${s.waktu_link_diserahkan && (!s.waktu_edit_diunggah || s.revisi_paused) ? `<button type="button" class="btn sm" data-a="sopConfirmEdit" data-v="${esc(b.id)}">${L('Konfirmasi Edit','Confirm Edit')}</button>` : ''}
          ${st.isDormant ? `<button type="button" class="btn sm ghost" data-a="sopReactivate" data-v="${esc(b.id)}">${L('Reaktivasi Klien','Reactivate')}</button>` : ''}
          ${s.waktu_edit_diunggah && !st.finalMs && !s.revisi_paused ? `<button type="button" class="btn sm ghost" data-a="sopConfirmFinal" data-v="${esc(b.id)}">${L('Finalisasi Manual','Mark Final')}</button>` : ''}
          ${(s.pilihan_foto.length || s.pilihan_addon_foto.length) ? `<button type="button" class="btn sm ghost" data-a="sopCopyPhotos" data-v="${esc(b.id)}">${L('Salin List Foto','Copy Photo List')} (${s.pilihan_foto.length + s.pilihan_addon_foto.length})</button>
          <button type="button" class="btn sm" data-a="goSortirWithClientPicks" data-v="${esc(b.id)}">${L('Impor Pilihan ke Sortir','Import Picks to Culling')}</button>` : ''}
          ${s.waktu_list_diterima ? `<button type="button" class="btn sm ghost" data-a="sopUnlockSelection" data-v="${esc(b.id)}">${L('Buka Kunci Pilihan Klien','Unlock Client Selection')}</button>` : ''}
          <button type="button" class="btn sm ghost" data-a="copyClientLink" data-v="${esc(b.id)}">${L('Salin Link Klien','Copy Client Link')}</button>
        </div>
        ${s.catatan_revisi ? `<div class="pv wn" style="margin:8px 0 0;font-size:12px"><b>${L('Catatan Revisi Client','Client Revision Note')}:</b> ${esc(s.catatan_revisi)}</div>` : ''}
        ${!compact ? `<div class="sop-grid">
          <label style="font-size:11px">${L('Tipe Alur','Flow Type')}<select data-sop-id="${esc(b.id)}" data-sop-field="tipe_alur">
            <option value="CLIENT_SELECT" ${s.tipe_alur==='CLIENT_SELECT'?'selected':''}>CLIENT_SELECT</option>
            <option value="NO_SELECTION" ${s.tipe_alur==='NO_SELECTION'?'selected':''}>NO_SELECTION</option>
            <option value="CUSTOM_FLOW" ${s.tipe_alur==='CUSTOM_FLOW'?'selected':''}>CUSTOM_FLOW</option>
          </select></label>
          <label style="font-size:11px">${L('Kuota Min','Min Quota')}<input type="number" min="0" data-sop-id="${esc(b.id)}" data-sop-field="kuota_min" value="${st.minQ}"></label>
          <label style="font-size:11px">${L('Kuota Max','Max Quota')}<input type="number" min="1" data-sop-id="${esc(b.id)}" data-sop-field="kuota_max" value="${st.maxQ}"></label>
          <label style="font-size:11px">${L('Add-On Edit','Add-On Edit')}<input type="number" min="0" data-sop-id="${esc(b.id)}" data-sop-field="kuota_addon_edit" value="${st.addonQ}"></label>
          <label style="font-size:11px">${L('Tarif Add-On / Foto (Rp)','Add-On Fee / Photo (Rp)')}<input type="number" min="0" step="1000" data-sop-id="${esc(b.id)}" data-sop-field="harga_addon_foto" value="${Number(s.harga_addon_foto)||25000}"></label>
          <label style="font-size:11px;grid-column:span 2">${L('Rincian Cetak / Add-On','Print / Add-On Details')}<input type="text" data-sop-id="${esc(b.id)}" data-sop-field="rincian_cetak_addon" value="${esc(s.rincian_cetak_addon||'')}" placeholder="3x4 (4 lbr), 4x6 (2 lbr)"></label>
          <label style="font-size:11px;grid-column:1 / -1">${L('Daftar Kandidat Foto untuk Dipilih Klien','Candidate Photo List for Client Picker')} <small class="mu">(${expandCandidatePhotoList(s.daftar_kandidat_foto).length} / 1500)</small>
            <textarea class="sop-ta" style="min-height:62px;margin-top:4px" data-sop-id="${esc(b.id)}" data-sop-field="daftar_kandidat_foto" placeholder="${L('Contoh: ANG0001..ANG0385 atau IMG_0102.JPG, IMG_0108.JPG (maks 1.500 entri)','e.g. ANG0001..ANG0385 or IMG_0102.JPG, IMG_0108.JPG (max 1,500 entries)')}">${esc(s.daftar_kandidat_foto||'')}</textarea>
          </label>
          ${s.tipe_alur==='CUSTOM_FLOW' ? `<label style="font-size:11px">${L('Durasi Edit (HK)','Edit Days (BD)')}<input type="number" min="1" data-sop-id="${esc(b.id)}" data-sop-field="custom_edit_days" value="${st.editMax}"></label>
          <label style="font-size:11px">${L('Masa Simpan (HK)','Keep Days (BD)')}<input type="number" min="1" data-sop-id="${esc(b.id)}" data-sop-field="custom_keep_days" value="${st.keepMax}"></label>` : ''}
        </div>` : ''}
        ${!compact && s.catatan_foto && Object.keys(s.catatan_foto).length ? `<div class="pv" style="margin:8px 0 0;font-size:11.5px"><b>${L('Catatan Pilihan Foto Klien','Client Photo Notes')} (${Object.keys(s.catatan_foto).length}):</b><br>${Object.entries(s.catatan_foto).slice(0,12).map(([k,v]) => `• <b>${esc(k)}</b>: ${esc(v)}`).join('<br>')}</div>` : ''}
      </div>`;
    }).join('') : `<p class="mu" style="margin:6px 0">${L('Tidak ada proyek pada filter antrean ini.','No projects match this queue filter.')}</p>`}
  </div>`;
}

function renderHome() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  if (isClient()) {
    const __sa = (typeof window !== 'undefined' && window.__slSessionAuth) || {};
  if (__sa.required && ACTIVE_PID && isClient()) {
    const _r = __sa.reason || 'wa4_required';
    const _isWa = (_r === 'wa4_required' || _r === 'invalid_wa4');
    const _isSeat = _r === 'seat_limit';
    const _title = _isWa ? L('Verifikasi Akses Proyek','Verify Project Access')
      : (_isSeat ? L('Batas Perangkat Tercapai','Device Limit Reached')
      : L('Tautan Proyek Tidak Valid','Invalid Project Link'));
    const _desc = _isWa
      ? (_r === 'invalid_wa4'
        ? L('4 digit yang dimasukkan belum cocok dengan nomor WhatsApp pemesan.', 'Those 4 digits do not match the registered WhatsApp number.')
        : L('Demi keamanan proyek Anda, masukkan 4 digit terakhir nomor WhatsApp pemesan.', 'For your privacy, enter the last 4 digits of the registered WhatsApp number.'))
      : (_isSeat
        ? L(`Tautan privat ini sudah aktif di maksimal ${__sa.maxDevices || 2} perangkat. Hubungi studio jika perlu reset perangkat.`, `This private link is already active on ${__sa.maxDevices || 2} devices. Contact the studio to reset access.`)
        : L('Kode akses Magic Link tidak valid atau telah diubah oleh studio.', 'This Magic Link access key is invalid or was updated by the studio.'));
    return `<div class="cl-card" style="max-width:460px;margin:40px auto;text-align:center;padding:28px 24px">
      <div style="width:52px;height:52px;border-radius:16px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--ac) 16%,transparent);color:var(--ac)">${ic('lock',24)}</div>
      <h2 style="margin:0 0 8px;font-size:20px">${_title}</h2>
      <p class="mu" style="margin:0 0 18px;font-size:13.5px;line-height:1.55">${_desc}</p>
      ${_isWa ? `<div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-bottom:14px">
        <input id="slCliWa4Inp" type="text" inputmode="numeric" maxlength="4" placeholder="1234" style="width:130px;text-align:center;font-size:20px;font-weight:700;letter-spacing:6px;padding:10px 12px;border-radius:12px" aria-label="4 digit WA">
        <button type="button" class="btn" data-a="submitClientWa4">${L('Buka Portal','Unlock Portal')}</button>
      </div>` : ''}
      <a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(getStudioWaUrl(L('Halo studio, saya butuh bantuan membuka link proyek: ','Hello studio, I need help opening my project link: ') + ACTIVE_PID))}">${ic('send',14)} ${L('Hubungi WhatsApp Studio','Contact Studio WhatsApp')}</a>
    </div>`;
  }
  if (SESSION_EXPIRED && ACTIVE_PID) {
      const studioName = esc((S.vendor && S.vendor.name) || 'Khaf Project');
      const clientGreeting = SESSION_EXPIRED_CLIENT ? `<div class="mu" style="font-size:12.5px;margin-bottom:6px">${L('Sesi / Proyek','Session / Project')}: <b>${esc(SESSION_EXPIRED_CLIENT)}</b></div>` : '';
      return `
        <div class="card" style="max-width:640px;margin:24px auto;padding:24px;text-align:center">
          <div style="width:52px;height:52px;margin:0 auto 14px;border-radius:16px;background:color-mix(in srgb,var(--pr) 14%,transparent);color:var(--pr);display:grid;place-items:center">${ic('lock',24)}</div>
          <h2 style="margin:0 0 8px;font-size:clamp(18px,2.2vw,22px)">${L('Masa Aktif Galeri & Sesi Telah Berakhir','Gallery & Session Access Expired')}</h2>
          ${clientGreeting}
          <p class="mu" style="font-size:13.5px;line-height:1.6;margin:0 0 18px">
            ${L(`Demi keamanan privasi file Anda, akses tautan sesi ini ditutup setelah 60 hari. Silakan hubungi ${studioName} jika membutuhkan pembukaan kembali arsip galeri.`, `For the privacy and security of your files, this session link is closed after 60 days. Please contact ${studioName} if you need the gallery archive reopened.`)}
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="btn sm" data-a="contactExpiredWa">${ic('msg',15)} ${L('Hubungi Studio via WhatsApp','Contact Studio via WhatsApp')}</button>
            <button type="button" class="btn sm ghost" data-a="go" data-v="catalog">${ic('tag',15)} ${L('Lihat Katalog Paket Publik','View Public Package Catalog')}</button>
          </div>
        </div>
      `;
    }
    const c = S.cfg, v = S.vendor, cc = getClientCtrl(), ovAlpha = Math.min(0.85, Math.max(0.1, +c.heroOverlay || 0.45));
    let heroStyle = `background:${(HERO_GRADS[c.heroIdx || 0] || HERO_GRADS[0]).css}`;
    const safeHImg = (c.heroImg && /^(https?:\/\/|data:image\/(png|jpeg|jpg|webp);base64,)/i.test(c.heroImg)) ? c.heroImg.replace(/["'()\\]/g,'') : '';
    if (safeHImg) heroStyle = `background:linear-gradient(rgba(16,14,32,${ovAlpha}),rgba(16,14,32,${ovAlpha})),url("${safeHImg}") center/cover no-repeat`;
    else if (c.heroColor) heroStyle = `background:linear-gradient(135deg,${esc(c.heroColor)},#1e1b38)`;

    const rawBks = ACTIVE_PID ? S.bookings.filter(b => b.id === ACTIVE_PID && (!b.accessKey || b.accessKey === ACTIVE_KEY)) : (ACTIVE_CLIENT_ID ? S.bookings.filter(b => String(b.client||'').toLowerCase().includes(ACTIVE_CLIENT_ID.toLowerCase()) || String(b.title||'').toLowerCase().includes(ACTIVE_CLIENT_ID.toLowerCase())) : S.bookings);
    const nextBks = rawBks.slice(0, 4);
    const clIdx = Math.min(Math.max(0, CL_BK_IDX), Math.max(0, nextBks.length - 1));
    const actBk = nextBks[clIdx] || null;
    const clTabs = nextBks.length > 1 ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${nextBks.map((b,bi)=>`<button type="button" class="sop-pill ${bi===clIdx?'on':''}" data-a="clBkIdx" data-v="${bi}">${esc(b.title)}</button>`).join('')}</div>` : '';
    const tot = calcInvTotals();
    const effLock = (actBk && actBk.lockDl) ? actBk.lockDl : (cc.lockDownload || 'auto');
    const isPaid = (actBk && typeof actBk.paid === 'boolean') ? actBk.paid : ((tot.total > 0 && tot.due <= 0) || (actBk && (actBk.status === 'Selesai' || actBk.status === 'Dibayar')));
    const dlUrl = Validate.url((actBk && actBk.dlUrl) ? actBk.dlUrl : (cc.deliveryUrl || ''));
    const stage = Math.min(4, Math.max(1, +(actBk && actBk.stage ? actBk.stage : cc.sessionStage) || 2));

    const sopSt = actBk ? computeSopState(actBk) : null;
    const sopS = sopSt ? sopSt.s : null;
    let dlBlock = '';
    if (effLock === 'locked') {
      dlBlock = `<div class="pv wn" style="margin:10px 0 0;font-size:12.5px">🔒 ${L('Akses unduhan & folder Google Drive sedang dikunci oleh Admin studio.','Google Drive access is currently locked by Studio Admin.')}</div>`;
    } else if (effLock === 'auto' && !isPaid) {
      dlBlock = `<div class="pv wn" style="margin:10px 0 0;font-size:12.5px">🔒 ${L('Akses Google Drive terbuka otomatis setelah pelunasan dikonfirmasi.','Google Drive unlocks automatically once final payment is settled.')}</div>`;
    } else if (sopSt && sopS) {
      const printBadge = sopS.rincian_cetak_addon ? `<div class="pv" style="margin:8px 0 0;font-size:12px">🖨️ <b>${L('Hak Cetak & Add-On','Print & Add-On Rights')}:</b> ${esc(sopS.rincian_cetak_addon)}</div>` : '';
      let driveBtn = '';
      if (sopSt.isArchived) {
        driveBtn = `<div class="pv wn" style="margin:8px 0 0;font-size:12px">📦 ${L('Masa penyimpanan Google Drive (14 hari kerja) telah berakhir dan link telah diarsipkan.','Google Drive retention period (14 business days) has ended and the link is archived.')}</div>`;
      } else if (sopSt.linkVisible) {
        driveBtn = `<button type="button" class="btn sm" style="margin-top:8px;width:100%;user-select:none" data-a="openClientDrive" data-v="${esc(actBk.id)}" oncontextmenu="return false">${ic('dl',14)} ${L('Buka Galeri Google Drive','Open Google Drive Gallery')}</button>`;
      } else {
        const hrs = Math.floor(sopSt.remHours30), mins = Math.round((sopSt.remHours30 - hrs) * 60);
        driveBtn = `<div class="pv" style="margin:8px 0 0;font-size:12.5px">⏳ ${sopSt.overdue30h ? L('Tim kami sedang memfinalisasi unggahan file mentah ke Google Drive Anda.','Our team is finalizing the raw file upload to your Google Drive.') : L(`Estimasi file mentah siap diunggah dalam ${hrs} jam ${mins} menit.`,`Estimated raw file upload ready in ${hrs}h ${mins}m.`)}</div>`;
      }

      let sopInteractive = '';
      if (sopSt.isDormant) {
        sopInteractive = `<div class="pv wn" style="margin:8px 0 0;font-size:12px">⏸️ ${L('Proyek berstatus DORMANT karena melewati 30 hari kerja tanpa pemilihan foto. Hubungi studio untuk reaktivasi antrean.','Project is DORMANT (>30 business days without selection). Contact studio to reactivate.')}</div>`;
      } else if (sopSt.canSelect) {
        const lateNote = sopSt.bizSel > 7 ? `<label style="display:flex;align-items:flex-start;gap:7px;font-size:11.5px;margin:8px 0;cursor:pointer"><input type="checkbox" id="sopSelAck"> <span>${L('Batas 7 hari kerja telah terlewati. Saya menyetujui jadwal editing akan menyesuaikan antrean terbaru yang tersedia (ANTREAN_PENYESUAIAN).','7 business days passed. I agree editing will follow the next available queue (ANTREAN_PENYESUAIAN).')}</span></label>` : '';
        const isPersonalMagic = !isBioGlobal() && !!ACTIVE_PID && !SESSION_EXPIRED;
        const candidates = isPersonalMagic ? expandCandidatePhotoList(sopS.daftar_kandidat_foto) : [];
        if (isPersonalMagic && candidates.length > 0) {
          const dr = getClientPickerDraft(actBk);
          const selIdxMap = new Map(dr.selected.map((fn, idx) => [fn, idx]));
          const pkgCnt = Math.min(dr.selected.length, sopSt.maxQ);
          const addonCnt = Math.max(0, dr.selected.length - sopSt.maxQ);
          const addonFee = Math.max(0, Math.round(Number(sopS.harga_addon_foto) || 25000));
          const addonTotal = addonCnt * addonFee;
          const curF = dr.filter || 'all';
          const qLow = String(dr.q || '').trim().toLowerCase();
          const filteredCands = candidates.filter((fn) => {
            if (qLow && !fn.toLowerCase().includes(qLow)) return false;
            const pos = selIdxMap.has(fn) ? selIdxMap.get(fn) : -1;
            if (curF === 'picked') return pos >= 0 && pos < sopSt.maxQ;
            if (curF === 'addon') return pos >= sopSt.maxQ;
            if (curF === 'unpicked') return pos < 0;
            return true;
          });
          const canSubmitPicker = dr.selected.length >= sopSt.minQ && dr.selected.length <= sopSt.totalMaxQ;
          const unpickedCnt = Math.max(0, candidates.length - dr.selected.length);
          sopInteractive = `<div class="cpk-wrap" id="cpkRoot" data-bid="${esc(actBk.id)}" data-min="${sopSt.minQ}" data-max="${sopSt.maxQ}" data-total-max="${sopSt.totalMaxQ}" data-addon-fee="${addonFee}" data-late="${sopSt.bizSel > 7 ? 1 : 0}">
            <div class="cpk-toolbar">
              <div class="cpk-pills">
                <button type="button" class="cpk-pill ${curF==='all'?'on':''}" data-a="sopClientPickerFilter" data-v="${esc(actBk.id)}|all">${L('Semua','All')} (${candidates.length})</button>
                <button type="button" class="cpk-pill ${curF==='picked'?'on':''}" data-a="sopClientPickerFilter" data-v="${esc(actBk.id)}|picked">${L('Dipilih Paket','Package')} (♥ ${pkgCnt})</button>
                <button type="button" class="cpk-pill ${curF==='addon'?'on':''}" data-a="sopClientPickerFilter" data-v="${esc(actBk.id)}|addon">${L('Add-On','Add-On')} (+${addonCnt})</button>
                <button type="button" class="cpk-pill ${curF==='unpicked'?'on':''}" data-a="sopClientPickerFilter" data-v="${esc(actBk.id)}|unpicked">${L('Belum Dipilih','Unpicked')} (${unpickedCnt})</button>
              </div>
              <input type="search" id="cpkSearch" class="cpk-search" data-cpk-bid="${esc(actBk.id)}" value="${esc(dr.q||'')}" placeholder="${L('Cari nomor / nama file (mis. 0031)...','Search photo number / name (e.g. 0031)...')}">
            </div>
            <div class="cpk-grid" id="cpkGrid">
              ${filteredCands.slice(0, 400).map((fn) => {
                const pos = selIdxMap.has(fn) ? selIdxMap.get(fn) : -1;
                const isPkg = pos >= 0 && pos < sopSt.maxQ;
                const isAdd = pos >= sopSt.maxQ;
                const noteVal = dr.notes[fn] || '';
                return `<div class="cpk-card ${isPkg?'is-picked':(isAdd?'is-addon':'')}" data-cpk-card="${esc(fn)}">
                  <div class="cpk-top">
                    <span class="cpk-name">${esc(fn)}</span>
                    ${isAdd ? `<span class="cpk-badge-addon">+ Add-On</span>` : ''}
                  </div>
                  <button type="button" class="cpk-toggle" data-a="sopClientPickerToggle" data-v="${esc(actBk.id)}|${esc(fn)}">${isPkg ? `♥ ${L('Paket','Package')}` : (isAdd ? `♥ + Add-On` : `♡ ${L('Pilih','Pick')}`)}</button>
                  <input type="text" class="cpk-note" maxlength="120" data-cpk-bid="${esc(actBk.id)}" data-cpk-note="${esc(fn)}" value="${esc(noteVal)}" placeholder="${L('Catatan revisi opsional...','Optional edit note...')}">
                </div>`;
              }).join('') || `<p class="mu" style="grid-column:1/-1;margin:8px 0">${L('Tidak ada foto sesuai filter/pencarian.','No photos match filter/search.')}</p>`}
            </div>
            ${lateNote}
            <div class="cpk-sticky">
              <div class="cpk-stats">
                <span><b>${L('Terpilih','Selected')}:</b> ${pkgCnt} / ${sopSt.maxQ} ${L('Foto Paket','Package Photos')}</span>
                <span class="bdg ${addonCnt>0?'s-wn':'s-mu'}"><b>Add-On:</b> +${addonCnt} ${L('Foto','Photos')}${addonCnt>0 ? ` (${rp(addonTotal)})` : ''}</span>
              </div>
              <button type="button" id="cpkSubmitBtn" class="btn sm" data-a="sopClientSubmitPicker" data-v="${esc(actBk.id)}" ${canSubmitPicker?'':'disabled'}>${L('Kirim Pilihan','Submit Selection')}</button>
            </div>
            <details style="margin-top:4px;font-size:12px">
              <summary class="mu" style="cursor:pointer">${L('Atau tempel daftar nama file secara manual','Or paste photo filenames manually')}</summary>
              <div class="sop-box" data-min="${sopSt.minQ}" data-max="${sopSt.totalMaxQ}" data-late="${sopSt.bizSel > 7 ? 1 : 0}" style="margin-top:8px">
                <textarea id="sopSelTxt" class="sop-ta" placeholder="${L('Tempel daftar nama file foto (pisahkan dengan enter atau koma)...','Paste photo filenames (newline or comma separated)...')}"></textarea>
                <button type="button" id="sopSelBtn" class="btn sm" style="width:100%;margin-top:6px" data-a="sopClientSubmitSel" data-v="${esc(actBk.id)}" disabled>${L('Kirim Daftar Manual','Submit Manual List')}</button>
              </div>
            </details>
          </div>`;
        } else {
          sopInteractive = `<div class="sop-box" data-min="${sopSt.minQ}" data-max="${sopSt.totalMaxQ}" data-late="${sopSt.bizSel > 7 ? 1 : 0}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px"><b style="font-size:12.5px">${L('Pilih Nama File Foto','Select Photo Filenames')}</b><span id="sopSelStat" class="bdg s-wn" style="font-size:11px">0 / ${sopSt.minQ}–${sopSt.totalMaxQ}</span></div>
            <textarea id="sopSelTxt" class="sop-ta" placeholder="${L('Tempel daftar nama file foto (pisahkan dengan enter atau koma), contoh: IMG_0102.JPG, IMG_0108.JPG','Paste photo filenames (newline or comma separated)...')}"></textarea>
            ${lateNote}
            <button type="button" id="sopSelBtn" class="btn sm" style="width:100%;margin-top:6px" data-a="sopClientSubmitSel" data-v="${esc(actBk.id)}" disabled>${L('Kirim Pilihan Foto','Submit Photo Selection')}</button>
          </div>`;
        }
      } else if (sopSt.canAddon) {
        sopInteractive = `<div class="sop-box" data-addon-max="${sopSt.addonQ}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px"><b style="font-size:12.5px">${L('Form Susulan Add-On Editing','Follow-Up Add-On Selection')}</b><span id="sopAddonStat" class="bdg s-wn" style="font-size:11px">0 / ${sopSt.addonQ}</span></div>
          <textarea id="sopAddonTxt" class="sop-ta" placeholder="${L(`Masukkan maksimal ${sopSt.addonQ} nama file foto add-on...`,`Enter up to ${sopSt.addonQ} add-on filenames...`)}"></textarea>
          <button type="button" id="sopAddonBtn" class="btn sm" style="width:100%;margin-top:6px" data-a="sopClientSubmitAddon" data-v="${esc(actBk.id)}" disabled>${L('Kirim Pilihan Add-On','Submit Add-On Selection')}</button>
        </div>`;
      } else if (sopSt.phase === 3) {
        sopInteractive = `<div class="pv" style="margin:8px 0 0;font-size:12.5px">🎨 <b>${L('Sedang Diedit','Editing in Progress')}:</b> ${L(`Hari kerja ke-${sopSt.bizEdit} dari estimasi 2–${sopSt.editMax} hari kerja.`,`Business day ${sopSt.bizEdit} of 2–${sopSt.editMax} business days.`)} ${sopS.label_antrean==='ANTREAN_PENYESUAIAN'?`(${L('Antrean Penyesuaian','Adjusted Queue')})`:''}</div>`;
      } else if (sopSt.phase === 4) {
        if (sopS.revisi_paused) {
          sopInteractive = `<div class="pv wn" style="margin:8px 0 0;font-size:12px">🛠️ ${L('Revisi minor (1x) sedang dikerjakan. Timer penyimpanan 14 hari dijeda hingga hasil revisi diunggah ke folder "Edited".','Minor revision (1x) in progress. 14-day retention timer is paused.')}</div>`;
        } else {
          sopInteractive = `<div class="sop-box">
            <div style="font-size:12px;margin-bottom:8px">✨ ${L('Hasil edit sudah tersedia di folder "Edited". Silakan tinjau dalam 1–2 hari kerja.','Edited photos are in the "Edited" folder. Please review within 1–2 business days.')}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn sm" style="flex:1" data-a="sopClientApprove" data-v="${esc(actBk.id)}">${L('Setujui Hasil Akhir','Approve Final Result')}</button>
              ${sopSt.canRevise ? `<button type="button" class="btn sm ghost" style="flex:1" data-a="sopClientToggleRev">${L('Ajukan Revisi Minor (1x)','Request Minor Revision (1x)')}</button>` : ''}
            </div>
            ${CL_REV_OPEN && sopSt.canRevise ? `<div style="margin-top:8px"><textarea id="sopRevNote" class="sop-ta" style="min-height:64px" placeholder="${L('Tuliskan catatan revisi minor Anda secara jelas...','Describe your minor revision notes clearly...')}"></textarea><button type="button" class="btn sm" style="width:100%;margin-top:6px" data-a="sopClientSubmitRev" data-v="${esc(actBk.id)}">${L('Kirim Catatan Revisi (1x)','Submit Revision Note (1x)')}</button></div>` : ''}
          </div>`;
        }
      } else if (sopSt.phase === 5 && !sopSt.isArchived) {
        const remKeep = Math.max(0, sopSt.keepMax - sopSt.bizKeep);
        sopInteractive = `<div class="pv ${sopSt.bizKeep >= (sopSt.keepMax - 2) ? 'wn' : ''}" style="margin:8px 0 0;font-size:12px">${sopSt.bizKeep >= (sopSt.keepMax - 2) ? '⚠️' : '💾'} ${L(`Hasil final selesai. Sisa masa simpan Google Drive: ${remKeep} hari kerja (dari ${sopSt.keepMax} HK). Segera unduh & backup file Anda.`,`Finalized. Google Drive retention left: ${remKeep} of ${sopSt.keepMax} business days. Please download & backup.`)}</div>`;
      }
      dlBlock = `<div style="margin-top:8px"><span class="bdg ${sopSt.badgeCls}" style="font-size:11px">${esc(sopSt.badgeText)}</span></div>${printBadge}${driveBtn}`;
      var sopWorkspaceCard = sopInteractive ? `<section id="clientSopCard" class="cl-card" style="margin-bottom:20px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><h3 style="margin:0;font-size:16px">${L('Aksi & Progres Proyek Anda','Your Project Actions & Progress')}</h3><span class="bdg ${sopSt.badgeCls}">${esc(sopSt.badgeText)}</span></div>${sopInteractive}</section>` : '';
    } else if (dlUrl) {
      dlBlock = `<button type="button" class="btn sm" style="margin-top:10px;width:100%;user-select:none" data-a="openClientDrive" data-v="${esc(actBk?actBk.id:'')}" oncontextmenu="return false">${ic('dl',14)} ${L('Unduh Hasil','Download Files')}</button>`;
    } else {
      dlBlock = `<div class="pv" style="margin:10px 0 0;font-size:12.5px">⏳ ${L('Menunggu Admin melampirkan link Google Drive utama.','Waiting for Admin to attach the primary Google Drive link.')}</div>`;
    }

    const stages = [
      [1, L('Booking Terkonfirmasi','Booking Confirmed'), L('Jadwal & kesepakatan awal tercatat.','Date & initial agreement locked.')],
      [2, L('Sesi Pemotretan','Photo Session'), L('Liputan berlangsung sesuai jadwal.','Shoot executed as scheduled.')],
      [3, L('Seleksi & Editing','Culling & Editing'), L('Kurasi foto terbaik & color grading.','Selecting & color grading photos.')],
      [4, L('Hasil Final Siap','Final Delivery Ready'), L('File resolusi penuh siap diunduh.','Full-res gallery ready for download.')]
    ];

    return `
      <section class="cl-hero" style="${heroStyle}">
        <div class="cl-hero-grid">
          <div>
            <span class="cl-hero-eyebrow">${ic('cam',13)} ${L('Layanan Klien Resmi','Official Client Concierge')}</span>
            <h2>${esc(v.name)}</h2>
            <p class="cl-hero-sub">${L('Pantau tahapan sesi pemotretan, jelajahi portofolio karya, cek jadwal, hingga unduh invoice dan hasil akhir dalam satu tempat yang tenang dan jelas.','Track your session milestones, explore curated portfolio work, verify schedules, and access invoices or final galleries effortlessly.')}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
              ${isFeatOn('showCatalog')?`<button type="button" class="btn sm" style="background:#fff;color:#111" data-a="go" data-v="catalog">${ic('tag',14)} ${L('Pilih Paket Layanan','Browse Packages')}</button>`:''}
              ${(!isBioGlobal() && cc.showBilling && isFeatOn('showInv'))?`<button type="button" class="btn sm" style="background:rgba(255,255,255,.18);color:#fff" data-a="go" data-v="inv">${ic('file',14)} ${L('Lihat Invoice','View Invoice')}</button>`:''}
              ${isBioGlobal()?`<button type="button" class="btn sm" style="background:rgba(255,255,255,.18);color:#fff" data-a="bookSchedWa" data-v="${esc(localDateStr())}">${ic('cal',14)} ${L('Ajukan Booking (WA)','Request Booking (WA)')}</button>`:''}
              ${(cc.showConcierge && isFeatOn('showHelp'))?`<button type="button" class="btn sm" style="background:rgba(255,255,255,.12);color:#fff" data-a="go" data-v="help">${ic('help',14)} ${L('Panduan Klien','Client Guide')}</button>`:''}
            </div>
          </div>
          ${isBioGlobal() ? `<div class="cl-glass">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:.7px;opacity:.8;margin-bottom:6px">${L('Konsultasi & Reservasi','Consultation & Booking')}</div>
            <div style="font-size:16px;font-weight:800;margin-bottom:4px">${esc(v.name)}</div>
            <div style="font-size:12.5px;opacity:.9;line-height:1.5">${esc(v.addr||'')}${v.ig?` · ${esc(v.ig)}`:''}</div>
            <button type="button" class="btn sm" style="margin-top:12px;width:100%;background:#fff;color:#111" data-a="bookSchedWa" data-v="${esc(localDateStr())}">${ic('msg',14)} ${L('Tanya Jadwal & Booking (WA)','Check Date & Book (WA)')}</button>
          </div>` : `<div class="cl-glass">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:.7px;opacity:.8;margin-bottom:6px">${L('Ringkasan Sesi Anda','Your Session Snapshot')}</div>
            ${clTabs}<div style="font-size:16px;font-weight:800;margin-bottom:4px">${actBk ? esc(actBk.title) : L('Belum Ada Sesi Terjadwal','No Upcoming Session')}</div>
            <div style="font-size:12.5px;opacity:.9">${actBk ? `${fmtInvDate(actBk.date)} · ${actBk.time||'09:00'} · ${esc(tStatus(actBk.status))}` : L('Pilih paket di Katalog untuk mulai menjadwalkan sesi.','Select a package in Catalog to book your session.')}</div>
            ${dlBlock}
          </div>`}
        </div>
      </section>

      ${(!isBioGlobal() && cc.showProgress) ? `<section class="cl-stepper">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div><h3 style="margin:0;font-size:16px">${L('Progres Pengerjaan Layanan','Service Progress Tracker')}</h3><small class="mu">${L('Diperbarui langsung oleh tim studio sesuai status pengerjaan Anda.','Updated directly by the studio team.')}</small></div>
          <span class="bdg s-ok">${L('Tahap','Stage')} ${stage} / 4</span>
        </div>
        <div class="cl-steps">
          ${stages.map(([n,ttl,desc]) => {
            const cls = n < stage ? 'done' : n === stage ? 'cur' : '';
            return `<div class="cl-step ${cls}"><span class="cl-step-num">${n < stage ? '✓' : n}</span><div style="font-weight:700;font-size:13px;margin-bottom:2px">${ttl}</div><small class="mu" style="font-size:11.5px;line-height:1.35;display:block">${desc}</small></div>`;
          }).join('')}
        </div>
      </section>` : ''}
      ${typeof sopWorkspaceCard !== 'undefined' ? sopWorkspaceCard : ''}

      ${cc.showPortfolio ? renderClientCarousel() : ''}

      <div class="cl-two">
        <div class="cl-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h3 style="margin:0;font-size:16px">${L('Jadwal Acara Terdekat','Upcoming Schedule')}</h3>
            ${isFeatOn('showSched')?`<button type="button" class="btn sm ghost" data-a="go" data-v="sched">${L('Kalender','Calendar')}</button>`:''}
          </div>
          ${nextBks.length ? nextBks.map(b=>`<div class="srow"><div><b>${esc(b.title)}</b><br><small class="mu">${fmtInvDate(b.date)} · ${b.time||'09:00'}${b.loc?' · '+esc(b.loc):''}</small></div><span class="bdg ${b.status==='Selesai'||b.status==='Dibayar'?'s-ok':'s-wn'}">${esc(tStatus(b.status))}</span></div>`).join('') : `<p class="mu" style="margin:6px 0">${L('Belum ada jadwal tercatat.','No bookings yet.')}</p>`}
        </div>
        ${(!isBioGlobal() && cc.showBilling) ? `<div class="cl-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h3 style="margin:0;font-size:16px">${L('Tagihan & Pembayaran Resmi','Billing & Official Payment')}</h3>
            ${isFeatOn('showInv')?`<button type="button" class="btn sm" data-a="go" data-v="inv">${L('Buka Invoice','Open Invoice')}</button>`:''}
          </div>
          <div class="pv" style="margin:0 0 10px"><b>${L('Sisa Tagihan','Balance Due')}: ${rp(tot.due)}</b><br><small class="mu">Invoice: ${esc(INV.no)} · ${L('Jatuh Tempo','Due')}: ${fmtInvDate(INV.due)}</small></div>
          <div style="font-size:12.5px;color:var(--mu);white-space:pre-line;line-height:1.5">${esc(v.bank)}</div>
        </div>` : (cc.showConcierge ? `<div class="cl-card">
          <h3 style="margin:0 0 8px;font-size:16px">${L('Hubungi Studio (Concierge)','Studio Concierge')}</h3>
          <p class="mu" style="margin:0 0 12px;font-size:13px">${L('Butuh bantuan konsultasi jadwal, konsep pemotretan, atau revisi? Tim kami siap membantu.','Need help with scheduling, concepts, or revisions? Our team is ready to assist.')}</p>
          <div class="pv" style="margin:0;font-size:13px"><b>${esc(v.name)}</b><br>${esc(v.ig)} · ${esc(v.email)}<br>${esc(v.addr)}</div>
        </div>` : '')}
      </div>`;
  }
  const c = S.cfg, ovAlpha = Math.min(0.85, Math.max(0.1, +c.heroOverlay || 0.45)), m = getSetupMetrics();
  let heroStyle = `background:linear-gradient(155deg,rgba(16,14,32,0) 42%,rgba(16,14,32,.38) 100%),${(HERO_GRADS[c.heroIdx || 0] || HERO_GRADS[0]).css}`;
  if (c.heroImg) heroStyle = `background:linear-gradient(rgba(16,14,32,${ovAlpha}),rgba(16,14,32,${ovAlpha+0.2})),url('${c.heroImg}') center/cover`;
  else if (c.heroColor) heroStyle = `background:linear-gradient(135deg,${esc(c.heroColor)},#1e1b38)`;
  const alerts = getSystemAlertsAndSOPs(), rev = S.jobs.reduce((a,b)=>a+b.income,0), totH = S.jobs.reduce((a,b)=>a+b.hours,0), totN = S.jobs.reduce((a,b)=>a+b.net,0);
  const avgNj = totH ? totN / totH : 0, marginPct = rev > 0 ? Math.round((totN / rev) * 100) : 0;
  const low = S.jobs.filter(j=>j.hours>0&&j.nj<j.targetSnapshot).length, drafts = S.jobs.filter(j=>j.status==='Draft');
  const revPct = c.goalRevenue > 0 ? Math.min(100, Math.round(rev / c.goalRevenue * 100)) : 0, jobPct = c.goalJobs > 0 ? Math.min(100, Math.round(S.jobs.length / c.goalJobs * 100)) : 0;
  const openTasks = S.tasks.filter(tk => !tk.done);
  const ring = (pctVal, colorVar, label, valText, subText) => {
    const r = 21, circ = 2 * Math.PI * r, off = circ - (pctVal / 100) * circ;
    return `<div class="ring-item"><div class="ring-txt"><svg class="ring-svg" viewBox="0 0 54 54"><circle class="ring-bg" cx="27" cy="27" r="${r}"/><circle class="ring-fg" cx="27" cy="27" r="${r}" style="stroke:${colorVar};stroke-dasharray:${circ.toFixed(1)};stroke-dashoffset:${off.toFixed(1)}"/></svg><span>${pctVal}%</span></div><div style="min-width:0"><small class="mu" style="display:block;font-size:11.5px">${label}</small><b style="font-size:14px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${valText}</b><small class="mu" style="display:block;font-size:11px;margin-top:1px">${subText}</small></div></div>`;
  };
  const fmtDatePill = ds => { if (!ds) return '<div class="date-pill"><small>--</small><b>--</b></div>'; const d = new Date(ds + 'T00:00:00'); return `<div class="date-pill"><small>${esc(d.toLocaleDateString(S.lang==='en'?'en-US':'id-ID',{month:'short'}))}</small><b>${d.getDate()}</b></div>`; };

  return `${isGuest() ? `<div class="pv wn" style="margin-top:0">${ic('lock',15)} ${t('maskedNotice')}</div>` : ''}
    <div class="dash-bento">
      <div class="dash-left">
        ${c.showHero !== false || (!isGuest() && c.showKpi !== false) ? `<div class="hero-split" style="${isGuest()?'grid-template-columns:1fr':''}">
          ${c.showHero !== false ? `<div class="hero-bento" style="${heroStyle}"><div style="position:relative;z-index:1"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><small>${isGuest()?esc(c.heroTitle||t('heroTitle')):L('Total Pemasukan Tercatat','Total Logged Revenue')}</small>${isGuest()?'':`<span style="font-size:11px;font-weight:700;padding:3px 9px;border-radius:99px;background:rgba(255,255,255,.18);white-space:nowrap;flex-shrink:0">Margin ${marginPct}%</span>`}</div><div class="big-num">${isGuest()?esc(S.vendor.name):rp(rev)}</div><div style="font-size:12.5px;opacity:.92">${isGuest()?esc(S.vendor.addr):`${L('Laba Bersih','Net Profit')}: <b>${rp(totN)}</b> · <span style="opacity:.85">${L('Hitung harga aman, catat job, & cetak invoice dalam 1 tempat.','Price jobs safely, log work, & export invoices in one place.')}</span>`}</div></div><div class="mob-btn-2" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;position:relative;z-index:1">${isGuest()?`<button type="button" class="btn sm dark" data-a="go" data-v="catalog">${ic('tag',15)} ${t('navCatalog')}</button>`:`<button type="button" class="btn sm dark" data-a="go" data-v="catat">${ic('plus',15)} ${t('heroBtn')}</button><button type="button" class="btn sm ghost" style="background:rgba(255,255,255,.15);color:#fff;border-color:rgba(255,255,255,.28)" data-a="go" data-v="help">${ic('help',14)} ${L('Panduan Cepat','Quick Guide')}</button>`}</div></div>` : ''}
          ${(!isGuest() && c.showKpi !== false) ? `<div class="kpi-stack"><div class="kpi-mini"><div class="st-top"><small class="mu hp-wrap">${t('kpiNj')} ${hp('nj')}</small><span class="bdg ${isGuest()||S.jobs.length===0?'s-mu':(avgNj>=m.tarifJam?'s-ok':'s-wn')}">${isGuest()?'—':(S.jobs.length===0?L('Belum Ada Data','No Data'):(avgNj>=m.tarifJam?L('Sehat','Healthy'):L('Perlu Naik','Low')))}</span></div><b>${safeVal(rp(avgNj))}</b><small class="mu">${isGuest()?'—':`${L('Patokan','Target')}: ${rp(m.tarifJam)}/${L('jam','hr')}`}</small></div><div class="kpi-mini"><div class="st-top"><small class="mu">${t('kpiJobs')}</small><span class="bdg ${low?'s-wn':'s-ok'}">${low} ${L('di bawah target','below target')}</span></div><b>${S.jobs.length} ${L('Job','Jobs')} <span class="mu" style="font-size:13px;font-weight:600">(${drafts.length} Draft)</span></b><small class="mu">${openTasks.length} ${L('tugas aktif','open tasks')}</small></div></div>` : ''}
        </div>` : ''}
        ${!isGuest() ? `<div class="cols-stretch"><div class="card" style="margin:0;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">${L('Target Bulanan','Monthly Goals')} ${hp('targetBulanan')}</h3><small class="mu">${L('Progress bulan ini','Monthly progress')}</small></div><div class="ring-row">${ring(revPct,'var(--pr)',L('Omzet','Revenue'),rp(rev),`${L('Target','Goal')} ${rp(c.goalRevenue)}`)}${ring(jobPct,'var(--ok)',L('Jumlah Job','Jobs'),`${S.jobs.length} / ${c.goalJobs}`,`${Math.max(0,c.goalJobs-S.jobs.length)} ${L('job lagi','left')}`)}</div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--mu);padding-top:2px"><span>${L('Laba Bersih','Net Profit')}: <b style="color:${totN>=m.targetBulan?'var(--ok)':'var(--tx)'}">${rp(totN)}</b> <small class="mu">/ ${L('Target Hidup','Living Goal')} ${rp(m.targetBulan)}</small></span><button type="button" class="btn sm ghost" data-a="go" data-v="settings">${L('Atur Target','Edit Goals')} &rarr;</button></div></div><div class="card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap"><h3 style="margin:0;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;flex-wrap:nowrap;min-width:0">${ic('alert',16)} <span>${L('Audit Bisnis','Business Audit')}</span> ${hp('auditBisnis')}</h3><span class="bdg ${alerts.length?'s-wn':'s-ok'}" style="flex-shrink:0;white-space:nowrap">${alerts.length} ${L('Temuan','Alerts')}</span></div><div class="rb" style="margin:10px 0">${alerts.length?`<b>${esc(alerts[0].title)}</b><small style="margin-top:3px">${esc(alerts[0].remedy)}</small>`:`<b class="ok">${L('Semua metrik sehat!','All metrics healthy!')}</b><div style="display:flex;flex-direction:column;gap:5px;margin-top:8px;font-size:12px;color:var(--mu)"><span style="display:inline-flex;align-items:center;gap:6px"><span class="ok">${ic('check',13)}</span>${L('Margin & target job','Pricing margin')}: <b style="color:var(--tx)">${low} ${L('di bawah target','below target')}</b></span><span style="display:inline-flex;align-items:center;gap:6px"><span class="ok">${ic('check',13)}</span>${L('Tugas aktif','Open tasks')}: <b style="color:var(--tx)">${openTasks.length}</b></span><span style="display:inline-flex;align-items:center;gap:6px"><span class="ok">${ic('check',13)}</span>${L('Invoice / job draft','Draft jobs')}: <b style="color:var(--tx)">${drafts.length}</b></span></div>`}</div><button type="button" class="btn sm ghost" style="width:100%" data-a="go" data-v="notif">${L('Tinjau Audit & SOP','Review Audit & SOP')} &rarr;</button></div></div>` : ''}

      </div>
      <div class="dash-right">
        <div id="focusDeck">${buildFocusDeckHtml()}</div>
        ${c.showAgenda !== false ? `<div class="card" style="margin:0"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;flex-wrap:nowrap;min-width:0">${ic('tasks',17)} <span>${L('Tugas Pasca-Shooting','Post-Shoot Tasks')} (${openTasks.length})</span></h3><button type="button" class="btn sm ghost" data-a="go" data-v="tasks">${L('Semua','See All')}</button></div><div>${openTasks.slice(0,3).map(tk=>`<div class="act-card"><div class="rb"><b>${esc(tk.title)}</b><small>${esc(tk.jobTitle)} · ${L('Tenggat','Due')}: ${esc(tk.due)}</small></div><button type="button" class="act-chk" data-a="quickDoneTask" data-v="${tk.id}" title="${L('Tandai Selesai','Mark Done')}">${ic('check',16)}</button></div>`).join('')||`<p class="mu" style="margin:4px 0">${L('Semua tugas selesai!','All tasks completed!')}</p>`}</div></div><div class="card" style="margin:0"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">${ic('cal',17)} ${L('Agenda Terdekat','Upcoming Agenda')}</h3><button type="button" class="btn sm ghost" data-a="go" data-v="sched">${L('Kelola','Manage')}</button></div><ul>${S.bookings.slice(0,3).map(b=>`<li class="row">${fmtDatePill(b.date)}<div class="rb"><b>${esc(b.title)}</b><small>${esc(b.time)} · ${esc(b.client)}</small></div><span class="bdg s-mu">${esc(b.status)}</span></li>`).join('')||`<li class="mu">${L('Belum ada jadwal.','No schedule yet.')}</li>`}</ul></div>` : ''}
      </div>
      <div class="dash-wide">
        ${!isGuest() && !isClient() ? renderSopAdminPanel(true) : ''}
        ${isGuest()?`<div class="card" style="margin:0"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">${ic('tag',17)} ${L('Paket Layanan Studio','Studio Packages')}</h3><button type="button" class="btn sm ghost" data-a="go" data-v="catalog">${L('Lihat Semua','View All')}</button></div><ul>${S.katalogLayanan.slice(0,4).map(k=>`<li class="row"><div class="rb"><b>${esc(k.name)}</b><small>${esc(k.deliverables||'')}</small></div><span class="bdg s-ok">${rp(k.publicPrice)}</span></li>`).join('')}</ul></div>`:`<div class="card" style="margin:0"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">${ic('list',17)} ${L('Ringkasan Job Terbaru','Recent Jobs Summary')}</h3><button type="button" class="btn sm ghost" data-a="go" data-v="log">${L('Semua Log','All Logs')}</button></div>${LOG_LOADING?`<div class="diag-skel"></div><div class="diag-skel"></div><div class="diag-skel"></div><div class="diag-skel"></div>`:`<div class="tbl-wrap"><table class="dt"><thead><tr><th>Job</th><th>${L('Jam','Hrs')}</th>${isGuest()?'':`<th>${L('Nilai','Amount')}</th>`}<th>Status</th></tr></thead><tbody>${S.jobs.slice(0,4).map(j=>`<tr><td><b>${esc(j.title)}</b><br><small class="mu">${esc(j.svc)}</small></td><td class="num">${j.hours}</td>${isGuest()?'':`<td class="num">${rp(j.income)}</td>`}<td><button type="button" class="bdg s-${j.status==='Dibayar'?'ok':j.status==='Selesai'?'mu':'wn'}" style="background:none;cursor:pointer" data-a="cycleStatus" data-v="${j.id}">${esc(j.status)}</button></td></tr>`).join('')||`<tr><td colspan="4" class="mu">${L('Belum ada job.','No jobs yet.')}</td></tr>`}</tbody></table></div>`}</div>`}
      </div>
    </div>`;
}

/* Functional Service Catalog (Productized Pricelist + Category Filter + Full CRUD + Visual Export) */
function getCatalogAnalytics() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const salesMap = {};
  (S.jobs || []).forEach(j => {
    if (!j || !j.svc || j.status === 'Batal') return;
    const k = String(j.svc).trim().toLowerCase();
    salesMap[k] = (salesMap[k] || 0) + 1;
  });
  let topName = '', topCount = 0;
  S.katalogLayanan.forEach(svc => {
    if (svc.showPublic === false || svc.featuredMode === 'none') return;
    const cnt = salesMap[String(svc.name || '').trim().toLowerCase()] || 0;
    if (cnt > topCount) { topCount = cnt; topName = svc.name; }
  });
  const pinnedExists = S.katalogLayanan.some(svc => svc.showPublic !== false && svc.featuredMode === 'pin');
  return { salesMap, topName, topCount, pinnedExists };
}

function isPkgFeatured(svc, analytics) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  if (!svc || svc.showPublic === false) return { featured: false, reason: '' };
  if (svc.featuredMode === 'none') return { featured: false, reason: 'none' };
  if (svc.featuredMode === 'pin') return { featured: true, reason: 'pin' };
  if (!analytics.pinnedExists && analytics.topCount > 0 && svc.name === analytics.topName) {
    return { featured: true, reason: 'auto' };
  }
  return { featured: false, reason: 'auto' };
}

function renderCatalog() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const m = getSetupMetrics(), owner = !isGuest();
  const analytics = getCatalogAnalytics();
  const baseList = S.katalogLayanan.map((svc, idx) => {
    const res = computeMandiri({ svc:svc.name, client:'Personal', mods:[], dc:{useStd:true} }, m);
    const pub = +svc.publicPrice || res.tiers[2].finalPrice;
    const margin = pub > 0 ? (pub * (1 - S.cfg.feePayment - S.cfg.pajak) - res.hpp) / pub : 0;
    const sales = analytics.salesMap[String(svc.name || '').trim().toLowerCase()] || 0;
    const featInfo = isPkgFeatured(svc, analytics);
    return { svc, idx, res, pub, margin, sales, featInfo };
  }).filter(x => owner || x.svc.showPublic !== false);

  const cats = ['ALL', ...new Set(baseList.map(x => normCat(x.svc.category)))];
  if (!cats.includes(CAT_FILTER)) { CAT_FILTER = 'ALL'; ctx.CAT_FILTER = 'ALL'; }
  let shown = CAT_FILTER === 'ALL' ? baseList : baseList.filter(x => normCat(x.svc.category) === CAT_FILTER);
  if (CAT_Q.trim()) {
    const q = CAT_Q.trim().toLowerCase();
    shown = shown.filter(x => (x.svc.name + ' ' + (x.svc.category||'') + ' ' + (x.svc.deliverables||'')).toLowerCase().includes(q));
  }
  if (CAT_SORT === 'popular') shown = [...shown].sort((a,b) => (b.featInfo.featured - a.featInfo.featured) || (b.sales - a.sales));
  else if (CAT_SORT === 'price_asc') shown = [...shown].sort((a,b) => a.pub - b.pub);
  else if (CAT_SORT === 'price_desc') shown = [...shown].sort((a,b) => b.pub - a.pub);
  else if (CAT_SORT === 'margin_desc' && owner) shown = [...shown].sort((a,b) => b.margin - a.margin);

  return `
    <div class="cat-head">
      <h2>${L('Katalog Paket & Pricelist','Service Packages & Pricing')} ${hp('katalogPublik')}</h2>
      <p class="mu" style="margin:0;font-size:13.5px">${owner ? L('Kelola kategori, paket publik/internal, sorotan Terlaris otomatis/manual, patokan pasar, & ekspor pricelist WhatsApp.','Manage categories, public/internal visibility, auto/manual Popular highlight, market benchmarks, & WhatsApp pricelist.') : L('Pilih paket pemotretan yang paling sesuai dengan kebutuhan acaramu.','Choose the photography package that best fits your event.')}</p>
    </div>
    ${owner ? `<div class="mob-btn-2" style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;justify-content:center">
      <button type="button" class="btn sm" data-a="addCatPkg">${ic('plus',14)} ${L('Tambah Paket Katalog','Add Catalog Package')}</button>
      <button type="button" class="btn sm ghost" data-a="exportCatalogJpg">${ic('dl',14)} ${L('Pricelist JPEG (WA)','Pricelist JPEG (WA)')}</button>
      <button type="button" class="btn sm ghost" data-a="exportCatalogPdf">${ic('file',14)} ${L('Pricelist PDF','Pricelist PDF')}</button>
      <button type="button" class="btn sm ghost" data-a="exportCatalog" title="${L('Cadangan JSON','JSON Backup')}">JSON</button>
    </div>` : ''}
    <div style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:10px">
      <input id="catSearch" value="${esc(CAT_Q)}" placeholder="${L('Cari nama paket atau fasilitas...','Search package or deliverables...')}" style="margin:0;max-width:250px;min-height:36px">
      <select id="catSortSel" style="margin:0;max-width:190px;min-height:36px">
        <option value="default" ${CAT_SORT==='default'?'selected':''}>${L('Urutan: Default','Sort: Default')}</option>
        <option value="popular" ${CAT_SORT==='popular'?'selected':''}>${L('Terlaris / Populer','Most Popular')}</option>
        <option value="price_asc" ${CAT_SORT==='price_asc'?'selected':''}>${L('Harga Termurah','Lowest Price')}</option>
        <option value="price_desc" ${CAT_SORT==='price_desc'?'selected':''}>${L('Harga Termahal','Highest Price')}</option>
        ${owner ? `<option value="margin_desc" ${CAT_SORT==='margin_desc'?'selected':''}>${L('Margin Tertinggi','Highest Margin')}</option>` : ''}
      </select>
    </div>
    <div class="pills" style="justify-content:center;margin-bottom:16px">
      ${cats.map(ct=>`<button type="button" class="pill ${CAT_FILTER===ct?'on':''}" data-a="catFilter" data-v="${esc(ct)}">${ct==='ALL'?L('Semua Kategori','All Categories'):esc(ct)}</button>`).join('')}
    </div>
    <div class="cat-grid">
      ${shown.map(({ svc, idx, res, pub, margin, sales, featInfo }) => {
        const isLoss = pub < res.hpp;
        const statusCls = isLoss || pub < res.tiers[0].finalPrice ? 'er' : pub < res.tiers[1].finalPrice ? 'wn' : 'ok';
        const statusLbl = isLoss ? L('RUGI','LOSS') : pub < res.tiers[1].finalPrice ? L('TIPIS','TIGHT') : L('SEHAT','SAFE');
        const mLow = +svc.mLow||0, mHigh = +svc.mHigh||0;
        const mktLbl = (mLow||mHigh) ? (mLow && pub < mLow ? L('Di bawah pasar','Below market') : mHigh && pub > mHigh ? L('Di atas pasar','Above market') : L('Sesuai pasar','In market range')) : '';
        const feats = String(svc.deliverables || `${svc.shoot} jam liputan, ${svc.fin} foto edit`).split(',').map(s=>s.trim()).filter(Boolean);
        const isPub = svc.showPublic !== false;
        const isFeat = featInfo.featured;
        const featBadge = isFeat ? (featInfo.reason === 'pin' ? L('★ POPULER','★ POPULAR') : L(`★ TERLARIS (${sales}×)`,`★ BEST SELLER (${sales}×)`)) : esc(svc.category||svc.diff||'STANDAR');
        return `
          <div class="pkg-card ${isFeat?'featured':''}" style="${!isPub?'opacity:.78;border-style:dashed':''}">
            <div>
              <div class="pkg-top">
                <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
                  <span class="pkg-badge">${featBadge}</span>
                  ${owner?`<span class="bdg ${isPub?'s-ok':'s-mu'}" style="font-size:10.5px">${isPub?L('Publik','Public'):L('Internal','Hidden')}</span>`:''}
                </div>
                <div class="pkg-price">${rp(pub)} <small>/ ${L('paket','pkg')}</small></div>
              </div>
              <h3 style="margin:0 0 4px;font-size:16px">${esc(svc.name)}</h3>
              <button type="button" class="btn sm ${isFeat?'':'dark'}" style="width:100%;border-radius:99px;margin:10px 0 4px" data-a="${owner?'useCatalogInInv':'bookPackageWa'}" data-v="${esc(svc.name)}:${pub}">${owner ? L('Buat Invoice','Create Invoice') : L('Tanya via WA','Ask on WA')}</button>
              <ul class="pkg-list">${feats.map(ft=>`<li>${ic('check',15)}<span>${esc(ft)}</span></li>`).join('')}</ul>
            </div>
            ${owner ? `
              <div style="border-top:1px solid var(--ln);padding-top:10px;margin-top:6px">
                <div class="pv" style="margin:0 0 8px;padding:8px 10px;font-size:12px">
                  ${L('HPP','COGS')}: <b>${rp(res.hpp)}</b> · Margin: <b class="${statusCls}">${pct(margin)} (${statusLbl})</b> · ${L('Rec','Rec')}: <b>${rp(res.tiers[2].finalPrice)}</b><br>
                  <span class="mu">${L('Terjual','Sold')}: <b>${sales}×</b> · ${L('Sorotan','Highlight')}: <b>${svc.featuredMode==='pin'?L('Disematkan Owner','Pinned by Owner'):svc.featuredMode==='none'?L('Nonaktif','Disabled'):L('Otomatis (Terlaris)','Auto (Best Seller)')}</b>${mktLbl?` · ${mktLbl}`:''}</span>
                </div>
                <div class="g2" style="gap:6px">
                  <label style="margin:0;font-size:11.5px">${L('Harga Publik','Public Price')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(pub)}" data-mkl-rp="publicPrice:${idx}" style="min-height:34px;font-size:13px"></label>
                  <label style="margin:0;font-size:11.5px">${L('Fasilitas (koma)','Deliverables')}<input value="${esc(svc.deliverables||'')}" data-mkl="deliverables:${idx}" style="min-height:34px;font-size:13px"></label>
                </div>
                <div class="pkg-acts-wrap">
                  <div class="pkg-acts-r1">
                    <button type="button" class="btn sm ghost" data-a="editCatPkg" data-v="${idx}">${L('Edit Detail','Edit')}</button>
                    <button type="button" class="btn sm ghost" data-a="toggleCatFeat" data-v="${idx}" title="${L('Ubah mode Populer (Auto / Sematkan / Mati)','Cycle Popular mode (Auto / Pin / Off)')}">${svc.featuredMode==='pin'?'★ Pin':svc.featuredMode==='none'?'☆ Off':'★ Auto'}</button>
                    <button type="button" class="btn sm ghost" data-a="cloneCatPkg" data-v="${idx}" title="${L('Duplikat Paket','Clone Package')}">${L('Duplikat','Clone')}</button>
                  </div>
                  <div class="pkg-acts-r2">
                    <button type="button" class="btn sm ghost" style="flex:1" data-a="toggleCatPub" data-v="${idx}" title="${L('Tampil di Klien/Kru','Toggle Public')}">${isPub?L('Sembunyikan','Hide'):L('Publikkan','Show')}</button>
                    <button type="button" class="btn sm ghost" data-a="useCatalogInCalc" data-v="${esc(svc.name)}" title="${L('Simulasi di Kalkulator','Simulate')}">${ic('calc',14)}</button>
                    <button type="button" class="btn sm ghost" data-a="useCatalogInCatat" data-v="${idx}" title="${L('Catat Job dari Paket ini','Log Job from Package')}">${ic('edit',14)}</button>
                    <button type="button" class="ib" style="width:34px;height:34px;flex:none" data-a="delKl" data-v="${idx}" title="${L('Hapus','Delete')}">${ic('trash',14)}</button>
                  </div>
                </div>
              </div>` : ''}
          </div>`;
      }).join('') || `<p class="mu" style="grid-column:1/-1;text-align:center">${L('Belum ada paket pada kategori atau pencarian ini.','No packages match this category or search.')}</p>`}
    </div>`;
}

function showCatPkgModal(idx) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  CATPKG_DIRTY = false; ctx.CATPKG_DIRTY = false;
  const m = $('#pinModal'); if (!m) return; m.hidden = false;
  const isNew = idx < 0;
  const x = isNew ? { category:'Lamaran & Prewed', name:'', shoot:3, fin:40, editMin:6, dc:100000, diff:'Standar', publicPrice:1500000, mLow:0, mMid:0, mHigh:0, deliverables:'3 jam liputan, 40 foto edit, Google Drive', showPublic:true, featuredMode:'auto' } : S.katalogLayanan[idx];
  const cats = [...new Set([...STD_CATS, ...S.katalogLayanan.map(k=>k.category).filter(Boolean)])];
  m.innerHTML = `<div class="modal-card" style="width:min(95vw,560px);max-height:90vh;overflow-y:auto">
    <h3 style="margin:0 0 10px">${isNew ? L('Tambah Paket Katalog','Add Catalog Package') : L('Edit Detail Paket','Edit Package Details')}</h3>
    <div class="g2">
      <label>${L('Nama Paket','Package Name')}<input id="cp_name" value="${esc(x.name)}" placeholder="Contoh: Foto Produk Katalog"></label>
      <label>${L('Kategori','Category')}<input id="cp_cat" list="cp_cat_list" value="${esc(x.category||'Lainnya')}" placeholder="Wedding / Lamaran / Wisuda"><datalist id="cp_cat_list">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label>
    </div>
    <div class="g3">
      <label>${L('Kesulitan','Difficulty')}<select id="cp_diff">${['Mudah','Standar','Sulit'].map(d=>`<option ${x.diff===d?'selected':''}>${d}</option>`).join('')}</select></label>
      <label>${L('Jam Shoot','Shoot Hrs')}<input id="cp_shoot" type="number" min="0.5" step="0.5" value="${x.shoot}"></label>
      <label>${L('Foto Final','Final Photos')}<input id="cp_fin" type="number" min="0" value="${x.fin}"></label>
    </div>
    <div class="g3">
      <label>${L('Edit (mnt/ft)','Edit (min/pic)')}<input id="cp_editMin" type="number" min="0" step="0.5" value="${x.editMin}"></label>
      <label>${L('Direct Cost (Rp)','Direct Cost (Rp)')}<input id="cp_dc" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.dc||0)}"></label>
      <label>${L('Harga Publik (Rp)','Public Price (Rp)')}<input id="cp_pub" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.publicPrice||0)}"></label>
    </div>
    <div class="g3">
      <label>${L('Pasar Min (Rp)','Market Low')}<input id="cp_mLow" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.mLow||0)}"></label>
      <label>${L('Pasar Tengah (Rp)','Market Mid')}<input id="cp_mMid" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.mMid||0)}"></label>
      <label>${L('Pasar Atas (Rp)','Market High')}<input id="cp_mHigh" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.mHigh||0)}"></label>
    </div>
    <label>${L('Mode Sorotan Populer','Popular Highlight Mode')}<select id="cp_feat"><option value="auto" ${(x.featuredMode||'auto')==='auto'?'selected':''}>${L('Otomatis (Berdasarkan Paket Terlaris di Log Job)','Automatic (Highest Job Count)')}</option><option value="pin" ${x.featuredMode==='pin'?'selected':''}>${L('Sematkan sebagai Populer (Manual Owner)','Pin as Popular (Owner Override)')}</option><option value="none" ${x.featuredMode==='none'?'selected':''}>${L('Jangan Sorot','Never Highlight')}</option></select></label>
    <label>${L('Fasilitas / Deliverables (pisahkan koma)','Deliverables (comma-separated)')}<textarea id="cp_deliv" rows="2">${esc(x.deliverables||'')}</textarea></label>
    <label class="srow" style="border:0;padding:4px 0"><span>${L('Tampilkan di Mode Klien & Kru','Visible in Client & Crew Mode')}</span><input id="cp_pubvis" type="checkbox" ${x.showPublic!==false?'checked':''} style="width:18px;min-height:18px;margin:0"></label>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px">
      <button type="button" class="btn sm ghost" data-a="closePin">${L('Batal','Cancel')}</button>
      <button type="button" class="btn sm" data-a="saveCatPkg" data-v="${idx}">${L('Simpan Paket','Save Package')}</button>
    </div>
  </div>`;
}

function calcStepRow(id, label, sub, val, ph, unit, step) {
  return `<div class="calc-step-row">
    <div class="calc-step-meta"><b>${label}</b><small class="mu">${sub}</small></div>
    <div class="calc-stepper">
      <button type="button" class="calc-step-btn" data-a="calcStepNum" data-v="${id}:-${step}" aria-label="Kurangi ${label}">−</button>
      <input id="${id}" type="number" min="0" step="${step}" value="${esc(val)}" placeholder="${esc(ph)}" aria-label="${label}">
      <span class="calc-step-unit">${unit}</span>
      <button type="button" class="calc-step-btn" data-a="calcStepNum" data-v="${id}:+${step}" aria-label="Tambah ${label}">+</button>
    </div>
  </div>`;
}

function renderCalc() {
  const S = ctx.S, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL;

  const tabs = `<div class="pills calc-mode-pills"><button type="button" class="pill ${CALC_TAB==='mandiri'?'on':''}" data-a="calcTab" data-v="mandiri">${L('Job Mandiri (1 Klien)','Self-Managed (1 Client)')}</button><button type="button" class="pill ${CALC_TAB==='freelance'?'on':''}" data-a="calcTab" data-v="freelance">${L('Freelance (Tawaran Vendor)','Freelance (Vendor Offer)')}</button><button type="button" class="pill ${CALC_TAB==='volume'?'on':''}" data-a="calcTab" data-v="volume">${L('Volume (Per Orang)','Volume (Per Person)')}</button><button type="button" class="pill ${CALC_TAB==='bundling'?'on':''}" data-a="calcTab" data-v="bundling">${L('Bundling (2–4 Paket)','Bundling (2–4 Packages)')}</button></div>`;
  let body = '';
  if (CALC_TAB === 'mandiri') {
    const _seenSvc = new Set();
    const uniqSvcs = (S.katalogLayanan || []).filter(x => {
      if (!x || !x.name) return false;
      const k = String(x.name).trim().toLowerCase();
      if (_seenSvc.has(k)) return false;
      _seenSvc.add(k);
      return true;
    });
    const curSvc = uniqSvcs.find(x=>x.name===C_JOB.svc)||{};
    const svcChips = uniqSvcs.map(x=>`<button type="button" class="calc-chip ${x.name===C_JOB.svc?'on':''}" data-a="calcPickSvc" data-v="${esc(x.name)}">${esc(x.name)}</button>`).join('');
    const modSlots = [0,1,2,3,4].map(i => `<div class="calc-mod-row"><select id="cj_mod${i}"><option value="">-- Modifier ${i+1} --</option>${S.modifiers.map(m=>`<option value="${m.id}" ${m.id===C_JOB.mods[i].id?'selected':''}>${esc(m.name)} (${m.type==='%'?pct(m.val):rp(m.val)})</option>`).join('')}</select><input id="cj_mq${i}" type="number" min="1" value="${C_JOB.mods[i].qty}" aria-label="Qty modifier ${i+1}"></div>`).join('');
    body = `
      <div class="calc-shell">
        <div class="calc-steps">
          <div class="card calc-step">
            <div class="calc-step-hd">
              <span class="calc-step-num">1</span>
              <div><h3>${L('Pekerjaan apa?','What type of job?')}</h3><p class="mu">${L('Pilih layanan agar estimasi jam & biaya dasar langsung terisi, lalu sesuaikan seperlunya.','Pick a service to preload default hours & costs, then tweak as needed.')}</p></div>
            </div>
            ${svcChips ? `<div class="calc-chip-grid">${svcChips}</div>` : ''}
            <label>${L('Nama Job','Job Title')}<input id="cj_title" value="${esc(C_JOB.title)}" placeholder="${L('Contoh: Foto Lamaran Budi & Sari','e.g. Engagement Budi & Sari')}"></label>
            <div class="g2">
              <label>${L('Jenis Layanan','Service Type')}<select id="cj_svc"><option value="" ${!C_JOB.svc?'selected':''}>— ${L('Pilih Layanan','Select Service')} —</option>${uniqSvcs.map(x=>`<option ${x.name===C_JOB.svc?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
              <label>${L('Tipe Klien','Client Type')}<select id="cj_cli"><option value="" ${!C_JOB.client?'selected':''}>— ${L('Pilih Tipe Klien','Select Client Type')} —</option>${S.cfg.clientTypes.map(x=>`<option ${x.name===C_JOB.client?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
            </div>
            <label><span class="hp-wrap">${L('Override Kesulitan','Difficulty Override')} ${hp('kesulitan')}</span><select id="cj_diff"><option value="">${L('Default Katalog','Catalog Default')}</option>${Object.keys(S.cfg.kesulitan).map(k=>`<option ${k===C_JOB.diffOverride?'selected':''}>${k}</option>`).join('')}</select></label>
          </div>

          <div class="card calc-step">
            <div class="calc-step-hd">
              <span class="calc-step-num">2</span>
              <div><h3>${L('Berapa lama kamu kerja?','How long will you work?')}</h3><p class="mu">${L('Ketik angka langsung atau pakai tombol − dan +. Waktu editing & revisi sering terlewat dihitung.','Type directly or use − and +. Editing and revision time are easy to overlook.')}</p></div>
            </div>
            <div class="calc-step-list">
              ${calcStepRow('cjo_shoot', L('Shooting / Motret','Shooting'), L('Waktu produksi di lokasi','On-site shoot duration'), C_JOB.ov.shoot, curSvc.shoot??3, L('jam','hrs'), 0.5)}
              ${calcStepRow('cjo_trip', L('Perjalanan','Travel'), L('Berangkat & pulang lokasi','Round-trip commute'), C_JOB.ov.trip, curSvc.trip??1, L('jam','hrs'), 0.5)}
              ${calcStepRow('cjo_adm', L('Admin & Komunikasi','Admin & Client Chat'), L('Brief, chat, invoice, jadwal','Brief, chat, invoice, scheduling'), C_JOB.ov.adm, curSvc.adm??0.5, L('jam','hrs'), 0.5)}
              ${calcStepRow('cjo_deliv', L('Delivery & Kirim File','Delivery'), L('Upload galeri / serah hasil','Gallery upload / handover'), C_JOB.ov.deliv, curSvc.deliv??0.5, L('jam','hrs'), 0.5)}
            </div>
            <details class="adv" style="margin-top:10px">
              <summary>${L('Detail Culling, Editing, Survey & Revisi','Culling, Editing, Survey & Revision Details')}</summary>
              <div class="g3" style="margin-top:8px">
                <label>${L('Survey (jam)','Survey (hrs)')}<input id="cjo_surv" type="number" step="0.5" value="${C_JOB.ov.surv}" placeholder="${curSvc.surv??0}"></label>
                <label>${L('Foto Mentah','RAW Photos')}<input id="cjo_raw" type="number" value="${C_JOB.ov.raw}" placeholder="${curSvc.raw??350}"></label>
                <label>${L('Foto Final','Final Photos')}<input id="cjo_fin" type="number" value="${C_JOB.ov.fin}" placeholder="${curSvc.fin??40}"></label>
                <label>${L('Edit mnt/ft','Edit min/photo')}<input id="cjo_editMin" type="number" step="0.5" value="${C_JOB.ov.editMin}" placeholder="${curSvc.editMin??4}"></label>
                <label>${L('Revisi (0–1)','Revision (0–1)')}<input id="cjo_revPct" type="number" step="0.05" value="${C_JOB.ov.revPct}" placeholder="${curSvc.revPct??0.15}"></label>
              </div>
            </details>
            <div class="calc-subbar" id="calcSubLabor"></div>
          </div>

          <div class="card calc-step">
            <div class="calc-step-hd">
              <span class="calc-step-num">3</span>
              <div><h3>${L('Uang yang keluar untuk job ini','Direct job costs & gear rental')}</h3><p class="mu">${L('Biaya nyata karena ada job ini (transport, makan, asisten, sewa alat/studio, cetak).','Out-of-pocket expenses caused by this job (transport, meals, crew, rentals, print).')}</p></div>
            </div>
            <input id="cjd_useStd" type="checkbox" ${C_JOB.dc.useStd?'checked':''} hidden>
            <div class="pills" style="margin:0 0 10px" role="tablist" aria-label="${L('Mode Biaya Langsung','Direct Cost Mode')}">
              <button type="button" class="pill ${C_JOB.dc.useStd?'on':''}" data-a="calcDcMode" data-v="std">${L('Estimasi Cepat','Quick Estimate')} (${rp(curSvc.dc||0)})</button>
              <button type="button" class="pill ${!C_JOB.dc.useStd?'on':''}" data-a="calcDcMode" data-v="detail">${L('Rincian Detail','Itemized Costs')}</button>
            </div>
            ${C_JOB.dc.useStd ? `
            <div class="pv" style="margin:0 0 10px">${L('Memakai cadangan biaya langsung paket dari katalog sebesar','Uses the catalog lump-sum direct cost of')} <b>${rp(curSvc.dc||0)}</b>. ${L('Pos rincian disembunyikan agar tidak dobel hitung. Ubah angka default di Pengaturan → Master Data.','Itemized fields are hidden to prevent double-counting. Edit the default in Settings → Master Data.')}</div>
            <div class="g2">
              <label>${L('Paket Alat Sewa (Tambahan)','Rental Gear (Optional)')}<select id="cj_rent"><option value="">${L('Tanpa Sewa','No Rental')}</option>${S.gearRent.map(r=>`<option value="${r.id}" ${r.id===C_JOB.rentId?'selected':''}>${esc(r.name)} (${rp(r.rate)})</option>`).join('')}</select></label>
              <label>${L('Hari Sewa','Rental Days')}<input id="cj_rdays" type="number" min="1" value="${esc(C_JOB.rentDays)}" placeholder="1"></label>
            </div>` : `
            <div class="pv" style="margin:0 0 10px">${L('Hanya angka yang kamu isi di bawah yang dihitung — biaya standar katalog otomatis diabaikan (Rp 0).','Only the costs entered below are counted — the catalog lump-sum is automatically set to Rp 0.')}</div>
            <div class="g2">
              <label>${L('Paket Alat Sewa','Rental Gear Package')}<select id="cj_rent"><option value="">${L('Tanpa Sewa','No Rental')}</option>${S.gearRent.map(r=>`<option value="${r.id}" ${r.id===C_JOB.rentId?'selected':''}>${esc(r.name)} (${rp(r.rate)})</option>`).join('')}</select></label>
              <label>${L('Hari Sewa','Rental Days')}<input id="cj_rdays" type="number" min="1" value="${esc(C_JOB.rentDays)}" placeholder="1"></label>
              <label>${L('Jarak PP (km)','Round-trip (km)')}<input id="cjd_km" type="number" min="0" value="${esc(C_JOB.dc.km)}" placeholder="0"></label>
              <label>${L('Tol / Parkir (Rp)','Toll / Parking (Rp)')}<input id="cjd_tol" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_JOB.dc.tol)}" placeholder="0"></label>
              <label>${L('Makan / Minum Tim','Team Meals')}<input id="cjd_meal" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_JOB.dc.meal)}" placeholder="0"></label>
              <label>${L('Asisten (jam)','Assistant (hrs)')}<input id="cjd_assistHr" type="number" step="0.5" value="${esc(C_JOB.dc.assistHr)}" placeholder="0"></label>
              <label>${L('Sewa Studio / Lokasi','Studio / Venue Rental')}<input id="cjd_studio" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_JOB.dc.studio)}" placeholder="0"></label>
              <label>${L('Properti','Props')}<input id="cjd_prop" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_JOB.dc.prop)}" placeholder="0"></label>
            </div>
            <details class="adv" style="margin-top:8px">
              <summary>${L('Cetak Album, Vendor & Talangan Klien','Album Print, Vendor & Pass-Through')} ${hp('talangan')}</summary>
              <div class="g2" style="margin-top:8px">
                <label>${L('Cetak Album (Rp)','Album Print (Rp)')}<input id="cjd_print" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_JOB.dc.print)}" placeholder="0"></label>
                <label>${L('Tagih Cetak ke Klien?','Bill Print to Client?')}<select id="cjd_printPt"><option value="0" ${!C_JOB.dc.printPt?'selected':''}>${L('Tidak (HPP)','No (COGS)')}</option><option value="1" ${C_JOB.dc.printPt?'selected':''}>${L('Ya (Talangan)','Yes (Pass-Through)')}</option></select></label>
                <label>${L('MUA / Vendor','MUA / Vendor')}<input id="cjd_vendor" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_JOB.dc.vendor)}" placeholder="0"></label>
                <label>${L('Tagih Vendor ke Klien?','Bill Vendor to Client?')}<select id="cjd_vendorPt"><option value="0" ${!C_JOB.dc.vendorPt?'selected':''}>${L('Tidak (HPP)','No (COGS)')}</option><option value="1" ${C_JOB.dc.vendorPt?'selected':''}>${L('Ya (Talangan)','Yes (Pass-Through)')}</option></select></label>
              </div>
            </details>`}
            ${(()=>{
              const _sg = (S.gearOwned || []).filter(g => g && g.active && g.deprMode === 'session');
              if (!_sg.length) return '';
              const _selG = Array.isArray(C_JOB.gearIds) ? C_JOB.gearIds : [];
              const _mG = getSetupMetrics();
              const _sMap = _mG.gearSessionMap || {};
              return `<div style="margin:10px 0 8px"><small class="mu" style="display:block;margin-bottom:5px"><b>${L('Alat Per Sesi (Opsional — anti double-counting)','Per-Session Gear (Optional — no double-counting)')}</b></small><div style="display:flex;gap:6px;flex-wrap:wrap">${_sg.map(g => `<button type="button" class="calc-chip ${_selG.includes(g.id)?'on':''}" data-a="calcToggleGear" data-v="${esc(g.id)}">${esc(g.name)} (${rp(_sMap[g.id]||0)})</button>`).join('')}</div></div>`;
            })()}
            <div class="calc-subbar" id="calcSubDc"></div>
          </div>

          <div class="card calc-step">
            <details class="adv calc-step-det">
              <summary><span class="calc-step-num sm">4</span><span><b>${L('Modifier & Add-on (5 Slot)','Modifiers & Add-ons (5 Slots)')}</b> <small class="mu">${L('Opsional — tambah biaya ekstra/diskon','Optional — extra deliverables or surcharges')}</small></span></summary>
              <div style="margin-top:10px">${modSlots}</div>
            </details>
          </div>
        </div>

        <aside class="calc-sticky" id="calcResultPane">
          <div class="card calc-summary-card">
            <div id="calcSummaryDynamic"></div>
            <div class="calc-check-box">
              <label for="cj_plan" class="calc-check-lbl">${L('Sudah punya harga sendiri? Cek di sini','Already have a quote? Check profit here')}</label>
              <div class="calc-rp-wrap">
                <span class="calc-rp-pfx">Rp</span>
                <input id="cj_plan" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_JOB.planPrice)}" placeholder="${L('Contoh: 1.500.000','e.g. 1.500.000')}">
              </div>
              <div id="calcPlanVerdict" class="calc-plan-verdict"></div>
            </div>
            <div class="calc-check-box" style="margin-top:10px">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">
                <label for="cj_simPct" class="calc-check-lbl" style="margin:0">${L('Simulasi Markup vs. Margin','Markup vs. Margin Simulator')} ${hp('simMarkupMargin')}</label>
                <div style="display:flex;align-items:center;gap:4px">
                  <input id="cj_simPct" type="number" min="1" max="90" step="1" value="${Math.max(1,Math.min(90,+(C_JOB.simPct||30)))}" style="width:62px;padding:4px 7px;text-align:right;margin:0">
                  <span class="mu" style="font-size:12px">%</span>
                </div>
              </div>
              <div id="calcSimMm"></div>
            </div>
            <div id="calcSummaryActions"></div>
          </div>
        </aside>
      </div>`;
  } else if (CALC_TAB === 'freelance') {
    const _seenRole = new Set();
    const uniqRoles = (S.katalogFreelance || []).filter(x => { if (!x || !x.name) return false; const k = String(x.name).trim().toLowerCase(); if (_seenRole.has(k)) return false; _seenRole.add(k); return true; });
    const roleChips = uniqRoles.map(x => `<button type="button" class="calc-chip ${x.name===C_FREE.role?'on':''}" data-a="calcPickFreeRole" data-v="${esc(x.name)}">${esc(x.name)}</button>`).join('');
    body = `
      <div class="calc-shell">
        <div class="calc-steps">
          <div class="card calc-step">
            <div class="calc-step-hd">
              <span class="calc-step-num">1</span>
              <div><h3>${L('Evaluasi Tawaran Vendor','Vendor Offer Evaluation')} ${hp('tarifUmum')}</h3><p class="mu">${L('Cek apakah fee dari vendor masih masuk akal setelah dipotong jam kerja, transport, dan susut alat.','Verify whether a vendor fee makes sense after hours, travel, and gear wear.')}</p></div>
            </div>
            ${roleChips ? `<div class="calc-chip-grid">${roleChips}</div>` : ''}
            <label>${L('Nama Job / Vendor','Job / Vendor Name')}<input id="cf_title" value="${esc(C_FREE.title)}" placeholder="${L('Contoh: Vendor X - Wedding Kudus','e.g. Vendor X - Wedding')}"></label>
            <div class="g2"><label>${L('Peran','Role')}<select id="cf_role"><option value="" ${!C_FREE.role?'selected':''}>— ${L('Pilih Peran','Select Role')} —</option>${S.katalogFreelance.map(x=>`<option ${x.name===C_FREE.role?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label><label>${L('Tawaran Vendor (Rp)','Vendor Offer (Rp)')}<input id="cf_offer" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_FREE.offer)}" placeholder="${L('Contoh: 250.000','e.g. 250.000')}"></label></div>
            <div class="g2"><label>${L('Makan Ditanggung?','Meals Provided?')}<select id="cf_meal"><option value="" ${!C_FREE.meal?'selected':''}>— ${L('Pilih','Select')} —</option><option ${C_FREE.meal==='Ya'?'selected':''}>Ya</option><option ${C_FREE.meal==='Tidak'?'selected':''}>Tidak</option></select></label><label>${L('Proyeksi Job/Bln','Est. Jobs/Month')}<input id="cf_jpm" type="number" min="1" value="${esc(C_FREE.jobsPerMonth)}" placeholder="${L('Contoh: 6','e.g. 6')}"></label></div>
            <div class="g2"><label>${L('Job Strategis?','Strategic Job?')}<select id="cf_strat"><option value="" ${!C_FREE.strategic?'selected':''}>— ${L('Pilih','Select')} —</option><option ${C_FREE.strategic==='Tidak'?'selected':''}>Tidak</option><option ${C_FREE.strategic==='Ya'?'selected':''}>Ya</option></select></label><label>${L('Alat Pribadi','Own Gear')}<select id="cf_gearown"><option value="">Default</option><option ${C_FREE.gearOwn==='Tidak (alat vendor)'?'selected':''}>Tidak (alat vendor)</option><option ${C_FREE.gearOwn==='Sebagian (HP/flash pribadi)'?'selected':''}>Sebagian (HP/flash pribadi)</option><option ${C_FREE.gearOwn==='Penuh (alat sendiri)'?'selected':''}>Penuh (alat sendiri)</option></select></label></div>
            <details class="adv" style="margin-top:8px"><summary>${L('Override Waktu & Jarak','Time & Distance Override')}</summary><div class="g3" style="margin-top:8px"><label>${L('Hadir','Attend')}<input id="cfo_attend" type="number" step="0.5" value="${C_FREE.ov.attend}"></label><label>Trip<input id="cfo_trip" type="number" step="0.5" value="${C_FREE.ov.trip}"></label><label>${L('Tunggu','Wait')}<input id="cfo_wait" type="number" step="0.5" value="${C_FREE.ov.wait}"></label><label>Edit<input id="cfo_edit" type="number" step="0.5" value="${C_FREE.ov.edit}"></label><label>${L('Jarak km','Dist km')}<input id="cfo_km" type="number" value="${C_FREE.ov.km}"></label><label>${L('Tol/Parkir','Toll/Park')}<input id="cf_tol" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_FREE.tol)}" placeholder="0"></label></div></details>
          </div>
        </div>
        <aside class="calc-sticky" id="calcResultPane"></aside>
      </div>`;
  } else if (CALC_TAB === 'volume') {
    const _seenVol = new Set();
    const uniqVols = (S.katalogVolume || []).filter(x => { if (!x || !x.name) return false; const k = String(x.name).trim().toLowerCase(); if (_seenVol.has(k)) return false; _seenVol.add(k); return true; });
    const volChips = uniqVols.map(x => `<button type="button" class="calc-chip ${x.name===C_VOL.svc?'on':''}" data-a="calcPickVolSvc" data-v="${esc(x.name)}">${esc(x.name)}</button>`).join('');
    body = `
      <div class="calc-shell">
        <div class="calc-steps">
          <div class="card calc-step">
            <div class="calc-step-hd">
              <span class="calc-step-num">1</span>
              <div><h3>${L('Kalkulator Volume (Per Orang)','Volume Pricing (Per Person)')} ${hp('jamTetap')}</h3><p class="mu">${L('Cocok untuk foto wisuda, raport, yearbook, atau grup massal dengan matriks N=20–500.','Ideal for school portraits, yearbooks, or bulk shoots with N=20–500 matrix.')}</p></div>
            </div>
            ${volChips ? `<div class="calc-chip-grid">${volChips}</div>` : ''}
            <label>${L('Nama Job','Job Title')}<input id="cv_title" value="${esc(C_VOL.title)}" placeholder="${L('Contoh: Foto Raport TK Melati','e.g. School Portrait')}"></label>
            <div class="g2"><label>${L('Layanan Volume','Volume Service')}<select id="cv_svc"><option value="" ${!C_VOL.svc?'selected':''}>— ${L('Pilih Layanan','Select Service')} —</option>${S.katalogVolume.map(x=>`<option ${x.name===C_VOL.svc?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label><label>${L('Tipe Klien','Client Type')}<select id="cv_cli"><option value="" ${!C_VOL.client?'selected':''}>— ${L('Pilih Tipe Klien','Select Client Type')} —</option>${S.cfg.clientTypes.map(x=>`<option ${x.name===C_VOL.client?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div>
            <div class="g2"><label>${L('Jumlah Peserta (N)','Participants (N)')}<input id="cv_n" type="number" min="1" value="${esc(C_VOL.n)}" placeholder="${L('Contoh: 80','e.g. 80')}"></label><label>${L('Jam Tersedia','Available Hours')}<input id="cv_av" type="number" min="0.5" step="0.5" value="${esc(C_VOL.availHours)}" placeholder="${L('Contoh: 4','e.g. 4')}"></label></div>
            <div class="g2"><label>${L('Asisten Tambahan','Extra Assistants')}<input id="cv_ast" type="number" min="0" value="${esc(C_VOL.extraAssist)}" placeholder="0"></label><label>${L('Harga Rencana / Org','Planned Price / Person')}<input id="cv_plan" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_VOL.planPerPerson)}" placeholder="${L('Contoh: 20.000','e.g. 20.000')}"></label></div>
            <div class="g2"><label>${L('Paket Sewa','Rental Package')}<select id="cv_rent"><option value="">${L('Tanpa Sewa','No Rental')}</option>${S.gearRent.map(r=>`<option value="${r.id}" ${r.id===C_VOL.rentId?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label><label>${L('Hari Sewa','Rental Days')}<input id="cv_rdays" type="number" min="1" value="${esc(C_VOL.rentDays)}" placeholder="1"></label></div>
          </div>
        </div>
        <aside class="calc-sticky" id="calcResultPane"></aside>
      </div>`;
  } else if (CALC_TAB === 'bundling') {
    const C_BND = ctx.C_BND || { title:'', client:'', items:['','','',''], ohSavePct:20, transportSaveRp:'', discountPct:10 };
    const bItems = Array.isArray(C_BND.items) ? C_BND.items : ['','','',''];
    const _seenBnd = new Set();
    const uniqBndSvcs = (S.katalogLayanan || []).filter(x => { if (!x || !x.name) return false; const k = String(x.name).trim().toLowerCase(); if (_seenBnd.has(k)) return false; _seenBnd.add(k); return true; });
    const katOpts = (selectedVal, req) => `<option value="" ${!selectedVal?'selected':''}>${req ? L('— Pilih Paket —','— Select Package —') : L('— Opsional —','— Optional —')}</option>` + uniqBndSvcs.map(x => `<option value="${esc(x.name)}" ${x.name===selectedVal?'selected':''}>${esc(x.name)} (${rp(x.publicPrice, true)})</option>`).join('');
    const bndPresets = [];
    if (uniqBndSvcs.length >= 2) bndPresets.push({ label: `${uniqBndSvcs[0].name.split(' (')[0]} + ${uniqBndSvcs[1].name.split(' (')[0]}`, val: '0,1' });
    if (uniqBndSvcs.length >= 3) bndPresets.push({ label: `${uniqBndSvcs[1].name.split(' (')[0]} + ${uniqBndSvcs[2].name.split(' (')[0]}`, val: '1,2' });
    if (uniqBndSvcs.length >= 4) bndPresets.push({ label: `${uniqBndSvcs[3].name.split(' (')[0]} + ${uniqBndSvcs[4]?.name ? uniqBndSvcs[4].name.split(' (')[0] : uniqBndSvcs[0].name.split(' (')[0]}`, val: uniqBndSvcs[4] ? '3,4' : '3,0' });
    const bndChips = bndPresets.map(pr => `<button type="button" class="calc-chip" data-a="calcPickBundlePreset" data-v="${pr.val}">${esc(pr.label)}</button>`).join('');
    body = `
      <div class="calc-shell">
        <div class="calc-steps">
          <div class="card calc-step">
            <div class="calc-step-hd">
              <span class="calc-step-num">1</span>
              <div><h3>${L('Kalkulator Paket Bundling (2–4 Layanan)','Bundling Package Calculator (2–4 Services)')}</h3><p class="mu">${L('Gabungkan 2–4 paket dari katalog untuk menghitung penghematan overhead & batas diskon aman.','Combine 2–4 catalog packages to compute overhead savings & the maximum safe discount.')}</p></div>
            </div>
            ${bndChips ? `<div class="calc-chip-grid">${bndChips}</div>` : ''}
            <label>${L('Nama Paket Bundling (Opsional)','Bundle Package Name (Optional)')}<input id="cb_title" value="${esc(C_BND.title||'')}" placeholder="${L('Contoh: All-In Wedding Gold (Prewed + Akad + Resepsi)','e.g. All-In Wedding Gold (Prewed + Ceremony + Reception)')}"></label>
            <div class="g2">
              <label>${L('Layanan 1 (Wajib)','Service 1 (Required)')}<select id="cb_s0">${katOpts(bItems[0]||'', true)}</select></label>
              <label>${L('Layanan 2 (Wajib)','Service 2 (Required)')}<select id="cb_s1">${katOpts(bItems[1]||'', true)}</select></label>
            </div>
            <div class="g2">
              <label>${L('Layanan 3 (Opsional)','Service 3 (Optional)')}<select id="cb_s2">${katOpts(bItems[2]||'', false)}</select></label>
              <label>${L('Layanan 4 (Opsional)','Service 4 (Optional)')}<select id="cb_s3">${katOpts(bItems[3]||'', false)}</select></label>
            </div>
            <div class="g2">
              <label>${L('Tipe Klien','Client Type')}<select id="cb_cli"><option value="" ${!C_BND.client?'selected':''}>— ${L('Default','Default')} —</option>${(S.cfg.clientTypes||[]).map(x=>`<option ${x.name===C_BND.client?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
              <label>${L('Simulasi Diskon Bundling (%)','Simulated Bundle Discount (%)')}<input id="cb_disc" type="number" min="0" max="80" step="0.5" value="${esc(C_BND.discountPct !== undefined && C_BND.discountPct !== '' ? C_BND.discountPct : 10)}" placeholder="10"></label>
            </div>
            <div class="g2">
              <label>${L('Efisiensi Overhead / Admin / Trip (%)','Overhead / Admin / Trip Efficiency (%)')}<input id="cb_ohsave" type="number" min="0" max="60" step="1" value="${esc(C_BND.ohSavePct !== undefined && C_BND.ohSavePct !== '' ? C_BND.ohSavePct : 20)}" placeholder="20"></label>
              <label>${L('Hemat Transport / DC Gabungan (Rp)','Combined Transport / DC Savings (Rp)')}<input id="cb_trsave" class="rp-inp" type="text" inputmode="numeric" value="${fmtInp(C_BND.transportSaveRp)}" placeholder="0"></label>
            </div>
          </div>
        </div>
        <aside class="calc-sticky" id="calcResultPane"></aside>
      </div>`;
  }
  return tabs + body + `<div id="calcMobBar" class="calc-mob-bar"></div>`;
}

function hydrateTableLabels(root=document) {
  try {
    root.querySelectorAll('table.dt').forEach(tbl => {
      const hdrs = [...tbl.querySelectorAll('thead th')].map(th => (th.textContent||'').replace(/\s*\?\s*$/,'').trim());
      if (!hdrs.length) return;
      tbl.querySelectorAll('tbody tr').forEach(tr => {
        [...tr.children].forEach((td, i) => {
          if (td.tagName === 'TD' && !td.hasAttribute('data-lbl') && hdrs[i]) td.setAttribute('data-lbl', hdrs[i]);
        });
      });
    });
  } catch (e) {}
}

function shortRp(n) {
  const v = Math.abs(Number(n) || 0);
  const sgn = (Number(n) || 0) < 0 ? '-' : '';
  if (v >= 1000000) return `${sgn}Rp ${(v/1000000).toFixed(v%1000000===0?0:(v%100000===0?1:2)).replace('.',',')} jt`;
  if (v >= 1000) return `${sgn}Rp ${Math.round(v/1000)} rb`;
  return `${sgn}Rp ${Math.round(v)}`;
}

function patchCalcResult() {
  const CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL;
  saveCalcSim();
  const pane = $('#calcResultPane'); if (!pane) return;
  const m = getSetupMetrics();
  if (CALC_TAB === 'mandiri') {
    const r = computeMandiri(C_JOB, m);
    const tierIdx = Math.max(0, Math.min(r.tiers.length - 1, Number.isFinite(+ctx.CALC_TIER_IDX) ? +ctx.CALC_TIER_IDX : 2));
    const sel = r.tiers[tierIdx] || r.tiers[0];
    const guest = isGuest();

    // Update left step subtotal bars
    const subLabor = $('#calcSubLabor');
    if (subLabor) {
      subLabor.innerHTML = `<span>${L('Total tenaga & jam kerja','Labor & total hours')} <b>(${r.totalHours.toFixed(1)} ${L('jam','hrs')})</b></span><b>${guest ? '—' : rp(r.upah)}</b>`;
    }
    const subDc = $('#calcSubDc');
    if (subDc) {
      subDc.innerHTML = `<span>${L('Total biaya langsung (DC)','Total direct cost (DC)')}${r.gearSessionCost ? ` <small class="mu">(${L('incl. susut sesi','incl. sess depr')} ${rp(r.gearSessionCost)})</small>` : ''}${r.passThroughBilled ? ` <small class="mu">(+${rp(r.passThroughBilled)} ${L('talangan','pass-thru')})</small>` : ''}</span><b>${guest ? '—' : rp(r.dcHpp)}</b>`;
    }

    // Stacked breakdown bar values
    const upahVal = Math.max(0, r.upah || 0);
    const dcVal = Math.max(0, r.dcHpp || 0);
    const ohVal = Math.max(0, (r.oh || 0) + (r.kontingensiRp || 0));
    const profVal = Math.max(0, sel.profitRealRp || 0);
    const sumSeg = Math.max(1, upahVal + dcVal + ohVal + profVal);
    const pUpah = (upahVal / sumSeg) * 100;
    const pDc = (dcVal / sumSeg) * 100;
    const pOh = (ohVal / sumSeg) * 100;
    const pProf = (profVal / sumSeg) * 100;

    const dyn = $('#calcSummaryDynamic');
    if (dyn) {
      dyn.innerHTML = `
        <div class="calc-sum-kicker">${L('REKOMENDASI HARGA 1 KLIEN','RECOMMENDED PRICE (1 CLIENT)')} ${hp('profitTier')}</div>
        <div class="calc-tier-grid" role="tablist" aria-label="Pilihan Tier Harga">
          ${r.tiers.map((tr, idx) => `<button type="button" role="tab" aria-selected="${idx===tierIdx?'true':'false'}" class="calc-tier-card ${idx===tierIdx?'on':''}" data-a="calcPickTier" data-v="${idx}">
            <b>${esc(tr.name)}</b>
            <span>${shortRp(tr.finalPrice)}</span>
          </button>`).join('')}
        </div>
        <div class="calc-price-hero">${rp(sel.finalPrice)}</div>
        <div class="calc-price-sub">
          ${esc(sel.name)} · <b>${r.totalHours.toFixed(1)} ${L('jam','hrs')}</b> · ${esc(sel.market)}${sel.totalBill !== sel.finalPrice ? `<br>${L('Total tagihan incl. talangan','Total bill incl. pass-through')}: <b>${rp(sel.totalBill)}</b>` : ''}
        </div>
        ${guest ? '' : `
        <div class="calc-stack-bar" aria-label="Komposisi Harga">
          <i class="seg-upah" style="width:${pUpah.toFixed(1)}%" title="${L('Upah kerja','Labor')}: ${rp(upahVal)}"></i>
          <i class="seg-dc" style="width:${pDc.toFixed(1)}%" title="${L('Biaya job','Direct cost')}: ${rp(dcVal)}"></i>
          <i class="seg-oh" style="width:${pOh.toFixed(1)}%" title="${L('Overhead & risiko','Overhead & buffer')}: ${rp(ohVal)}"></i>
          <i class="seg-prof" style="width:${pProf.toFixed(1)}%" title="${L('Untung bersih','Net profit')}: ${rp(profVal)}"></i>
        </div>
        <div class="calc-legend">
          <div class="calc-leg-row"><span><i class="dot seg-upah"></i>${L('Upah kerja kamu','Your labor')}</span><b>${rp(upahVal)}</b></div>
          <div class="calc-leg-row"><span><i class="dot seg-dc"></i>${L('Biaya langsung (DC)','Direct job cost')}</span><b>${rp(dcVal)}</b></div>
          <div class="calc-leg-row"><span><i class="dot seg-oh"></i>${L('Overhead & cadangan','Overhead & buffer')}</span><b>${rp(ohVal)}</b></div>
          <div class="calc-leg-row"><span><i class="dot seg-prof"></i>${L('Untung bersih','Net profit')} (${pct(sel.profitRealPct)})</span><b class="${sel.profitRealRp>=0?'ok':'er'}">${rp(sel.profitRealRp)}</b></div>
          <div class="calc-leg-row is-total"><span>${L('Modal HPP','COGS / HPP')} ${hp('hppModal')}</span><b>${rp(r.hpp)}</b></div>
          <div class="calc-leg-row"><span>${L('Efektif / jam','Effective / hr')}</span><b>${rp(sel.effPerHr)}</b></div>
        </div>`}`;
    }

    const pv = $('#calcPlanVerdict');
    if (pv) {
      if (C_JOB.planPrice !== '' && +C_JOB.planPrice > 0) {
        const vCls = r.verdict.includes('BONCOS') ? 'er' : (r.verdict.includes('TIPIS') ? 'wn' : 'ok');
        pv.innerHTML = `<div class="calc-verdict-pill is-${vCls}">${L('Vonis','Verdict')}: <b>${esc(r.verdict)}</b>${guest ? '' : ` · ${L('Laba','Profit')}: <b>${rp(r.planProfit)}</b> (${pct(r.planMargin)})`}</div>`;
      } else {
        pv.innerHTML = `<small class="mu">${L('Ketik harga yang biasa kamu pasang untuk cek untung atau ruginya secara instan.','Enter your usual quote to instantly check profit or loss.')}</small>`;
      }
    }

    const simMm = $('#calcSimMm');
    if (simMm && !guest && window.SmartLogCalc && typeof window.SmartLogCalc.compareMarkupMargin === 'function') {
      const sPct = Math.max(1, Math.min(90, +(C_JOB.simPct || 30)));
      const cmp = window.SmartLogCalc.compareMarkupMargin(r.hpp, sPct / 100, r.cutPct);
      simMm.innerHTML = `<div class="g2" style="gap:6px;font-size:12px">
        <div style="padding:7px 9px;border-radius:9px;border:1px solid var(--ln);background:var(--pn)"><small class="mu">${L('Harga Markup','Markup Price')} (+${sPct}%)</small><br><b>${rp(cmp.markupPrice)}</b><br><small class="mu">${L('Net','Net')}: ${pct(cmp.markupNetPct)}</small></div>
        <div style="padding:7px 9px;border-radius:9px;border:1px solid color-mix(in srgb,var(--ok) 40%,var(--ln));background:color-mix(in srgb,var(--ok) 8%,var(--pn))"><small class="mu">${L('Harga Margin','Margin Price')} (${sPct}%)</small><br><b>${rp(cmp.marginPrice)}</b><br><small class="ok">${L('Target aman','Safe target')}</small></div>
      </div>${cmp.validMargin && cmp.diffRp > 0 ? `<small class="mu" style="display:block;margin-top:5px;line-height:1.4">${L('Selisih','Gap')}: <b>${rp(cmp.diffRp)}</b> — ${L('pakai markup saja memberi net','markup alone nets')} <b>${pct(cmp.markupNetPct)}</b>.</small>` : ''}`;
    } else if (simMm) {
      simMm.innerHTML = '';
    }

    const act = $('#calcSummaryActions');
    if (act) {
      act.innerHTML = `
        <div class="calc-sum-actions">
          <button type="button" class="btn sm" data-a="sendCalcToCatat" data-v="mandiri">${ic('plus',14)} ${L('Catat sebagai Job','Log as Job')}</button>
          <button type="button" class="btn sm ghost" data-a="sendCalcToInv" data-v="${sel.finalPrice}">${L('Buat Invoice','Create Invoice')}</button>
          <button type="button" class="btn sm ghost" data-a="shareCalcSummary">${L('Bagikan','Share')}</button>
          <button type="button" class="btn sm ghost" data-a="copyCalcSummary">${L('Salin Ringkasan','Copy Summary')}</button>
          <button type="button" class="btn sm ghost" data-a="resetCalcTab">${L('Reset','Reset')}</button>
        </div>`;
    }
    const mobBar = document.getElementById('calcMobBar');
    if (mobBar) {
      mobBar.innerHTML = `<div class="calc-mob-info"><small>${esc(sel.name)}</small><b>${rp(sel.finalPrice)}</b></div><button type="button" class="btn sm" data-a="scrollCalcSummary">${L('Rincian ↑','Details ↑')}</button>`;
    }
  } else if (CALC_TAB === 'freelance') {
    const r = computeFreelance(C_FREE, m);
    const hasPosOffer = r.hasOffer && Number(C_FREE.offer) > 0;
    const fCls = !hasPosOffer ? '' : (String(r.decision||'').includes('TOLAK') ? 'er' : (String(r.decision||'').includes('NEGO') ? 'wn' : 'ok'));
    const fStandar = r.tiers[1] || r.tiers[0] || { label:'Layak', minFee:0 };
    pane.innerHTML = `<div class="card calc-summary-card">
      <div class="calc-sum-kicker">${L('KEPUTUSAN TAWARAN VENDOR','VENDOR OFFER VERDICT')}</div>
      <div class="calc-price-hero ${fCls}" style="font-size:${hasPosOffer?26:22}px">${hasPosOffer ? esc(r.decision) : L('Masukkan Tawaran','Enter Offer')}</div>
      <div class="calc-price-sub">${L('Total jam','Total hours')}: <b>${r.totalHours} ${L('jam','hrs')}</b>${isGuest()||!hasPosOffer?'':' · Net/Jam: <b>'+rp(r.netPerHr)+'</b>'+(r.jpm?' · '+L('Proyeksi','Est.')+' '+r.jpm+'×/bln: <b>'+rp(r.projMonth)+'</b> ('+pct(r.pctTarget)+' target)':'')}<br>${L('Saran Lembur','Overtime')}: <b>${rp(r.overtimeRate)}/jam</b> · Edit: <b>${rp(r.editRate)}/jam</b></div>
      ${hasPosOffer ? `<div class="calc-verdict-pill is-${fCls||'ok'}" style="margin-bottom:10px">${L('Tawaran saat ini','Current offer')}: <b>${rp(Number(C_FREE.offer)||0)}</b> · ${L('Patokan layak','Fair baseline')}: <b>${rp(fStandar.minFee)}</b></div>` : `<div class="pv" style="margin-bottom:10px">${L('Pilih peran di kiri lalu isi nominal tawaran vendor untuk melihat vonis ambil, nego, atau tolak secara instan.','Select a role on the left and enter the vendor offer to get an instant accept, negotiate, or decline verdict.')}</div>`}
      <div class="tbl-wrap"><table class="dt"><thead><tr><th>${L('Tier Minimal','Min Tier')}</th><th>${L('Tarif Min','Min Fee')}</th><th>${L('Per Jam','Per Hr')}</th><th>${L('Selisih','Diff')}</th></tr></thead><tbody>${r.tiers.map(tr=>`<tr><td><b>${esc(tr.label)}</b></td><td class="num">${rp(tr.minFee)}</td><td class="num">${rp(tr.perHour)}</td><td class="num ${!hasPosOffer||tr.diff===null?'mu':(tr.diff>=0?'ok':'er')}">${!hasPosOffer||tr.diff===null?'—':((tr.diff>=0?'+':'')+rp(tr.diff))}</td></tr>`).join('')}</tbody></table></div>
      <div class="calc-sum-actions" style="margin-top:12px">
        <button type="button" class="btn sm" data-a="sendCalcToCatat" data-v="freelance">${ic('plus',14)} ${L('Catat sebagai Job','Log as Job')}</button>
        <button type="button" class="btn sm ghost" data-a="shareCalcSummary">${L('Bagikan','Share')}</button>
        <button type="button" class="btn sm ghost" data-a="copyCalcSummary">${L('Salin Ringkasan','Copy Summary')}</button>
        <button type="button" class="btn sm ghost" data-a="resetCalcTab">${L('Reset','Reset')}</button>
      </div>
    </div>`;
    const mobBar = document.getElementById('calcMobBar');
    if (mobBar) {
      mobBar.innerHTML = `<div class="calc-mob-info"><small>${hasPosOffer ? esc(r.decision) : L('Tarif Layak Min','Fair Min Fee')}</small><b>${rp(hasPosOffer ? Number(C_FREE.offer) : fStandar.minFee)}</b></div><button type="button" class="btn sm" data-a="scrollCalcSummary">${L('Rincian ↑','Details ↑')}</button>`;
    }
  } else if (CALC_TAB === 'volume') {
    const r = computeVolume(C_VOL, m);
    const vFloor = r.tiers[0] || { perOrg: 0, totalJob: 0 };
    const vStd = r.tiers[2] || r.tiers[0] || { name:'Standar', perOrg: 0, totalJob: 0 };
    const planPp = Number(C_VOL.planPerPerson) || 0;
    const vVerdictCls = planPp < vFloor.perOrg ? 'er' : (planPp < vStd.perOrg ? 'wn' : 'ok');
    const vVerdictTxt = planPp < vFloor.perOrg ? L('BONCOS (Di bawah batas bawah)','LOSS (Below floor)') : (planPp < vStd.perOrg ? L('TIPIS (Di bawah Standar)','THIN (Below Standard)') : L('AMAN / UNTUNG','SAFE / PROFITABLE'));
    pane.innerHTML = `<div class="card calc-summary-card">
      <div class="calc-sum-kicker">${L('REKOMENDASI HARGA PER ORANG','PER-PERSON PRICE RECOMMENDATION')}</div>
      <div class="calc-price-hero">${r.hasN ? `${rp(vStd.perOrg)}<small style="font-size:13px;font-weight:600;color:var(--mu)"> / ${L('org','pax')}</small>` : L('Isi Jumlah N','Enter N')}</div>
      <div class="calc-price-sub">${r.hasN ? `${esc(vStd.name)} · Total Job: <b>${rp(vStd.totalJob)}</b> · ${L('Kapasitas','Capacity')}: <b>${r.neededPhotog} ${L('fotografer','photographers')}</b> (${r.shootHr.toFixed(1)} ${L('jam','hrs')}) · ${L('Impas Min','Break-even')} ${hp('impas')}: <b>${r.minImpas?r.minImpas+' '+L('peserta','pax'):'-'}</b>` : L('Masukkan jumlah peserta (N) untuk melihat harga khusus; matriks N=20–500 di bawah tetap aktif.','Enter participants (N) for exact pricing; N=20–500 matrix below stays active.')}</div>
      ${r.hasN && planPp > 0 ? `<div class="calc-verdict-pill is-${vVerdictCls}" style="margin-bottom:10px">${L('Cek harga rencana','Planned price check')} (${rp(planPp)}/org): <b>${vVerdictTxt}</b></div>` : ''}
      <div class="tbl-wrap"><table class="dt"><thead><tr><th>Tier</th><th>${L('Harga/Org','Price/Pax')}</th><th>${L('Total Job','Total Job')}</th></tr></thead><tbody>${r.tiers.map(tr=>`<tr><td><b>${esc(tr.name)}</b></td><td class="num">${r.hasN?rp(tr.perOrg):'—'}</td><td class="num">${r.hasN?rp(tr.totalJob):'—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="tbl-wrap" style="margin-top:10px"><table class="dt"><thead><tr><th>N</th><th>Batas Bawah</th><th>Aman</th><th>Standar</th><th>Premium</th><th>Prestige</th></tr></thead><tbody>${r.matrixN.map(mx=>`<tr><td class="num">${mx.qty}</td><td class="num">${rp(mx['Batas Bawah'])}</td><td class="num">${rp(mx['Aman'])}</td><td class="num">${rp(mx['Standar'])}</td><td class="num">${rp(mx['Premium'])}</td><td class="num">${rp(mx['Prestige'])}</td></tr>`).join('')}</tbody></table></div>
      <div class="calc-sum-actions" style="margin-top:12px">
        <button type="button" class="btn sm" data-a="sendCalcToCatat" data-v="volume">${ic('plus',14)} ${L('Catat sebagai Job','Log as Job')}</button>
        <button type="button" class="btn sm ghost" data-a="shareCalcSummary">${L('Bagikan','Share')}</button>
        <button type="button" class="btn sm ghost" data-a="copyCalcSummary">${L('Salin Ringkasan','Copy Summary')}</button>
        <button type="button" class="btn sm ghost" data-a="resetCalcTab">${L('Reset','Reset')}</button>
      </div>
    </div>`;
    const mobBar = document.getElementById('calcMobBar');
    if (mobBar) {
      mobBar.innerHTML = `<div class="calc-mob-info"><small>${r.hasN ? `${esc(vStd.name)} · ${C_VOL.n} org` : L('Volume Per Orang','Per Person')}</small><b>${r.hasN ? `${rp(vStd.perOrg)}/org` : '—'}</b></div><button type="button" class="btn sm" data-a="scrollCalcSummary">${L('Rincian ↑','Details ↑')}</button>`;
    }
  } else if (CALC_TAB === 'bundling') {
    const C_BND = ctx.C_BND || { title:'', client:'', items:['','','',''], ohSavePct:20, transportSaveRp:'', discountPct:10 };
    const r = computeBundling(C_BND, m);
    if (!r.isValid) {
      pane.innerHTML = `<div class="card calc-summary-card">
        <div class="calc-sum-kicker">${L('RINGKASAN BUNDLING','BUNDLING SUMMARY')}</div>
        <div class="calc-price-hero" style="font-size:22px">${L('Pilih ≥2 Paket','Pick ≥2 Packages')}</div>
        <div class="pv wn" style="margin:8px 0 12px">${L('Gunakan tombol preset cepat di kiri atau pilih minimal <b>2 paket layanan</b> untuk menghitung harga bundling, penghematan overhead, dan batas diskon maksimal yang aman.','Use a quick preset on the left or pick at least <b>2 catalog packages</b> to compute bundle pricing, overhead savings, and maximum safe discount.')}</div>
        <div class="calc-sum-actions"><button type="button" class="btn sm ghost" data-a="resetCalcTab">${L('Reset','Reset')}</button></div>
      </div>`;
      const mobBar = document.getElementById('calcMobBar');
      if (mobBar) mobBar.innerHTML = `<div class="calc-mob-info"><small>${L('Bundling','Bundling')}</small><b>${L('Pilih ≥2 paket','Pick ≥2')}</b></div><button type="button" class="btn sm" data-a="scrollCalcSummary">${L('Rincian ↑','Details ↑')}</button>`;
    } else {
      const vCls = r.verdict.includes('BONCOS') ? 'er' : (r.verdict.includes('TIPIS') ? 'wn' : 'ok');
      pane.innerHTML = `<div class="card calc-summary-card">
        <div class="calc-sum-kicker">${L('HASIL KALKULASI BUNDLING','BUNDLING RESULT')}</div>
        <div class="calc-price-hero">${rp(r.bundleOfferPrice, true)}</div>
        <div class="pv ${vCls}" style="margin:6px 0 10px">
          ${L('Status Harga','Price Verdict')}: <b>${esc(r.verdict)}</b> · ${r.count} ${L('paket','packages')} · ${L('Total Jam','Total Hours')}: <b>${r.bundleHours.toFixed(1)} ${L('jam','hrs')}</b> (${L('hemat','saved')} ${r.savedSharedHours.toFixed(1)} ${L('jam','hrs')})<br>
          ${L('Total Harga Normal','Total Normal Price')}: <b>${rp(r.totalNormalPrice, true)}</b> · ${L('Diskon Maks (Aman)','Max Safe Disc.')}: <b>${r.maxSafeDiscountPct.toFixed(1)}%</b>
          ${isGuest() ? '' : `<br>${L('Hemat OH & Transport','Saved OH & Transport')}: <b>${rp(r.totalSavings, true)}</b> · HPP: <b>${rp(r.bundleHpp, true)}</b> · ${L('Laba Bersih','Net Profit')}: <b>${rp(r.bundleNetProfit, true)}</b> (${pct(r.bundleMarginPct)})`}
        </div>
        <div class="tbl-wrap"><table class="dt"><thead><tr><th>Tier</th><th>${L('Harga Paket','Bundle Price')}</th>${isGuest()?'':`<th>${L('Margin','Margin')}</th><th>${L('Laba/Jam','Net/Hr')}</th>`}<th>${L('Diskon Maks','Max Disc.')}</th></tr></thead><tbody>${r.tiers.map(tr=>`<tr><td><b>${esc(tr.name)}</b></td><td class="num">${rp(tr.finalPrice, true)}</td>${isGuest()?'':`<td class="num">${pct(tr.profitRealPct)}</td><td class="num">${rp(tr.effPerHr, true)}</td>`}<td class="num"><b>${tr.maxDiscountPct.toFixed(1)}%</b></td></tr>`).join('')}</tbody></table></div>
        <div class="calc-sum-actions" style="margin-top:12px">
          <button type="button" class="btn sm" data-a="saveBundleToCatalog">${ic('plus',14)} ${L('Simpan ke Katalog','Save to Catalog')}</button>
          <button type="button" class="btn sm ghost" data-a="sendCalcToCatat" data-v="bundling">${L('Catat sebagai Job','Log as Job')}</button>
          <button type="button" class="btn sm ghost" data-a="sendCalcToInv" data-v="${r.bundleOfferPrice}">${L('Buat Invoice','Create Invoice')}</button>
          <button type="button" class="btn sm ghost" data-a="shareCalcSummary">${L('Bagikan','Share')}</button>
          <button type="button" class="btn sm ghost" data-a="copyCalcSummary">${L('Salin Ringkasan','Copy Summary')}</button>
          <button type="button" class="btn sm ghost" data-a="resetCalcTab">${L('Reset','Reset')}</button>
        </div>
      </div>`;
      const mobBar = document.getElementById('calcMobBar');
      if (mobBar) mobBar.innerHTML = `<div class="calc-mob-info"><small>${r.count} ${L('paket bundling','bundled pkgs')}</small><b>${rp(r.bundleOfferPrice, true)}</b></div><button type="button" class="btn sm" data-a="scrollCalcSummary">${L('Rincian ↑','Details ↑')}</button>`;
    }
  }
  hydrateTableLabels(pane);
}

/* Catat + Templates */
function renderCrewBoxHTML(mode, hc, d = {}) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  if (mode === 'Freelance' || !hc || hc === '0') return '';
  const rpVal = v => (v === '' || v === null || v === undefined || v === 0) ? '' : fmtNum(v);
  if (hc === '1') {
    const roles = (S.katalogFreelance||[]).map(x=>x.name);
    const curRole = d.crewRole || roles[0] || 'Asisten Fotografer';
    const autoFee = d.crewFee !== undefined && d.crewFee !== '' ? d.crewFee : calcCrewEstimate(curRole, d.gearOwn||'Penuh (alat sendiri)');
    return `<div class="g2" style="margin-top:6px;padding:10px;border:1px solid var(--bd);border-radius:12px;background:var(--bg-soft)"><label>${L('Peran Kru (Tarif Studio)','Crew Role (Studio Rate)')}<select id="jf_crew_role" name="crewRole">${roles.map(r=>`<option ${r===curRole?'selected':''}>${esc(r)}</option>`).join('')}</select></label><label>${L('Estimasi Fee Kru (Rp)','Est. Crew Fee (Rp)')}<input id="jf_crew_fee" name="crewFee" class="rp-inp" type="text" inputmode="numeric" value="${rpVal(autoFee)}" placeholder="150.000"><small class="mu" style="display:block;margin-top:3px;font-size:11px">${L('Otomatis ikut Peran & Alat Lapangan (bisa diedit)','Auto from Role & Gear (editable)')}</small></label></div>`;
  }
  const flNames = Object.values(S.freelancerRates||{}).map(x=>x&&x.name).filter(Boolean);
  const bench = getFreelanceBenchmark(d.svc||'');
  return `<div class="g2" style="margin-top:6px;padding:10px;border:1px solid var(--bd);border-radius:12px;background:var(--bg-soft)"><label>${L('Nama Freelancer (Rate Card Sendiri)','Freelancer Name (Own Rate Card)')}<input id="jf_crew_name" name="crewName" list="jf_fl_list" value="${esc(d.crewName||'')}" placeholder="${L('Contoh: Andi / Rizky','e.g. Alex / Sam')}"><datalist id="jf_fl_list">${flNames.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label><label>${L('Fee Deal Freelancer (Rp)','Agreed Freelancer Fee (Rp)')}<input id="jf_crew_fee" name="crewFee" class="rp-inp" type="text" inputmode="numeric" value="${rpVal(d.crewFee||'')}" placeholder="${fmtNum(bench)}"><small class="mu" id="jf_fl_bench" style="display:block;margin-top:3px;font-size:11px">${L('Patokan rate studio','Studio benchmark')}: ${rp(bench)} · ${L('Alat lapangan hanya atur susut studio','Gear only affects studio depr')}</small></label></div>`;
}
function renderCatat() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const d = S.draft || { title:'', client:'', mode:'Mandiri', svc:'', eventDate:localDateStr(), estHours:'', hours:'', estCost:'', cost:'', crewName:'', crewRole:'', crewFee:'', sopFlow:'auto', income:'', status:'Draft', note:'', gearOwn:'Penuh (alat sendiri)', includeEdit:'0', hasCrew:'0', includePrint:'1' };
  const mode = d.mode || 'Mandiri';
  const numVal = v => (v === '' || v === null || v === undefined) ? '' : v;
  const rpVal = v => (v === '' || v === null || v === undefined || v === 0) ? '' : fmtNum(v);
  const modeSvcs = getSvcsForMode(mode);
  const svcOpts = modeSvcs.includes(d.svc) ? modeSvcs : [d.svc, ...modeSvcs].filter(Boolean);
  const cliLbl = mode === 'Freelance' ? L('Vendor Pemberi Job','Hiring Vendor') : mode === 'Volume' ? L('Instansi / Klien','School / Client') : L('Klien','Client');
  const cliPh = mode === 'Freelance' ? L('Contoh: Angga Visual Studio','e.g. Partner Studio') : mode === 'Volume' ? L('Contoh: TK Pertiwi / Angkatan 2026','e.g. School / Org Name') : L('Contoh: Budi & Sari','e.g. Alex & Mia');
  return `
    <div class="cols">
      <form class="card" id="jobForm" autocomplete="off">
        <h3>${L('Catat Pekerjaan & Template Cepat','Log Job & Quick Templates')}</h3>
        <div class="pills tpl-scroll" style="margin:0 0 10px">${S.templates.map(tp=>`<button type="button" class="pill" data-a="applyTpl" data-v="${tp.id}">Template: ${esc(tp.name)}</button>`).join('')}</div>
        <div class="g2"><label>${L('Nama Job','Job Title')}<input name="title" required value="${esc(d.title)}" placeholder="${L('Contoh: Foto Lamaran Budi & Sari','e.g. Engagement Shoot Alex & Mia')}"></label><label><span id="jf_cli_lbl">${cliLbl}</span><input id="jf_cli_inp" name="client" value="${esc(d.client)}" placeholder="${cliPh}"></label></div>
        <div class="g2"><label>${L('Tanggal Acara','Event Date')}<input name="eventDate" type="date" value="${esc(d.eventDate||localDateStr())}"></label><label>${L('Jam Acara','Event Time')}<input name="time" type="time" value="${esc(d.time||'09:00')}"></label></div><div class="g2"><label>Mode<select id="jf_mode" name="mode"><option value="Mandiri" ${mode==='Mandiri'?'selected':''}>${L('Mandiri (Vendor Pribadi)','Mandiri (Own Studio)')}</option><option value="Freelance" ${mode==='Freelance'?'selected':''}>${L('Freelance (Ikut Vendor Lain)','Freelance (For Vendor)')}</option><option value="Volume" ${mode==='Volume'?'selected':''}>${L('Volume (Massal Pribadi)','Volume (Own Bulk)')}</option></select></label><label>${L('Layanan / Peran','Service / Role')}<select id="jf_svc" name="svc"><option value="" ${!d.svc?'selected':''}>— ${L('Pilih Layanan','Select Service')} —</option>${svcOpts.map(s=>`<option ${s===d.svc?'selected':''}>${esc(s)}</option>`).join('')}</select></label></div>
        <div id="jf_mode_opts">
          ${mode==='Freelance'?`<div class="g2"><label>${L('Kepemilikan Alat','Gear Used')}<select name="gearOwn"><option value="Tidak (alat vendor)" ${(d.gearOwn||'').startsWith('Tidak')?'selected':''}>${L('Alat Vendor (0% susut)','Vendor Gear (0% depr)')}</option><option value="Sebagian (HP/flash pribadi)" ${(d.gearOwn||'').startsWith('Sebagian')?'selected':''}>${L('Sebagian (HP/Flash pribadi)','Partial (Own phone/flash)')}</option><option value="Penuh (alat sendiri)" ${(d.gearOwn||'').startsWith('Penuh')?'selected':''}>${L('Alat Sendiri Penuh','Full Own Gear')}</option></select></label><label>${L('Cakupan Kerja (Akad)','Scope (Agreement)')}<select name="includeEdit"><option value="0" ${d.includeEdit!=='1'?'selected':''}>${L('Tanpa Edit (Serah Memory/Mentah)','No Edit (Hand Over RAWs)')}</option><option value="1" ${d.includeEdit==='1'?'selected':''}>${L('Termasuk Edit (Sesuai Akad)','Includes Editing (Agreed)')}</option></select></label></div>`
          :mode==='Volume'?`<label>${L('Cakupan Produksi','Production Scope')}<select name="includePrint"><option value="1" ${d.includePrint!=='0'?'selected':''}>${L('Foto Sendiri, Cetak & Serah Klien','Shoot, Print & Deliver to Client')}</option><option value="0" ${d.includePrint==='0'?'selected':''}>${L('Foto Sendiri & Soft File Saja','Shoot & Soft Files Only')}</option></select></label><div class="g2"><label>${L('Pelaksana & Delegasi (Volume)','Execution / Delegation')} ${hp('delegasi')}<select id="jf_has_crew" name="hasCrew"><option value="0" ${!d.hasCrew||d.hasCrew==='0'?'selected':''}>${L('Kerjakan Sendiri (Solo)','Solo Execution')}</option><option value="1" ${d.hasCrew==='1'?'selected':''}>${L('Dibantu Kru (Saya Tetap Turun)','With Assistant (Owner Shoots)')}</option><option value="del_photo" ${d.hasCrew==='del_photo'?'selected':''}>${L('Delegasi ke Freelancer (Foto Saja, Saya Edit)','Delegate to Freelancer (Shoot Only)')}</option><option value="del_full" ${d.hasCrew==='del_full'?'selected':''}>${L('Delegasi ke Freelancer (Foto + Edit Sekalian)','Delegate to Freelancer (Shoot + Edit)')}</option></select></label><label>${L('Alat Lapangan (Jika Delegasi/Kru)','Field Gear (If Delegated)')}<select id="jf_gear_own" name="gearOwn"><option value="Penuh (alat sendiri)" ${!d.gearOwn||(d.gearOwn||'').startsWith('Penuh')?'selected':''}>${L('Full Alat Saya (100% susut)','Full Own Gear (100% depr)')}</option><option value="Sebagian (HP/flash pribadi)" ${(d.gearOwn||'').startsWith('Sebagian')?'selected':''}>${L('Sebagian Alat Saya (50% susut)','Partial Own Gear (50% depr)')}</option><option value="Tidak (alat vendor)" ${(d.gearOwn||'').startsWith('Tidak')?'selected':''}>${L('Full Alat Kru/Freelancer (0% susut)','Full Crew/Freelancer Gear (0% depr)')}</option></select></label></div>`
          :`<div class="g2"><label>${L('Pelaksana & Delegasi (Mode Mandiri)','Execution / Delegation')} ${hp('delegasi')}<select id="jf_has_crew" name="hasCrew"><option value="0" ${!d.hasCrew||d.hasCrew==='0'?'selected':''}>${L('Kerjakan Sendiri (Solo)','Solo Execution')}</option><option value="1" ${d.hasCrew==='1'?'selected':''}>${L('Dibantu Kru (Saya Tetap Turun)','With Assistant (Owner Shoots)')}</option><option value="del_photo" ${d.hasCrew==='del_photo'?'selected':''}>${L('Delegasi ke Freelancer (Foto Saja, Saya Edit)','Delegate to Freelancer (Shoot Only)')}</option><option value="del_full" ${d.hasCrew==='del_full'?'selected':''}>${L('Delegasi ke Freelancer (Foto + Edit Sekalian)','Delegate to Freelancer (Shoot + Edit)')}</option></select></label><label>${L('Alat Lapangan (Jika Delegasi/Kru)','Field Gear (If Delegated)')}<select id="jf_gear_own" name="gearOwn"><option value="Penuh (alat sendiri)" ${!d.gearOwn||(d.gearOwn||'').startsWith('Penuh')?'selected':''}>${L('Full Alat Saya (100% susut)','Full Own Gear (100% depr)')}</option><option value="Sebagian (HP/flash pribadi)" ${(d.gearOwn||'').startsWith('Sebagian')?'selected':''}>${L('Sebagian Alat Saya (50% susut)','Partial Own Gear (50% depr)')}</option><option value="Tidak (alat vendor)" ${(d.gearOwn||'').startsWith('Tidak')?'selected':''}>${L('Full Alat Kru/Freelancer (0% susut)','Full Crew/Freelancer Gear (0% depr)')}</option></select></label></div>`}
        </div>
        <div id="jf_crew_box_wrap" class="sl-collapse ${mode!=='Freelance'&&d.hasCrew&&d.hasCrew!=='0'?'is-open':''}"><div class="sl-collapse-inner"><div id="jf_crew_box">${renderCrewBoxHTML(mode, d.hasCrew||'0', d)}</div></div></div>
        <details class="adv" style="margin:10px 0" ${window.innerWidth>=768?'open':''}><summary>${L('Detail Jam, Biaya & Antrean SOP (Opsional)','Hours, Cost & SOP Queue Details (Optional)')} ${hp('sopStudio')}</summary>
        <label style="margin-bottom:8px">${L('Alur Link Google Drive & Antrean SOP','Google Drive Link & SOP Queue Flow')}<select name="sopFlow"><option value="auto" ${!d.sopFlow||d.sopFlow==='auto'?'selected':''}>${L('Otomatis Sesuai Mode & Pelaksana','Auto by Mode & Execution')}</option><option value="out_client" ${d.sopFlow==='out_client'?'selected':''}>${L('Kirim Link Drive ke Klien (Normal)','Send Drive Link to Client (Normal)')}</option><option value="in_then_out" ${d.sopFlow==='in_then_out'?'selected':''}>${L('Terima RAW dari Kru/Freelancer → Edit → Klien','Receive Team RAW → Edit → Client')}</option><option value="in_review_out" ${d.sopFlow==='in_review_out'?'selected':''}>${L('Terima Hasil Edit Freelancer → QA → Klien','Receive Freelancer Edits → QA → Client')}</option><option value="skip_sop" ${d.sopFlow==='skip_sop'?'selected':''}>${L('Tanpa Antrean SOP Klien (Vendor/Internal)','Skip Client SOP Queue (Vendor/Internal)')}</option></select></label>
        <div class="g2"><label>${L('Jam Estimasi','Est. Hours')}<input name="estHours" type="number" step="0.5" value="${numVal(d.estHours)}" placeholder="${L('Contoh: 11.5','e.g. 11.5')}"></label><label>${L('Jam Aktual','Actual Hours')}<input name="hours" type="number" step="0.5" value="${numVal(d.hours)}" placeholder="${L('Contoh: 11.5','e.g. 11.5')}"></label></div>
        <div class="g2"><label>${L('Biaya Langsung Est. (Rp)','Est. Direct Cost (Rp)')}<input name="estCost" class="rp-inp" type="text" inputmode="numeric" value="${rpVal(d.estCost)}" placeholder="${L('Contoh: 250.000','e.g. 250,000')}"></label><label>${L('Biaya Langsung Aktual (Rp)','Actual Direct Cost (Rp)')}<input name="cost" class="rp-inp" type="text" inputmode="numeric" value="${rpVal(d.cost)}" placeholder="${L('Contoh: 250.000','e.g. 250,000')}"></label></div>
        </details>
        <div class="g2"><label>${L('Pendapatan Disepakati (Rp)','Agreed Revenue (Rp)')}<input name="income" class="rp-inp" type="text" inputmode="numeric" value="${rpVal(d.income)}" placeholder="${L('Contoh: 1.500.000','e.g. 1,500,000')}"></label><label>Status<select name="status"><option ${d.status==='Draft'?'selected':''}>Draft</option><option ${d.status==='Selesai'?'selected':''}>Selesai</option><option ${d.status==='Dibayar'?'selected':''}>Dibayar</option></select><small class="mu" style="display:block;margin:4px 0 10px;font-size:11px;line-height:1.4">${L('Draft: rencana/DP · Selesai: kerja rampung, belum lunas · Dibayar: lunas','Draft: planned/deposit · Selesai: shot done, unpaid · Dibayar: paid')}</small></label></div>
        <label>${L('Catatan','Notes')}<input name="note" value="${esc(d.note||'')}" placeholder="${L('Contoh: Lokasi outdoor, serah SD card ke vendor / kirim Drive...','e.g. Outdoor venue, hand over RAWs / send Drive...')}"></label>
        <div class="pv" id="pv"></div>
        <button type="submit" class="btn" style="width:100%">${ic('plus',16)} ${L('Simpan Job, Jadwal & Task','Save Job, Schedule & Tasks')}</button>
      </form>
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px"><h3 style="margin:0">${L('Log Terbaru','Recent Logs')}</h3>${S.logs.length?`<button type="button" class="btn sm ghost" data-a="go" data-v="log">${L('Semua Log','All Logs')}</button>`:''}</div>${(() => { const actLogs = (S.logs||[]).filter(l=>!l.isDeleted).sort((a,b)=>(Number(b.ts)||0)-(Number(a.ts)||0)); const bCls = st => (st==='Dibayar'||st==='OK')?'s-ok':(st==='Draft'||st==='Peringatan')?'s-wn':'s-mu'; return actLogs.length ? `<ul>${actLogs.slice(0,6).map(l=>`<li class="row clickable" data-a="openLogInspect" data-v="${esc(l.id)}"><div class="rb"><b>${esc(l.title)}</b><small>${isGuest()?esc(l.type):esc(l.detail)}</small></div><span class="bdg ${bCls(l.status)}">${esc(l.status)}</span></li>`).join('')}</ul>` : emptyState('list', L('Belum Ada Log Pekerjaan','No Job Logs Yet'), L('Job yang Anda simpan di formulir akan otomatis muncul di sini dan di Riwayat Log.','Saved jobs appear here and in Job History automatically.')); })()}</div>
    </div>`;
}

function syncCatatModeUI() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const f = $('#jobForm'), md = $('#jf_mode')?.value || 'Mandiri';
  if (!f) return;
  const svcSel = $('#jf_svc'), cliLbl = $('#jf_cli_lbl'), cliInp = $('#jf_cli_inp'), box = $('#jf_mode_opts');
  const svcs = getSvcsForMode(md);
  if (svcSel) { svcSel.innerHTML = svcs.map(s => `<option>${esc(s)}</option>`).join(''); if (typeof refreshCustomSelect === 'function') refreshCustomSelect(svcSel); }
  if (cliLbl) cliLbl.textContent = md === 'Freelance' ? L('Vendor Pemberi Job','Hiring Vendor') : md === 'Volume' ? L('Instansi / Klien','School / Client') : L('Klien','Client');
  if (cliInp) cliInp.placeholder = md === 'Freelance' ? L('Contoh: Angga Visual Studio','e.g. Partner Studio') : md === 'Volume' ? L('Contoh: TK Pertiwi / Angkatan 2026','e.g. School / Org Name') : L('Contoh: Budi & Sari','e.g. Alex & Mia');
  if (box) {
    box.innerHTML = md==='Freelance'
      ? `<div class="g2"><label>${L('Kepemilikan Alat','Gear Used')}<select name="gearOwn"><option value="Tidak (alat vendor)">${L('Alat Vendor (0% susut)','Vendor Gear (0% depr)')}</option><option value="Sebagian (HP/flash pribadi)">${L('Sebagian (HP/Flash pribadi)','Partial (Own phone/flash)')}</option><option value="Penuh (alat sendiri)">${L('Alat Sendiri Penuh','Full Own Gear')}</option></select></label><label>${L('Cakupan Kerja (Akad)','Scope (Agreement)')}<select name="includeEdit"><option value="0">${L('Tanpa Edit (Serah Memory/Mentah)','No Edit (Hand Over RAWs)')}</option><option value="1">${L('Termasuk Edit (Sesuai Akad)','Includes Editing (Agreed)')}</option></select></label></div>`
      : md==='Volume'
      ? `<label>${L('Cakupan Produksi','Production Scope')}<select name="includePrint"><option value="1">${L('Foto Sendiri, Cetak & Serah Klien','Shoot, Print & Deliver to Client')}</option><option value="0">${L('Foto Sendiri & Soft File Saja','Shoot & Soft Files Only')}</option></select></label><div class="g2"><label>${L('Pelaksana & Delegasi (Volume)','Execution / Delegation')} ${hp('delegasi')}<select id="jf_has_crew" name="hasCrew"><option value="0">${L('Kerjakan Sendiri (Solo)','Solo Execution')}</option><option value="1">${L('Dibantu Kru (Saya Tetap Turun)','With Assistant (Owner Shoots)')}</option><option value="del_photo">${L('Delegasi ke Freelancer (Foto Saja, Saya Edit)','Delegate to Freelancer (Shoot Only)')}</option><option value="del_full">${L('Delegasi ke Freelancer (Foto + Edit Sekalian)','Delegate to Freelancer (Shoot + Edit)')}</option></select></label><label>${L('Alat Lapangan (Jika Delegasi/Kru)','Field Gear (If Delegated)')}<select id="jf_gear_own" name="gearOwn"><option value="Penuh (alat sendiri)">${L('Full Alat Saya (100% susut)','Full Own Gear (100% depr)')}</option><option value="Sebagian (HP/flash pribadi)">${L('Sebagian Alat Saya (50% susut)','Partial Own Gear (50% depr)')}</option><option value="Tidak (alat vendor)">${L('Full Alat Kru/Freelancer (0% susut)','Full Crew/Freelancer Gear (0% depr)')}</option></select></label></div>`
      : `<div class="g2"><label>${L('Pelaksana & Delegasi (Mode Mandiri)','Execution / Delegation')} ${hp('delegasi')}<select id="jf_has_crew" name="hasCrew"><option value="0">${L('Kerjakan Sendiri (Solo)','Solo Execution')}</option><option value="1">${L('Dibantu Kru (Saya Tetap Turun)','With Assistant (Owner Shoots)')}</option><option value="del_photo">${L('Delegasi ke Freelancer (Foto Saja, Saya Edit)','Delegate to Freelancer (Shoot Only)')}</option><option value="del_full">${L('Delegasi ke Freelancer (Foto + Edit Sekalian)','Delegate to Freelancer (Shoot + Edit)')}</option></select></label><label>${L('Alat Lapangan (Jika Delegasi/Kru)','Field Gear (If Delegated)')}<select id="jf_gear_own" name="gearOwn"><option value="Penuh (alat sendiri)">${L('Full Alat Saya (100% susut)','Full Own Gear (100% depr)')}</option><option value="Sebagian (HP/flash pribadi)">${L('Sebagian Alat Saya (50% susut)','Partial Own Gear (50% depr)')}</option><option value="Tidak (alat vendor)">${L('Full Alat Kru/Freelancer (0% susut)','Full Crew/Freelancer Gear (0% depr)')}</option></select></label></div>`;
  }
  enhanceCustomSelects($('#jf_mode_opts') || document); syncCatatCrewBox(); patchCatatPreview(false);
}
function syncCatatCrewBox() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const f = $('#jobForm'), cb = $('#jf_crew_box'), wrap = $('#jf_crew_box_wrap'); if (!f || !cb) return;
  const fd = Object.fromEntries(new FormData(f));
  const md = fd.mode || 'Mandiri', hc = fd.hasCrew || '0';
  const show = md !== 'Freelance' && hc && hc !== '0';
  if (cb._clearTimer) { clearTimeout(cb._clearTimer); cb._clearTimer = null; }
  if (!show) {
    cb.querySelectorAll('input,select,textarea').forEach(el => { el.disabled = true; });
    if (wrap) wrap.classList.remove('is-open');
    const noAnim = document.documentElement.dataset.anim === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (noAnim || !wrap) { cb.innerHTML = ''; }
    else { cb._clearTimer = setTimeout(() => { if (wrap && !wrap.classList.contains('is-open')) cb.innerHTML = ''; cb._clearTimer = null; }, 270); }
    return;
  }
  const wasOpen = wrap && wrap.classList.contains('is-open');
  cb.innerHTML = renderCrewBoxHTML(md, hc, fd);
  enhanceCustomSelects(cb);
  if (wrap) {
    const noAnim = document.documentElement.dataset.anim === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (wasOpen || noAnim) wrap.classList.add('is-open');
    else { void wrap.offsetHeight; requestAnimationFrame(() => { if (wrap && !cb._clearTimer) wrap.classList.add('is-open'); }); }
  }
}

function hasCatatInput(f) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  if (!f) return false;
  const fd = Object.fromEntries(new FormData(f));
  return !!(String(fd.title||'').trim() || String(fd.client||'').trim() || String(fd.note||'').trim() || (+fd.estHours||0) > 0 || (+fd.hours||0) > 0 || parseRp(fd.estCost) > 0 || parseRp(fd.cost) > 0 || parseRp(fd.income) > 0);
}
function patchCatatPreview(fromUser) {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const f = $('#jobForm'), pv = $('#pv'); if (!f || !pv) return;
  if (fromUser) { CATAT_DIRTY = hasCatatInput(f); ctx.CATAT_DIRTY = CATAT_DIRTY; }
  const fd = Object.fromEntries(new FormData(f));
  if (isGuest()) { pv.innerHTML = `<span class="mu">${t('maskedNotice')}</span>`; return; }
  const m = getSetupMetrics(), h = +fd.hours||0, cost = parseRp(fd.cost), crewFee = (fd.mode!=='Freelance' && fd.hasCrew && fd.hasCrew!=='0') ? parseRp(fd.crewFee) : 0, inc = parseRp(fd.income);
  if (h === 0 && cost === 0 && crewFee === 0 && inc === 0) { pv.innerHTML = `<span class="mu">${L('Isi jam, biaya, atau pendapatan untuk melihat estimasi laba real-time.','Fill hours, costs, or revenue to preview real-time net profit.')}</span>`; return; }
  const ohShare = computeJobOhShare(fd.mode, fd.hasCrew, fd.gearOwn, 0);
  const net = inc*(1-(fd.mode==='Freelance'?0:S.cfg.feePayment)-S.cfg.pajak) - cost - crewFee - h*m.overheadJam*ohShare;
  const nj = h>0?net/h:0, target = fd.mode==='Freelance'?m.tarifLayakJam:m.tarifJam;
  pv.innerHTML = `Laba Bersih: <b>${rp(net)}</b>${crewFee?` <small class="mu">(Fee Tim ${rp(crewFee)})</small>`:''} · Laba/Jam: <b>${rp(nj)}/jam</b> · <b class="${nj>=target?'ok':'er'}">${nj>=target?'Di atas':'Di bawah'} target ${rp(target)}/jam</b>`;
}

/* Riwayat Log (All filters + Pagination + Actual Correction + Soft Delete to Trash!) */
function renderLogView() {
  let CAT_FILTER = ctx.CAT_FILTER, CL_REV_OPEN = ctx.CL_REV_OPEN, CL_CAR_CAT = ctx.CL_CAR_CAT, CL_CAR_IDX = ctx.CL_CAR_IDX, CATAT_DIRTY = ctx.CATAT_DIRTY, CATPKG_DIRTY = ctx.CATPKG_DIRTY;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CONN_STATE = ctx.CONN_STATE, LOG_FILTER = ctx.LOG_FILTER, SELECTED_LOG_ID = ctx.SELECTED_LOG_ID, CALC_TAB = ctx.CALC_TAB, C_JOB = ctx.C_JOB, C_FREE = ctx.C_FREE, C_VOL = ctx.C_VOL, LOG_LOADING = ctx.LOG_LOADING, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, SESSION_EXPIRED = ctx.SESSION_EXPIRED, SESSION_EXPIRED_CLIENT = ctx.SESSION_EXPIRED_CLIENT, IS_PUBLIC_BIO_MODE = ctx.IS_PUBLIC_BIO_MODE, QUICK_SYNC_SPIN_UNTIL = ctx.QUICK_SYNC_SPIN_UNTIL, SOP_FILTER = ctx.SOP_FILTER, CL_BK_IDX = ctx.CL_BK_IDX, CAT_SORT = ctx.CAT_SORT, CAT_Q = ctx.CAT_Q, SPOT_IDX = ctx.SPOT_IDX;

  const q = LOG_FILTER.q.toLowerCase().trim();
  const activeLogs = (S.logs||[]).filter(l => !l.isDeleted).sort((a,b) => (Number(b.ts)||0) - (Number(a.ts)||0));
  const all = activeLogs.filter(l => (!LOG_FILTER.type || l.type===LOG_FILTER.type) && (!LOG_FILTER.status || l.status===LOG_FILTER.status) && (!q || ((l.title||'')+' '+(l.detail||'')+' '+(l.status||'')).toLowerCase().includes(q)));
  const pageSize = Math.max(10, Number(getDeviceProf().domPageSize) || 50);
  if (!LOG_FILTER.limit || LOG_FILTER.limit < pageSize) LOG_FILTER.limit = pageSize;
  const slice = all.slice(0, LOG_FILTER.limit);
  const hasMoreLogs = all.length > slice.length;
  const sel = all.find(l=>l.id===SELECTED_LOG_ID) || slice[0] || null;
  const job = sel && sel.jobId ? S.jobs.find(j=>j.id===sel.jobId) : null;
  const typeOpts = [...new Set(['catat','status','setting','auto', ...activeLogs.map(l=>l.type).filter(Boolean)])];
  const statusOpts = [...new Set(['Draft','Selesai','Dibayar','OK','Peringatan', ...activeLogs.map(l=>l.status).filter(Boolean)])];
  const bCls = st => (st==='Dibayar'||st==='OK')?'s-ok':(st==='Draft'||st==='Peringatan')?'s-wn':'s-mu';
  const scopeVal = job ? (job.mode === 'Freelance' ? (job.includeEdit === '1' ? '1' : '0') : (job.includePrint !== '0' ? '1' : '0')) : '1';
  const mdSvcs = job ? getSvcsForMode(job.mode) : [];
  return `
    <div class="card">
      <div class="log-filter-bar">
        <input id="logQ" placeholder="${t('searchPlaceholder')}" value="${esc(LOG_FILTER.q)}">
        <select id="logType"><option value="">${L('Semua Tipe','All Types')}</option>${typeOpts.map(x=>`<option ${LOG_FILTER.type===x?'selected':''}>${esc(x)}</option>`).join('')}</select>
        <select id="logStatus"><option value="">${L('Semua Status','All Statuses')}</option>${statusOpts.map(x=>`<option ${LOG_FILTER.status===x?'selected':''}>${esc(x)}</option>`).join('')}</select>
        ${(LOG_FILTER.q||LOG_FILTER.type||LOG_FILTER.status)?`<button type="button" class="btn sm ghost log-flt-reset sl-chip-in" data-a="logResetFilter">${ic('x',13)} ${L('Reset','Reset')}</button>`:''}
      </div>
      <div class="log-chips">
        ${['', 'Draft', 'Selesai', 'Dibayar'].map(st => `<button type="button" class="log-chip${LOG_FILTER.status===st?' act':''}" data-a="logQuickStatus" data-v="${esc(st)}">${st ? esc(st) : L('Semua','All')}</button>`).join('')}
        ${LOG_FILTER.type ? `<button type="button" class="log-chip act sl-chip-in" data-a="logClearType" title="${L('Hapus filter tipe','Clear type filter')}">${L('Tipe','Type')}: ${esc(LOG_FILTER.type)} <span class="log-chip-x">×</span></button>` : ''}
      </div>
    </div>
    <div class="cols">
      <div class="card"><h3>${L('Riwayat Log','Log History')} (${all.length}) ${hp('logAktivitas')}</h3>${slice.length?`<ul>${slice.map(l=>`<li class="row clickable ${sel&&sel.id===l.id?'active-row':''}" data-a="selLog" data-v="${l.id}"><div class="rb"><b>${esc(l.title)}</b><small>${isGuest()?esc(l.type):esc(l.detail)}</small></div><span class="bdg ${bCls(l.status)}">${esc(l.status)}</span></li>`).join('')}</ul>`:emptyState('file', L('Belum Ada Riwayat Job','No Job Logs Yet'), L('Mulai catat pekerjaan pertamamu agar laba bersih & jam kerja tercatat otomatis.','Log your first job to track net profit and work hours automatically.'), 'go', 'catat', L('Catat Job Pertama','Log First Job'))}${hasMoreLogs?`<div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button type="button" class="btn sm ghost" data-a="logLoadMore">${L('Muat Lebih Banyak','Load More')} (${slice.length}/${all.length})</button></div>`:''}</div>
      <div class="card"><h3>${L('Inspeksi & Edit Detail Job','Inspect & Edit Job Details')} ${hp('estimasiVsAktual')}</h3>${job && !isGuest() ? `<div class="pv" id="md_net_prev">${L('Omzet','Income')}: <b>${rp(job.income)}</b> · ${L('Estimasi Laba Bersih','Live Net Profit')}: <b class="${job.net>=0?'ok':'bad'}">${rp(job.net)}</b></div>
      <div class="g2"><label>${L('Nama Job','Job Title')}<input id="md_title" value="${esc(job.title)}"></label><label>${L('Klien','Client')}<input id="md_client" value="${esc(job.client)}"></label></div>
      <div class="g3"><label>${L('Tanggal Acara','Event Date')}<input id="md_date" type="date" value="${esc(job.eventDate||localDateStr())}"></label><label>${L('Jam Acara','Event Time')}<input id="md_time" type="time" value="${esc(job.time||'09:00')}"></label><label>Status<select id="md_status">${['Draft','Selesai','Dibayar'].map(st=>`<option ${job.status===st?'selected':''}>${st}</option>`).join('')}</select></label></div>
      <div class="g2"><label>Mode<select id="md_mode"><option value="Mandiri" ${job.mode==='Mandiri'?'selected':''}>${L('Mandiri','Direct')}</option><option value="Freelance" ${job.mode==='Freelance'?'selected':''}>Freelance</option><option value="Volume" ${job.mode==='Volume'?'selected':''}>Volume</option></select></label><label>${L('Layanan / Peran','Service / Role')}<input id="md_svc" list="md_svc_list" value="${esc(job.svc)}"><datalist id="md_svc_list">${mdSvcs.map(s=>`<option value="${esc(s)}">`).join('')}</datalist></label></div>
      <div class="g3"><label>${L('Pelaksana / Delegasi','Execution')}<select id="md_crew"><option value="0" ${(!job.hasCrew||job.hasCrew==='0')?'selected':''}>${L('Kerjakan Sendiri (Solo)','Solo Execution')}</option><option value="1" ${job.hasCrew==='1'?'selected':''}>${L('Dibantu Kru (Saya Turun)','With Assistant')}</option><option value="del_photo" ${job.hasCrew==='del_photo'?'selected':''}>${L('Delegasi Foto Saja','Delegate Shoot Only')}</option><option value="del_full" ${job.hasCrew==='del_full'?'selected':''}>${L('Delegasi Foto + Edit','Delegate Shoot + Edit')}</option></select></label><label>${L('Alat Lapangan','Gear Used')}<select id="md_gear"><option value="Penuh (alat sendiri)" ${!job.gearOwn||(job.gearOwn||'').startsWith('Penuh')?'selected':''}>${L('Full Alat Saya','Full Own Gear')}</option><option value="Sebagian (HP/flash pribadi)" ${(job.gearOwn||'').startsWith('Sebagian')?'selected':''}>${L('Sebagian Alat Saya','Partial Own Gear')}</option><option value="Tidak (alat vendor)" ${(job.gearOwn||'').startsWith('Tidak')||String(job.gearOwn||'').startsWith('Full Alat F')?'selected':''}>${L('Alat Vendor/Freelancer','Vendor/Freelancer Gear')}</option></select></label><label>${L('Cakupan','Scope')}<select id="md_scope"><option value="1" ${scopeVal==='1'?'selected':''}>${L('Lengkap (Sesuai Akad)','Full Scope')}</option><option value="0" ${scopeVal==='0'?'selected':''}>${L('Soft File / Tanpa Edit','Soft Files Only')}</option></select></label></div>
      <div class="g3"><label>${L('Est. Jam','Est. Hrs')}<input id="md_esth" type="number" step="0.5" value="${job.estHours||0}"></label><label>${L('Jam Aktual','Actual Hrs')}<input id="md_hr" type="number" step="0.5" value="${job.hours}"></label><label>${L('Est. Biaya','Est. Cost')}<input id="md_estc" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(job.estCost||0)}"></label></div>
      <div class="g3"><label>${L('Nama Kru / Freelancer','Crew / Freelancer Name')}<input id="md_crew_name" value="${esc(job.crewName||'')}" placeholder="${L('Opsional','Optional')}"></label><label>${L('Fee Kru / Freelancer (Rp)','Crew / Freelancer Fee (Rp)')}<input id="md_crew_fee" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(job.crewFee||0)}"></label><label>${L('Alur SOP & Drive','SOP & Drive Flow')}<select id="md_sop_flow"><option value="out_client" ${(!job.sopFlow||job.sopFlow==='out_client')?'selected':''}>${L('Kirim ke Klien','To Client')}</option><option value="in_then_out" ${job.sopFlow==='in_then_out'?'selected':''}>${L('Terima RAW Tim → Klien','Team RAW → Client')}</option><option value="in_review_out" ${job.sopFlow==='in_review_out'?'selected':''}>${L('Terima Edit Freelancer → Klien','Freelancer Edit → Client')}</option><option value="skip_sop" ${job.sopFlow==='skip_sop'?'selected':''}>${L('Tanpa SOP Klien','Skip Client SOP')}</option></select></label></div>
      <div class="g2"><label>${L('Biaya Aktual','Actual Cost')}<input id="md_cost" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(job.cost)}"></label><label>${L('Omzet Disepakati (Rp)','Agreed Revenue (Rp)')}<input id="md_inc" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(job.income)}"></label></div>
      ${(() => {
        const matchInv = (inv) => inv && (inv.jobId === job.id || ((inv.clientName||'').trim().toLowerCase() === (job.client||'').trim().toLowerCase() && (inv.items||[]).some(it => String(it.desc||'').toLowerCase().includes(String(job.title||'').toLowerCase()))));
        const hasInv = matchInv(INV) || (S.invoices||[]).some(matchInv);
        return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:-2px 0 10px">
          <button type="button" class="btn sm ghost" data-a="toggleQuickAdjust" data-v="${job.id}">+ ${L('Tambah Biaya / Overtime','Add Expense / Overtime')}</button>
          ${hasInv ? `<button type="button" class="btn sm ghost" id="btnSyncJobInv" data-a="syncJobToInvoice" data-v="${job.id}">${ic('file',14)} ${L('Perbarui Nominal di Invoice','Update Invoice Amount')}</button>` : ''}
        </div>
        <div id="md_quick_adjust_panel" class="sl-collapse"><div class="sl-collapse-inner"><div class="pv" style="margin:0 0 10px;padding:12px;border:1px solid var(--bd)">
          <div style="font-weight:700;font-size:12.5px;margin-bottom:8px">${L('Penyesuaian Cepat Biaya / Overtime','Quick Expense / Overtime Adjustment')}</div>
          <div class="g3" style="margin-bottom:8px">
            <label>${L('Jenis Penyesuaian','Adjustment Type')}
              <select id="qa_type">
                <option value="expense">${L('Biaya Tambahan / Kasbon Kru','Extra Expense / Crew Advance')}</option>
                <option value="overtime">${L('Overtime / Tambahan Paket Klien','Overtime / Client Add-on')}</option>
              </select>
            </label>
            <label>${L('Nominal (Rp)','Amount (Rp)')}<input id="qa_amount" class="rp-inp" type="text" inputmode="numeric" placeholder="50.000"></label>
            <label>${L('Rincian / Jam Tambahan','Details / Extra Hours')}<input id="qa_desc" type="text" placeholder="${L('Misal: Bensin & parkir / Overtime 2 jam','e.g. Fuel & parking / 2h overtime')}"></label>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn sm" data-a="applyQuickAdjust" data-v="${job.id}">${L('Terapkan ke Job','Apply to Job')}</button>
            <button type="button" class="btn sm ghost" data-a="toggleQuickAdjust" data-v="${job.id}">${L('Batal','Cancel')}</button>
          </div>
        </div></div></div>`;
      })()}
      <label>${L('Catatan','Notes')}<textarea id="md_note" rows="2">${esc(job.note||'')}</textarea></label><div class="mob-btn-2" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-a="saveActual" data-v="${job.id}">${L('Simpan Perubahan','Save Changes')}</button><button type="button" class="btn sm ghost" data-a="cycleStatus" data-v="${job.id}">Status: ${esc(job.status)}</button><button type="button" class="btn sm ghost" data-a="jobToInv" data-v="${job.id}">${L('Buat Invoice','Create Invoice')}</button><button type="button" class="btn sm danger" data-a="delJob" data-v="${job.id}">${ic('trash',14)} ${L('Hapus','Delete')}</button></div>` : (sel ? `<div class="pv"><b>${esc(sel.title)}</b><div class="mu" style="margin-top:4px;font-size:12.5px">${esc(sel.detail||'-')} · <span class="bdg ${bCls(sel.status)}">${esc(sel.status)}</span></div><div class="mu" style="margin-top:6px;font-size:11.5px">${new Date(sel.ts||Date.now()).toLocaleString('id-ID')} · ${esc(sel.type)}</div></div>` : emptyState('list', L('Belum Ada Log Dipilih','No Log Selected'), L('Pilih salah satu entri pada Riwayat Log untuk melihat atau mengedit detail job.','Choose an entry from Log History to inspect or edit job details.')))}</div>
    </div>`;
}

    return {
      buildNavItemsHtml,
      renderBrandLogo,
      renderSide,
      renderMobDrawer,
      syncFabSvg,
      syncMobCaret,
      getMobTabSlots,
      renderTabbar,
      getClientCtrl,
      renderTop,
      buildGlobalSearchResultsHtml,
      renderGlobalSearchPop,
      renderMobSearchPop,
      openSearchModal,
      closeSearchModal,
      buildFocusDeckHtml,
      patchFocusDeck,
      getClientPortfolioList,
      computeClSlideStyle,
      syncClientDeck,
      renderClientCarousel,
      bizDaysBetween,
      addBizDays,
      parsePhotoNames,
      inferSopDefaults,
      ensureSop,
      computeSopState,
      sopClientAction,
      renderSopAdminPanel,
      renderHome,
      getCatalogAnalytics,
      isPkgFeatured,
      renderCatalog,
      showCatPkgModal,
      renderCalc,
      hydrateTableLabels,
      patchCalcResult,
      renderCrewBoxHTML,
      renderCatat,
      syncCatatModeUI,
      syncCatatCrewBox,
      hasCatatInput,
      patchCatatPreview,
      renderLogView,
      genAccessKey,
      expandCandidatePhotoList,
      getClientPickerDraft
    };
  }

  global.SmartLogAppViewsCore = { init };
})(typeof window !== 'undefined' ? window : globalThis);