(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__SL_ACCESS_DENIED) { return; }
  const E = window.SmartLogStudioEngine;
  const DB = window.SmartLogStudioDB;
  const $ = s => document.querySelector(s);
  const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Styled in-app dark modal helpers (replaces native blocking confirm/prompt)
  let _activeStudioDialogEl = null;
  function _openStudioDialog({ message, mode = 'confirm', defaultValue = '', okText, cancelText, danger = false } = {}) {
    return new Promise(resolve => {
      if (_activeStudioDialogEl && _activeStudioDialogEl.parentNode) {
        _activeStudioDialogEl.parentNode.removeChild(_activeStudioDialogEl);
      }
      const ov = document.createElement('div');
      _activeStudioDialogEl = ov;
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(8,8,12,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);';
      const card = document.createElement('div');
      card.style.cssText = 'width:100%;max-width:400px;background:#18181f;border:1px solid #2f2f3d;border-radius:16px;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.55);color:#f3f4f6;font-family:inherit;';
      const msgEl = document.createElement('div');
      msgEl.textContent = String(message || '');
      msgEl.style.cssText = 'font-size:13.5px;line-height:1.5;color:#e5e7eb;margin-bottom:14px;white-space:pre-line;';
      card.appendChild(msgEl);
      let inp = null;
      if (mode === 'prompt') {
        inp = document.createElement('input');
        inp.type = 'text';
        inp.value = defaultValue == null ? '' : String(defaultValue);
        inp.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:16px;border-radius:10px;border:1px solid #3f3f52;background:#101015;color:#fff;font-size:13.5px;outline:none;';
        card.appendChild(inp);
      }
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;';
      const btnCancel = document.createElement('button');
      btnCancel.type = 'button';
      btnCancel.textContent = cancelText || L('Batal', 'Cancel');
      btnCancel.style.cssText = 'padding:9px 15px;border-radius:10px;border:1px solid #343444;background:#22222c;color:#d1d5db;font-size:12.5px;font-weight:600;cursor:pointer;';
      const btnOk = document.createElement('button');
      btnOk.type = 'button';
      btnOk.textContent = okText || (mode === 'prompt' ? L('Simpan', 'Save') : L('Lanjutkan', 'Continue'));
      const okBg = danger ? '#dc2626' : '#6a47e0';
      btnOk.style.cssText = `padding:9px 16px;border-radius:10px;border:1px solid transparent;background:${okBg};color:#fff;font-size:12.5px;font-weight:600;cursor:pointer;`;
      row.appendChild(btnCancel);
      row.appendChild(btnOk);
      card.appendChild(row);
      ov.appendChild(card);
      document.body.appendChild(ov);
      let done = false;
      const finish = (val) => {
        if (done) return;
        done = true;
        document.removeEventListener('keydown', onKey, true);
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        if (_activeStudioDialogEl === ov) _activeStudioDialogEl = null;
        resolve(val);
      };
      const onKey = (ev) => {
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finish(mode === 'prompt' ? null : false); }
        else if (ev.key === 'Enter' && (mode === 'prompt' || ev.target === btnOk || ev.target === document.body)) {
          ev.preventDefault(); ev.stopPropagation();
          finish(mode === 'prompt' ? inp.value : true);
        }
      };
      document.addEventListener('keydown', onKey, true);
      ov.addEventListener('click', (ev) => { if (ev.target === ov) finish(mode === 'prompt' ? null : false); });
      btnCancel.addEventListener('click', () => finish(mode === 'prompt' ? null : false));
      btnOk.addEventListener('click', () => finish(mode === 'prompt' ? inp.value : true));
      setTimeout(() => {
        if (inp) { inp.focus(); inp.select(); }
        else btnOk.focus();
      }, 15);
    });
  }
  const studioConfirm = (message, opts) => _openStudioDialog(Object.assign({ message, mode: 'confirm' }, opts));
  const studioPrompt = (message, defaultValue = '', opts) => _openStudioDialog(Object.assign({ message, mode: 'prompt', defaultValue }, opts));

  const IC = {
    back: 'M19 12H5M12 19l-7-7 7-7',
    undo: 'M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13',
    redo: 'M21 7v6h-6M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13',
    sparkles: 'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9z',
    panelL: 'M3 3h18v18H3zM9 3v18',
    panelR: 'M3 3h18v18H3zM15 3v18',
    chevR: 'M9 18l6-6-6-6',
    chevL: 'M15 18l-6-6 6-6',
    check: 'M20 6L9 17l-5-5',
    alert: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    minus: 'M5 12h14',
    plus: 'M12 5v14M5 12h14',
    refresh: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
    copy: 'M9 9h13v13H9zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
    trash: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    close: 'M18 6L6 18M6 6l12 12',
    zout: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35M8 11h6',
    zin: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35M11 8v6M8 11h6',
    star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    type: 'M4 7V4h16v3M9 20h6M12 4v16',
    edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
    image: 'M3 3h18v18H3zM8.5 8.5a1.5 1.5 0 1 0 0 .01M21 15l-5-5L5 21',
    up: 'M12 19V5M5 12l7-7 7 7',
    down: 'M12 5v14M19 12l-7 7-7-7',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    eyeOff: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22',
    lock: 'M5 11h14v10H5zM7 11V7a5 5 0 0 1 10 0v4',
    unlock: 'M5 11h14v10H5zM7 11V7a5 5 0 0 1 9.9-1',
    palette: 'M12 2a10 10 0 1 0 0 20 2 2 0 0 0 2-2v-.5a1.5 1.5 0 0 1 1.5-1.5H18a4 4 0 0 0 4-4c0-5.52-4.48-10-10-10zM7.5 10.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM12 8.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM16.5 10.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z',
    pipette: 'M2 22l1-1h3l9-9M3 21v-3l9-9M15 6l3-3 3 3-3 3M12 9l3 3',
    crop: 'M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2',
    arrowR: 'M5 12h14M12 5l7 7-7 7',
    grip: 'M9 5h2v2H9zm0 6h2v2H9zm0 6h2v2H9zm4-12h2v2h-2zm0 6h2v2h-2zm0 6h2v2h-2z',
    move: 'M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20',
    flipH: 'M12 3v18M8 7l-5 5 5 5V7zM16 7l5 5-5 5V7z',
    flipV: 'M3 12h18M7 8l5-5 5 5H7zM7 16l5 5 5-5H7z',
    alignL: 'M4 3v18M8 7h10v4H8zM8 13h6v4H8z',
    alignC: 'M12 3v18M5 7h14v4H5zM7 13h10v4H7z',
    alignR: 'M20 3v18M6 7h10v4H6zM10 13h6v4H10z',
    alignT: 'M3 4h18M7 8v10h4V8zM13 8v6h4V8z',
    alignM: 'M3 12h18M7 5v14h4V5zM13 7v10h4V7z',
    alignB: 'M3 20h18M7 6v10h4V6zM13 10v6h4V10z',
    strip: 'M3 5h5v14H3zM9.5 5h5v14h-5zM16 5h5v14h-5z',
    play: 'M6 4l15 8-15 8V4z',
    swap: 'M7 7h11l-3-3M17 17H6l3 3',
    more: 'M5 12h.01M12 12h.01M19 12h.01'
  };
  function ic(k, sz = 14) {
    const d = IC[k] || '';
    return `<svg class="ico" viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true"><path d="${d}"/></svg>`;
  }
  function setBtnIco(sel, k, label, sz = 14, suffix = false) {
    const el = typeof sel === 'string' ? $(sel) : sel;
    if (!el) return;
    el.innerHTML = suffix ? `${label} ${ic(k, sz)}` : (label ? `${ic(k, sz)}${label}` : ic(k, sz));
  }

  const SL_MOODBOARDS = {
    'studio-default': { theme:'dark', acc:'#7C3AED', bg:'#181A20', pn:'#21242C', pn2:'#2A2E38', bd:'rgba(255,255,255,0.10)', tx:'#F4F4F6', mu:'#A1A7B3' },
    'midnight-peach': { theme:'dark', acc:'#F59E0B', bg:'#17121E', pn:'#211A2B', pn2:'#2B2238', bd:'rgba(253,186,116,0.14)', tx:'#FAF5F2', mu:'#C4B5C9' },
    'cobalt-cyber':   { theme:'dark', acc:'#2F5BFF', bg:'#0A0F1C', pn:'#11182B', pn2:'#18223C', bd:'rgba(56,189,248,0.16)', tx:'#E2E8F0', mu:'#94A3B8' },
    'velvet-obsidian':{ theme:'dark', acc:'#854F6C', bg:'#0D0A0E', pn:'#171118', pn2:'#221924', bd:'rgba(223,182,178,0.13)', tx:'#F5EFEF', mu:'#A899A1' },
    'nordic-alabaster':{ theme:'light', acc:'#354B60', bg:'#F4F5F7', pn:'#FFFFFF', pn2:'#EAECEF', bd:'rgba(15,23,42,0.09)', tx:'#0F172A', mu:'#475569' }
  };
  const SL_MOOD_ALIASES = { default_studio:'studio-default', midnight_peach:'midnight-peach', cobalt_lime:'cobalt-cyber' };
  function findSlMoodboard(id) {
    const norm = SL_MOOD_ALIASES[id] || id;
    return SL_MOODBOARDS[norm] || SL_MOODBOARDS['studio-default'];
  }
  function readSmartLogPrefs() {
    const out = { title: 'SMART FG STUDIO', sub: '', tabTitle: '', backTitle: 'Smart FG', theme: 'light', lang: 'id', acc: '', tabIcon: '', moodboard: 'studio-default', lastDarkMoodboard: 'studio-default', brand: null, palette: null };
    try {
      const b = localStorage.getItem('SL_STUDIO_BRAND');
      if (b) Object.assign(out, JSON.parse(b));
    } catch (e) {}
    try {
      let raw = localStorage.getItem('smartlog.v4.unified');
      if (raw) {
        let d = JSON.parse(raw);
        if (typeof d === 'string') d = JSON.parse(d);
        if (d) {
          if (d.lang === 'en' || d.lang === 'id') out.lang = d.lang;
          if (d.theme === 'dark' || d.theme === 'light') out.theme = d.theme;
          else if (d.theme === 'system' && window.matchMedia) {
            out.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          }
          const c = d.cfg || {};
          const brTop = d.brand || c.brand || null;
          if (c.brandName) out.title = c.brandName;
          else if (brTop && brTop.title) out.title = brTop.title;
          if (c.tabTitle) out.tabTitle = c.tabTitle;
          else if (c.brandName) out.tabTitle = c.brandName;
          const isDefNm = s => !s || /^smart\s*log(\s*studio)?$/i.test(String(s).trim());
          const dynBack = !isDefNm(c.brandName) ? c.brandName : (!isDefNm(brTop && brTop.title) ? brTop.title : (!isDefNm(c.tabTitle) ? c.tabTitle : (c.brandName || (brTop && brTop.title) || c.tabTitle || '')));
          if (String(dynBack).trim()) out.backTitle = String(dynBack).trim();
          if (brTop && brTop.subtitle !== undefined) out.sub = brTop.subtitle;
          if (c.acc) out.acc = c.acc;
          if (c.tabIcon) out.tabIcon = c.tabIcon;
          if (c.moodboard) out.moodboard = c.moodboard;
          if (c.lastDarkMoodboard) out.lastDarkMoodboard = c.lastDarkMoodboard;
          if (brTop) {
            out.brand = brTop;
          } else if (c.brandLogo || (d.vendor && d.vendor.logoImg)) {
            out.brand = { mode: 'upload', customDataUrl: c.brandLogo || (d.vendor && d.vendor.logoImg) || '' };
          }
          const rawMb = findSlMoodboard(out.moodboard);
          const effMb = out.theme === 'light'
            ? (rawMb.theme === 'light' ? rawMb : SL_MOODBOARDS['nordic-alabaster'])
            : (rawMb.theme === 'dark' ? rawMb : findSlMoodboard(out.lastDarkMoodboard || 'studio-default'));
          out.palette = { bg: effMb.bg, pn: effMb.pn, pn2: effMb.pn2, bd: effMb.bd, tx: effMb.tx, mu: effMb.mu };
        }
      }
    } catch (e) {}
    return out;
  }
  let slBrand = readSmartLogPrefs();
  function applySmartLogTheme(prefs) {
    const R = document.documentElement;
    if (prefs.theme === 'dark') R.dataset.theme = 'dark';
    else delete R.dataset.theme;
    const rawMb = findSlMoodboard(prefs.moodboard);
    const effMb = prefs.theme === 'light'
      ? (rawMb.theme === 'light' ? rawMb : SL_MOODBOARDS['nordic-alabaster'])
      : (rawMb.theme === 'dark' ? rawMb : findSlMoodboard(prefs.lastDarkMoodboard || 'studio-default'));
    const pal = (prefs.palette && prefs.palette.bg) ? prefs.palette : effMb;
    R.style.setProperty('--bg', pal.bg);
    R.style.setProperty('--pn', pal.pn);
    R.style.setProperty('--pn2', pal.pn2);
    R.style.setProperty('--bd', pal.bd);
    R.style.setProperty('--tx', pal.tx);
    R.style.setProperty('--mu', pal.mu);
    const accHex = (prefs.acc && /^#[0-9a-f]{3,8}$/i.test(prefs.acc.trim())) ? prefs.acc.trim() : effMb.acc;
    const hx = accHex.replace('#', '');
    const rC = parseInt(hx.length === 3 ? hx[0]+hx[0] : hx.slice(0,2), 16) || 124;
    const gC = parseInt(hx.length === 3 ? hx[1]+hx[1] : hx.slice(2,4), 16) || 58;
    const bC = parseInt(hx.length === 3 ? hx[2]+hx[2] : hx.slice(4,6), 16) || 237;
    const yiq = (rC * 299 + gC * 587 + bC * 114) / 1000;
    const fgHex = yiq >= 150 ? '#0F172A' : '#FFFFFF';
    R.style.setProperty('--pr', accHex);
    R.style.setProperty('--pr2', accHex);
    R.style.setProperty('--on', fgHex);
    const tc = document.getElementById('appThemeColor');
    if (tc) tc.setAttribute('content', prefs.theme === 'dark' ? '#18181f' : '#efeafb');
  }
  function syncStudioFavicon(prefs) {
    const fav = document.getElementById('appFavicon');
    if (!fav) return;
    const accCol = (prefs.acc && /^#[0-9a-f]{3,8}$/i.test(prefs.acc.trim())) ? prefs.acc.trim() : '#6a47e0';
    const brandName = (prefs.title || 'Smart FG').trim();
    const ini = brandName.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || 'SL';
    const svgStudio = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${accCol}"/><rect x="14" y="14" width="16" height="22" rx="3" fill="#fff"/><rect x="34" y="14" width="16" height="14" rx="3" fill="#fff" fill-opacity=".85"/><rect x="14" y="40" width="16" height="10" rx="3" fill="#fff" fill-opacity=".85"/><rect x="34" y="32" width="16" height="18" rx="3" fill="#fff"/></svg>`);
    const svgCam = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${accCol}"/><path d="M18 23h7l3-4h8l3 4h7a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V27a4 4 0 0 1 4-4z" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="32" cy="36" r="7" fill="none" stroke="#fff" stroke-width="3.5"/></svg>`);
    const svgIni = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${accCol}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="Inter,sans-serif" font-weight="800" font-size="26">${ini}</text></svg>`);
    const blankGif = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    const tIcon = prefs.tabIcon || '';
    if (!tIcon) { fav.setAttribute('href', svgStudio); return; }
    if (tIcon === 'none') { fav.setAttribute('href', blankGif); return; }
    if (tIcon === 'cam') { fav.setAttribute('href', svgCam); return; }
    if (tIcon === 'initials') { fav.setAttribute('href', svgIni); return; }
    if (tIcon === 'logo') {
      const br = prefs.brand || {};
      const logoSrc = (br.mode === 'upload' && br.customDataUrl) ? br.customDataUrl : '';
      if (!logoSrc) { fav.setAttribute('href', svgCam); return; }
      if (window._favIconKey === logoSrc && window._favIconPng) {
        if (fav.getAttribute('href') !== window._favIconPng) fav.setAttribute('href', window._favIconPng);
        return;
      }
      window._favIconKey = logoSrc;
      const fim = new Image();
      fim.onload = () => {
        try {
          const smp = document.createElement('canvas'); smp.width = 16; smp.height = 16;
          const sctx = smp.getContext('2d'); sctx.drawImage(fim, 0, 0, 16, 16);
          const px = sctx.getImageData(0, 0, 16, 16).data;
          let lumSum = 0, opq = 0;
          for (let i = 0; i < px.length; i += 4) {
            if (px[i + 3] > 32) { lumSum += (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]); opq++; }
          }
          const avgLum = opq ? (lumSum / opq) : 200;
          const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
          const ctx = cv.getContext('2d');
          ctx.save();
          if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(2, 2, 60, 60, 14); ctx.clip(); }
          ctx.fillStyle = avgLum < 105 ? '#f8fafc' : '#18181f';
          ctx.fillRect(0, 0, 64, 64);
          const pad = 7, box = 64 - pad * 2;
          const sc = Math.min(box / Math.max(1, fim.width), box / Math.max(1, fim.height));
          const dw = Math.max(1, Math.round(fim.width * sc)), dh = Math.max(1, Math.round(fim.height * sc));
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(fim, Math.round((64 - dw) / 2), Math.round((64 - dh) / 2), dw, dh);
          ctx.restore();
          const pngUrl = cv.toDataURL('image/png');
          window._favIconPng = pngUrl;
          fav.setAttribute('href', pngUrl);
        } catch (e) {}
      };
      fim.src = logoSrc;
    }
  }
  applySmartLogTheme(slBrand);
  syncStudioFavicon(slBrand);
  let EN = slBrand.lang === 'en';
  let uiTheme = slBrand.theme === 'dark' ? 'dark' : 'light';
  const L = (id, en) => EN ? en : id;

  const PRESET_LIB_LS_KEY = 'smartlog_studio_preset_library_v1';

  function loadPresetLibrarySync() {
    try {
      const raw = localStorage.getItem(PRESET_LIB_LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && E.applyPresetLibrary) E.applyPresetLibrary(parsed);
      }
    } catch (e) {}
  }

  function persistPresetLibrary() {
    const lib = {
      templates: { carousel: E.TEMPLATES.carousel, magazine: E.TEMPLATES.magazine },
      seriesPresets: E.SERIES_PRESETS,
      updatedAt: Date.now()
    };
    try { localStorage.setItem(PRESET_LIB_LS_KEY, JSON.stringify(lib)); } catch (e) {
      if (e && (e.name === 'QuotaExceededError' || e.code === 22) && $('#saveStatus')) {
        $('#saveStatus').textContent = L('Penyimpanan penuh (Preset hanya di sesi ini)', 'Storage full (Preset kept in memory)');
      }
    }
    if (DB && DB.saveProjectState) {
      DB.saveProjectState(lib, 'preset_library').catch(() => {});
    }
  }

  loadPresetLibrarySync();

  function createBlankPage(mode) {
    const m = mode || 'carousel';
    const pg = E.createPage(m, m === 'carousel' ? 'c_hero_1' : 'm_pano_1', '', '');
    pg.frameId = 'clean';
    pg.textureId = 'solid';
    pg.stickerId = 'none';
    pg.edgeText = '';
    pg.quote = '';
    return pg;
  }

  const state = {
    mode: 'carousel',
    presetId: 'carousel_45',
    magBasis: 'closed',
    bleedMm: 3,
    themeId: 'velvet',
    textureId: 'velvet',
    frameId: 'stamp',
    fontId: 'editorial',
    fontMix: { enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' },
    seriesId: 'velvet_editorial',
    momentType: 'wedding',
    location: '',
    brandTitle: slBrand.title || 'SMART FG STUDIO',
    showGuides: true,
    showSafeZone: false,
    showSeamlessFlow: false,
    trimClip: false,
    eyedropperTarget: null,
    autoTheme: false,
    photos: [],
    photoMap: {},
    customStickers: [],
    customStickerMap: {},
    customFonts: [],
    stylePageScope: 'current',
    styleSelectedPages: new Set([0]),
    styleFrameScope: 'page',
    activeOrnamentUid: 'sticker',
    pages: [createBlankPage('carousel')],
    activePageIdx: 0,
    activeSlotIdx: 0,
    slotDragMode: 'photo',
    selectedLayerUid: 'slot:0',
    multiSelectUids: new Set(),
    multiSelectMode: false,
    tplCat: 'all',
    viewZoom: 1,
    trayFilter: 'all',
    traySort: 'upload',
    trayMulti: false,
    selectedPhotoIds: new Set(),
    exportDpi: (function () {
      try {
        const dp = window.SmartLogDeviceProfiler && window.SmartLogDeviceProfiler.getProfile();
        if (dp && dp.tier) return dp.tier <= 2 ? 150 : 300;
      } catch (e) {}
      const mem = Number(navigator.deviceMemory) || 0;
      const vw = Number(window.innerWidth) || 1280;
      const cores = Number(navigator.hardwareConcurrency) || 4;
      return ((mem > 0 && mem <= 4) || (vw < 900 && cores <= 4) || vw < 768) ? 150 : 300;
    })(),
    splitSpread: false,
    cropMarks: false,
    swapSource: null
  };

  // ==================== Undo / Redo History ====================
  const hist = { stack: [], labels: [], idx: -1 };
  function snapshot() {
    return JSON.stringify({
      mode: state.mode, presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm, themeId: state.themeId,
      textureId: state.textureId, frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
      seriesId: state.seriesId, momentType: state.momentType, location: state.location, brandTitle: state.brandTitle,
      pages: state.pages, activePageIdx: state.activePageIdx
    });
  }
  function makeHistLabel(customLabel) {
    if (customLabel && typeof customLabel === 'string') return customLabel;
    if (hist.stack.length === 0) return L('Status Awal', 'Initial State');
    const pgLabel = (state.mode === 'carousel' ? 'Slide ' : 'Spread ') + (state.activePageIdx + 1);
    return L('Perubahan ' + pgLabel, 'Edit ' + pgLabel);
  }
  function pushHistory(customLabel) {
    const snap = snapshot();
    if (hist.stack[hist.idx] === snap) return;
    hist.stack = hist.stack.slice(0, hist.idx + 1);
    hist.labels = hist.labels.slice(0, hist.idx + 1);
    hist.stack.push(snap);
    hist.labels.push(makeHistLabel(customLabel));
    if (hist.stack.length > 25) {
      hist.stack.shift();
      hist.labels.shift();
    }
    hist.idx = hist.stack.length - 1;
    updateUndoUI();
  }
  function jumpToHistory(targetIdx) {
    if (targetIdx < 0 || targetIdx >= hist.stack.length) return;
    let obj;
    try {
      obj = JSON.parse(hist.stack[targetIdx]);
      if (!obj || typeof obj !== 'object') return;
    } catch (err) {
      showToast(L('Snapshot riwayat rusak dilewati.', 'Corrupt history snapshot skipped.'));
      return;
    }
    hist.idx = targetIdx;
    Object.assign(state, obj);
    if (state.multiSelectUids) state.multiSelectUids.clear();
    state.activePageIdx = Math.max(0, Math.min(Math.max(0, state.pages.length - 1), state.activePageIdx || 0));
    const _hPg = state.pages[state.activePageIdx];
    const _hSlots = (_hPg && _hPg.slots) ? _hPg.slots.length : 0;
    state.activeSlotIdx = _hSlots > 0 ? Math.max(0, Math.min(_hSlots - 1, state.activeSlotIdx || 0)) : 0;
    if (_hPg) {
      const _hLayers = E.ensurePageLayers(_hPg, E.getTemplate(state.mode, _hPg.tplId));
      if (!state.selectedLayerUid || !_hLayers.some(l => l.uid === state.selectedLayerUid)) {
        state.selectedLayerUid = _hSlots > 0 ? ('slot:' + state.activeSlotIdx) : (_hLayers[0] ? _hLayers[0].uid : '');
      }
    }
    syncModePill();
    syncSelectOptions();
    refreshAll(true);
    updateUndoUI();
  }
  function applyHistory(step) {
    jumpToHistory(hist.idx + step);
  }
  function renderHistoryList() {
    const listEl = $('#historyList');
    if (!listEl) return;
    const cntBadge = $('#histCountBadge');
    if (cntBadge) {
      cntBadge.textContent = hist.stack.length ? `${hist.idx + 1}/${hist.stack.length}` : '0';
    }
    const bUndo = $('#btnHistUndo');
    const bRedo = $('#btnHistRedo');
    const bClear = $('#btnHistClear');
    if (bUndo) bUndo.disabled = hist.idx <= 0;
    if (bRedo) bRedo.disabled = hist.idx >= hist.stack.length - 1;
    if (bClear) bClear.disabled = hist.stack.length <= 1;
    if (!hist.stack.length) {
      listEl.innerHTML = `<div style="padding:14px 12px;font-size:12px;color:var(--mu);text-align:center">${L('Belum ada riwayat perubahan.', 'No history entries yet.')}</div>`;
      return;
    }
    const items = [];
    for (let i = hist.stack.length - 1; i >= 0; i--) {
      const isCur = i === hist.idx;
      const isFut = i > hist.idx;
      const cls = isCur ? 'hist-item act' : (isFut ? 'hist-item fut' : 'hist-item');
      const lbl = hist.labels[i] || (i === 0 ? L('Status Awal', 'Initial State') : L('Perubahan', 'Edit'));
      const safeLbl = String(lbl).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const tag = isCur ? L('Aktif', 'Current') : (isFut ? L('Redo', 'Redo') : L('Pulihkan', 'Restore'));
      items.push(`<button type="button" class="${cls}" data-hidx="${i}"><span class="hist-item-left"><span class="hist-num">#${i + 1}</span><span class="hist-lbl">${safeLbl}</span></span><span class="hist-step">${tag}</span></button>`);
    }
    listEl.innerHTML = items.join('');
    listEl.querySelectorAll('[data-hidx]').forEach(btn => {
      btn.addEventListener('click', () => {
        jumpToHistory(Number(btn.dataset.hidx));
        toggleHistoryPopover(false);
      });
    });
  }
  function toggleHistoryPopover(force) {
    const pop = $('#historyPopover');
    if (!pop) return;
    const open = typeof force === 'boolean' ? force : !pop.classList.contains('open');
    pop.classList.toggle('open', open);
    pop.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) {
      const title = $('#histPopTitle');
      if (title) title.textContent = L('Riwayat Perubahan', 'Change History');
      renderHistoryList();
      const btn = $('#btnHistory');
      if (btn && window.innerWidth > 767) {
        const r = btn.getBoundingClientRect();
        const popW = Math.min(320, window.innerWidth - 24);
        const top = Math.round(r.bottom + 8);
        const left = Math.max(12, Math.min(window.innerWidth - popW - 12, Math.round(r.left)));
        pop.style.top = top + 'px';
        pop.style.left = left + 'px';
        pop.style.right = 'auto';
        pop.style.bottom = 'auto';
        pop.style.width = popW + 'px';
      } else {
        pop.style.top = '';
        pop.style.left = '';
        pop.style.right = '';
        pop.style.bottom = '';
        pop.style.width = '';
      }
    }
  }
  function updateUndoUI() {
    $('#btnUndo').disabled = hist.idx <= 0;
    $('#btnRedo').disabled = hist.idx >= hist.stack.length - 1;
    const hb = $('#btnHistory');
    if (hb) hb.disabled = hist.stack.length === 0;
    const pop = $('#historyPopover');
    if (pop && pop.classList.contains('open')) renderHistoryList();
  }

  const canvas = $('#previewCanvas');

  $('#backBtn').addEventListener('click', () => {
    try { sessionStorage.setItem('sl_skip_launch', '1'); } catch (e) {}
  });

  document.querySelectorAll('.rtab').forEach(btn => {
    btn.addEventListener('click', () => openRightTab(btn.dataset.rtab));
  });

  function setMobilePane(target) {
    const t = target || 'stage';
    document.querySelectorAll('[data-mpane]').forEach(b => b.classList.toggle('pr', b.dataset.mpane === t));
    if (uiApi && typeof uiApi.syncAllSlidingPills === 'function') uiApi.syncAllSlidingPills();
    $('#paneLeft').classList.toggle('hide-mob', t !== 'left');
    $('#paneRight').classList.toggle('hide-mob', t !== 'right');
    const stageEl = $('#paneStage');
    if (stageEl) {
      stageEl.style.display = '';
      stageEl.classList.toggle('hide-mob-stage', window.innerWidth < 1024 && t !== 'stage');
    }
    if (t === 'stage' || window.innerWidth >= 1024) {
      requestAnimationFrame(() => { if (typeof applyCanvasZoom === 'function') applyCanvasZoom(); if (typeof drawPreview === 'function') drawPreview(); });
    }
  }

  function syncResponsiveWorkspace() {
    const stageEl = $('#paneStage');
    if (window.innerWidth >= 1024) {
      if (stageEl) { stageEl.style.display = ''; stageEl.classList.remove('hide-mob-stage'); }
    } else {
      const actBtn = document.querySelector('[data-mpane].pr');
      setMobilePane(actBtn ? actBtn.dataset.mpane : 'stage');
    }
    if (typeof applyCanvasZoom === 'function') applyCanvasZoom();
    if (typeof drawPreview === 'function') drawPreview();
    if (typeof renderCtxQuickBar === 'function') renderCtxQuickBar();
  }

  document.querySelectorAll('[data-mpane]').forEach(btn => {
    btn.addEventListener('click', () => setMobilePane(btn.dataset.mpane));
  });

  function getActivePreset() {
    return E.resolvePreset(state.presetId, state.magBasis, state.bleedMm);
  }

  const SKIP_CSEL_IDS = new Set(['selTraySort', 'selTexture', 'selFrame', 'selSticker', 'selFont']);
  let uiApi = null;
  function syncAllCustomSelects(root) { if (uiApi) uiApi.syncAllCustomSelects(root); }
  function syncSelectOptions() { if (uiApi) uiApi.syncSelectOptions(); }
  function renderSeriesList() { if (uiApi) uiApi.renderSeriesList(); }
  function renderVisualPickers() { if (uiApi) uiApi.renderVisualPickers(); }
  function getStyleTargetPageIndices() { return uiApi ? uiApi.getStyleTargetPageIndices() : [state.activePageIdx]; }
  function renderStyleScopeUI() { if (uiApi) uiApi.renderStyleScopeUI(); }
  function getActiveOrnamentRef(pg) { return uiApi ? uiApi.getActiveOrnamentRef(pg) : null; }
  function renderColorSwatchBars(a, b) { if (uiApi) uiApi.renderColorSwatchBars(a, b); }
  function renderThemes() { if (uiApi) uiApi.renderThemes(); }
  function renderTemplates() { if (uiApi) uiApi.renderTemplates(); }
  function getSortedFilteredPhotos() { return uiApi ? uiApi.getSortedFilteredPhotos() : state.photos; }
  function renderTray() { if (uiApi) uiApi.renderTray(); }
  function triggerCanvasAnim(cls) { if (uiApi) uiApi.triggerCanvasAnim(cls); }
  function renderStrip(stagger) { if (uiApi) uiApi.renderStrip(stagger); }
  function syncInputs() { if (uiApi) uiApi.syncInputs(); }
  function renderCtxQuickBar() { if (uiApi) uiApi.renderCtxQuickBar(); }
  function drawPreview() { if (uiApi) uiApi.drawPreview(); }
  function refreshAll(skipHistory) { if (uiApi) uiApi.refreshAll(skipHistory); }
  function openRightTab(tabName) { if (uiApi) { uiApi.openRightTab(tabName); requestAnimationFrame(() => { if (uiApi.syncAllSlidingPills) uiApi.syncAllSlidingPills(); }); } }
  function getLayerLabel(pg, layer) { return uiApi ? uiApi.getLayerLabel(pg, layer) : ''; }
  function renderLayerPanel() { if (uiApi) uiApi.renderLayerPanel(); }

  let canvasApi = null;
  function hitTestPoint(nx, ny, isTouch) { return canvasApi ? canvasApi.hitTestPoint(nx, ny, isTouch) : null; }
  function toggleMultiSelectUid(uid) { if (canvasApi) canvasApi.toggleMultiSelectUid(uid); }
  function buildGroupMoveItems(pg, tpl, layers) { return canvasApi ? canvasApi.buildGroupMoveItems(pg, tpl, layers) : []; }
  function applyGroupDelta(pg, items, dx, dy) { if (canvasApi) canvasApi.applyGroupDelta(pg, items, dx, dy); }
  function alignSelectedLayers(t) { if (canvasApi) canvasApi.alignSelectedLayers(t); }
  function distributeSelectedLayers(a) { if (canvasApi) canvasApi.distributeSelectedLayers(a); }
  function scaleSelectedLayers(f) { if (canvasApi) canvasApi.scaleSelectedLayers(f); }
  function applyPanoramaSplit() { if (canvasApi) canvasApi.applyPanoramaSplit(); }
  function toggleEyedropper(t) { if (canvasApi) canvasApi.toggleEyedropper(t); }
  function toggleTrimClip() { if (canvasApi) canvasApi.toggleTrimClip(); }
  function cloneLayerAt(pg, uid, ox, oy) { return canvasApi ? canvasApi.cloneLayerAt(pg, uid, ox, oy) : null; }
  function syncPasteboardOverlay() { if (canvasApi) canvasApi.syncPasteboardOverlay(); }

  $('#btnNextTpl').addEventListener('click', () => {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    const list = E.TEMPLATES[state.mode] || [];
    if (!list.length) return;
    const curIdx = list.findIndex(t => t.id === pg.tplId);
    const nextTpl = list[(curIdx + 1) % list.length];
    if (!nextTpl) return;
    E.changePageTemplate(pg, state.mode, nextTpl.id);
    state.activeSlotIdx = 0;
    state.selectedLayerUid = 'slot:0';
    refreshAll();
  });

  canvas.addEventListener('dblclick', (e) => {
    const rect = canvas.getBoundingClientRect();
    const hit = hitTestPoint((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    if (!hit) return;
    if (hit.kind === 'text') { openRightTab('text'); $('#inpTitle').focus(); }
    else if (hit.kind === 'xtext') { openRightTab('layer'); setTimeout(() => { const el = $('#xtText'); if (el) el.focus(); }, 20); }
    else if (hit.kind === 'sticker') { openRightTab('style'); }
    else if (hit.kind === 'xsticker') { openRightTab('layer'); }
    else if (hit.kind === 'footer' && hit.isEdge) { openRightTab('layer'); setTimeout(() => { const el = $('#lpEdge') || $('#inpEdgeText'); if (el) el.focus(); }, 25); }
    else if (hit.kind === 'slot') {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[hit.idx];
      if (!sl || !sl.photoId) {
        if (window.innerWidth < 1024) document.querySelector('[data-mpane="left"]').click();
        else if (!state.photos.length) $('#photoInput').click();
      } else {
        openRightTab('slot');
      }
    }
  });

  // ==================== Actions & Listeners ====================
  function syncModePill() {
    const seg = $('#modeSeg');
    const pill = $('#modeSegPill');
    const actBtn = state.mode === 'magazine' ? $('#modeMagazine') : $('#modeCarousel');
    const cBtn = $('#modeCarousel');
    const mBtn = $('#modeMagazine');
    if (cBtn) {
      cBtn.classList.toggle('act', state.mode === 'carousel');
      cBtn.setAttribute('aria-selected', state.mode === 'carousel' ? 'true' : 'false');
    }
    if (mBtn) {
      mBtn.classList.toggle('act', state.mode === 'magazine');
      mBtn.setAttribute('aria-selected', state.mode === 'magazine' ? 'true' : 'false');
    }
    if ($('#lblSafeZoneWrap')) {
      $('#lblSafeZoneWrap').style.display = state.mode === 'carousel' ? 'inline-flex' : 'none';
    }
    if ($('#chkSafeZone')) $('#chkSafeZone').checked = !!state.showSafeZone;
    if (typeof syncMagicResizeUI === 'function') syncMagicResizeUI();
    if (!seg || !pill || !actBtn) return;
    const w = actBtn.offsetWidth;
    const left = actBtn.offsetLeft;
    if (w > 0) {
      seg.classList.add('has-pill');
      pill.style.width = w + 'px';
      pill.style.transform = `translateX(${Math.max(0, left - 3)}px)`;
    }
  }
  function applySavedWorkspace(saved, targetMode) {
    state.mode = targetMode;
    state.presetId = saved.presetId || (targetMode === 'carousel' ? 'carousel_45' : 'mag_20x30');
    state.magBasis = saved.magBasis || state.magBasis;
    state.bleedMm = saved.bleedMm != null ? saved.bleedMm : state.bleedMm;
    state.themeId = saved.themeId || state.themeId;
    if (saved.exportDpi === 150 || saved.exportDpi === 300) state.exportDpi = saved.exportDpi;
    if (typeof saved.splitSpread === 'boolean') state.splitSpread = saved.splitSpread;
    if (typeof saved.cropMarks === 'boolean') state.cropMarks = saved.cropMarks;
    state.textureId = saved.textureId || state.textureId;
    state.frameId = saved.frameId || state.frameId;
    state.fontId = saved.fontId || state.fontId;
    if (saved.fontMix && typeof saved.fontMix === 'object') {
      state.fontMix = Object.assign({ enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' }, saved.fontMix);
    }
    state.seriesId = saved.seriesId || state.seriesId;
    state.momentType = saved.momentType || state.momentType;
    state.location = saved.location || '';
    state.brandTitle = saved.brandTitle || state.brandTitle;
    state.pages = saved.pages;
    state.activePageIdx = Math.max(0, Math.min(saved.activePageIdx || 0, state.pages.length - 1));
    state.activeSlotIdx = 0;
    state.selectedLayerUid = 'slot:0';
  }

  let isSwitchingMode = false;
  async function setMode(newMode) {
    if (state.mode === newMode || isSwitchingMode) return;
    if (ioApi && typeof ioApi.isExporting === 'function' && ioApi.isExporting()) {
      showToast(L('Tunggu proses ekspor selesai sebelum berpindah mode.', 'Wait for the current export to finish before switching modes.'));
      return;
    }
    isSwitchingMode = true;
    const prevMode = state.mode;
    try {
      if (ioApi && typeof ioApi.flushAutoSave === 'function') {
        await ioApi.flushAutoSave(prevMode);
      }
      state.mode = newMode;
      try { sessionStorage.setItem('sl_studio_active_mode', newMode); } catch (_) {}
      state.tplCat = 'all';
      if (state.multiSelectUids) state.multiSelectUids.clear();

      const nextKey = (ioApi && typeof ioApi.getModeKey === 'function') ? ioApi.getModeKey(newMode) : (newMode === 'magazine' ? 'active_magazine' : 'active_carousel');
      let savedNext = null;
      if (DB && typeof DB.loadProjectState === 'function') {
        try { savedNext = await DB.loadProjectState(nextKey); } catch (_) {}
      }

      if (savedNext && Array.isArray(savedNext.pages) && savedNext.pages.length) {
        applySavedWorkspace(savedNext, newMode);
        syncModePill();
        syncSelectOptions();
        refreshAll();
        if ($('#saveStatus')) $('#saveStatus').textContent = L(
          `Workspace ${newMode === 'carousel' ? 'Carousel' : 'Magazine'} dimuat (mode sebelumnya tersimpan terpisah)`,
          `Loaded ${newMode === 'carousel' ? 'Carousel' : 'Magazine'} workspace (previous mode saved separately)`
        );
        return;
      }

      state.presetId = newMode === 'carousel' ? 'carousel_45' : 'mag_20x30';
      if (newMode === 'magazine') {
        state.seriesId = 'clean_gallery_print';
        state.themeId = 'ivory'; state.textureId = 'solid'; state.frameId = 'clean'; state.fontId = 'editorial';
      } else if (state.seriesId === 'clean_gallery_print') {
        state.seriesId = 'velvet_editorial';
        state.themeId = 'velvet'; state.textureId = 'velvet'; state.frameId = 'stamp'; state.fontId = 'editorial';
      }
      const sp = E.SERIES_PRESETS.find(x => x.id === state.seriesId) || E.SERIES_PRESETS[0];
      state.pages = E.autoArrangePages(state.photos, newMode, state.photos.length ? null : 4, $('#inpTitle').value || L('Momen Spesial','Special Moments'), $('#inpSub').value || '12.12.26', sp, { presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm, autoPageCount: state.photos.length > 0, momentType: state.momentType, location: state.location, brandTitle: state.brandTitle });
      state.activePageIdx = 0; state.activeSlotIdx = 0; state.selectedLayerUid = 'slot:0';
      syncModePill();
      syncSelectOptions();
      refreshAll();
      if ($('#saveStatus')) $('#saveStatus').textContent = L(
        `Workspace ${newMode === 'carousel' ? 'Carousel' : 'Magazine'} baru dibuat (mode sebelumnya aman)`,
        `New ${newMode === 'carousel' ? 'Carousel' : 'Magazine'} workspace created (previous mode preserved)`
      );
    } finally {
      isSwitchingMode = false;
    }
  }

  $('#modeCarousel').addEventListener('click', () => setMode('carousel'));
  $('#modeMagazine').addEventListener('click', () => setMode('magazine'));
  if ($('#txtAlignSeg')) {
    $('#txtAlignSeg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-talign]');
      const pg = state.pages[state.activePageIdx];
      if (!b || !pg) return;
      pg.titleAlign = b.dataset.talign;
      refreshAll();
    });
  }
  if ($('#btnSlotCenterFace')) {
    $('#btnSlotCenterFace').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl || !sl.photoId || !state.photoMap[sl.photoId]) return;
      const ph = state.photoMap[sl.photoId];
      const preset = getActivePreset();
      const tpl = E.getTemplate(state.mode, pg.tplId);
      const aSlots = E.getAdaptedSlots(tpl, preset.w, preset.h, (preset && preset.bleedMm) || state.bleedMm || 0);
      const slotBox = (pg.slotBoxes && pg.slotBoxes[state.activeSlotIdx]) || aSlots[state.activeSlotIdx] || [0.1, 0.1, 0.8, 0.8];
      const autoPan = E.computeFaceAutoPan(ph, slotBox, preset.w, preset.h);
      sl.panX = autoPan.panX;
      sl.panY = autoPan.panY;
      refreshAll();
    });
  }
  if ($('#selSlotFrameOverride')) {
    $('#selSlotFrameOverride').addEventListener('change', (e) => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      if (e.target.value) sl.frameId = e.target.value;
      else delete sl.frameId;
      refreshAll();
    });
  }
  if ($('#selSlotSwap')) {
    $('#selSlotSwap').addEventListener('change', (e) => {
      const pg = state.pages[state.activePageIdx];
      const targetIdx = parseInt(e.target.value, 10);
      if (!pg || !pg.slots || isNaN(targetIdx) || targetIdx === state.activeSlotIdx) return;
      const a = pg.slots[state.activeSlotIdx];
      const b = pg.slots[targetIdx];
      if (!a || !b) return;
      pg.slots[state.activeSlotIdx] = b;
      pg.slots[targetIdx] = a;
      state.activeSlotIdx = targetIdx;
      state.selectedLayerUid = 'slot:' + targetIdx;
      refreshAll();
    });
  }
  $('#btnUndo').addEventListener('click', () => applyHistory(-1));
  $('#btnRedo').addEventListener('click', () => applyHistory(1));
  document.addEventListener('keydown', (e) => {
    const ae = document.activeElement;
    if (ae && (['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName) || ae.isContentEditable)) return;
    if ($('#presentModal') && $('#presentModal').classList.contains('open')) {
      if (e.key === 'Escape') { closePresentationMode(); return; }
      if (e.key === 'ArrowRight' && presentIdx < state.pages.length - 1) { e.preventDefault(); presentIdx++; renderPresentationPage(); return; }
      if (e.key === 'ArrowLeft' && presentIdx > 0) { e.preventDefault(); presentIdx--; renderPresentationPage(); return; }
      return;
    }
    if (e.key === 'Escape') {
      if (state.eyedropperTarget) { toggleEyedropper(state.eyedropperTarget); return; }
      if ($('#gridModal').classList.contains('open')) { toggleGridModal(false); return; }
      if ($('#exportSettingsModal').classList.contains('open')) { $('#exportSettingsModal').classList.remove('open'); return; }
      if ($('#draftModal').classList.contains('open')) { $('#draftModal').classList.remove('open'); return; }
      if ($('#resetModal') && $('#resetModal').classList.contains('open')) { $('#resetModal').classList.remove('open'); return; }
      if ($('#stripPreviewModal') && $('#stripPreviewModal').classList.contains('open')) { closeStripPreviewModal(); return; }
      if ($('#historyPopover') && $('#historyPopover').classList.contains('open')) { toggleHistoryPopover(false); return; }
      if ($('#localFontModal') && $('#localFontModal').classList.contains('open')) { $('#localFontModal').classList.remove('open'); return; }
      if (document.querySelector('.c-sel.open')) { closeAllCustomSelects(); return; }
      if (state.multiSelectUids) state.multiSelectUids.clear();
      state.multiSelectMode = false;
      const _ePg = state.pages[state.activePageIdx];
      state.selectedLayerUid = (_ePg && _ePg.slots && _ePg.slots.length) ? 'slot:0' : '';
      refreshAll(true);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); applyHistory(-1); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); applyHistory(1); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      const pg = state.pages[state.activePageIdx];
      const uid = state.selectedLayerUid || '';
      if (pg && uid.startsWith('xtext:')) {
        const src = (pg.extraTexts || []).find(t => ('xtext:' + t.id) === uid);
        if (src) {
          const copy = { ...src, id: 'xt_' + Math.random().toString(36).slice(2, 8), x: (src.x || 0) + 0.04, y: (src.y || 0) + 0.04 };
          pg.extraTexts.push(copy);
          state.selectedLayerUid = 'xtext:' + copy.id;
          refreshAll();
          return;
        }
      } else if (pg && uid.startsWith('xsticker:')) {
        const src = (pg.extraStickers || []).find(s => ('xsticker:' + s.id) === uid);
        if (src) {
          const copy = { ...src, id: 'xs_' + Math.random().toString(36).slice(2, 8), x: (src.x || 0) + 0.04, y: (src.y || 0) + 0.04 };
          pg.extraStickers.push(copy);
          state.selectedLayerUid = 'xsticker:' + copy.id;
          state.activeOrnamentUid = 'xsticker:' + copy.id;
          refreshAll();
          return;
        }
      } else if ($('#btnDupPage')) {
        $('#btnDupPage').click();
        return;
      }
    }
    if (!e.ctrlKey && !e.metaKey) {
      const k = e.key.toLowerCase();
      if (k === 'g') { e.preventDefault(); toggleGridModal(); return; }
      if (k === 'w') { e.preventDefault(); toggleTrimClip(); return; }
      if (k === 'p') { e.preventDefault(); if (typeof openPresentationMode === 'function') openPresentationMode(state.activePageIdx); return; }
      if (e.key === '=' || e.key === '+') { e.preventDefault(); state.viewZoom = Math.min(3, Number((state.viewZoom + 0.15).toFixed(2))); applyCanvasZoom(); return; }
      if (e.key === '-') { e.preventDefault(); state.viewZoom = Math.max(0.25, Number((state.viewZoom - 0.15).toFixed(2))); applyCanvasZoom(); return; }
      if (e.key === '[' || e.key === ']') {
        const pg = state.pages[state.activePageIdx];
        const tpl = pg && E.getTemplate(state.mode, pg.tplId);
        const layers = pg && E.ensurePageLayers(pg, tpl);
        const idx = layers ? layers.findIndex(x => x.uid === state.selectedLayerUid) : -1;
        if (idx !== -1) {
          e.preventDefault();
          const dir = e.key === ']' ? 1 : -1;
          const nextIdx = idx + dir;
          if (nextIdx >= 0 && nextIdx < layers.length) {
            const tmp = layers[idx]; layers[idx] = layers[nextIdx]; layers[nextIdx] = tmp;
            refreshAll();
          }
          return;
        }
      }
    }
    const pg = state.pages[state.activePageIdx];
    const tpl = pg && E.getTemplate(state.mode, pg.tplId);
    const layers = pg && E.ensurePageLayers(pg, tpl);
    const selLayer = layers && layers.find(x => x.uid === state.selectedLayerUid);
    if (e.key === 'Tab' && layers && layers.length > 0 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const curIdx = layers.findIndex(x => x.uid === state.selectedLayerUid);
      const stepTab = e.shiftKey ? -1 : 1;
      const nextIdx = curIdx === -1 ? 0 : (curIdx + stepTab + layers.length) % layers.length;
      const nextLayer = layers[nextIdx];
      if (nextLayer) {
        if (state.multiSelectUids) state.multiSelectUids.clear();
        state.selectedLayerUid = nextLayer.uid;
        if (nextLayer.kind === 'slot') state.activeSlotIdx = nextLayer.idx;
        if (nextLayer.kind === 'sticker' || nextLayer.kind === 'xsticker') {
          state.activeOrnamentUid = nextLayer.kind === 'sticker' ? 'sticker' : nextLayer.uid;
        }
        refreshAll(true);
      }
      return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selLayer && !selLayer.locked) {
        e.preventDefault();
        if (selLayer.kind === 'slot') {
          deleteSlotAt(selLayer.idx);
        } else if (selLayer.kind === 'sticker') {
          pg.stickerId = 'none';
          state.activeOrnamentUid = 'sticker';
          state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (selLayer.kind === 'text') {
          pg.title = ''; pg.subtitle = ''; pg.hideMainText = true;
          state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (selLayer.kind === 'quote') {
          pg.quote = ''; pg.hideQuote = true;
          state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (selLayer.kind === 'footer') {
          pg.edgeText = '';
        } else if (selLayer.kind === 'xtext') {
          pg.extraTexts = (pg.extraTexts || []).filter(t => t.id !== selLayer.refId);
          state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (selLayer.kind === 'xsticker') {
          pg.extraStickers = (pg.extraStickers || []).filter(s => s.id !== selLayer.refId);
          state.activeOrnamentUid = 'sticker';
          state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        }
        refreshAll();
        return;
      }
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      const step = e.shiftKey ? 0.05 : 0.01;
      let dx = 0, dy = 0;
      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      const nudgeOne = (l) => {
        if (!l || l.locked) return false;
        if (l.kind === 'text') { pg.titleOffsetX = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetX || 0) + dx)); pg.titleOffsetY = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetY || 0) + dy)); return true; }
        if (l.kind === 'quote') { pg.quoteOffsetX = Math.max(-1.5, Math.min(1.5, (pg.quoteOffsetX || 0) + dx)); pg.quoteOffsetY = Math.max(-1.5, Math.min(1.5, (pg.quoteOffsetY || 0) + dy)); return true; }
        if (l.kind === 'footer') { pg.footerOffsetX = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetX || 0) + dx)); pg.footerOffsetY = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetY || 0) + dy)); return true; }
        if (l.kind === 'sticker') { pg.stickerX = Math.max(-1.5, Math.min(1.5, (pg.stickerX || 0) + dx)); pg.stickerY = Math.max(-1.5, Math.min(1.5, (pg.stickerY || 0) + dy)); return true; }
        if (l.kind === 'xtext') { const xt = (pg.extraTexts || []).find(t => t.id === l.refId); if (xt) { xt.x = Math.max(-1.5, Math.min(1.5, (xt.x || 0) + dx)); xt.y = Math.max(-1.5, Math.min(1.5, (xt.y || 0) + dy)); return true; } }
        if (l.kind === 'xsticker') { const xs = (pg.extraStickers || []).find(s => s.id === l.refId); if (xs) { xs.x = Math.max(-1.5, Math.min(1.5, (xs.x || 0) + dx)); xs.y = Math.max(-1.5, Math.min(1.5, (xs.y || 0) + dy)); return true; } }
        if (l.kind === 'slot' && state.slotDragMode === 'box' && !e.altKey) {
          const aSlots = E.getAdaptedSlots(tpl, 1000, 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
          if (!pg.slotBoxes) pg.slotBoxes = {};
          const b = pg.slotBoxes[l.idx] ? [...pg.slotBoxes[l.idx]] : (aSlots[l.idx] ? [...aSlots[l.idx]] : null);
          if (b) { b[0] = Math.max(-1.5, Math.min(2.5, b[0] + dx)); b[1] = Math.max(-1.5, Math.min(2.5, b[1] + dy)); pg.slotBoxes[l.idx] = b; return true; }
        }
        return false;
      };
      if (state.multiSelectUids && state.multiSelectUids.size >= 2 && layers) {
        e.preventDefault();
        let moved = false;
        layers.forEach(l => { if (state.multiSelectUids.has(l.uid) && nudgeOne(l)) moved = true; });
        if (moved) refreshAll();
        return;
      }
      if (selLayer && !selLayer.locked && (selLayer.kind !== 'slot' || (state.slotDragMode === 'box' && !e.altKey))) {
        if (nudgeOne(selLayer)) { e.preventDefault(); refreshAll(); return; }
      }
      if (e.altKey && selLayer && selLayer.kind === 'slot' && !selLayer.locked) {
        e.preventDefault();
        const sl = pg.slots && pg.slots[selLayer.idx];
        if (sl) {
          sl.panX = Math.max(-1, Math.min(1, (sl.panX || 0) + dx * 2));
          sl.panY = Math.max(-1, Math.min(1, (sl.panY || 0) + dy * 2));
          refreshAll();
        }
        return;
      }
      if (e.key === 'ArrowRight' && state.activePageIdx < state.pages.length - 1) {
        e.preventDefault();
        state.activePageIdx++;
        state.activeSlotIdx = 0;
        refreshAll(true);
        triggerCanvasAnim('pg-anim-next');
        return;
      }
      if (e.key === 'ArrowLeft' && state.activePageIdx > 0) {
        e.preventDefault();
        state.activePageIdx--;
        state.activeSlotIdx = 0;
        refreshAll(true);
        triggerCanvasAnim('pg-anim-prev');
        return;
      }
    }
    if (e.key === '0' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      setCanvasZoom(1, false);
      return;
    }
  });

  function parseExifDateString(str) {
    const m = /^(\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/.exec(String(str || '').trim());
    if (!m) return 0;
    const ms = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
    return Number.isFinite(ms) ? ms : 0;
  }

  async function readExifTimestamp(file) {
    const fallback = Number(file && file.lastModified) || Date.now();
    try {
      if (!file || typeof file.slice !== 'function') return fallback;
      const buf = await file.slice(0, 65536).arrayBuffer();
      const view = new DataView(buf);
      if (view.byteLength < 12 || view.getUint16(0, false) !== 0xFFD8) return fallback;
      let offset = 2;
      while (offset + 4 < view.byteLength) {
        const marker = view.getUint16(offset, false);
        offset += 2;
        if (marker === 0xFFE1) {
          const len = view.getUint16(offset, false);
          if (offset + 8 < view.byteLength && view.getUint32(offset + 2, false) === 0x45786966) {
            const tiff = offset + 8;
            const le = view.getUint16(tiff, false) === 0x4949;
            const readStr = (pos, cnt) => {
              let out = '';
              for (let k = 0; k < cnt && pos + k < view.byteLength; k++) {
                const c = view.getUint8(pos + k);
                if (!c) break;
                out += String.fromCharCode(c);
              }
              return out;
            };
            const scanIfd = (ifdPos) => {
              if (ifdPos + 2 > view.byteLength) return { dt: 0, sub: 0 };
              const entries = view.getUint16(ifdPos, le);
              let dt = 0, sub = 0;
              for (let i = 0; i < entries; i++) {
                const e = ifdPos + 2 + i * 12;
                if (e + 12 > view.byteLength) break;
                const tag = view.getUint16(e, le);
                const count = view.getUint32(e + 4, le);
                const valOff = view.getUint32(e + 8, le);
                if (tag === 0x8769) sub = tiff + valOff;
                else if (tag === 0x9003 || tag === 0x9004 || tag === 0x0132) {
                  const sPos = count <= 4 ? (e + 8) : (tiff + valOff);
                  const ts = parseExifDateString(readStr(sPos, Math.min(count, 24)));
                  if (ts && (tag === 0x9003 || !dt)) dt = ts;
                }
              }
              return { dt, sub };
            };
            const ifd0 = scanIfd(tiff + view.getUint32(tiff + 4, le));
            const subRes = ifd0.sub ? scanIfd(ifd0.sub) : { dt: 0 };
            return subRes.dt || ifd0.dt || fallback;
          }
          offset += len;
        } else if ((marker & 0xFF00) !== 0xFF00 || marker === 0xFFDA) {
          break;
        } else {
          if (offset + 2 > view.byteLength) break;
          offset += view.getUint16(offset, false);
        }
      }
    } catch (e) {}
    return fallback;
  }

  async function addPhotoFiles(fileList, targetSlotIdx = null) {
    const rawFiles = Array.from(fileList || []).filter(Boolean);
    if (!rawFiles.length) return;
    let nextSeq = state.photos.reduce((m, p) => Math.max(m, p.uploadSeq || 0), 0);
    let lastAddedId = null;
    let skipped = 0;
    for (const file of rawFiles) {
      if (!file.size || (file.type && !file.type.startsWith('image/'))) {
        skipped++;
        continue;
      }
      let url = '';
      try {
        url = URL.createObjectURL(file);
        const exifTs = await readExifTimestamp(file).catch(() => 0);
        const img = new Image();
        await new Promise(res => { img.onload = res; img.onerror = res; img.src = url; });
        if (!img.naturalWidth || !img.naturalHeight) {
          URL.revokeObjectURL(url);
          skipped++;
          continue;
        }
        const id = 'ph_' + Math.random().toString(36).slice(2, 9);
        const uploadSeq = ++nextSeq;
        const item = { id, name: file.name, url, img, w: img.naturalWidth, h: img.naturalHeight, exifTs, uploadSeq, faceBoxes: [], primaryFaceBox: null };
        state.photos.push(item);
        state.photoMap[id] = item;
        lastAddedId = id;
        if (DB) DB.saveMediaItem({ id, kind: 'photo', name: file.name, w: item.w, h: item.h, exifTs, uploadSeq, faceBoxes: [], primaryFaceBox: null, blob: file }).catch(() => {});
      } catch (err) {
        if (url) { try { URL.revokeObjectURL(url); } catch (_) {} }
        skipped++;
      }
    }
    if (skipped > 0 && $('#saveStatus')) {
      $('#saveStatus').textContent = L(`${skipped} file non-gambar / 0-byte dilewati`, `${skipped} invalid / 0-byte file(s) skipped`);
    }
    if (!lastAddedId) return;
    if (targetSlotIdx !== null && lastAddedId && state.pages[state.activePageIdx]) {
      assignPhotoToSlotWithFraming(state.pages[state.activePageIdx], targetSlotIdx, lastAddedId);
      state.activeSlotIdx = targetSlotIdx;
    } else {
      const anyFilled = state.pages.some(pg => (pg.slots || []).some(s => s && s.photoId));
      if (!anyFilled && state.photos.length) {
        const sp = E.SERIES_PRESETS.find(x => x.id === state.seriesId) || E.SERIES_PRESETS[0];
        state.pages = E.autoArrangePages(state.photos, state.mode, null, $('#inpTitle').value, $('#inpSub').value, sp, { presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm, autoPageCount: true, momentType: state.momentType, location: state.location, brandTitle: state.brandTitle });
        state.activePageIdx = 0; state.activeSlotIdx = 0;
      }
    }
    refreshAll();
  }

  $('#btnAddPhotos').addEventListener('click', () => $('#photoInput').click());
  $('#photoInput').addEventListener('change', async (e) => {
    await addPhotoFiles(e.target.files);
    e.target.value = '';
  });

  // Panel Collapse, Guided Workflow, Contextual Bar, Strip Drag-Reorder & Grid Overview
  $('#btnToggleLeft').addEventListener('click', () => document.querySelector('.ws').classList.toggle('hide-left'));
  $('#btnToggleRight').addEventListener('click', () => document.querySelector('.ws').classList.toggle('hide-right'));

  $('#wfBar').addEventListener('click', (e) => {
    const step = e.target.closest('[data-wf]');
    if (!step) return;
    const w = step.dataset.wf;
    if (w === '1') {
      document.querySelector('.ws').classList.remove('hide-left');
      if (window.innerWidth < 1024) document.querySelector('[data-mpane="left"]').click();
    } else if (w === '2') {
      document.querySelector('.ws').classList.remove('hide-right');
      openRightTab('layout');
      if (window.innerWidth < 1024) document.querySelector('[data-mpane="right"]').click();
    } else if (w === '3') {
      const warns = E.runPreFlight(state.pages, getActivePreset(), state.photoMap);
      if (warns.length && warns[0].pageIdx != null) {
        state.activePageIdx = warns[0].pageIdx;
        refreshAll(true);
      }
      openRightTab('slot');
    }
  });

  $('#ctxQuickBar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ctx]');
    if (!btn) return;
    if (typeof btn.blur === 'function') btn.blur();
    const act = btn.dataset.ctx;
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    const sl = pg.slots && pg.slots[state.activeSlotIdx];
    if (act === 'toggleSlotMode') { state.slotDragMode = state.slotDragMode === 'box' ? 'photo' : 'box'; renderCtxQuickBar(); renderLayerPanel(); return; }
    if (act === 'zin' && sl) { sl.zoom = Math.min(2.8, (sl.zoom || 1) + 0.15); refreshAll(); }
    else if (act === 'zout' && sl) { sl.zoom = Math.max(1, (sl.zoom || 1) - 0.15); refreshAll(); }
    else if (act === 'bw' && sl) { sl.filter = sl.filter === 'bw' ? 'color' : 'bw'; refreshAll(); }
    else if (act === 'hero' && sl && state.activeSlotIdx > 0) {
      const tmp = pg.slots[0]; pg.slots[0] = pg.slots[state.activeSlotIdx]; pg.slots[state.activeSlotIdx] = tmp;
      state.activeSlotIdx = 0; state.selectedLayerUid = 'slot:0'; refreshAll();
    } else if (act === 'clear' && sl) { sl.photoId = null; sl.zoom = 1; sl.panX = 0; sl.panY = 0; refreshAll(); }
    else if (act === 'delSlot') {
      const uid = state.selectedLayerUid || ('slot:' + state.activeSlotIdx);
      const dIdx = uid.startsWith('slot:') ? (parseInt(uid.split(':')[1], 10) || 0) : state.activeSlotIdx;
      if (deleteSlotAt(dIdx)) refreshAll();
    }
    else if (act === 'cloneLayer') {
      const uid = state.selectedLayerUid || (pg.slots && pg.slots.length ? ('slot:' + state.activeSlotIdx) : '');
      if (uid && cloneLayerAt(pg, uid, 0.04, 0.04)) { pushHistory(); refreshAll(); }
    }
    else if (act === 'bringCenter') {
      const uid = state.selectedLayerUid || (pg.slots && pg.slots.length ? ('slot:' + state.activeSlotIdx) : '');
      if (uid && E.centerCanvasElement(pg, uid, getActivePreset(), canvas._hitBoxes)) { pushHistory(); refreshAll(); }
    }
    else if (act === 'panoramaSplit') { applyPanoramaSplit(); }
    else if (act === 'openSlot') { document.querySelector('.ws').classList.remove('hide-right'); openRightTab('slot'); }
    else if (act === 'distH' || act === 'distV' || act === 'matchSize') {
      const selSlotIdxs = Array.from(state.multiSelectUids || [])
        .filter(u => String(u).startsWith('slot:'))
        .map(u => parseInt(String(u).split(':')[1], 10))
        .filter(i => !Number.isNaN(i) && pg.slots && pg.slots[i]);
      const minNeed = act === 'matchSize' ? 2 : 3;
      if (selSlotIdxs.length < minNeed) {
        showToast(act === 'matchSize'
          ? L('Pilih minimal 2 slot foto untuk menyamakan ukuran.','Select at least 2 photo slots to match size.')
          : L('Pilih minimal 3 slot foto untuk sebar rata.','Select at least 3 photo slots to distribute evenly.'));
        return;
      }
      pg.slotBoxes = pg.slotBoxes || {};
      const tpl = (typeof E.getTemplate === 'function' ? E.getTemplate(state.mode, pg.tplId) : null) || { slots: [] };
      const aSlots = E.getAdaptedSlots(tpl, canvas.width || 1000, canvas.height || 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
      const getBox = (i) => [...((pg.slotBoxes && pg.slotBoxes[i]) || aSlots[i] || [0.1, 0.1, 0.3, 0.3])];
      if (act === 'matchSize') {
        const refIdx = selSlotIdxs.includes(state.activeSlotIdx) ? state.activeSlotIdx : selSlotIdxs[0];
        const refBox = getBox(refIdx);
        selSlotIdxs.forEach(i => {
          const b = getBox(i);
          pg.slotBoxes[i] = [b[0], b[1], refBox[2], refBox[3]];
        });
        pushHistory(L('Samakan Ukuran Slot','Match Slot Sizes')); refreshAll();
        showToast(L('Ukuran slot berhasil disamakan.','Slot sizes matched.'));
        return;
      }
      const items = selSlotIdxs.map(i => ({ idx: i, box: getBox(i) }));
      if (act === 'distH') {
        items.sort((a, b) => a.box[0] - b.box[0]);
        const minX = items[0].box[0];
        const maxRight = Math.max(...items.map(it => it.box[0] + it.box[2]));
        const totalW = items.reduce((s, it) => s + it.box[2], 0);
        const gap = (maxRight - minX - totalW) / (items.length - 1);
        let curX = minX;
        items.forEach(it => {
          pg.slotBoxes[it.idx] = [curX, it.box[1], it.box[2], it.box[3]];
          curX += it.box[2] + gap;
        });
        pushHistory(L('Sebar Rata Horizontal','Distribute Horizontally')); refreshAll();
        showToast(L('Slot tersebar rata horizontal.','Slots distributed horizontally.'));
      } else {
        items.sort((a, b) => a.box[1] - b.box[1]);
        const minY = items[0].box[1];
        const maxBot = Math.max(...items.map(it => it.box[1] + it.box[3]));
        const totalH = items.reduce((s, it) => s + it.box[3], 0);
        const gap = (maxBot - minY - totalH) / (items.length - 1);
        let curY = minY;
        items.forEach(it => {
          pg.slotBoxes[it.idx] = [it.box[0], curY, it.box[2], it.box[3]];
          curY += it.box[3] + gap;
        });
        pushHistory(L('Sebar Rata Vertikal','Distribute Vertically')); refreshAll();
        showToast(L('Slot tersebar rata vertikal.','Slots distributed vertically.'));
      }
    } else if (act === 'clearMulti') {
      if (state.multiSelectUids) state.multiSelectUids.clear();
      state.multiSelectMode = false;
      renderLayerPanel();
      renderCtxQuickBar();
      drawPreview();
    } else if (act === 'editLayer') {
      document.querySelector('.ws').classList.remove('hide-right');
      if (state.selectedLayerUid === 'text:main' || state.selectedLayerUid === 'text') { openRightTab('text'); if ($('#inpTitle')) $('#inpTitle').focus(); }
      else if (state.selectedLayerUid === 'quote:main' || state.selectedLayerUid === 'quote') { openRightTab('text'); if ($('#inpQuote')) $('#inpQuote').focus(); }
      else if (state.selectedLayerUid === 'sticker:main' || state.selectedLayerUid === 'sticker') openRightTab('style');
      else openRightTab('layer');
    } else if (act === 'delLayer') {
      const uid = state.selectedLayerUid || '';
      if (uid.startsWith('xtext:')) pg.extraTexts = (pg.extraTexts || []).filter(t => ('xtext:' + t.id) !== uid);
      if (uid.startsWith('xsticker:')) pg.extraStickers = (pg.extraStickers || []).filter(s => ('xsticker:' + s.id) !== uid);
      state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : ''; refreshAll();
    } else if (act === 'openLayer') { document.querySelector('.ws').classList.remove('hide-right'); openRightTab('layer'); }
  });

  let stripDragIdx = -1;
  $('#pageStrip').addEventListener('dragstart', (e) => {
    const th = e.target.closest('.pg-thumb');
    if (!th) return;
    stripDragIdx = parseInt(th.dataset.pg, 10);
    if (e.dataTransfer) { e.dataTransfer.setData('text/plain', 'pg:' + stripDragIdx); e.dataTransfer.effectAllowed = 'move'; }
  });
  $('#pageStrip').addEventListener('dragover', (e) => {
    const strip = $('#pageStrip');
    const sr = strip.getBoundingClientRect();
    if (stripDragIdx >= 0) {
      if (e.clientX < sr.left + 44) strip.scrollLeft -= 16;
      else if (e.clientX > sr.right - 44) strip.scrollLeft += 16;
    }
    const th = e.target.closest('.pg-thumb');
    if (stripDragIdx >= 0 && th) { e.preventDefault(); th.classList.add('drag-over'); }
  });
  $('#pageStrip').addEventListener('dragleave', (e) => {
    const th = e.target.closest('.pg-thumb');
    if (th) th.classList.remove('drag-over');
  });
  $('#pageStrip').addEventListener('drop', (e) => {
    const th = e.target.closest('.pg-thumb');
    document.querySelectorAll('.pg-thumb.drag-over').forEach(el => el.classList.remove('drag-over'));
    if (stripDragIdx < 0 || !th) return;
    e.preventDefault();
    const toIdx = parseInt(th.dataset.pg, 10);
    if (!Number.isNaN(toIdx) && toIdx !== stripDragIdx) {
      const [moved] = state.pages.splice(stripDragIdx, 1);
      state.pages.splice(toIdx, 0, moved);
      state.activePageIdx = toIdx;
      refreshAll();
    }
    stripDragIdx = -1;
  });

  function renderGridModal() {
    const body = $('#gridModalBody');
    const preset = getActivePreset();
    const tw = 260, th = Math.max(120, Math.round(tw * (preset.h / preset.w)));
    body.innerHTML = state.pages.map((pg, i) => `
      <div class="grid-card ${i === state.activePageIdx ? 'act' : ''}" draggable="true" data-gpg="${i}">
        <canvas width="${tw}" height="${th}"></canvas>
        <div class="grid-card-ft">
          <span>${state.mode === 'carousel' ? 'Slide' : 'Spread'} ${i + 1}</span>
          <div style="display:flex;gap:4px">
            <button type="button" class="lbtn" data-gact="dup" data-gpg="${i}" title="${L('Duplikat','Duplicate')}">${ic('copy', 12)}</button>
            <button type="button" class="lbtn" data-gact="del" data-gpg="${i}" title="${L('Hapus','Delete')}">${ic('trash', 12)}</button>
          </div>
        </div>
      </div>`).join('');
    body.querySelectorAll('canvas').forEach((cv, i) => {
      E.renderPageToCanvas(cv, state.pages[i], {
        preset, themeId: state.themeId, textureId: state.textureId,
        frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
        photoMap: state.photoMap, customStickerMap: state.customStickerMap,
        brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
        pageNum: i + 1, totalPages: state.pages.length
      });
    });
  }
  function toggleGridModal(force) {
    const gm = $('#gridModal');
    const next = typeof force === 'boolean' ? force : !gm.classList.contains('open');
    gm.classList.toggle('open', next);
    if (next) renderGridModal();
  }
  $('#btnGridOverview').addEventListener('click', () => toggleGridModal());
  $('#btnCloseGrid').addEventListener('click', () => toggleGridModal(false));
  let gridDragIdx = -1;
  $('#gridModalBody').addEventListener('dragstart', (e) => {
    const card = e.target.closest('.grid-card');
    if (!card) return;
    gridDragIdx = parseInt(card.dataset.gpg, 10);
    e.dataTransfer.effectAllowed = 'move';
  });
  $('#gridModalBody').addEventListener('dragover', (e) => {
    if (gridDragIdx < 0) return;
    const card = e.target.closest('.grid-card');
    if (card) { e.preventDefault(); card.classList.add('drag-over'); }
  });
  $('#gridModalBody').addEventListener('dragleave', (e) => {
    const card = e.target.closest('.grid-card');
    if (card) card.classList.remove('drag-over');
  });
  $('#gridModalBody').addEventListener('drop', (e) => {
    const card = e.target.closest('.grid-card');
    document.querySelectorAll('.grid-card.drag-over').forEach(el => el.classList.remove('drag-over'));
    if (gridDragIdx < 0 || !card) return;
    e.preventDefault();
    const toIdx = parseInt(card.dataset.gpg, 10);
    if (!Number.isNaN(toIdx) && toIdx !== gridDragIdx) {
      const [moved] = state.pages.splice(gridDragIdx, 1);
      state.pages.splice(toIdx, 0, moved);
      state.activePageIdx = toIdx;
      refreshAll();
      renderGridModal();
    }
    gridDragIdx = -1;
  });
  $('#gridModalBody').addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-gact]');
    if (actBtn) {
      e.stopPropagation();
      const idx = parseInt(actBtn.dataset.gpg, 10);
      if (actBtn.dataset.gact === 'dup') {
        const clone = JSON.parse(JSON.stringify(state.pages[idx]));
        state.pages.splice(idx + 1, 0, clone);
        state.activePageIdx = idx + 1;
      } else if (actBtn.dataset.gact === 'del' && state.pages.length > 1) {
        state.pages.splice(idx, 1);
        state.activePageIdx = Math.max(0, Math.min(state.activePageIdx, state.pages.length - 1));
      }
      refreshAll();
      renderGridModal();
      return;
    }
    const card = e.target.closest('[data-gpg]');
    if (!card) return;
    const prevPg = state.activePageIdx;
    const nextPg = parseInt(card.dataset.gpg, 10) || 0;
    state.activePageIdx = nextPg;
    state.activeSlotIdx = 0;
    state.selectedLayerUid = 'slot:0';
    toggleGridModal(false);
    refreshAll(true);
    if (nextPg !== prevPg) triggerCanvasAnim(nextPg > prevPg ? 'pg-anim-next' : 'pg-anim-prev');
  });

  // Custom PNG Sticker Upload
  $('#btnAddSticker').addEventListener('click', () => $('#stickerInput').click());
  $('#stickerInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    await new Promise(res => { img.onload = res; img.onerror = res; img.src = url; });
    const id = 'st_' + Math.random().toString(36).slice(2, 9);
    const item = { id, name: file.name, url, img };
    state.customStickers.push(item);
    state.customStickerMap[id] = item;
    if (DB) DB.saveMediaItem({ id, kind: 'sticker', name: file.name, blob: file }).catch(() => {});
    e.target.value = '';
    const pg = state.pages[state.activePageIdx];
    pg.stickerId = 'custom_png';
    pg.customStickerId = id;
    syncSelectOptions();
    refreshAll();
  });

  // Dynamic Offline QR Code Modal (Gallery / WhatsApp link on closing slide or active page)
  (function initQrModal() {
    const modal = $('#qrModal');
    const inpTarget = $('#inpQrTarget');
    const inpLabel = $('#inpQrLabel');
    const selColor = $('#selQrColor');
    const selPage = $('#selQrPage');
    const prevWrap = $('#qrPreviewWrap');
    const prevImg = $('#qrPreviewImg');
    const errBox = $('#qrErrBox');
    if (!modal || !$('#btnOpenQrModal')) return;

    function updatePreview() {
      if (!window.SmartLogQr || !inpTarget) return null;
      const norm = window.SmartLogQr.normalizeTargetInput(inpTarget.value);
      if (!norm) {
        if (prevWrap) prevWrap.style.display = 'none';
        if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
        return null;
      }
      try {
        const res = window.SmartLogQr.renderToDataUrl(norm, {
          size: 480,
          fg: (selColor && selColor.value) || '#111827',
          bg: '#ffffff',
          label: (inpLabel && inpLabel.value) || ''
        });
        if (prevImg) prevImg.src = res.dataUrl;
        if (prevWrap) prevWrap.style.display = 'flex';
        if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
        return { ...res, norm };
      } catch (err) {
        if (prevWrap) prevWrap.style.display = 'none';
        if (errBox) { errBox.style.display = 'block'; errBox.textContent = err.message || String(err); }
        return null;
      }
    }

    const openQr = () => {
      if (inpTarget && !inpTarget.value.trim()) {
        inpTarget.value = '';
      }
      updatePreview();
      modal.classList.add('open');
      setTimeout(() => { if (inpTarget) inpTarget.focus(); }, 60);
    };
    const closeQr = () => modal.classList.remove('open');

    $('#btnOpenQrModal').addEventListener('click', openQr);
    if ($('#btnCloseQrModal')) $('#btnCloseQrModal').addEventListener('click', closeQr);
    if ($('#btnCancelQrModal')) $('#btnCancelQrModal').addEventListener('click', closeQr);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeQr(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeQr();
    });
    if (inpTarget) inpTarget.addEventListener('input', updatePreview);
    if (inpLabel) inpLabel.addEventListener('input', updatePreview);
    if (selColor) selColor.addEventListener('change', updatePreview);

    if ($('#btnInsertQrSticker')) {
      $('#btnInsertQrSticker').addEventListener('click', async () => {
        const out = updatePreview();
        if (!out) {
          if (errBox) {
            errBox.style.display = 'block';
            errBox.textContent = L('Masukkan URL atau nomor WhatsApp yang valid terlebih dahulu.', 'Please enter a valid URL or WhatsApp number first.');
          }
          return;
        }
        try {
          const parts = String(out.dataUrl || '').split(',');
          const bin = atob(parts[1] || '');
          const bytes = new Uint8Array(bin.length);
          for (let bi = 0; bi < bin.length; bi++) bytes[bi] = bin.charCodeAt(bi);
          const blob = new Blob([bytes], { type: 'image/png' });
          const url = URL.createObjectURL(blob);
          const img = new Image();
          await new Promise(res => { img.onload = res; img.onerror = res; img.src = url; });
          const stId = 'st_qr_' + Math.random().toString(36).slice(2, 9);
          const stName = `QR ${(inpLabel && inpLabel.value.trim()) || 'Link'}.png`;
          const item = { id: stId, name: stName, url, img };
          state.customStickers.push(item);
          state.customStickerMap[stId] = item;
          if (DB) DB.saveMediaItem({ id: stId, kind: 'sticker', name: stName, blob }).catch(() => {});

          const targetIdx = (selPage && selPage.value === 'active')
            ? state.activePageIdx
            : Math.max(0, state.pages.length - 1);
          const pg = state.pages[targetIdx];
          if (!pg) return;
          if (!Array.isArray(pg.extraStickers)) pg.extraStickers = [];
          const xsId = 'xs_qr_' + Math.random().toString(36).slice(2, 8);
          pg.extraStickers.push({
            id: xsId,
            stickerId: 'custom_png',
            customStickerId: stId,
            x: 0.30,
            y: 0.28,
            scale: 0.95,
            rot: 0,
            opacity: 1
          });
          state.activePageIdx = targetIdx;
          state.selectedLayerUid = 'xsticker:' + xsId;
          closeQr();
          syncSelectOptions();
          pushHistory(L('Tambah QR Code', 'Add QR Code'));
          refreshAll(true);
          renderStrip(true);
          triggerCanvasAnim('canvas-drop-spring');
          showToast(L(`QR Code ditambahkan ke halaman ${targetIdx + 1} (dapat digeser & diubah ukuran).`, `QR Code added to page ${targetIdx + 1} (draggable & resizable).`));
        } catch (err) {
          if (errBox) { errBox.style.display = 'block'; errBox.textContent = err.message || String(err); }
        }
      });
    }
  })();

  function assignPhotoToSlotWithFraming(pg, slotIdx, photoId) {
    if (!pg || !pg.slots || !pg.slots[slotIdx]) return;
    const prevFilter = (pg.slots[slotIdx] && pg.slots[slotIdx].filter) || 'color';
    const ph = state.photoMap[photoId];
    let panX = 0, panY = 0;
    if (ph && typeof E.computeFaceAutoPan === 'function') {
      const preset = getActivePreset();
      const tpl = E.getTemplate(state.mode, pg.tplId);
      const adapted = E.getAdaptedSlots(tpl, preset.w, preset.h, (preset && preset.bleedMm) || state.bleedMm || 0);
      const rect = adapted[slotIdx];
      if (rect) {
        const autoPan = E.computeFaceAutoPan(ph, rect, preset.w, preset.h);
        panX = autoPan.panX;
        panY = autoPan.panY;
      }
    }
    pg.slots[slotIdx] = { ...pg.slots[slotIdx], photoId, zoom: 1, panX, panY, filter: prevFilter };
  }

  if ($('#selTraySort')) {
    $('#selTraySort').addEventListener('change', (e) => {
      state.traySort = e.target.value || 'upload';
      renderTray();
    });
  }
  if ($('#btnTrayMulti')) {
    $('#btnTrayMulti').addEventListener('click', () => {
      state.trayMulti = !state.trayMulti;
      if (!state.trayMulti) state.selectedPhotoIds.clear();
      renderTray();
    });
  }
  if ($('#btnBatchClear')) {
    $('#btnBatchClear').addEventListener('click', () => {
      state.trayMulti = false;
      state.selectedPhotoIds.clear();
      renderTray();
    });
  }
  if ($('#btnBatchInsert')) {
    $('#btnBatchInsert').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      if (!pg || !pg.slots || !pg.slots.length || !state.selectedPhotoIds.size) return;
      const { list } = getSortedFilteredPhotos();
      const chosenIds = list.filter(p => state.selectedPhotoIds.has(p.id)).map(p => p.id);
      if (!chosenIds.length) return;
      const targetOrder = [];
      for (let i = 0; i < pg.slots.length; i++) {
        const idx = (state.activeSlotIdx + i) % pg.slots.length;
        if (!pg.slots[idx] || !pg.slots[idx].photoId) targetOrder.push(idx);
      }
      for (let i = 0; i < pg.slots.length; i++) {
        const idx = (state.activeSlotIdx + i) % pg.slots.length;
        if (!targetOrder.includes(idx)) targetOrder.push(idx);
      }
      const limit = Math.min(chosenIds.length, targetOrder.length);
      for (let k = 0; k < limit; k++) {
        assignPhotoToSlotWithFraming(pg, targetOrder[k], chosenIds[k]);
      }
      state.activeSlotIdx = targetOrder[Math.max(0, limit - 1)];
      state.selectedLayerUid = 'slot:' + state.activeSlotIdx;
      state.trayMulti = false;
      state.selectedPhotoIds.clear();
      if (window.innerWidth < 1024) {
        const stageBtn = document.querySelector('[data-mpane="stage"]');
        if (stageBtn) stageBtn.click();
      }
      refreshAll();
    });
  }

  $('#photoTray').addEventListener('click', (e) => {
    const item = e.target.closest('[data-ph]');
    if (!item) return;
    const phId = item.dataset.ph;
    if (state.trayMulti) {
      if (state.selectedPhotoIds.has(phId)) state.selectedPhotoIds.delete(phId);
      else state.selectedPhotoIds.add(phId);
      renderTray();
      return;
    }
    const pg = state.pages[state.activePageIdx];
    if (!pg || !pg.slots.length) return;
    const idx = Math.min(state.activeSlotIdx, pg.slots.length - 1);
    assignPhotoToSlotWithFraming(pg, idx, phId);
    if (idx + 1 < pg.slots.length) {
      state.activeSlotIdx = idx + 1;
      state.selectedLayerUid = 'slot:' + state.activeSlotIdx;
    } else if (window.innerWidth < 1024) {
      const stageBtn = document.querySelector('[data-mpane="stage"]');
      if (stageBtn) stageBtn.click();
    }
    refreshAll();
  });

  $('#btnSwapMode').addEventListener('click', () => {
    state.swapSource = state.swapSource ? null : { pageIdx: state.activePageIdx, slotIdx: state.activeSlotIdx };
    $('#btnSwapMode').classList.toggle('pr', !!state.swapSource);
  });

  function applyAutoThemeFromPhotos() {
    if (!state.photos.length || typeof E.analyzePhotoPalette !== 'function') return null;
    const res = E.analyzePhotoPalette(state.photos);
    if (res && res.themeId) {
      state.themeId = res.themeId;
      state.pages.forEach(pg => { pg.bgColor = ''; });
    }
    return res;
  }

  if ($('#chkAutoTheme')) {
    $('#chkAutoTheme').addEventListener('change', (e) => {
      state.autoTheme = !!e.target.checked;
      scheduleAutoSave();
    });
  }
  if ($('#btnAutoTheme')) {
    $('#btnAutoTheme').addEventListener('click', () => {
      if (!state.photos.length) return showToast(L('Tambahkan foto terlebih dahulu.','Please add photos first.'));
      applyAutoThemeFromPhotos();
      refreshAll();
      triggerCanvasAnim('canvas-drop-spring');
    });
  }
  if ($('#btnFillEmptySlots')) {
    $('#btnFillEmptySlots').addEventListener('click', () => {
      if (!state.photos.length) return showToast(L('Tambahkan foto terlebih dahulu.','Please add photos first.'));
      const usedIds = new Set();
      state.pages.forEach(pg => (pg.slots || []).forEach(sl => {
        if (sl && sl.photoId && state.photoMap[sl.photoId]) usedIds.add(sl.photoId);
      }));
      const pool = getSortedFilteredPhotos().list.filter(p => !usedIds.has(p.id));
      if (!pool.length) return showToast(L('Semua foto sudah terpasang di halaman.', 'All photos are already placed on pages.'));
      const preset = getActivePreset();
      const taken = new Set();
      let filled = 0;
      let orientMatched = 0;
      state.pages.forEach(pg => {
        if (!pg || pg.locked) return;
        const tpl = E.getTemplate(state.mode, pg.tplId);
        const aSlots = E.getAdaptedSlots(tpl, preset.w, preset.h, (preset && preset.bleedMm) || state.bleedMm || 0);
        (pg.slots || []).forEach((sl, sIdx) => {
          if (taken.size >= pool.length) return;
          if (!sl.photoId || !state.photoMap[sl.photoId]) {
            const box = (pg.slotBoxes && pg.slotBoxes[sIdx]) || aSlots[sIdx] || [0.1, 0.1, 0.8, 0.8];
            const slotAspect = Math.max(0.15, (box[2] * preset.w) / Math.max(1, box[3] * preset.h));
            const slotIsLand = slotAspect > 1.08;
            const slotIsPort = slotAspect < 0.92;
            const slotArea = (box[2] || 0.5) * (box[3] || 0.5);
            let bestIdx = -1;
            let bestCost = Infinity;
            for (let pi = 0; pi < pool.length; pi++) {
              if (taken.has(pi)) continue;
              const p = pool[pi];
              const pAspect = (p.w && p.h) ? (p.w / Math.max(1, p.h)) : 1;
              const pIsLand = pAspect > 1.08;
              const pIsPort = pAspect < 0.92;
              const logDiff = Math.abs(Math.log(slotAspect / pAspect));
              const flipPenalty = ((slotIsLand && pIsPort) || (slotIsPort && pIsLand)) ? 2.4 : 0;
              const faceCount = Array.isArray(p.faceBoxes) ? p.faceBoxes.length : (p.primaryFaceBox ? 1 : 0);
              let faceBonus = 0;
              if (slotArea >= 0.30 && faceCount > 0) faceBonus = faceCount >= 2 ? -0.6 : -0.4;
              const cost = logDiff + flipPenalty + (pi * 0.03) + faceBonus;
              if (cost < bestCost) { bestCost = cost; bestIdx = pi; }
            }
            if (bestIdx === -1) return;
            taken.add(bestIdx);
            const ph = pool[bestIdx];
            const pAspectFinal = (ph.w && ph.h) ? (ph.w / Math.max(1, ph.h)) : 1;
            if ((slotIsLand && pAspectFinal > 1.05) || (slotIsPort && pAspectFinal < 0.95) || (!slotIsLand && !slotIsPort)) {
              orientMatched++;
            }
            sl.photoId = ph.id;
            sl.zoom = 1;
            const autoPan = E.computeFaceAutoPan(ph, box, preset.w, preset.h);
            sl.panX = autoPan.panX;
            sl.panY = autoPan.panY;
            filled++;
          }
        });
      });
      if (filled > 0) {
        pushHistory(L('Isi Slot Otomatis (Orientasi)', 'Orientation Auto-Fill'));
        refreshAll();
        triggerCanvasAnim('canvas-drop-spring');
        showToast(L(`${filled} slot terisi otomatis (${orientMatched} cocok orientasi portrait/landscape).`, `${filled} slot(s) auto-filled (${orientMatched} orientation-matched).`));
      }
    });
  }

  $('#btnAutoArrange').addEventListener('click', () => {
    if (!state.photos.length) return showToast(L('Tambahkan foto terlebih dahulu.','Please add photos first.'));
    if (state.autoTheme) applyAutoThemeFromPhotos();
    const sp = E.SERIES_PRESETS.find(x => x.id === state.seriesId) || E.SERIES_PRESETS[0];
    const lockedMap = new Map();
    const lockedPhotoIds = new Set();
    state.pages.forEach((pg, idx) => {
      if (pg && pg.locked) {
        lockedMap.set(idx, pg);
        (pg.slots || []).forEach(sl => { if (sl && sl.photoId) lockedPhotoIds.add(sl.photoId); });
      }
    });
    const availPhotos = state.photos.filter(ph => !lockedPhotoIds.has(ph.id));
    state.arrangeSeed = (state.arrangeSeed || 0) + 1;
    const genPages = availPhotos.length
      ? E.autoArrangePages(availPhotos, state.mode, null, $('#inpTitle').value, $('#inpSub').value, sp, { presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm, autoPageCount: true, hasLockedCover: lockedMap.has(0), seed: state.arrangeSeed, momentType: state.momentType, location: state.location, brandTitle: state.brandTitle })
      : [];
    if (lockedMap.size) {
      const merged = [];
      let gi = 0;
      const maxLen = Math.max(state.pages.length, genPages.length + lockedMap.size);
      for (let i = 0; i < maxLen; i++) {
        if (lockedMap.has(i)) merged.push(lockedMap.get(i));
        else if (gi < genPages.length) merged.push(genPages[gi++]);
      }
      while (gi < genPages.length) merged.push(genPages[gi++]);
      state.pages = merged.length ? merged : state.pages;
    } else {
      state.pages = genPages.length ? genPages : state.pages;
    }
    if (state.multiSelectUids) state.multiSelectUids.clear();
    state.activePageIdx = Math.min(state.activePageIdx, state.pages.length - 1);
    state.activeSlotIdx = 0;
    const _arrPg = state.pages[state.activePageIdx];
    state.selectedLayerUid = (_arrPg && _arrPg.slots && _arrPg.slots.length) ? 'slot:0' : '';
    pushHistory(L('Susun Otomatis #' + state.arrangeSeed, 'Auto Arrange #' + state.arrangeSeed));
    refreshAll(true);
    renderStrip(true);
    triggerCanvasAnim('pg-anim-next');
    showToast(L('Susunan otomatis variasi #' + state.arrangeSeed + ' diterapkan.', 'Auto-arrange variation #' + state.arrangeSeed + ' applied.'));
  });

  if ($('#btnTogglePageLock')) {
    $('#btnTogglePageLock').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;
      pg.locked = !pg.locked;
      refreshAll();
    });
  }
  if ($('#btnRotatePagePhotos')) {
    $('#btnRotatePagePhotos').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      if (!pg || !pg.slots || pg.slots.length < 2) return;
      const last = pg.slots.pop();
      pg.slots.unshift(last);
      state.activeSlotIdx = (state.activeSlotIdx + 1) % pg.slots.length;
      state.selectedLayerUid = 'slot:' + state.activeSlotIdx;
      refreshAll();
    });
  }
  // Brand Kit Studio (localStorage persistent studio identity)
  const BRAND_KIT_KEY = 'smartlog.studio.brandkit.v1';
  if ($('#btnSaveBrandKit')) {
    $('#btnSaveBrandKit').addEventListener('click', () => {
      try {
        const kit = {
          themeId: state.themeId,
          textureId: state.textureId,
          frameId: state.frameId,
          fontId: state.fontId,
          fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          brandTitle: state.brandTitle || 'SMART FG STUDIO',
          savedAt: Date.now()
        };
        localStorage.setItem(BRAND_KIT_KEY, JSON.stringify(kit));
        showToast(L(`Brand Kit "${kit.brandTitle}" tersimpan.`, `Brand Kit "${kit.brandTitle}" saved.`));
      } catch (err) {
        showToast(L('Gagal menyimpan Brand Kit (cek penyimpanan browser).', 'Failed to save Brand Kit (check browser storage).'));
      }
    });
  }
  if ($('#btnApplyBrandKit')) {
    $('#btnApplyBrandKit').addEventListener('click', () => {
      try {
        const raw = localStorage.getItem(BRAND_KIT_KEY);
        if (!raw) {
          showToast(L('Belum ada Brand Kit tersimpan. Atur tema, font & nama studio lalu klik "Simpan Brand Kit".', 'No saved Brand Kit yet. Configure theme, font & studio name then click "Save Brand Kit".'));
          return;
        }
        const kit = JSON.parse(raw);
        if (kit.themeId && E.THEMES[kit.themeId]) state.themeId = kit.themeId;
        if (kit.textureId && (!E.TEXTURES || E.TEXTURES[kit.textureId])) state.textureId = kit.textureId;
        if (kit.frameId && (!E.FRAMES || E.FRAMES[kit.frameId])) state.frameId = kit.frameId;
        if (kit.fontId && E.FONT_PAIRINGS[kit.fontId]) state.fontId = kit.fontId;
        if (kit.fontMix && typeof kit.fontMix === 'object') {
          state.fontMix = Object.assign({ enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' }, kit.fontMix);
        }
        if (kit.brandTitle) state.brandTitle = String(kit.brandTitle);
        syncSelectOptions();
        renderThemes();
        pushHistory(L('Terapkan Brand Kit', 'Apply Brand Kit'));
        refreshAll(true);
        if (ioApi && typeof ioApi.scheduleAutoSave === 'function') ioApi.scheduleAutoSave();
        showToast(L(`Brand Kit "${state.brandTitle}" diterapkan ke proyek.`, `Brand Kit "${state.brandTitle}" applied to project.`));
      } catch (err) {
        showToast(L('Data Brand Kit tidak valid.', 'Invalid Brand Kit data.'));
      }
    });
  }

  if ($('#btnApplyLayoutAll')) {
    $('#btnApplyLayoutAll').addEventListener('click', () => {
      const src = state.pages[state.activePageIdx];
      if (!src) return;
      const tpl = E.getTemplate(state.mode, src.tplId);
      const targetSlotCount = typeof src.slotCount === 'number'
        ? Math.max(0, src.slotCount)
        : Math.max(tpl && tpl.slots ? tpl.slots.length : 0, (src.slots || []).length);
      state.pages.forEach((pg, idx) => {
        if (!pg || idx === state.activePageIdx || pg.locked) return;
        pg.tplId = src.tplId;
        pg.slotCount = targetSlotCount;
        if (src.slotBoxes) pg.slotBoxes = JSON.parse(JSON.stringify(src.slotBoxes));
        else delete pg.slotBoxes;
        const oldSlots = Array.isArray(pg.slots) ? pg.slots : [];
        const filledOld = oldSlots.filter(s => s && s.photoId);
        pg.slots = Array.from({ length: targetSlotCount }, (_, si) => {
          const prev = (oldSlots[si] && oldSlots[si].photoId) ? oldSlots[si] : filledOld[si];
          const base = prev
            ? { photoId: prev.photoId, zoom: prev.zoom || 1, panX: prev.panX || 0, panY: prev.panY || 0, filter: prev.filter || 'color' }
            : E.createEmptySlot(null);
          const srcSl = src.slots && src.slots[si];
          if (srcSl) {
            if (srcSl.shape && srcSl.shape !== 'auto') base.shape = srcSl.shape;
            if (srcSl.rot) base.rot = srcSl.rot;
            if (srcSl.shadow && srcSl.shadow !== 'none') base.shadow = srcSl.shadow;
            if (srcSl.flipX) base.flipX = true;
            if (Number(srcSl.borderWidth) > 0) base.borderWidth = Number(srcSl.borderWidth);
            if (srcSl.borderColor) base.borderColor = srcSl.borderColor;
            if (srcSl.frameId) base.frameId = srcSl.frameId;
          }
          return base;
        });
        E.ensurePageLayers(pg, tpl);
      });
      refreshAll();
    });
  }

  $('#seriesList').addEventListener('click', async (e) => {
    const overBtn = e.target.closest('[data-sp-overwrite]');
    if (overBtn) {
      e.stopPropagation();
      const sid = overBtn.dataset.spOverwrite;
      const idx = E.SERIES_PRESETS.findIndex(x => x.id === sid);
      if (idx === -1) return;
      const cur = E.SERIES_PRESETS[idx];
      if (!(await studioConfirm(L(`Timpa Series Preset "${cur.nameId}" dengan gaya kanvas saat ini?`, `Overwrite Series Preset "${cur.nameEn}" with current canvas style?`)))) return;
      E.SERIES_PRESETS[idx] = E.extractSeriesPresetFromState(state, EN ? cur.nameEn : cur.nameId, cur.id);
      state.seriesId = cur.id;
      persistPresetLibrary();
      renderSeriesList();
      return;
    }
    const renBtn = e.target.closest('[data-sp-rename]');
    if (renBtn) {
      e.stopPropagation();
      const sid = renBtn.dataset.spRename;
      const sp = E.SERIES_PRESETS.find(x => x.id === sid);
      if (!sp) return;
      const next = await studioPrompt(L('Nama Series Preset baru:', 'New Series Preset name:'), EN ? sp.nameEn : sp.nameId);
      if (!next || !next.trim()) return;
      sp.nameId = next.trim();
      sp.nameEn = next.trim();
      persistPresetLibrary();
      renderSeriesList();
      return;
    }
    const delBtn = e.target.closest('[data-sp-delete]');
    if (delBtn) {
      e.stopPropagation();
      const sid = delBtn.dataset.spDelete;
      const idx = E.SERIES_PRESETS.findIndex(x => x.id === sid);
      if (idx === -1) return;
      const sp = E.SERIES_PRESETS[idx];
      if (!(await studioConfirm(L(`Hapus Series Preset "${sp.nameId}"?`, `Delete Series Preset "${sp.nameEn}"?`), { danger: true, okText: L('Hapus', 'Delete') }))) return;
      E.SERIES_PRESETS.splice(idx, 1);
      if (state.seriesId === sid) state.seriesId = (E.SERIES_PRESETS[0] && E.SERIES_PRESETS[0].id) || '';
      persistPresetLibrary();
      renderSeriesList();
      return;
    }
    const btn = e.target.closest('[data-series]');
    if (!btn) return;
    const sp = E.SERIES_PRESETS.find(x => x.id === btn.dataset.series);
    if (!sp) return;
    const lockedMap = new Map();
    const lockedPhotoIds = new Set();
    let unlockedHasWork = false;
    state.pages.forEach((pg, idx) => {
      if (!pg) return;
      if (pg.locked) {
        lockedMap.set(idx, pg);
        (pg.slots || []).forEach(sl => { if (sl && sl.photoId) lockedPhotoIds.add(sl.photoId); });
      } else if (
        (pg.slots || []).some(sl => sl && sl.photoId) ||
        (pg.extraTexts && pg.extraTexts.length > 0) ||
        (pg.extraStickers && pg.extraStickers.length > 0) ||
        (pg.quote && String(pg.quote).trim().length > 0)
      ) {
        unlockedHasWork = true;
      }
    });
    let confirmPresetEnabled = true;
    try {
      const rawCore = localStorage.getItem('smartlog_v2_state') || '';
      if (rawCore) {
        const parsedCore = JSON.parse(rawCore);
        if (parsedCore && parsedCore.cfg && parsedCore.cfg.studioConfirmPreset === false) confirmPresetEnabled = false;
      }
    } catch (_) {}
    if (unlockedHasWork && confirmPresetEnabled) {
      const spName = EN ? (sp.nameEn || sp.nameId) : (sp.nameId || sp.nameEn);
      const ok = await studioConfirm(L(
        `Terapkan Series Preset "${spName}" ke seluruh halaman yang TIDAK dikunci? Editan manual di halaman terbuka akan disusun ulang (kunci halaman dengan ikon gembok untuk melindunginya).`,
        `Apply Series Preset "${spName}" to all unlocked pages? Manual edits on unlocked pages will be rearranged (lock pages to protect them).`
      ));
      if (!ok) return;
    }
    const availPhotos = lockedMap.size
      ? state.photos.filter(ph => !lockedPhotoIds.has(ph.id))
      : state.photos;
    const activeSeq = (state.mode === 'magazine' ? sp.magazineSeq : sp.carouselSeq) || [];
    const firstFrame = (activeSeq[0] && activeSeq[0].frameId) || (state.mode === 'magazine' ? 'clean' : state.frameId);
    const targetPages = Math.max(1, state.pages.length || 10);
    state.arrangeSeed = 0;
    const _isMagClean = state.mode === 'magazine';
    const _magLightThemes = ['minimal', 'ivory', 'kinfolk', 'kyoto', 'parisian', 'amalfi', 'botanical'];
    state.seriesId = sp.id;
    state.themeId = _isMagClean ? (_magLightThemes.includes(sp.themeId) ? sp.themeId : 'ivory') : sp.themeId;
    state.textureId = _isMagClean ? 'solid' : sp.textureId;
    state.fontId = sp.fontId;
    if (state.fontMix) { state.fontMix.enabled = false; if (sp.lockup) state.fontMix.lockup = sp.lockup; }
    state.frameId = _isMagClean ? 'clean' : firstFrame;
    state.pages.forEach(p => {
      if (!p || p.locked) return;
      p.bgColor = '';
      if (_isMagClean) {
        p.textureId = 'solid';
        p.frameId = 'clean';
        p.stickerId = 'none';
        p.extraStickers = [];
        (p.slots || []).forEach(sl => { if (sl) delete sl.frameId; });
      }
    });
    const genCount = lockedMap.size ? Math.max(1, targetPages - lockedMap.size) : (state.photos.length ? targetPages : 10);
    state.pageCount = lockedMap.size ? targetPages : genCount;
    const genPages = E.autoArrangePages(
      availPhotos,
      state.mode,
      genCount,
      $('#inpTitle').value || L('Momen Spesial', 'Special Moments'),
      $('#inpSub').value || '12.12.26',
      sp,
      { presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm, autoPageCount: false, hasLockedCover: lockedMap.has(0), strictSeries: true, seed: 0, momentType: state.momentType, location: state.location, brandTitle: state.brandTitle }
    );
    if (lockedMap.size) {
      const merged = [];
      let gi = 0;
      const maxLen = Math.max(targetPages, genPages.length + lockedMap.size);
      for (let i = 0; i < maxLen; i++) {
        if (lockedMap.has(i)) merged.push(lockedMap.get(i));
        else if (gi < genPages.length) merged.push(genPages[gi++]);
      }
      while (gi < genPages.length) merged.push(genPages[gi++]);
      state.pages = merged;
    } else {
      state.pages = genPages;
    }
    state.activePageIdx = Math.min(state.activePageIdx, Math.max(0, state.pages.length - 1));
    state.activeSlotIdx = 0;
    const _spCurPg = state.pages[state.activePageIdx];
    state.selectedLayerUid = (_spCurPg && _spCurPg.slots && _spCurPg.slots.length) ? 'slot:0' : '';
    pushHistory(L('Series: ' + sp.nameId, 'Series: ' + sp.nameEn));
    refreshAll(true);
    if (lockedMap.size) {
      showToast(L(`${lockedMap.size} halaman terkunci dipertahankan.`, `${lockedMap.size} locked page(s) preserved.`));
    }
  });
  $('#seriesList').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-series]');
    if (!card || e.target.closest('.preset-acts')) return;
    e.preventDefault();
    card.click();
  });

  function deleteSlotAt(delIdx) {
    const pg = state.pages[state.activePageIdx];
    if (!pg || !Array.isArray(pg.slots) || delIdx < 0 || delIdx >= pg.slots.length) return false;
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const layers = E.ensurePageLayers(pg, tpl);
    const uid = 'slot:' + delIdx;
    const aSlots = E.getAdaptedSlots(tpl, 1000, 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
    const curCount = typeof pg.slotCount === 'number' ? pg.slotCount : Math.max(tpl && tpl.slots ? tpl.slots.length : 0, pg.slots.length);
    const oldBoxes = pg.slotBoxes || {};
    const nextBoxes = {};
    let wIdx = 0;
    for (let i = 0; i < curCount; i++) {
      if (i === delIdx) continue;
      if (oldBoxes[i]) nextBoxes[wIdx] = [...oldBoxes[i]];
      else if (aSlots[i]) nextBoxes[wIdx] = [...aSlots[i]];
      wIdx++;
    }
    pg.slots.splice(delIdx, 1);
    pg.slotBoxes = nextBoxes;
    pg.slotCount = pg.slots.length;
    pg.layers = layers.filter(x => x.uid !== uid).map(x => {
      if (x.kind === 'slot' && x.idx > delIdx) {
        return { ...x, idx: x.idx - 1, uid: 'slot:' + (x.idx - 1) };
      }
      return x;
    });
    if (state.activeSlotIdx >= pg.slotCount) state.activeSlotIdx = Math.max(0, pg.slotCount - 1);
    state.selectedLayerUid = pg.slotCount > 0 ? ('slot:' + state.activeSlotIdx) : (pg.layers[0] ? pg.layers[0].uid : '');
    return true;
  }

  function fitCanvasToViewport() {
    const box = $('#canvasBox');
    const preset = getActivePreset();
    const ar = preset.w / Math.max(1, preset.h);
    const isNarrow = window.innerWidth < 1024;
    const pad = window.innerWidth < 768 ? 12 : (isNarrow ? 18 : 28);
    let rawW = box ? box.clientWidth : 0;
    let rawH = box ? box.clientHeight : 0;
    if (isNarrow) {
      const strip = $('#pageStrip');
      const stripH = strip ? strip.offsetHeight : 76;
      const topRect = box ? box.getBoundingClientRect().top : 168;
      const estH = Math.max(240, window.innerHeight - Math.max(110, topRect) - stripH - 16);
      rawW = Math.max(rawW, Math.round(window.innerWidth * 0.90));
      rawH = Math.max(rawH, Math.round(estH * 0.92));
    }
    const availW = Math.max(180, (rawW || (window.innerWidth - 32)) - pad);
    const availH = Math.max(200, (rawH || (window.innerHeight - 220)) - pad);
    let fitW = availW;
    let fitH = fitW / ar;
    if (fitH > availH) {
      fitH = availH;
      fitW = fitH * ar;
    }
    return { fitW: Math.max(120, Math.round(fitW)), fitH: Math.max(120, Math.round(fitH)) };
  }

  function applyCanvasZoom() {
    const cv = $('#previewCanvas');
    if (!cv) return;
    const { fitW, fitH } = fitCanvasToViewport();
    const z = Math.max(0.25, Math.min(3.0, Number(state.viewZoom) || 1));
    state.viewZoom = z;
    cv.style.maxWidth = 'none';
    cv.style.maxHeight = 'none';
    cv.style.width = Math.round(fitW * z) + 'px';
    cv.style.height = Math.round(fitH * z) + 'px';
    $('#btnZoomFit').textContent = Math.abs(z - 1) < 0.01 ? 'Fit' : Math.round(z * 100) + '%';
    if (typeof syncPasteboardOverlay === 'function') syncPasteboardOverlay();
  }

  function setCanvasZoom(nextZoom, redraw = false) {
    state.viewZoom = Math.max(0.25, Math.min(3.0, +Number(nextZoom).toFixed(2)));
    applyCanvasZoom();
    if (redraw && state.viewZoom > 1) drawPreview();
  }

  $('#btnZoomIn').addEventListener('click', () => setCanvasZoom(state.viewZoom + 0.25, true));
  $('#btnZoomOut').addEventListener('click', () => setCanvasZoom(state.viewZoom - 0.25, false));
  $('#btnZoomFit').addEventListener('click', () => setCanvasZoom(1, false));

  if (typeof ResizeObserver === 'function' && $('#canvasBox')) {
    new ResizeObserver(() => applyCanvasZoom()).observe($('#canvasBox'));
  }

  if ($('#canvasBox')) {
    $('#canvasBox').addEventListener('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.12 : -0.12;
      setCanvasZoom(state.viewZoom + delta, true);
    }, { passive: false });

    const pinchPts = new Map();
    let pinchStartDist = 0;
    let pinchStartZoom = 1;
    $('#canvasBox').addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        pinchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinchPts.size >= 2) {
          if (canvasApi) canvasApi.resetInteraction();
          const pts = Array.from(pinchPts.values());
          pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          pinchStartZoom = state.viewZoom;
        }
      }
    });
    $('#canvasBox').addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && pinchPts.has(e.pointerId)) {
        pinchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinchPts.size === 2 && pinchStartDist > 10) {
          const pts = Array.from(pinchPts.values());
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          setCanvasZoom(pinchStartZoom * (dist / pinchStartDist), false);
        }
      }
    });
    const endPinch = (e) => { pinchPts.delete(e.pointerId); if (pinchPts.size < 2) pinchStartDist = 0; };
    $('#canvasBox').addEventListener('pointerup', endPinch);
    $('#canvasBox').addEventListener('pointercancel', endPinch);
  }

  let spacePanDown = false;
  let spacePanDrag = null;
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement && document.activeElement.tagName) || '')) {
      e.preventDefault();
      if (!spacePanDown) {
        spacePanDown = true;
        if ($('#canvasBox')) $('#canvasBox').classList.add('space-pan');
        canvas.classList.add('space-pan');
      }
    }
  });
  const resetSpacePanState = () => {
    spacePanDown = false;
    spacePanDrag = null;
    if ($('#canvasBox')) $('#canvasBox').classList.remove('space-pan');
    if (canvas) canvas.classList.remove('space-pan');
  };
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') resetSpacePanState();
  });
  window.addEventListener('blur', resetSpacePanState);
  let _slPillResizeTm = 0;
  window.addEventListener('resize', () => {
    if (_slPillResizeTm) clearTimeout(_slPillResizeTm);
    _slPillResizeTm = setTimeout(() => {
      if (uiApi && typeof uiApi.syncAllSlidingPills === 'function') uiApi.syncAllSlidingPills();
    }, 80);
  });

  // v5.6.4: Uniform collapsible sidebar sections (.grp + details.r-acc) with localStorage persistence
  (function initSidebarAccordions() {
    const ACC_KEY = 'SL_STUDIO_ACC_STATE';
    let saved = {};
    try {
      const raw = localStorage.getItem(ACC_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') saved = parsed;
      }
    } catch (_) {}
    const persist = () => {
      try { localStorage.setItem(ACC_KEY, JSON.stringify(saved)); } catch (_) {}
    };
    const keyOf = (el, fallbackIdx) => {
      const sum = el.tagName === 'DETAILS' ? el.querySelector(':scope > summary') : el;
      const i18n = sum && (sum.getAttribute('data-i18n-en') || (sum.querySelector && sum.querySelector('[data-i18n-en]') && sum.querySelector('[data-i18n-en]').getAttribute('data-i18n-en')));
      const txt = i18n || (sum && sum.textContent ? sum.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : '');
      return txt || ('sec_' + fallbackIdx);
    };

    document.querySelectorAll('.rpanel details.r-acc').forEach((det, idx) => {
      const k = 'acc:' + keyOf(det, idx);
      if (typeof saved[k] === 'boolean') det.open = saved[k];
      det.addEventListener('toggle', () => {
        saved[k] = !!det.open;
        persist();
      });
    });

    document.querySelectorAll('.rpanel .grp').forEach((grp, idx) => {
      let hd = grp.querySelector(':scope > h4');
      if (!hd) {
        const firstChild = grp.firstElementChild;
        if (firstChild && firstChild.tagName === 'DIV' && firstChild.querySelector(':scope > h4')) {
          firstChild.classList.add('grp-hd-row');
          hd = firstChild;
        }
      }
      if (!hd) return;
      grp.classList.add('is-collapsible');
      hd.setAttribute('role', 'button');
      hd.setAttribute('tabindex', '0');
      const k = 'grp:' + keyOf(hd, idx);
      const syncAria = () => hd.setAttribute('aria-expanded', grp.classList.contains('is-collapsed') ? 'false' : 'true');
      if (saved[k] === true) grp.classList.add('is-collapsed');
      syncAria();
      const toggle = (ev) => {
        if (ev.target && ev.target.closest('button:not([role="button"]), .hp, input, select, textarea, a')) return;
        grp.classList.toggle('is-collapsed');
        saved[k] = grp.classList.contains('is-collapsed');
        syncAria();
        persist();
      };
      hd.addEventListener('click', (ev) => {
        toggle(ev);
        if (!grp.classList.contains('is-collapsed') && uiApi && typeof uiApi.syncAllSlidingPills === 'function') {
          requestAnimationFrame(() => uiApi.syncAllSlidingPills());
        }
      });
      hd.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggle(ev);
        }
      });
    });

    const wireDynamicGrp = (grp, keyName) => {
      if (!grp) return;
      const setup = () => {
        const hd = grp.querySelector(':scope > h4');
        if (!hd || hd.dataset.accWired === '1') return;
        hd.dataset.accWired = '1';
        grp.classList.add('is-collapsible');
        hd.setAttribute('role', 'button');
        hd.setAttribute('tabindex', '0');
        const k = 'grp:' + keyName;
        const syncAria = () => hd.setAttribute('aria-expanded', grp.classList.contains('is-collapsed') ? 'false' : 'true');
        if (saved[k] === true) grp.classList.add('is-collapsed');
        else grp.classList.remove('is-collapsed');
        syncAria();
        const toggle = (ev) => {
          if (ev.target && ev.target.closest('button:not([role="button"]), .hp, input, select, textarea, a')) return;
          grp.classList.toggle('is-collapsed');
          saved[k] = grp.classList.contains('is-collapsed');
          syncAria();
          persist();
        };
        hd.addEventListener('click', toggle);
        hd.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(ev); }
        });
      };
      setup();
      if (typeof MutationObserver !== 'undefined') {
        new MutationObserver(setup).observe(grp, { childList: true });
      }
    };
    wireDynamicGrp(document.getElementById('layerPropBox'), 'Selected Layer');
  })();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetSpacePanState();
  });
  if ($('#canvasBox')) {
    $('#canvasBox').addEventListener('pointerdown', (e) => {
      if (!spacePanDown && e.button !== 1) return;
      e.preventDefault();
      e.stopPropagation();
      const box = $('#canvasBox');
      spacePanDrag = { x: e.clientX, y: e.clientY, sl: box.scrollLeft, st: box.scrollTop };
    }, true);
    window.addEventListener('pointermove', (e) => {
      if (!spacePanDrag) return;
      const box = $('#canvasBox');
      if (!box) return;
      box.scrollLeft = spacePanDrag.sl - (e.clientX - spacePanDrag.x);
      box.scrollTop = spacePanDrag.st - (e.clientY - spacePanDrag.y);
    });
    window.addEventListener('pointerup', () => { spacePanDrag = null; });
  }

  $('#btnDupPage').addEventListener('click', () => {
    const maxP = state.mode === 'carousel' ? 15 : 40;
    if (state.pages.length >= maxP) return showToast(L(`Maksimal ${maxP} halaman.`, `Maximum ${maxP} pages.`));
    const cur = state.pages[state.activePageIdx];
    if (!cur) return;
    const copy = JSON.parse(JSON.stringify(cur));
    copy.id = 'pg_' + Math.random().toString(36).slice(2, 9);
    const idMap = new Map();
    if (Array.isArray(copy.extraTexts)) {
      copy.extraTexts.forEach(xt => {
        if (xt && xt.id) {
          const nid = 'xt_' + Math.random().toString(36).slice(2, 8);
          idMap.set('xtext:' + xt.id, { kind: 'xtext', refId: nid, uid: 'xtext:' + nid });
          xt.id = nid;
        }
      });
    }
    if (Array.isArray(copy.extraStickers)) {
      copy.extraStickers.forEach(xs => {
        if (xs && xs.id) {
          const nid = 'xs_' + Math.random().toString(36).slice(2, 8);
          idMap.set('xsticker:' + xs.id, { kind: 'xsticker', refId: nid, uid: 'xsticker:' + nid });
          xs.id = nid;
        }
      });
    }
    if (Array.isArray(copy.layers)) {
      copy.layers = copy.layers.map(l => (l && idMap.has(l.uid)) ? { ...l, ...idMap.get(l.uid) } : l);
    }
    state.pages.splice(state.activePageIdx + 1, 0, copy);
    if (state.multiSelectUids) state.multiSelectUids.clear();
    state.activePageIdx += 1;
    refreshAll();
  });

  $('#btnAddPage').addEventListener('click', () => {
    const maxP = state.mode === 'carousel' ? 15 : 40;
    if (state.pages.length >= maxP) return showToast(L(`Maksimal ${maxP} halaman.`,`Maximum ${maxP} pages.`));
    state.pages.push(E.createPage(state.mode, state.mode === 'carousel' ? 'c_split_2v' : 'm_split_2'));
    if (state.multiSelectUids) state.multiSelectUids.clear();
    state.activePageIdx = state.pages.length - 1; state.activeSlotIdx = 0;
    refreshAll();
  });

  $('#btnDelPage').addEventListener('click', () => {
    if (state.pages.length <= 1) return;
    state.pages.splice(state.activePageIdx, 1);
    if (state.multiSelectUids) state.multiSelectUids.clear();
    state.activePageIdx = Math.max(0, state.activePageIdx - 1); state.activeSlotIdx = 0;
    const remPg = state.pages[state.activePageIdx];
    state.selectedLayerUid = (remPg && remPg.slots && remPg.slots.length) ? 'slot:0' : '';
    refreshAll();
  });

  function movePage(dir) {
    const i = state.activePageIdx, j = i + dir;
    if (j < 0 || j >= state.pages.length) return;
    const tmp = state.pages[i]; state.pages[i] = state.pages[j]; state.pages[j] = tmp;
    if (state.styleSelectedPages && state.styleSelectedPages.size) {
      const hasI = state.styleSelectedPages.has(i);
      const hasJ = state.styleSelectedPages.has(j);
      if (hasI) state.styleSelectedPages.add(j); else state.styleSelectedPages.delete(j);
      if (hasJ) state.styleSelectedPages.add(i); else state.styleSelectedPages.delete(i);
    }
    state.activePageIdx = j;
    refreshAll();
  }
  $('#btnMovePrev').addEventListener('click', () => movePage(-1));
  $('#btnMoveNext').addEventListener('click', () => movePage(1));

  $('#pageStrip').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-pg]');
    if (!chip) return;
    const prevPg = state.activePageIdx;
    const nextPg = Number(chip.dataset.pg) || 0;
    state.activePageIdx = nextPg;
    if (state.multiSelectUids) state.multiSelectUids.clear();
    state.activeSlotIdx = 0; state.swapSource = null;
    $('#btnSwapMode').classList.remove('pr');
    refreshAll(true);
    if (nextPg !== prevPg) triggerCanvasAnim(nextPg > prevPg ? 'pg-anim-next' : 'pg-anim-prev');
  });

  $('#selPreset').addEventListener('change', e => { state.presetId = e.target.value; refreshAll(); });
  function syncMagicResizeUI() {
    const wrap = $('#magicResizeWrap');
    if (wrap) {
      wrap.style.display = state.mode === 'carousel' ? '' : 'none';
      wrap.querySelectorAll('[data-magic-resize]').forEach(btn => {
        btn.classList.toggle('pr', btn.dataset.magicResize === state.presetId);
      });
    }
    const mBox = $('#motionPanelBox');
    if (mBox) {
      mBox.style.display = state.mode === 'carousel' ? '' : 'none';
      const pg = (state.pages || [])[state.activePageIdx];
      const selSt = $('#selMotionStyle');
      const selDu = $('#selMotionDur');
      if (selSt && pg) selSt.value = pg.motionStyle || 'none';
      if (selDu) selDu.value = String(state.motionDuration || 3);
      const compatEl = $('#motionCompatNote');
      const expBtn = $('#btnMotionExport');
      const sup = !!(window.SmartLogMotion && window.SmartLogMotion.isExportSupported && window.SmartLogMotion.isExportSupported());
      if (compatEl) compatEl.style.display = sup ? 'none' : 'block';
      if (expBtn) expBtn.style.opacity = sup ? '1' : '0.68';
    }
    const sfBox = $('#seamlessFlowBox');
    if (sfBox) {
      sfBox.style.display = state.mode === 'carousel' ? '' : 'none';
      const chkSf = $('#chkSeamlessFlow');
      if (chkSf) chkSf.checked = !!state.showSeamlessFlow;
    }
    const cBox = $('#cutoutAiBox');
    if (cBox) {
      cBox.style.display = state.mode === 'carousel' ? '' : 'none';
      const stEl = $('#cutoutAiStatus');
      if (stEl && window.SmartLogBgRemover) {
        const s = window.SmartLogBgRemover.checkStatus();
        stEl.textContent = !s.supported
          ? L('WebAssembly tidak didukung; gunakan Impor Cutout PNG.', 'WebAssembly unsupported; use Import Cutout PNG.')
          : s.ready
            ? L('Model AI siap di cache lokal (bisa offline).', 'AI model cached locally (offline-ready).')
            : (s.online
              ? L('Non-destructive · foto asli utuh · model diunduh 1× saat dipakai.', 'Non-destructive · keeps original · model downloads once on use.')
              : L('Offline — sambung internet 1× untuk model AI, atau impor PNG transparan.', 'Offline — connect once for AI model, or import transparent PNG.'));
      }
    }
  }
  function applyMagicResize(targetId) {
    if (state.mode !== 'carousel' || !E.PRESETS[targetId]) return;
    const oldP = E.PRESETS[state.presetId] || E.PRESETS.carousel_45;
    const newP = E.PRESETS[targetId];
    if (oldP.id === newP.id) {
      showToast(L('Sudah di rasio tersebut.', 'Already using this ratio.'));
      return;
    }
    pushHistory();
    const oldAspect = oldP.w / oldP.h;
    const newAspect = newP.w / newP.h;
    const yScale = newAspect / oldAspect; // >1 when going taller? wait: (newW/newH)/(oldW/oldH) = oldH/newH for same W
    const clampOff = (v) => Math.max(-0.46, Math.min(0.46, v));
    const safeY = (v) => targetId === 'carousel_916' ? Math.max(-0.34, Math.min(0.32, v)) : clampOff(v);

    (state.pages || []).forEach(pg => {
      if (!pg) return;
      if (pg.slotBoxes && typeof pg.slotBoxes === 'object') {
        Object.keys(pg.slotBoxes).forEach(k => {
          const b = pg.slotBoxes[k];
          if (!Array.isArray(b) || b.length < 4) return;
          const cx = b[0] + b[2] / 2;
          const cy = b[1] + b[3] / 2;
          const newW = b[2];
          const newH = Math.max(0.08, Math.min(1.6, b[3] * yScale));
          const newCy = 0.5 + (cy - 0.5) * Math.min(1.15, Math.max(0.75, yScale));
          pg.slotBoxes[k] = [
            Math.max(-1.0, Math.min(2.0, cx - newW / 2)),
            Math.max(-1.0, Math.min(2.0, newCy - newH / 2)),
            newW,
            newH,
            b[4] || 0
          ];
        });
      }
      if (typeof pg.titleOffsetY === 'number') pg.titleOffsetY = safeY(pg.titleOffsetY * yScale);
      if (typeof pg.quoteOffsetY === 'number') pg.quoteOffsetY = safeY(pg.quoteOffsetY * yScale);
      if (typeof pg.footerOffsetY === 'number') pg.footerOffsetY = safeY(pg.footerOffsetY * yScale);
      if (typeof pg.stickerY === 'number') pg.stickerY = safeY(pg.stickerY * yScale);
      if (Array.isArray(pg.extraTexts)) pg.extraTexts.forEach(xt => { if (xt && typeof xt.y === 'number') xt.y = safeY(xt.y * yScale); });
      if (Array.isArray(pg.extraStickers)) pg.extraStickers.forEach(xs => { if (xs && typeof xs.y === 'number') xs.y = safeY(xs.y * yScale); });
    });

    state.presetId = targetId;
    if ($('#selPreset')) $('#selPreset').value = targetId;
    syncMagicResizeUI();
    refreshAll();
    scheduleAutoSave();
    showToast(L(`Magic Resize → ${newP.label} selesai!`, `Magic Resize → ${newP.labelEn} done!`));
  }
  if ($('#magicResizeWrap')) {
    $('#magicResizeWrap').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-magic-resize]');
      if (!btn) return;
      applyMagicResize(btn.dataset.magicResize);
    });
    syncMagicResizeUI();
  }
  if ($('#motionPanelBox')) {
    const selSt = $('#selMotionStyle');
    const selDu = $('#selMotionDur');
    const btnApplyAll = $('#btnMotionApplyAll');
    const btnPrev = $('#btnMotionPreview');
    const btnExp = $('#btnMotionExport');
    const progEl = $('#motionExportProg');

    if (selSt) {
      selSt.addEventListener('change', () => {
        const pg = (state.pages || [])[state.activePageIdx];
        if (!pg) return;
        pushHistory();
        pg.motionStyle = selSt.value || 'none';
        scheduleAutoSave();
      });
    }
    if (selDu) {
      selDu.addEventListener('change', () => {
        state.motionDuration = Math.max(2, Math.min(8, Number(selDu.value) || 3));
        scheduleAutoSave();
      });
    }
    if (btnApplyAll) {
      btnApplyAll.addEventListener('click', () => {
        const st = selSt ? (selSt.value || 'none') : 'none';
        pushHistory();
        (state.pages || []).forEach(pg => { if (pg) pg.motionStyle = st; });
        scheduleAutoSave();
        showToast(L(`Animasi "${st}" diterapkan ke semua slide!`, `Animation "${st}" applied to all slides!`));
      });
    }
    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        const M = window.SmartLogMotion;
        const cv = $('#previewCanvas');
        if (!M || !cv) { showToast(L('Canvas preview belum siap.', 'Preview canvas not ready.')); return; }
        const st = selSt ? (selSt.value || 'none') : 'none';
        const dur = Number(selDu ? selDu.value : 3) || 3;
        if (st === 'none') {
          showToast(L('Pilih gaya animasi selain Diam dulu.', 'Select an animation style other than None first.'));
          return;
        }
        M.previewOnCanvas(cv, st, dur, () => drawPreview());
      });
    }
    if (btnExp) {
      btnExp.addEventListener('click', async () => {
        const M = window.SmartLogMotion;
        const cv = $('#previewCanvas');
        if (!M || !cv) return;
        if (!M.isExportSupported()) {
          showToast(L('Browser ini belum mendukung ekspor video WebM (gunakan Chrome/Edge desktop).', 'This browser does not support WebM video export (try Chrome/Edge desktop).'));
          return;
        }
        const st = selSt ? (selSt.value || 'fade') : 'fade';
        const useSt = st === 'none' ? 'fade' : st;
        const dur = Number(selDu ? selDu.value : 3) || 3;
        btnExp.disabled = true;
        if (btnPrev) btnPrev.disabled = true;
        if (progEl) { progEl.style.display = 'block'; progEl.textContent = L('Merekam video... 0%', 'Recording video... 0%'); }
        try {
          M.stopPreview();
          drawPreview();
          const res = await M.exportWebm(cv, useSt, dur, (pct) => {
            if (progEl) progEl.textContent = L(`Merekam video... ${pct}%`, `Recording video... ${pct}%`);
          });
          const url = URL.createObjectURL(res.blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `smartlog-carousel-slide${(state.activePageIdx || 0) + 1}-${useSt}.${res.ext}`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          showToast(L('Video WebM berhasil diunduh!', 'WebM video downloaded!'));
        } catch (err) {
          showToast(L('Gagal ekspor WebM: ' + (err && err.message || err), 'WebM export failed: ' + (err && err.message || err)));
        } finally {
          btnExp.disabled = false;
          if (btnPrev) btnPrev.disabled = false;
          if (progEl) { progEl.style.display = 'none'; progEl.textContent = ''; }
        }
      });
    }
    syncMagicResizeUI();
  }
  if ($('#seamlessFlowBox')) {
    const chkSf = $('#chkSeamlessFlow');
    const selSf = $('#selSeamlessPreset');
    const btnApplySf = $('#btnApplySeamlessFlow');
    const btnClearSf = $('#btnClearSeamlessFlow');

    if (chkSf) {
      chkSf.addEventListener('change', () => {
        state.showSeamlessFlow = !!chkSf.checked;
        drawPreview();
      });
    }

    if (btnApplySf) {
      btnApplySf.addEventListener('click', () => {
        const pages = state.pages || [];
        if (!pages.length) return;
        const preset = selSf ? selSf.value : 'editorial_ribbon';
        const brand = (state.brandTitle || 'STUDIO').trim();
        const theme = (E.THEMES && E.THEMES[state.themeId]) || {};
        const accentCol = theme.accent || theme.text || '#1F2937';
        const tot = pages.length;
        const pad2 = (n) => String(n).padStart(2, '0');

        pushHistory();
        pages.forEach((pg, idx) => {
          if (!pg) return;
          const isFirst = idx === 0;
          const isLast = idx === tot - 1;
          pg.extraTexts = Array.isArray(pg.extraTexts) ? pg.extraTexts.filter(t => !(t && t._seamlessTag)) : [];

          if (preset === 'story_arc') {
            pg.footerLeft = isFirst ? brand : `${pad2(idx + 1)} / ${pad2(tot)}`;
            pg.footerCenter = isFirst ? L('PEMBUKA', 'OPENING') : (isLast ? L('PENUTUP', 'CLOSING') : L('LANJUTAN', 'CONTINUED'));
            pg.footerRight = isLast ? L('Simpan & Bagikan', 'Save & Share') : L('Geser →', 'Swipe →');
            pg.extraTexts.push({
              id: 'sf_' + idx + '_' + Math.random().toString(36).slice(2, 6),
              _seamlessTag: true,
              text: isFirst ? L('BAB 01 • MULAI DI SINI →', 'PART 01 • START HERE →')
                : (isLast ? L('AKHIR CERITA • TERIMA KASIH ✦', 'THE END • THANK YOU ✦')
                : L(`← BAB ${pad2(idx + 1)} / ${pad2(tot)} →`, `← PART ${pad2(idx + 1)} / ${pad2(tot)} →`)),
              x: 0,
              y: -0.34,
              fontSize: 0.024,
              color: accentCol,
              fontStyle: 'body',
              align: 'center'
            });
          } else if (preset === 'minimal_folio') {
            pg.footerLeft = isFirst ? brand : '';
            pg.footerCenter = `${pad2(idx + 1)} / ${pad2(tot)}`;
            pg.footerRight = isLast ? L('TERIMA KASIH', 'THANK YOU') : (isFirst ? '→' : '');
            if (isFirst || isLast) {
              pg.extraTexts.push({
                id: 'sf_' + idx + '_' + Math.random().toString(36).slice(2, 6),
                _seamlessTag: true,
                text: isFirst ? `FOLIO 01 — ${brand}` : `${brand}  •  ✦`,
                x: 0,
                y: isFirst ? -0.36 : 0.34,
                fontSize: 0.022,
                color: accentCol,
                fontStyle: 'body',
                align: 'center'
              });
            }
          } else {
            // editorial_ribbon
            pg.footerLeft = brand;
            pg.footerCenter = `${pad2(idx + 1)}/${pad2(tot)}`;
            pg.footerRight = isLast ? L('Simpan ✦', 'Save ✦') : L('Geser →', 'Swipe →');
            pg.extraTexts.push({
              id: 'sf_' + idx + '_' + Math.random().toString(36).slice(2, 6),
              _seamlessTag: true,
              text: isFirst ? L('SWIPE UNTUK CERITA →', 'SWIPE FOR STORY →')
                : (isLast ? L('SIMPAN & BAGIKAN ✦', 'SAVE & SHARE ✦')
                : `— ${pad2(idx + 1)} / ${pad2(tot)} —`),
              x: isFirst ? 0.16 : 0,
              y: 0.38,
              fontSize: 0.022,
              color: accentCol,
              fontStyle: 'body',
              align: isFirst ? 'right' : 'center'
            });
          }
          pg.footerOffsetY = 0;
        });

        state.showSeamlessFlow = true;
        if (chkSf) chkSf.checked = true;
        refreshAll();
        scheduleAutoSave();
        showToast(L(`Seamless Flow diterapkan ke ${tot} slide!`, `Seamless Flow applied to ${tot} slides!`));
      });
    }

    if (btnClearSf) {
      btnClearSf.addEventListener('click', () => {
        const pages = state.pages || [];
        let removed = 0;
        pushHistory();
        pages.forEach(pg => {
          if (!pg || !Array.isArray(pg.extraTexts)) return;
          const before = pg.extraTexts.length;
          pg.extraTexts = pg.extraTexts.filter(t => !(t && t._seamlessTag));
          removed += (before - pg.extraTexts.length);
        });
        state.showSeamlessFlow = false;
        if (chkSf) chkSf.checked = false;
        refreshAll();
        scheduleAutoSave();
        showToast(removed > 0
          ? L(`${removed} elemen sambung dihapus.`, `${removed} flow elements removed.`)
          : L('Tidak ada elemen Seamless Flow yang aktif.', 'No Seamless Flow elements found.'));
      });
    }
    syncMagicResizeUI();
  }
  if ($('#cutoutAiBox')) {
    const btnRun = $('#btnCutoutAiRun');
    const btnImp = $('#btnCutoutImportPng');
    const inpPng = $('#inpCutoutPng');
    const progEl = $('#cutoutAiProg');
    const chkTitle = $('#chkCutoutAddTitle');
    const rngF = $('#rngCutoutFeather'), lblF = $('#lblCutoutFeather');
    const rngC = $('#rngCutoutChoke'), lblC = $('#lblCutoutChoke');
    if (rngF && lblF) rngF.addEventListener('input', () => { lblF.textContent = rngF.value + ' px'; });
    if (rngC && lblC) rngC.addEventListener('input', () => { lblC.textContent = rngC.value; });

    function placeCutoutResult(res, label) {
      const pg = (state.pages || [])[state.activePageIdx];
      if (!pg) return;
      pushHistory();
      const id = 'cut_' + Math.random().toString(36).slice(2, 9);
      const item = { id, name: label || 'Cutout PNG', url: res.url, img: res.img };
      state.customStickers.push(item);
      state.customStickerMap[id] = item;
      if (!Array.isArray(pg.extraStickers)) pg.extraStickers = [];
      if (!Array.isArray(pg.extraTexts)) pg.extraTexts = [];

      const tpl = E.getTemplate(state.mode, pg.tplId);
      const addBehindTitle = !!(chkTitle && chkTitle.checked);
      let xtId = null;
      if (addBehindTitle) {
        xtId = 'xt_' + Math.random().toString(36).slice(2, 8);
        const theme = (E.THEMES && E.THEMES[state.themeId]) || {};
        pg.extraTexts.push({
          id: xtId,
          text: L('MOMENT', 'MOMENT'),
          x: 0,
          y: -0.10,
          fontSize: 0.11,
          color: theme.accent || theme.text || '#FFFFFF',
          fontStyle: 'title',
          align: 'center'
        });
      }
      const xsId = 'xs_' + Math.random().toString(36).slice(2, 8);
      pg.extraStickers.push({
        id: xsId,
        stickerId: id,
        x: 0,
        y: 0,
        scale: 1.0,
        rot: 0,
        opacity: 1,
        shadow: 'soft'
      });

      // Ensure 3-layer depth order: Background Slot < Big Title < Cutout Subject
      if (typeof E.ensurePageLayers === 'function') {
        E.ensurePageLayers(pg, tpl);
        if (Array.isArray(pg.layers) && xtId) {
          const cutUid = 'xsticker:' + xsId;
          const txtUid = 'xtext:' + xtId;
          const cutObj = pg.layers.find(l => l && l.uid === cutUid);
          const txtObj = pg.layers.find(l => l && l.uid === txtUid);
          if (cutObj && txtObj) {
            pg.layers = pg.layers.filter(l => l && l.uid !== cutUid && l.uid !== txtUid);
            pg.layers.push(txtObj);
            pg.layers.push(cutObj);
          }
        }
      }
      state.selectedLayerUid = 'xsticker:' + xsId;
      refreshAll();
      scheduleAutoSave();
      syncMagicResizeUI();
      showToast(addBehindTitle
        ? L('Cutout + Teks di belakang subjek berhasil dibuat!', 'Cutout + Text behind subject created!')
        : L('Layer cutout berhasil ditambahkan!', 'Cutout layer added!'));
    }


    function openBgBrushModal(photoEntry, aiRes, label) {
      const modal = $('#cutoutBrushModal');
      const cv = $('#bgbCanvas');
      const btnRestore = $('#btnBgbRestore');
      const btnErase = $('#btnBgbErase');
      const rngSize = $('#rngBgbSize');
      const valSize = $('#valBgbSize');
      const btnReset = $('#btnBgbReset');
      const btnApply = $('#btnBgbApply');
      if (!modal || !cv || !photoEntry || !photoEntry.img || !aiRes || !aiRes.img) {
        placeCutoutResult(aiRes, label);
        return;
      }

      if ($('#bgBrushTitle')) $('#bgBrushTitle').textContent = L('Koreksi Kuas Cutout AI', 'AI Cutout Brush Refine');
      if ($('#bgBrushSub')) $('#bgBrushSub').textContent = L('Sapukan pada area yang ingin dihapus atau dipulihkan (kerudung, gaun, rambut).', 'Paint over areas to erase spots or restore clipped edges (veil, dress, hair).');
      if (btnRestore) btnRestore.textContent = L('Pulihkan Area', 'Restore Area');
      if (btnErase) btnErase.textContent = L('Hapus Noda', 'Erase Spot');
      if ($('#lblBgbSize')) $('#lblBgbSize').textContent = L('Ukuran Kuas', 'Brush Size');
      const btnUndo = $('#btnBgbUndo');
      if (btnUndo) { btnUndo.textContent = L('Undo Goresan', 'Undo Stroke'); btnUndo.disabled = true; }
      if (btnReset) btnReset.textContent = L('Reset Mask AI', 'Reset AI Mask');
      if ($('#btnBgbCancel')) $('#btnBgbCancel').textContent = L('Batal', 'Cancel');
      if (btnApply) btnApply.textContent = L('Terapkan ke Kanvas', 'Apply to Canvas');

      const origW = photoEntry.img.naturalWidth || photoEntry.img.width || 1000;
      const origH = photoEntry.img.naturalHeight || photoEntry.img.height || 1000;
      const maxPrev = 640;
      const scale = Math.min(maxPrev / Math.max(origW, origH), 1);
      const pw = Math.max(1, Math.round(origW * scale));
      const ph = Math.max(1, Math.round(origH * scale));
      cv.width = pw;
      cv.height = ph;

      // Working alpha mask canvas + snapshot for Reset Mask
      const maskCv = document.createElement('canvas');
      maskCv.width = pw;
      maskCv.height = ph;
      const mctx = maskCv.getContext('2d');
      mctx.drawImage(aiRes.img, 0, 0, pw, ph);

      const baseMaskCv = document.createElement('canvas');
      baseMaskCv.width = pw;
      baseMaskCv.height = ph;
      baseMaskCv.getContext('2d').drawImage(maskCv, 0, 0);

      const pctx = cv.getContext('2d');
      let brushMode = 'restore'; // 'restore' | 'erase'
      let brushSize = Number(rngSize ? rngSize.value : 32) || 32;
      let painting = false;
      let closed = false;
      const undoStack = [];
      const MAX_UNDO = 12;
      const pushUndo = () => {
        try {
          if (undoStack.length >= MAX_UNDO) undoStack.shift();
          undoStack.push(mctx.getImageData(0, 0, pw, ph));
          if (btnUndo) btnUndo.disabled = false;
        } catch (_) {}
      };
      const onUndo = () => {
        if (!undoStack.length) return;
        const prev = undoStack.pop();
        if (prev) mctx.putImageData(prev, 0, 0);
        if (btnUndo) btnUndo.disabled = undoStack.length === 0;
        renderPreview();
      };

      const renderPreview = () => {
        pctx.clearRect(0, 0, pw, ph);
        pctx.drawImage(maskCv, 0, 0);
        pctx.globalCompositeOperation = 'source-in';
        pctx.drawImage(photoEntry.img, 0, 0, pw, ph);
        pctx.globalCompositeOperation = 'source-over';
      };
      renderPreview();

      const syncModeBtns = () => {
        if (btnRestore) btnRestore.classList.toggle('pri', brushMode === 'restore');
        if (btnErase) btnErase.classList.toggle('pri', brushMode === 'erase');
      };
      syncModeBtns();

      const paintAt = (ev) => {
        const rect = cv.getBoundingClientRect();
        const x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * pw;
        const y = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * ph;
        const r = Math.max(4, (brushSize * 0.5) * (pw / Math.max(1, rect.width)));
        mctx.save();
        mctx.beginPath();
        mctx.arc(x, y, r, 0, Math.PI * 2);
        if (brushMode === 'erase') {
          mctx.globalCompositeOperation = 'destination-out';
          mctx.fillStyle = 'rgba(0,0,0,1)';
        } else {
          mctx.globalCompositeOperation = 'source-over';
          mctx.fillStyle = 'rgba(255,255,255,1)';
        }
        mctx.fill();
        mctx.restore();
        renderPreview();
      };

      const onDown = (ev) => { pushUndo(); painting = true; cv.setPointerCapture(ev.pointerId); paintAt(ev); };
      const onMove = (ev) => { if (painting) paintAt(ev); };
      const onUp = () => { painting = false; };
      const onSize = () => {
        brushSize = Number(rngSize.value) || 32;
        if (valSize) valSize.textContent = brushSize + 'px';
      };
      const onModeRestore = () => { brushMode = 'restore'; syncModeBtns(); };
      const onModeErase = () => { brushMode = 'erase'; syncModeBtns(); };
      const onReset = () => {
        pushUndo();
        mctx.clearRect(0, 0, pw, ph);
        mctx.drawImage(baseMaskCv, 0, 0);
        renderPreview();
      };
      const closeBrush = () => {
        if (closed) return;
        closed = true;
        modal.hidden = true;
        document.body.style.overflow = '';
        cv.removeEventListener('pointerdown', onDown);
        cv.removeEventListener('pointermove', onMove);
        cv.removeEventListener('pointerup', onUp);
        cv.removeEventListener('pointercancel', onUp);
        if (rngSize) rngSize.removeEventListener('input', onSize);
        if (btnRestore) btnRestore.removeEventListener('click', onModeRestore);
        if (btnErase) btnErase.removeEventListener('click', onModeErase);
        if (btnUndo) btnUndo.removeEventListener('click', onUndo);
        if (btnReset) btnReset.removeEventListener('click', onReset);
        if (btnApply) btnApply.removeEventListener('click', onApplyClick);
        modal.querySelectorAll('[data-bgb-close="1"]').forEach(el => el.removeEventListener('click', closeBrush));
        maskCv.width = 0; maskCv.height = 0;
        baseMaskCv.width = 0; baseMaskCv.height = 0;
      };
      const onApplyClick = async () => {
        const R = window.SmartLogBgRemover;
        if (btnApply) btnApply.disabled = true;
        try {
          if (R && typeof R.buildRefinedCutoutBlob === 'function') {
            const refined = await R.buildRefinedCutoutBlob(photoEntry.img, maskCv);
            closeBrush();
            placeCutoutResult(refined, label);
          } else {
            closeBrush();
            placeCutoutResult(aiRes, label);
          }
        } catch (err) {
          closeBrush();
          placeCutoutResult(aiRes, label);
        } finally {
          if (btnApply) btnApply.disabled = false;
        }
      };

      cv.addEventListener('pointerdown', onDown);
      cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp);
      cv.addEventListener('pointercancel', onUp);
      if (rngSize) rngSize.addEventListener('input', onSize);
      if (btnRestore) btnRestore.addEventListener('click', onModeRestore);
      if (btnErase) btnErase.addEventListener('click', onModeErase);
      if (btnUndo) btnUndo.addEventListener('click', onUndo);
      if (btnReset) btnReset.addEventListener('click', onReset);
      if (btnApply) btnApply.addEventListener('click', onApplyClick);
      modal.querySelectorAll('[data-bgb-close="1"]').forEach(el => el.addEventListener('click', closeBrush));

      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    if (btnRun) {
      btnRun.addEventListener('click', async () => {
        const R = window.SmartLogBgRemover;
        const pg = (state.pages || [])[state.activePageIdx];
        if (!R || !pg) return;
        const slotIdx = Math.max(0, state.activeSlotIdx || 0);
        const slot = (pg.slots || [])[slotIdx];
        const photoEntry = slot && slot.photoId ? state.photoMap[slot.photoId] : null;
        if (!photoEntry) {
          showToast(L('Pilih slot yang sudah terisi foto terlebih dahulu.', 'Select a slot with a photo first.'));
          return;
        }
        btnRun.disabled = true;
        if (btnImp) btnImp.disabled = true;
        if (progEl) { progEl.style.display = 'block'; progEl.textContent = L('Menyiapkan model AI...', 'Preparing AI model...'); }
        try {
          const opts = {
            quality: ($('#selCutoutModel') && $('#selCutoutModel').value) || 'balanced',
            featherPx: Number($('#rngCutoutFeather') ? $('#rngCutoutFeather').value : 1) || 0,
            chokePx: Number($('#rngCutoutChoke') ? $('#rngCutoutChoke').value : 1) || 0
          };
          const res = await R.removeBgFromImage(photoEntry, (p) => {
            if (progEl && p && p.text) progEl.textContent = p.text;
          }, opts);
          window._lastCutoutBrushCtx = { photoEntry, aiRes: res, label: 'AI Cutout · ' + (photoEntry.name || 'Foto') };
          openBgBrushModal(photoEntry, res, window._lastCutoutBrushCtx.label);
        } catch (err) {
          showToast(L(err && err.message || 'Gagal hapus latar AI.', err && err.message || 'AI background removal failed.'));
        } finally {
          btnRun.disabled = false;
          if (btnImp) btnImp.disabled = false;
          if (progEl) { progEl.style.display = 'none'; progEl.textContent = ''; }
        }
      });
    }
    const btnReopenBrush = $('#btnOpenCutoutBrush');
    if (btnReopenBrush) {
      btnReopenBrush.addEventListener('click', () => {
        const saved = window._lastCutoutBrushCtx;
        if (saved && saved.photoEntry && saved.aiRes) {
          openBgBrushModal(saved.photoEntry, saved.aiRes, saved.label || 'AI Cutout');
          return;
        }
        showToast(L('Jalankan "Hapus Latar Slot Aktif (AI)" terlebih dahulu untuk membuka kuas koreksi.', 'Run "Remove Active Slot BG (AI)" first to open the correction brush.'));
      });
    }
    if (btnImp && inpPng) {
      btnImp.addEventListener('click', () => inpPng.click());
      inpPng.addEventListener('change', async () => {
        const f = inpPng.files && inpPng.files[0];
        inpPng.value = '';
        if (!f || !window.SmartLogBgRemover) return;
        try {
          const res = await window.SmartLogBgRemover.importCutoutFile(f);
          placeCutoutResult(res, res.name || 'Cutout PNG');
        } catch (err) {
          showToast(err && err.message || L('Gagal impor PNG.', 'Failed to import PNG.'));
        }
      });
    }
    syncMagicResizeUI();
  }
  $('#selMagBasis').addEventListener('change', e => { state.magBasis = e.target.value; refreshAll(); });
  $('#selBleedMm').addEventListener('change', e => { state.bleedMm = Number(e.target.value) || 0; refreshAll(); });
  $('#chkGuides').addEventListener('change', e => { state.showGuides = e.target.checked; drawPreview(); });
  if ($('#chkSafeZone')) $('#chkSafeZone').addEventListener('change', e => { state.showSafeZone = !!e.target.checked; drawPreview(); });
  if ($('#btnTrimClip')) {
    $('#btnTrimClip').innerHTML = ic('crop', 14); $('#btnTrimClip').title = L('Pratinjau Potong Tepi (W)', 'Trim View Preview (W)');
    $('#btnTrimClip').addEventListener('click', () => toggleTrimClip());
  }
  $('#themeSwatches').addEventListener('click', e => {
    const b = e.target.closest('[data-theme]');
    if (!b) return;
    state.themeId = b.dataset.theme;
    state.pages.forEach(p => { p.bgColor = ''; });
    refreshAll();
  });
  if ($('#bgSwatchBar')) {
    $('#bgSwatchBar').addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.bgswEye) { toggleEyedropper('bg'); return; }
      if (btn.dataset.bgswCustom) { $('#inpBgColor').click(); return; }
      const hex = btn.dataset.bgsw;
      if (!hex) return;
      getStyleTargetPageIndices().forEach(i => { if (state.pages[i]) state.pages[i].bgColor = hex; });
      $('#inpBgColor').value = hex;
      renderColorSwatchBars(hex, null);
      drawPreview();
      renderStrip();
      pushHistory();
      scheduleAutoSave();
    });
  }
  $('#inpBgColor').addEventListener('input', e => {
    const hex = String(e.target.value || '#FFFFFF').toUpperCase();
    getStyleTargetPageIndices().forEach(i => { if (state.pages[i]) state.pages[i].bgColor = hex; });
    renderColorSwatchBars(hex, null);
    drawPreview();
    renderStrip();
    scheduleAutoSave();
  });
  $('#btnResetBgColor').addEventListener('click', () => {
    getStyleTargetPageIndices().forEach(i => { if (state.pages[i]) state.pages[i].bgColor = ''; });
    refreshAll();
  });
  $('#btnApplyBgAll').addEventListener('click', () => {
    const c = $('#inpBgColor').value;
    state.pages.forEach(p => { p.bgColor = c; });
    refreshAll();
  });
  $('#tplFilterBar').addEventListener('click', e => {
    const b = e.target.closest('[data-tcat]');
    if (!b) return;
    state.tplCat = b.dataset.tcat;
    renderTemplates();
  });
  $('#tplGrid').addEventListener('click', async e => {
    const overBtn = e.target.closest('[data-tpl-overwrite]');
    if (overBtn) {
      e.stopPropagation();
      const tid = overBtn.dataset.tplOverwrite;
      const list = E.TEMPLATES[state.mode] || [];
      const idx = list.findIndex(t => t.id === tid);
      if (idx === -1) return;
      const cur = list[idx];
      if (!(await studioConfirm(L(`Timpa layout "${cur.name}" dengan susunan halaman ini?`, `Overwrite layout "${cur.nameEn || cur.name}" with current page?`)))) return;
      list[idx] = E.extractTemplateFromPage(state.pages[state.activePageIdx], state.mode, EN ? (cur.nameEn || cur.name) : cur.name, cur.id);
      persistPresetLibrary();
      renderTemplates();
      return;
    }
    const renBtn = e.target.closest('[data-tpl-rename]');
    if (renBtn) {
      e.stopPropagation();
      const tid = renBtn.dataset.tplRename;
      const list = E.TEMPLATES[state.mode] || [];
      const t = list.find(x => x.id === tid);
      if (!t) return;
      const next = await studioPrompt(L('Nama layout baru:', 'New layout name:'), EN ? (t.nameEn || t.name) : t.name);
      if (!next || !next.trim()) return;
      t.name = next.trim();
      t.nameEn = next.trim();
      persistPresetLibrary();
      renderTemplates();
      return;
    }
    const delBtn = e.target.closest('[data-tpl-delete]');
    if (delBtn) {
      e.stopPropagation();
      const tid = delBtn.dataset.tplDelete;
      const list = E.TEMPLATES[state.mode] || [];
      if (list.length <= 1) return;
      const idx = list.findIndex(x => x.id === tid);
      if (idx === -1) return;
      const t = list[idx];
      if (!(await studioConfirm(L(`Hapus layout "${t.name}"?`, `Delete layout "${t.nameEn || t.name}"?`), { danger: true, okText: L('Hapus', 'Delete') }))) return;
      list.splice(idx, 1);
      const fallbackId = (list[0] && list[0].id) || '';
      state.pages.forEach(p => { if (p && p.tplId === tid) p.tplId = fallbackId; });
      persistPresetLibrary();
      renderTemplates();
      drawPreview();
      return;
    }
    const b = e.target.closest('[data-tpl]');
    if (!b) return;
    E.changePageTemplate(state.pages[state.activePageIdx], state.mode, b.dataset.tpl);
    state.activeSlotIdx = 0;
    state.selectedLayerUid = 'slot:0';
    refreshAll();
  });

  if ($('#btnSavePageLayout')) {
    $('#btnSavePageLayout').addEventListener('click', async () => {
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;
      const curTpl = E.getTemplate(state.mode, pg.tplId);
      const name = await studioPrompt(L('Nama Layout Halaman Baru:', 'New Page Layout Name:'), (curTpl && curTpl.name ? curTpl.name + ' (Custom)' : 'Layout Kustom'));
      if (!name || !name.trim()) return;
      const newTpl = E.extractTemplateFromPage(pg, state.mode, name.trim());
      E.TEMPLATES[state.mode].unshift(newTpl);
      pg.tplId = newTpl.id;
      state.tplCat = 'all';
      persistPresetLibrary();
      renderTemplates();
      drawPreview();
    });
  }

  if ($('#btnSaveSeriesPreset')) {
    $('#btnSaveSeriesPreset').addEventListener('click', async () => {
      const name = await studioPrompt(L('Nama Series Preset Baru:', 'New Series Preset Name:'), L('Gaya Kustom Saya', 'My Custom Style'));
      if (!name || !name.trim()) return;
      const newSp = E.extractSeriesPresetFromState(state, name.trim());
      E.SERIES_PRESETS.unshift(newSp);
      state.seriesId = newSp.id;
      persistPresetLibrary();
      renderSeriesList();
    });
  }

  if ($('#btnRestorePresets')) {
    $('#btnRestorePresets').addEventListener('click', async () => {
      if (!(await studioConfirm(L('Pulihkan seluruh Layout Halaman dan Series Preset ke setelan bawaan pabrik? Preset kustom akan diganti.', 'Restore all Page Layouts and Series Presets to factory defaults? Custom presets will be replaced.'), { danger: true, okText: L('Pulihkan', 'Restore') }))) return;
      E.restoreDefaultPresets();
      try { localStorage.removeItem(PRESET_LIB_LS_KEY); } catch (e) {}
      if (DB && DB.saveProjectState) {
        DB.saveProjectState({ templates: E.getDefaultTemplates(), seriesPresets: E.getDefaultSeriesPresets(), updatedAt: Date.now() }, 'preset_library').catch(() => {});
      }
      state.tplCat = 'all';
      if (!E.SERIES_PRESETS.some(x => x.id === state.seriesId)) {
        state.seriesId = (E.SERIES_PRESETS[0] && E.SERIES_PRESETS[0].id) || '';
      }
      renderSeriesList();
      renderTemplates();
    });
  }

  function applyTextureByScope(texId) {
    const idxs = getStyleTargetPageIndices();
    idxs.forEach(i => { if (state.pages[i]) state.pages[i].textureId = texId; });
    if (state.stylePageScope === 'all') state.textureId = texId;
    refreshAll();
  }
  function applyFrameByScope(frmId) {
    const idxs = getStyleTargetPageIndices();
    if (state.styleFrameScope === 'slot') {
      const pg = state.pages[state.activePageIdx];
      if (pg && pg.slots && pg.slots[state.activeSlotIdx]) pg.slots[state.activeSlotIdx].frameId = frmId;
    } else if (state.styleFrameScope === 'all') {
      state.frameId = frmId;
      state.pages.forEach(p => {
        p.frameId = frmId;
        (p.slots || []).forEach(sl => { if (sl) delete sl.frameId; });
      });
    } else {
      idxs.forEach(i => {
        const p = state.pages[i];
        if (!p) return;
        p.frameId = frmId;
        (p.slots || []).forEach(sl => { if (sl) delete sl.frameId; });
      });
    }
    refreshAll();
  }
  function applyStickerBySelection(stkId) {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    const ref = getActiveOrnamentRef(pg);
    if (ref && ref.kind === 'xsticker') {
      if (stkId === 'none') {
        pg.extraStickers = (pg.extraStickers || []).filter(s => s.id !== ref.obj.id);
        state.activeOrnamentUid = 'sticker';
      } else {
        ref.obj.stickerId = stkId;
        if (stkId === 'custom_png' && !ref.obj.customStickerId && state.customStickers.length) {
          ref.obj.customStickerId = state.customStickers[0].id;
        }
      }
      refreshAll();
      return;
    }
    const idxs = getStyleTargetPageIndices();
    idxs.forEach(i => {
      const p = state.pages[i];
      if (!p) return;
      p.stickerId = stkId;
      if (stkId === 'custom_png' && !p.customStickerId && state.customStickers.length) p.customStickerId = state.customStickers[0].id;
    });
    state.activeOrnamentUid = 'sticker';
    refreshAll();
  }

  if ($('#stylePageScopeBar')) {
    $('#stylePageScopeBar').addEventListener('click', e => {
      const b = e.target.closest('[data-spscope]');
      if (!b) return;
      state.stylePageScope = b.dataset.spscope;
      if (state.stylePageScope === 'select' && (!state.styleSelectedPages || !state.styleSelectedPages.size)) {
        state.styleSelectedPages = new Set([state.activePageIdx]);
      }
      renderStyleScopeUI();
    });
  }
  if ($('#styleScopePages')) {
    $('#styleScopePages').addEventListener('click', e => {
      const b = e.target.closest('[data-spg]');
      if (!b) return;
      const idx = parseInt(b.dataset.spg, 10);
      if (state.styleSelectedPages.has(idx) && state.styleSelectedPages.size > 1) state.styleSelectedPages.delete(idx);
      else state.styleSelectedPages.add(idx);
      renderStyleScopeUI();
    });
  }
  if ($('#styleFrameScopeBar')) {
    $('#styleFrameScopeBar').addEventListener('click', e => {
      const b = e.target.closest('[data-sfscope]');
      if (!b) return;
      state.styleFrameScope = b.dataset.sfscope;
      renderStyleScopeUI();
    });
  }
  if ($('#btnAddOrnamentItem')) {
    $('#btnAddOrnamentItem').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;
      if (!pg.stickerId || pg.stickerId === 'none') {
        pg.stickerId = 'png:wax-seal';
        state.activeOrnamentUid = 'sticker';
        state.selectedLayerUid = 'sticker:main';
      } else {
        if (!Array.isArray(pg.extraStickers)) pg.extraStickers = [];
        const id = 'xs_' + Math.random().toString(36).slice(2, 8);
        pg.extraStickers.push({ id, stickerId: 'png:wax-seal', x: 0.08 * ((pg.extraStickers.length % 3) - 1), y: 0.08 * ((pg.extraStickers.length % 2) ? 1 : -1), scale: 1, rot: 0, opacity: 1 });
        state.activeOrnamentUid = 'xsticker:' + id;
        state.selectedLayerUid = 'xsticker:' + id;
      }
      refreshAll();
    });
  }
  if ($('#ornamentChips')) {
    $('#ornamentChips').addEventListener('click', e => {
      const del = e.target.closest('[data-orndel]');
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;
      if (del) {
        e.stopPropagation();
        const uid = del.dataset.orndel;
        if (uid === 'sticker') pg.stickerId = 'none';
        else if (uid.startsWith('xsticker:')) pg.extraStickers = (pg.extraStickers || []).filter(s => ('xsticker:' + s.id) !== uid);
        if (state.activeOrnamentUid === uid) state.activeOrnamentUid = 'sticker';
        if (state.selectedLayerUid === uid) state.selectedLayerUid = 'slot:0';
        refreshAll();
        return;
      }
      const chip = e.target.closest('[data-ornuid]');
      if (!chip) return;
      state.activeOrnamentUid = chip.dataset.ornuid;
      state.selectedLayerUid = chip.dataset.ornuid === 'sticker' ? 'sticker:main' : chip.dataset.ornuid;
      refreshAll(true);
    });
  }

  $('#texGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-vtex]');
    if (!b) return;
    applyTextureByScope(b.dataset.vtex);
  });
  $('#frameGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-vfrm]');
    if (!b) return;
    applyFrameByScope(b.dataset.vfrm);
  });
  $('#stickerGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-vstk]');
    if (!b) return;
    applyStickerBySelection(b.dataset.vstk);
  });
  $('#fontGrid').addEventListener('click', async e => {
    const delBtn = e.target.closest('[data-delfont]');
    if (delBtn) {
      e.stopPropagation();
      const fid = delBtn.dataset.delfont;
      delete E.FONT_PAIRINGS[fid];
      state.customFonts = (state.customFonts || []).filter(f => f.id !== fid);
      if (state.fontId === fid) state.fontId = 'editorial';
      if (DB && DB.deleteCustomFont) await DB.deleteCustomFont(fid).catch(() => {});
      syncSelectOptions();
      refreshAll();
      return;
    }
    const b = e.target.closest('[data-vfnt]');
    if (!b) return;
    state.fontId = b.dataset.vfnt;
    if (state.fontMix) state.fontMix.enabled = false;
    refreshAll();
  });

  // v5.2.11 3-Slot Font Mixing & Lockup Event Listeners
  function ensureFontMixState() {
    if (!state.fontMix || typeof state.fontMix !== 'object') {
      state.fontMix = { enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' };
    }
    return state.fontMix;
  }
  if ($('#fmTabPreset')) {
    $('#fmTabPreset').addEventListener('click', () => {
      ensureFontMixState().enabled = false;
      refreshAll();
    });
  }
  if ($('#fmTabMix')) {
    $('#fmTabMix').addEventListener('click', () => {
      ensureFontMixState().enabled = true;
      refreshAll();
    });
  }
  if ($('#fmSelTitle')) {
    $('#fmSelTitle').addEventListener('change', (e) => {
      const fm = ensureFontMixState();
      fm.enabled = true;
      fm.title = e.target.value;
      refreshAll();
    });
  }
  if ($('#fmSelAccent')) {
    $('#fmSelAccent').addEventListener('change', (e) => {
      const fm = ensureFontMixState();
      fm.enabled = true;
      fm.accent = e.target.value;
      refreshAll();
    });
  }
  if ($('#fmSelSans')) {
    $('#fmSelSans').addEventListener('change', (e) => {
      const fm = ensureFontMixState();
      fm.enabled = true;
      fm.sans = e.target.value;
      refreshAll();
    });
  }
  if ($('#fmLockups')) {
    $('#fmLockups').addEventListener('click', (e) => {
      const b = e.target.closest('[data-lockup]');
      if (!b) return;
      const fm = ensureFontMixState();
      fm.enabled = true;
      fm.lockup = b.dataset.lockup;
      refreshAll();
    });
  }
  if ($('#fmQuick')) {
    $('#fmQuick').addEventListener('click', (e) => {
      const b = e.target.closest('[data-fmq]');
      if (!b || !Array.isArray(E.FONT_MIX_QUICK_PAIRS)) return;
      const q = E.FONT_MIX_QUICK_PAIRS.find(x => x.id === b.dataset.fmq);
      if (!q) return;
      state.fontMix = { enabled: true, title: q.title, accent: q.accent, sans: q.sans, lockup: q.lockup || 'stack' };
      refreshAll();
    });
  }

  async function registerAndSaveCustomFont(id, displayName, familyName, bufferOrBlob, source = 'file', skipDbSave = false) {
    let buf = bufferOrBlob;
    if (buf && typeof buf.arrayBuffer === 'function') buf = await buf.arrayBuffer();
    if (!buf) return false;
    const ff = new FontFace(familyName, buf);
    await ff.load();
    document.fonts.add(ff);
    E.FONT_PAIRINGS[id] = {
      id,
      name: displayName,
      title: `"${familyName}", Georgia, serif`,
      script: `"${familyName}", Georgia, serif`,
      sans: '"Montserrat", Inter, sans-serif',
      isCustom: true
    };
    if (!state.customFonts.some(x => x.id === id)) {
      state.customFonts.push({ id, name: displayName, family: familyName, source });
    }
    if (!skipDbSave && DB && DB.saveCustomFont) {
      await DB.saveCustomFont({ id, name: displayName, family: familyName, source, buffer: buf }).catch(() => {});
    }
    return true;
  }

  if ($('#btnAddCustomFont') && $('#customFontInput')) {
    $('#btnAddCustomFont').addEventListener('click', () => $('#customFontInput').click());
    $('#customFontInput').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      let lastId = null;
      for (const file of files) {
        try {
          const base = file.name.replace(/\.(ttf|otf|woff2?)$/i, '').replace(/[_-]+/g, ' ').trim() || 'Custom Font';
          const fam = 'SLCustom_' + base.replace(/[^a-zA-Z0-9]/g, '_') + '_' + Math.random().toString(36).slice(2, 6);
          const id = 'cf_' + Math.random().toString(36).slice(2, 9);
          const buf = await file.arrayBuffer();
          await registerAndSaveCustomFont(id, base, fam, buf, 'file');
          lastId = id;
        } catch (err) {
        if (err && (err.name === 'QuotaExceededError' || err.code === 22) && $('#saveStatus')) {
          $('#saveStatus').textContent = L('Penyimpanan penuh — ekspor .json untuk cadangan', 'Storage full — export .json to back up');
        }
      }
      }
      e.target.value = '';
      if (lastId) {
        state.fontId = lastId;
        if (state.fontMix) state.fontMix.enabled = false;
        syncSelectOptions();
        refreshAll();
      }
    });
  }

  let cachedLocalFonts = [];
  function renderLocalFontPickerList(q = '') {
    const listEl = $('#localFontList');
    if (!listEl) return;
    const term = String(q || '').trim().toLowerCase();
    const filtered = (term ? cachedLocalFonts.filter(f => f.family.toLowerCase().includes(term)) : cachedLocalFonts).slice(0, 80);
    if (!filtered.length) {
      listEl.innerHTML = `<div style="grid-column:1/-1;color:var(--mu);font-size:12px;padding:12px 0">${L('Tidak ada font cocok.','No matching fonts.')}</div>`;
      return;
    }
    listEl.innerHTML = filtered.map((f) =>
      `<button type="button" class="btn sm" data-picklf="${f.family.replace(/"/g, '&quot;')}" style="justify-content:flex-start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:'${f.family.replace(/'/g, '')}',sans-serif">${f.family}</button>`
    ).join('');
  }
  if ($('#btnLoadLocalFonts')) {
    $('#btnLoadLocalFonts').addEventListener('click', async () => {
      if (typeof window.queryLocalFonts !== 'function') {
        showToast(L('Browser Anda belum mendukung akses font sistem (Local Font Access API). Gunakan tombol "+ File Font" (.TTF/.OTF/.WOFF2).', 'Your browser does not support Local Font Access API. Please use "+ Font File" (.TTF/.OTF/.WOFF2).'));
        return;
      }
      try {
        const fonts = await window.queryLocalFonts();
        const byFam = new Map();
        for (const f of fonts) {
          if (f && f.family && !byFam.has(f.family)) byFam.set(f.family, f);
        }
        cachedLocalFonts = Array.from(byFam.values()).sort((a, b) => a.family.localeCompare(b.family));
        renderLocalFontPickerList('');
        if ($('#inpSearchLocalFont')) $('#inpSearchLocalFont').value = '';
        $('#localFontModal').classList.add('open');
      } catch (err) {
        showToast(L('Izin membaca font sistem ditolak atau dibatalkan.', 'Permission to read system fonts was denied or cancelled.'));
      }
    });
  }
  if ($('#btnCloseLocalFontModal')) $('#btnCloseLocalFontModal').addEventListener('click', () => $('#localFontModal').classList.remove('open'));
  if ($('#inpSearchLocalFont')) $('#inpSearchLocalFont').addEventListener('input', e => renderLocalFontPickerList(e.target.value));
  if ($('#localFontList')) {
    $('#localFontList').addEventListener('click', async e => {
      const btn = e.target.closest('[data-picklf]');
      if (!btn) return;
      const famName = btn.dataset.picklf;
      const fontObj = cachedLocalFonts.find(f => f.family === famName);
      if (!fontObj) return;
      try {
        const blob = await fontObj.blob();
        const id = 'lf_' + Math.random().toString(36).slice(2, 9);
        const safeFam = 'SLLocal_' + famName.replace(/[^a-zA-Z0-9]/g, '_') + '_' + Math.random().toString(36).slice(2, 5);
        await registerAndSaveCustomFont(id, famName, safeFam, blob, 'local');
        state.fontId = id;
        if (state.fontMix) state.fontMix.enabled = false;
        $('#localFontModal').classList.remove('open');
        syncSelectOptions();
        refreshAll();
      } catch (err) {}
    });
  }

  $('#selTexture').addEventListener('change', e => applyTextureByScope(e.target.value));
  $('#btnApplyTexAll').addEventListener('click', () => { const v = $('#selTexture').value; state.textureId = v; state.pages.forEach(p => { p.textureId = v; }); refreshAll(); });
  $('#selFrame').addEventListener('change', e => applyFrameByScope(e.target.value));
  $('#btnApplyFrameAll').addEventListener('click', () => { const v = $('#selFrame').value; state.frameId = v; state.pages.forEach(p => { p.frameId = v; (p.slots || []).forEach(sl => { if (sl) delete sl.frameId; }); }); refreshAll(); });
  $('#selSticker').addEventListener('change', e => applyStickerBySelection(e.target.value));
  $('#selCustomSticker').addEventListener('change', e => {
    const pg = state.pages[state.activePageIdx];
    const ref = getActiveOrnamentRef(pg);
    if (ref && ref.kind === 'xsticker') ref.obj.customStickerId = e.target.value;
    else if (pg) pg.customStickerId = e.target.value;
    refreshAll();
  });
  $('#rngStX').addEventListener('input', e => {
    const pg = state.pages[state.activePageIdx];
    const ref = getActiveOrnamentRef(pg);
    if (ref && ref.kind === 'xsticker') ref.obj.x = Number(e.target.value);
    else if (pg) pg.stickerX = Number(e.target.value);
    drawPreview(); renderStrip(); scheduleAutoSave();
  });
  $('#rngStY').addEventListener('input', e => {
    const pg = state.pages[state.activePageIdx];
    const ref = getActiveOrnamentRef(pg);
    if (ref && ref.kind === 'xsticker') ref.obj.y = Number(e.target.value);
    else if (pg) pg.stickerY = Number(e.target.value);
    drawPreview(); renderStrip(); scheduleAutoSave();
  });
  $('#rngStScale').addEventListener('input', e => {
    const v = Number(e.target.value);
    const pg = state.pages[state.activePageIdx];
    const ref = getActiveOrnamentRef(pg);
    if (ref && ref.kind === 'xsticker') ref.obj.scale = v;
    else if (pg) pg.stickerScale = v;
    $('#lblStScale').textContent = `${v.toFixed(2)}×`;
    drawPreview(); renderStrip(); scheduleAutoSave();
  });
  if ($('#rngStRot')) {
    $('#rngStRot').addEventListener('input', e => {
      const v = parseInt(e.target.value, 10) || 0;
      const pg = state.pages[state.activePageIdx];
      const ref = getActiveOrnamentRef(pg);
      if (ref && ref.kind === 'xsticker') ref.obj.rot = v;
      else if (pg) pg.stickerRot = v;
      if ($('#lblStRot')) $('#lblStRot').textContent = `${v}°`;
      drawPreview(); renderStrip(); scheduleAutoSave();
    });
  }
  if ($('#rngStOp')) {
    $('#rngStOp').addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      const pg = state.pages[state.activePageIdx];
      const ref = getActiveOrnamentRef(pg);
      if (ref && ref.kind === 'xsticker') ref.obj.opacity = v;
      else if (pg) {
        const tpl = E.getTemplate(state.mode, pg.tplId);
        const lStk = E.ensurePageLayers(pg, tpl).find(l => l.uid === 'sticker:main' || l.uid === 'sticker');
        if (lStk) lStk.opacity = v;
      }
      if ($('#lblStOp')) $('#lblStOp').textContent = `${Math.round(v * 100)}%`;
      drawPreview(); renderStrip(); scheduleAutoSave();
    });
  }
  if ($('#btnDupOrnament')) {
    $('#btnDupOrnament').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      const ref = getActiveOrnamentRef(pg);
      if (!pg || !ref) return;
      if (!Array.isArray(pg.extraStickers)) pg.extraStickers = [];
      const id = 'xs_' + Math.random().toString(36).slice(2, 8);
      if (ref.kind === 'xsticker') {
        pg.extraStickers.push({ ...ref.obj, id, x: (ref.obj.x || 0) + 0.05, y: (ref.obj.y || 0) + 0.05 });
      } else if (pg.stickerId && pg.stickerId !== 'none') {
        const tpl = E.getTemplate(state.mode, pg.tplId);
        const lStk = E.ensurePageLayers(pg, tpl).find(l => l.uid === 'sticker:main' || l.uid === 'sticker');
        const mainOp = (lStk && lStk.opacity != null) ? lStk.opacity : 1;
        pg.extraStickers.push({ id, stickerId: pg.stickerId, customStickerId: pg.customStickerId, x: (pg.stickerX || 0) + 0.05, y: (pg.stickerY || 0) + 0.05, scale: pg.stickerScale || 1, rot: pg.stickerRot || 0, opacity: mainOp });
      }
      state.activeOrnamentUid = 'xsticker:' + id;
      state.selectedLayerUid = 'xsticker:' + id;
      refreshAll();
    });
  }
  if ($('#btnDelOrnament')) {
    $('#btnDelOrnament').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      const ref = getActiveOrnamentRef(pg);
      if (!pg || !ref) return;
      if (ref.kind === 'xsticker') pg.extraStickers = (pg.extraStickers || []).filter(s => s.id !== ref.obj.id);
      else pg.stickerId = 'none';
      state.activeOrnamentUid = 'sticker';
      state.selectedLayerUid = 'slot:0';
      refreshAll();
    });
  }

  $('#selFont').addEventListener('change', e => { state.fontId = e.target.value; if (state.fontMix) state.fontMix.enabled = false; refreshAll(); });
  $('#inpTitle').addEventListener('input', e => { const pg = state.pages[state.activePageIdx]; pg.title = e.target.value; pg.hideMainText = false; drawPreview(); renderStrip(); });
  $('#inpSub').addEventListener('input', e => { const pg = state.pages[state.activePageIdx]; pg.subtitle = e.target.value; pg.hideMainText = false; drawPreview(); renderStrip(); });
  $('#inpQuote').addEventListener('input', e => { const pg = state.pages[state.activePageIdx]; pg.quote = e.target.value; pg.hideQuote = false; drawPreview(); renderStrip(); });
  $('#inpEdgeText').addEventListener('input', e => { const pg = state.pages[state.activePageIdx]; pg.edgeText = e.target.value; pg.hideFooter = false; drawPreview(); renderStrip(); });
  $('#inpBrand').addEventListener('input', e => { state.brandTitle = e.target.value; drawPreview(); renderStrip(); });
  $('#rngTitleScale').addEventListener('input', e => { const v = Number(e.target.value); state.pages[state.activePageIdx].titleScale = v; $('#lblTScale').textContent = `${v.toFixed(2)}×`; drawPreview(); renderStrip(); });
  if ($('#rngLineHeight')) $('#rngLineHeight').addEventListener('input', e => {
    const v = Number(e.target.value);
    state.pages[state.activePageIdx].titleLineHeight = v;
    if ($('#lblLineHeight')) $('#lblLineHeight').textContent = v.toFixed(2);
    drawPreview(); renderStrip(); scheduleAutoSave();
  });
  if ($('#rngLetterSpacing')) $('#rngLetterSpacing').addEventListener('input', e => {
    const v = Number(e.target.value);
    state.pages[state.activePageIdx].titleLetterSpacing = v;
    if ($('#lblLetterSpacing')) $('#lblLetterSpacing').textContent = (v >= 0 ? '+' : '') + v.toFixed(2) + 'em';
    drawPreview(); renderStrip(); scheduleAutoSave();
  });
  $('#rngTitleOffX').addEventListener('input', e => { state.pages[state.activePageIdx].titleOffsetX = Number(e.target.value); drawPreview(); renderStrip(); });
  $('#rngTitleOffY').addEventListener('input', e => { state.pages[state.activePageIdx].titleOffsetY = Number(e.target.value); drawPreview(); renderStrip(); });
  if ($('#titleSwatchBar')) {
    $('#titleSwatchBar').addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.ttlswEye) { toggleEyedropper('title'); return; }
      if (btn.dataset.ttlswCustom) { $('#inpTitleColor').click(); return; }
      const hex = btn.dataset.ttlsw;
      if (!hex) return;
      state.pages[state.activePageIdx].titleColor = hex;
      $('#inpTitleColor').value = hex;
      renderColorSwatchBars(null, hex);
      drawPreview();
      renderStrip();
      pushHistory();
      scheduleAutoSave();
    });
  }
  $('#inpTitleColor').addEventListener('input', e => {
    const hex = String(e.target.value || '#FFFFFF').toUpperCase();
    state.pages[state.activePageIdx].titleColor = hex;
    renderColorSwatchBars(null, hex);
    drawPreview();
    renderStrip();
    scheduleAutoSave();
  });
  $('#btnAddExtraSlot').addEventListener('click', () => {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    if (!Array.isArray(pg.slots)) pg.slots = [];
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const curCount = typeof pg.slotCount === 'number' ? pg.slotCount : Math.max(tpl && tpl.slots ? tpl.slots.length : 0, pg.slots.length);
    const aSlots = E.getAdaptedSlots(tpl, 1000, 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
    pg.slotBoxes = pg.slotBoxes || {};
    for (let i = 0; i < curCount; i++) {
      if (!pg.slotBoxes[i] && aSlots[i]) pg.slotBoxes[i] = [...aSlots[i]];
    }
    while (pg.slots.length < curCount) pg.slots.push(E.createEmptySlot(null, 'color'));
    const newIdx = pg.slots.length;
    pg.slots.push(E.createEmptySlot(null, 'color'));
    pg.slotCount = pg.slots.length;
    const off = (newIdx % 4) * 0.04;
    pg.slotBoxes[newIdx] = [0.22 + off, 0.24 + off, 0.44, 0.44];
    state.activeSlotIdx = newIdx;
    state.selectedLayerUid = 'slot:' + newIdx;
    state.slotDragMode = 'box';
    pushHistory();
    refreshAll();
  });

  $('#btnAddExtraText').addEventListener('click', () => {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    if (!Array.isArray(pg.extraTexts)) pg.extraTexts = [];
    const id = 'xt_' + Math.random().toString(36).slice(2, 8);
    pg.extraTexts.push({ id, text: L('Teks Baru', 'New Text'), x: 0, y: 0, fontSize: 0.04, color: E.THEMES[state.themeId].text, fontStyle: 'title', align: 'center' });
    state.selectedLayerUid = 'xtext:' + id;
    refreshAll();
  });

  if ($('#btnToggleMultiLayer')) {
    $('#btnToggleMultiLayer').addEventListener('click', () => {
      state.multiSelectMode = !state.multiSelectMode;
      if (!state.multiSelectMode && state.multiSelectUids && state.multiSelectUids.size <= 1) {
        state.multiSelectUids.clear();
      }
      renderLayerPanel();
      renderCtxQuickBar();
      drawPreview();
    });
  }

  $('#btnAddExtraSticker').addEventListener('click', () => {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    if (!Array.isArray(pg.extraStickers)) pg.extraStickers = [];
    const id = 'xs_' + Math.random().toString(36).slice(2, 8);
    pg.extraStickers.push({ id, stickerId: 'png:wax-seal', x: 0, y: 0, scale: 1, rot: 0 });
    state.selectedLayerUid = 'xsticker:' + id;
    refreshAll();
  });

  let layerDrag = null;
  function ensureDropLine() {
    let ln = document.getElementById('layerDropLine');
    if (!ln) {
      ln = document.createElement('div');
      ln.id = 'layerDropLine';
      ln.className = 'layer-drop-line';
    }
    return ln;
  }
  $('#layerList').addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('[data-lgrip]');
    if (!grip) return;
    e.preventDefault();
    const uid = grip.dataset.lgrip;
    const row = grip.closest('.layer-row');
    if (!row) return;
    layerDrag = { uid, row, moved: false };
    row.classList.add('dragging');
    try { grip.setPointerCapture(e.pointerId); } catch (_) {}
  });
  $('#layerList').addEventListener('pointermove', (e) => {
    if (!layerDrag) return;
    const listEl = $('#layerList');
    const rows = Array.from(listEl.querySelectorAll('.layer-row[data-luid]'));
    const over = rows.find(r => {
      if (r === layerDrag.row) return false;
      const rc = r.getBoundingClientRect();
      return e.clientY >= rc.top && e.clientY <= rc.bottom;
    });
    if (!over) return;
    const rc = over.getBoundingClientRect();
    const after = e.clientY > rc.top + rc.height / 2;
    const refNode = after ? over.nextElementSibling : over;
    if (refNode === layerDrag.row || (after && over.nextSibling === layerDrag.row)) return;
    const firstTops = new Map(rows.map(r => [r, r.getBoundingClientRect().top]));
    const dropLn = ensureDropLine();
    listEl.insertBefore(layerDrag.row, refNode);
    listEl.insertBefore(dropLn, layerDrag.row);
    layerDrag.moved = true;
    rows.forEach(r => {
      if (r === layerDrag.row) return;
      const prevTop = firstTops.get(r);
      const nextTop = r.getBoundingClientRect().top;
      const dy = prevTop - nextTop;
      if (Math.abs(dy) > 0.5) {
        r.style.transition = 'none';
        r.style.transform = `translateY(${dy}px)`;
        r.offsetHeight;
        r.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)';
        r.style.transform = '';
      }
    });
  });
  function finishLayerDrag() {
    if (!layerDrag) return;
    const { row, moved } = layerDrag;
    row.classList.remove('dragging');
    const dropLn = document.getElementById('layerDropLine');
    if (dropLn) dropLn.remove();
    const newOrderUids = Array.from(document.querySelectorAll('#layerList .layer-row')).map(r => r.dataset.luid);
    layerDrag = null;
    if (!moved) return;
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const layers = E.ensurePageLayers(pg, tpl);
    const byUid = new Map(layers.map(l => [l.uid, l]));
    const reordered = newOrderUids.map(id => byUid.get(id)).filter(Boolean).reverse();
    if (reordered.length === layers.length) {
      pg.layers = reordered;
      refreshAll();
    }
  }
  $('#layerList').addEventListener('pointerup', finishLayerDrag);
  $('#layerList').addEventListener('pointercancel', finishLayerDrag);

  $('#layerList').addEventListener('click', (e) => {
    if (e.target.closest('[data-lgrip]')) return;
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const layers = E.ensurePageLayers(pg, tpl);
    const actBtn = e.target.closest('[data-lact]');
    if (actBtn) {
      e.stopPropagation();
      const uid = actBtn.dataset.luid;
      const act = actBtn.dataset.lact;
      const idx = layers.findIndex(l => l.uid === uid);
      if (idx === -1) return;
      if (act === 'up' && idx < layers.length - 1) {
        const tmp = layers[idx]; layers[idx] = layers[idx + 1]; layers[idx + 1] = tmp;
      } else if (act === 'dn' && idx > 0) {
        const tmp = layers[idx]; layers[idx] = layers[idx - 1]; layers[idx - 1] = tmp;
      } else if (act === 'vis') {
        layers[idx].visible = layers[idx].visible === false;
      } else if (act === 'lock') {
        layers[idx].locked = !layers[idx].locked;
      } else if (act === 'del') {
        const l = layers[idx];
        if (l.kind === 'slot') {
          deleteSlotAt(l.idx);
        } else if (l.kind === 'text') {
          pg.title = '';
          pg.subtitle = '';
          pg.hideMainText = true;
          if (state.selectedLayerUid === uid) state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (l.kind === 'quote') {
          pg.quote = '';
          pg.hideQuote = true;
          if (state.selectedLayerUid === uid) state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (l.kind === 'footer') {
          pg.footerLeft = '';
          pg.footerCenter = '';
          pg.footerRight = '';
          pg.edgeText = '';
          pg.hideFooter = true;
          if (state.selectedLayerUid === uid) state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (l.kind === 'sticker') {
          pg.stickerId = 'none';
          pg.customStickerId = null;
          if (state.selectedLayerUid === uid) state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (l.kind === 'xtext') {
          pg.extraTexts = (pg.extraTexts || []).filter(t => t.id !== l.refId);
          if (state.selectedLayerUid === uid) state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        } else if (l.kind === 'xsticker') {
          pg.extraStickers = (pg.extraStickers || []).filter(s => s.id !== l.refId);
          if (state.selectedLayerUid === uid) state.selectedLayerUid = (pg.slots && pg.slots.length) ? 'slot:0' : '';
        }
        if (state.multiSelectUids) state.multiSelectUids.delete(uid);
        pushHistory();
      }
      refreshAll();
      return;
    }
    const row = e.target.closest('[data-luid]');
    if (!row) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || state.multiSelectMode) {
      toggleMultiSelectUid(row.dataset.luid);
    } else {
      if (state.multiSelectUids) state.multiSelectUids.clear();
      state.selectedLayerUid = row.dataset.luid;
      if (state.selectedLayerUid.startsWith('slot:')) state.activeSlotIdx = parseInt(state.selectedLayerUid.split(':')[1], 10) || 0;
    }
    syncInputs();
    renderLayerPanel();
    renderCtxQuickBar();
    drawPreview();
  });

  function handleLayerPropUpdate(e) {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const layers = E.ensurePageLayers(pg, tpl);
    const sel = layers.find(l => l.uid === state.selectedLayerUid);
    if (!sel) return;
    const isCommit = e.type === 'change';
    if (e.target.id === 'rngLayerOp') {
      sel.opacity = parseFloat(e.target.value);
      const lbl = $('#lblLayerOp');
      if (lbl) lbl.textContent = Math.round(sel.opacity * 100) + '%';
      drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
      return;
    }
    if (e.target.id === 'rngLayerRot' && !sel.locked) {
      const deg = Math.max(-180, Math.min(180, parseFloat(e.target.value) || 0));
      if (sel.kind === 'slot' && pg.slots && pg.slots[sel.idx]) pg.slots[sel.idx].rot = deg;
      else if (sel.kind === 'sticker') pg.stickerRot = deg;
      else if (sel.kind === 'xtext') { const xt = (pg.extraTexts || []).find(t => t.id === sel.refId); if (xt) xt.rot = deg; }
      else if (sel.kind === 'xsticker') { const xs = (pg.extraStickers || []).find(s => s.id === sel.refId); if (xs) xs.rot = deg; }
      const lbl = $('#lblLayerRot');
      if (lbl) lbl.textContent = Math.round(deg) + '°';
      drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
      return;
    }
    if (e.target.id === 'lpPosX' || e.target.id === 'lpPosY' || e.target.id === 'lpDimW' || e.target.id === 'lpDimH') {
      const val = (parseFloat(e.target.value) || 0) / 100;
      if (sel.kind === 'slot') {
        const aSlots = E.getAdaptedSlots(tpl, 1000, 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
        pg.slotBoxes = pg.slotBoxes || {};
        const cur = pg.slotBoxes[sel.idx] ? [...pg.slotBoxes[sel.idx]] : [...(aSlots[sel.idx] || [0.1, 0.1, 0.5, 0.5])];
        if (e.target.id === 'lpPosX') cur[0] = Math.max(-1.5, Math.min(2.5, val));
        else if (e.target.id === 'lpPosY') cur[1] = Math.max(-1.5, Math.min(2.5, val));
        else if (e.target.id === 'lpDimW') cur[2] = Math.max(0.04, Math.min(3.0, val));
        else if (e.target.id === 'lpDimH') cur[3] = Math.max(0.04, Math.min(3.0, val));
        pg.slotBoxes[sel.idx] = cur;
      } else if (sel.kind === 'text') {
        if (e.target.id === 'lpPosX') pg.titleOffsetX = Math.max(-1.5, Math.min(1.5, val));
        else if (e.target.id === 'lpPosY') pg.titleOffsetY = Math.max(-1.5, Math.min(1.5, val));
      } else if (sel.kind === 'quote') {
        if (e.target.id === 'lpPosX') pg.quoteOffsetX = Math.max(-1.5, Math.min(1.5, val));
        else if (e.target.id === 'lpPosY') pg.quoteOffsetY = Math.max(-1.5, Math.min(1.5, val));
      } else if (sel.kind === 'footer') {
        if (e.target.id === 'lpPosX') pg.footerOffsetX = Math.max(-1.5, Math.min(1.5, val));
        else if (e.target.id === 'lpPosY') pg.footerOffsetY = Math.max(-1.5, Math.min(1.5, val));
      } else if (sel.kind === 'sticker') {
        if (e.target.id === 'lpPosX') pg.stickerX = Math.max(-1.5, Math.min(1.5, val));
        else if (e.target.id === 'lpPosY') pg.stickerY = Math.max(-1.5, Math.min(1.5, val));
      } else if (sel.kind === 'xtext') {
        const xt = (pg.extraTexts || []).find(t => t.id === sel.refId);
        if (xt) { if (e.target.id === 'lpPosX') xt.x = Math.max(-1.5, Math.min(1.5, val)); else if (e.target.id === 'lpPosY') xt.y = Math.max(-1.5, Math.min(1.5, val)); }
      } else if (sel.kind === 'xsticker') {
        const xs = (pg.extraStickers || []).find(s => s.id === sel.refId);
        if (xs) { if (e.target.id === 'lpPosX') xs.x = Math.max(-1.5, Math.min(1.5, val)); else if (e.target.id === 'lpPosY') xs.y = Math.max(-1.5, Math.min(1.5, val)); }
      }
      drawPreview(); renderStrip(); if (isCommit) pushHistory(); scheduleAutoSave();
      return;
    }
    if (sel.kind === 'slot') {
      const sl = pg.slots && pg.slots[sel.idx];
      if (!sl) return;
      if (e.target.id === 'lpSlotFilter') sl.filter = e.target.value;
      else if (e.target.id === 'lpSlotShape') {
        if (e.target.value && e.target.value !== 'auto') sl.shape = e.target.value;
        else delete sl.shape;
      } else if (e.target.id === 'lpSlotFrame') {
        if (e.target.value) sl.frameId = e.target.value;
        else delete sl.frameId;
      } else if (e.target.id === 'lpSlotRot') {
        sl.rot = parseInt(e.target.value, 10) || 0;
        const rLbl = $('#lpSlotRotLbl');
        if (rLbl) rLbl.textContent = sl.rot + '°';
      } else if (e.target.id === 'lpSlotShadow') {
        if (e.target.value && e.target.value !== 'none') sl.shadow = e.target.value;
        else delete sl.shadow;
      } else if (e.target.id === 'lpSlotBorderW') {
        sl.borderWidth = parseInt(e.target.value, 10) || 0;
        const bLbl = $('#lpSlotBorderWLbl');
        if (bLbl) bLbl.textContent = sl.borderWidth + 'px';
      } else if (e.target.id === 'lpSlotBorderC') {
        sl.borderColor = e.target.value;
      } else if (e.target.id === 'lpSlotZoom') {
        sl.zoom = parseFloat(e.target.value);
        const zLbl = $('#lpSlotZoomLbl');
        if (zLbl) zLbl.textContent = sl.zoom.toFixed(2) + '×';
      }
      syncInputs(); renderCtxQuickBar(); drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
    } else if (sel.kind === 'text') {
      if (e.target.id === 'lpTitle') pg.title = e.target.value;
      else if (e.target.id === 'lpSub') pg.subtitle = e.target.value;
      else if (e.target.id === 'lpTitleFont') pg.titleFont = e.target.value;
      else if (e.target.id === 'lpTitleAlign') pg.titleAlign = e.target.value;
      else if (e.target.id === 'lpTitleScale') pg.titleScale = parseFloat(e.target.value);
      else if (e.target.id === 'lpTitleColor') pg.titleColor = e.target.value;
      syncInputs(); drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
    } else if (sel.kind === 'quote') {
      if (e.target.id === 'lpQuote') pg.quote = e.target.value;
      else if (e.target.id === 'lpQuoteAlign') pg.quoteAlign = e.target.value;
      else if (e.target.id === 'lpQuoteColor') pg.quoteColor = e.target.value;
      else if (e.target.id === 'lpQuoteScale') pg.quoteScale = parseFloat(e.target.value);
      syncInputs(); drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
    } else if (sel.kind === 'footer') {
      if (e.target.id === 'lpFooterL') pg.footerLeft = e.target.value;
      else if (e.target.id === 'lpFooterC') pg.footerCenter = e.target.value;
      else if (e.target.id === 'lpFooterR') pg.footerRight = e.target.value;
      else if (e.target.id === 'lpEdge') pg.edgeText = e.target.value;
      else if (e.target.id === 'lpFooterScale') pg.footerScale = parseFloat(e.target.value);
      else if (e.target.id === 'lpFooterColor') pg.footerColor = e.target.value;
      syncInputs(); drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
    } else if (sel.kind === 'sticker') {
      if (e.target.id === 'lpStScale') pg.stickerScale = parseFloat(e.target.value);
      else if (e.target.id === 'lpStRot') pg.stickerRot = parseInt(e.target.value, 10) || 0;
      syncInputs(); drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
    } else if (sel.kind === 'xtext') {
      const xt = (pg.extraTexts || []).find(t => t.id === sel.refId);
      if (!xt) return;
      if (e.target.id === 'xtText') xt.text = e.target.value;
      else if (e.target.id === 'xtStyle') xt.fontStyle = e.target.value;
      else if (e.target.id === 'xtColor') xt.color = e.target.value;
      else if (e.target.id === 'xtSize') xt.fontSize = parseFloat(e.target.value);
      else if (e.target.id === 'xtRot') { xt.rot = parseInt(e.target.value, 10) || 0; if ($('#lblXtRot')) $('#lblXtRot').textContent = `${xt.rot}°`; }
      else if (e.target.id === 'xtShadow') xt.shadow = e.target.value;
      drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
      if (e.target.id === 'xtText') {
        const nameEl = document.querySelector(`.layer-row[data-luid="${sel.uid}"] .layer-name`);
        if (nameEl) nameEl.innerHTML = getLayerLabel(pg, sel);
      }
    } else if (sel.kind === 'xsticker') {
      const xs = (pg.extraStickers || []).find(s => s.id === sel.refId);
      if (!xs) return;
      if (e.target.id === 'xsSticker') {
        xs.stickerId = e.target.value;
        if (xs.stickerId === 'custom_png' && !xs.customStickerId && state.customStickers.length) xs.customStickerId = state.customStickers[0].id;
        renderLayerPropBox(); renderLayerPanel(); syncInputs();
      } else if (e.target.id === 'xsCustomSticker') {
        xs.customStickerId = e.target.value;
      } else if (e.target.id === 'xsScale') xs.scale = parseFloat(e.target.value);
      else if (e.target.id === 'xsRot') xs.rot = parseInt(e.target.value, 10) || 0;
      drawPreview(); renderStrip();
      if (isCommit) pushHistory();
      scheduleAutoSave();
    }
  }
  $('#layerPropBox').addEventListener('input', handleLayerPropUpdate);
  $('#layerPropBox').addEventListener('change', handleLayerPropUpdate);

  $('#layerPropBox').addEventListener('click', (e) => {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const layers = E.ensurePageLayers(pg, tpl);

    const maBtn = e.target.closest('[data-malign]');
    if (maBtn) {
      alignSelectedLayers(maBtn.dataset.malign);
      return;
    }
    const mdBtn = e.target.closest('[data-mdist]');
    if (mdBtn) {
      distributeSelectedLayers(mdBtn.dataset.mdist);
      return;
    }
    const msBtn = e.target.closest('[data-mscale]');
    if (msBtn) {
      scaleSelectedLayers(parseFloat(msBtn.dataset.mscale) || 1);
      return;
    }
    const mnBtn = e.target.closest('[data-mnudge]');
    if (mnBtn) {
      const dir = mnBtn.dataset.mnudge;
      const step = 0.02;
      const dx = dir === 'l' ? -step : (dir === 'r' ? step : 0);
      const dy = dir === 'u' ? -step : (dir === 'd' ? step : 0);
      const items = buildGroupMoveItems(pg, tpl, layers);
      if (items.length) {
        applyGroupDelta(pg, items, dx, dy);
        refreshAll();
      }
      return;
    }
    const mActBtn = e.target.closest('[data-mact]');
    if (mActBtn && mActBtn.dataset.mact === 'clearMulti') {
      if (state.multiSelectUids) state.multiSelectUids.clear();
      state.multiSelectMode = false;
      renderLayerPanel();
      renderCtxQuickBar();
      drawPreview();
      return;
    }

    const sel = layers.find(l => l.uid === state.selectedLayerUid);
    if (!sel) return;

    const cAlignBtn = e.target.closest('[data-calign]');
    if (cAlignBtn && !sel.locked) {
      const [axis, mode] = String(cAlignBtn.dataset.calign || '').split(':');
      const ok = axis === 'both'
        ? E.centerCanvasElement(pg, sel.uid, getActivePreset(), canvas._hitBoxes)
        : (axis && mode && E.alignCanvasElement(pg, sel.uid, axis, mode, getActivePreset(), canvas._hitBoxes));
      if (ok) { pushHistory(); refreshAll(); }
      return;
    }

    const nBtn = e.target.closest('[data-nudge]');
    if (nBtn && !sel.locked) {
      const dir = nBtn.dataset.nudge;
      const step = (sel.kind === 'slot' && state.slotDragMode === 'photo') ? 0.08 : 0.02;
      const dx = dir === 'l' ? -step : (dir === 'r' ? step : 0);
      const dy = dir === 'u' ? -step : (dir === 'd' ? step : 0);
      if (sel.kind === 'slot' && pg.slots[sel.idx]) {
        if (state.slotDragMode === 'box') {
          const aSlots = E.getAdaptedSlots(tpl, 1000, 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
          pg.slotBoxes = pg.slotBoxes || {};
          const cur = pg.slotBoxes[sel.idx] || [...(aSlots[sel.idx] || [0.1, 0.1, 0.5, 0.5])];
          pg.slotBoxes[sel.idx] = [Math.max(-1.5, Math.min(2.5, cur[0] + dx)), Math.max(-1.5, Math.min(2.5, cur[1] + dy)), cur[2], cur[3]];
        } else {
          pg.slots[sel.idx].panX = Math.max(-1, Math.min(1, (pg.slots[sel.idx].panX || 0) + dx));
          pg.slots[sel.idx].panY = Math.max(-1, Math.min(1, (pg.slots[sel.idx].panY || 0) + dy));
        }
      } else if (sel.kind === 'text') {
        pg.titleOffsetX = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetX || 0) + dx));
        pg.titleOffsetY = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetY || 0) + dy));
      } else if (sel.kind === 'quote') {
        pg.quoteOffsetX = Math.max(-1.5, Math.min(1.5, (pg.quoteOffsetX != null ? pg.quoteOffsetX : (pg.titleOffsetX || 0)) + dx));
        pg.quoteOffsetY = Math.max(-1.5, Math.min(1.5, (pg.quoteOffsetY != null ? pg.quoteOffsetY : (pg.titleOffsetY || 0)) + dy));
      } else if (sel.kind === 'footer') {
        pg.footerOffsetX = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetX || 0) + dx));
        pg.footerOffsetY = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetY || 0) + dy));
      } else if (sel.kind === 'sticker') {
        pg.stickerX = Math.max(-1.5, Math.min(1.5, (pg.stickerX || 0) + dx));
        pg.stickerY = Math.max(-1.5, Math.min(1.5, (pg.stickerY || 0) + dy));
      } else if (sel.kind === 'xtext') {
        const xt = (pg.extraTexts || []).find(t => t.id === sel.refId);
        if (xt) { xt.x = Math.max(-1.5, Math.min(1.5, (xt.x || 0) + dx)); xt.y = Math.max(-1.5, Math.min(1.5, (xt.y || 0) + dy)); }
      } else if (sel.kind === 'xsticker') {
        const xs = (pg.extraStickers || []).find(s => s.id === sel.refId);
        if (xs) { xs.x = Math.max(-1.5, Math.min(1.5, (xs.x || 0) + dx)); xs.y = Math.max(-1.5, Math.min(1.5, (xs.y || 0) + dy)); }
      }
      refreshAll();
      return;
    }

    const aBtn = e.target.closest('[data-lpact]');
    if (!aBtn) return;
    const act = aBtn.dataset.lpact;
    if (act === 'modePhoto') { state.slotDragMode = 'photo'; renderLayerPanel(); renderCtxQuickBar(); }
    else if (act === 'modeBox') { state.slotDragMode = 'box'; renderLayerPanel(); renderCtxQuickBar(); }
    else if (act === 'resetSlotBox' && pg.slotBoxes) { delete pg.slotBoxes[sel.idx]; pushHistory(); refreshAll(); }
    else if ((act === 'flipObjX' || act === 'flipObjY') && !sel.locked) {
      const isY = act === 'flipObjY';
      if (sel.kind === 'slot' && pg.slots && pg.slots[sel.idx]) { if (isY) pg.slots[sel.idx].flipY = !pg.slots[sel.idx].flipY; else pg.slots[sel.idx].flipX = !pg.slots[sel.idx].flipX; }
      else if (sel.kind === 'text') { if (isY) pg.titleFlipY = !pg.titleFlipY; else pg.titleFlipX = !pg.titleFlipX; }
      else if (sel.kind === 'quote') { if (isY) pg.quoteFlipY = !pg.quoteFlipY; else pg.quoteFlipX = !pg.quoteFlipX; }
      else if (sel.kind === 'sticker') { if (isY) pg.stickerFlipY = !pg.stickerFlipY; else pg.stickerFlipX = !pg.stickerFlipX; }
      else if (sel.kind === 'xtext') { const xt = (pg.extraTexts || []).find(t => t.id === sel.refId); if (xt) { if (isY) xt.flipY = !xt.flipY; else xt.flipX = !xt.flipX; } }
      else if (sel.kind === 'xsticker') { const xs = (pg.extraStickers || []).find(s => s.id === sel.refId); if (xs) { if (isY) xs.flipY = !xs.flipY; else xs.flipX = !xs.flipX; } }
      refreshAll();
    }
    else if (act === 'resetSlotRot' && pg.slots && pg.slots[sel.idx]) { pg.slots[sel.idx].rot = 0; pushHistory(); refreshAll(); }
    else if (act.startsWith('setShadow:') && !sel.locked) {
      const mode = act.split(':')[1] || 'none';
      sel.shadow = (mode === 'soft' || mode === 'strong') ? mode : 'none';
      pushHistory(); refreshAll();
    }
    else if (act.startsWith('rotStep:') && !sel.locked) {
      const step = parseFloat(act.split(':')[1] || '0');
      const wrap = (v) => { let r = ((v + 180) % 360 + 360) % 360 - 180; return r; };
      if (sel.kind === 'slot' && pg.slots && pg.slots[sel.idx]) pg.slots[sel.idx].rot = step === 0 ? 0 : wrap((pg.slots[sel.idx].rot || 0) + step);
      else if (sel.kind === 'sticker') pg.stickerRot = step === 0 ? 0 : wrap((pg.stickerRot || 0) + step);
      else if (sel.kind === 'xtext') { const xt = (pg.extraTexts || []).find(t => t.id === sel.refId); if (xt) xt.rot = step === 0 ? 0 : wrap((xt.rot || 0) + step); }
      else if (sel.kind === 'xsticker') { const xs = (pg.extraStickers || []).find(s => s.id === sel.refId); if (xs) xs.rot = step === 0 ? 0 : wrap((xs.rot || 0) + step); }
      pushHistory(); refreshAll();
    }
    else if (act.startsWith('setRatio:') && sel.kind === 'slot' && !sel.locked) {
      const parts = act.split(':');
      const rw = parseFloat(parts[1]) || 4, rh = parseFloat(parts[2]) || 5;
      const preset = getActivePreset();
      const aSlots = E.getAdaptedSlots(tpl, preset.w, preset.h, (preset && preset.bleedMm) || state.bleedMm || 0);
      pg.slotBoxes = pg.slotBoxes || {};
      const cur = pg.slotBoxes[sel.idx] ? [...pg.slotBoxes[sel.idx]] : [...(aSlots[sel.idx] || [0.1, 0.1, 0.5, 0.5])];
      const cx = cur[0] + cur[2] / 2, cy = cur[1] + cur[3] / 2;
      const pxW = cur[2] * preset.w;
      const newPxH = pxW * (rh / rw);
      const newH = Math.max(0.06, Math.min(2.2, newPxH / preset.h));
      cur[3] = newH;
      cur[0] = Math.max(-1.0, Math.min(2.0, cx - cur[2] / 2));
      cur[1] = Math.max(-1.0, Math.min(2.0, cy - newH / 2));
      pg.slotBoxes[sel.idx] = cur;
      pushHistory(); refreshAll();
    }
    else if (act === 'resetXtRot' && sel.kind === 'xtext') { const xt = (pg.extraTexts || []).find(t => t.id === sel.refId); if (xt) { xt.rot = 0; pushHistory(); refreshAll(); } }
    else if (act === 'dupSlot') { duplicateSlotAt(sel.idx); }
    else if (act === 'pickPhoto') {
      if (window.innerWidth < 1024) document.querySelector('[data-mpane="left"]').click();
      else if (!state.photos.length) $('#photoInput').click();
      else { $('.ws').classList.remove('hide-left'); }
    } else if (act === 'clearSlot' && pg.slots[sel.idx]) {
      pg.slots[sel.idx] = { ...pg.slots[sel.idx], photoId: null, zoom: 1, panX: 0, panY: 0, filter: 'color' };
      refreshAll();
    } else if (act === 'openStyle') {
      openRightTab('style');
    } else if (act === 'dupLayer') {
      if (sel.kind === 'xtext') {
        const xt = (pg.extraTexts || []).find(t => t.id === sel.refId);
        if (xt) {
          const id = 'xt_' + Math.random().toString(36).slice(2, 8);
          pg.extraTexts.push({ ...xt, id, x: Math.min(0.45, (xt.x || 0) + 0.04), y: Math.min(0.45, (xt.y || 0) + 0.04) });
          layers.push({ uid: 'xtext:' + id, kind: 'xtext', refId: id, visible: true, locked: false, opacity: sel.opacity != null ? sel.opacity : 1 });
          state.selectedLayerUid = 'xtext:' + id;
          refreshAll();
        }
      } else if (sel.kind === 'xsticker') {
        const xs = (pg.extraStickers || []).find(s => s.id === sel.refId);
        if (xs) {
          const id = 'xs_' + Math.random().toString(36).slice(2, 8);
          pg.extraStickers.push({ ...xs, id, x: Math.min(0.45, (xs.x || 0) + 0.05), y: Math.min(0.45, (xs.y || 0) + 0.05) });
          layers.push({ uid: 'xsticker:' + id, kind: 'xsticker', refId: id, visible: true, locked: false, opacity: sel.opacity != null ? sel.opacity : 1 });
          state.selectedLayerUid = 'xsticker:' + id;
          refreshAll();
        }
      }
    }
  });

  $('#btnResetTextPos').addEventListener('click', () => {
    const pg = state.pages[state.activePageIdx];
    if (!pg) return;
    pg.titleScale = 1; pg.titleOffsetX = 0; pg.titleOffsetY = 0; pg.titleColor = '';
    pg.titleLineHeight = 1.25; pg.titleLetterSpacing = 0; pg.titleAlign = 'center';
    refreshAll();
  });

  function applySlotAspectRatio(ratioStr, slotIdx = state.activeSlotIdx) {
    const pg = state.pages[state.activePageIdx];
    if (!pg || !pg.slots || !pg.slots[slotIdx]) return;
    const parts = String(ratioStr || '1:1').split(':').map(Number);
    if (parts.length !== 2 || !parts[0] || !parts[1]) return;
    const pr = getActivePreset();
    const W = pr.w || 1080, H = pr.h || 1350;
    const targetNormRatio = (parts[0] / parts[1]) * (H / W);
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const aSlots = E.getAdaptedSlots(tpl, W, H, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
    pg.slotBoxes = pg.slotBoxes || {};
    const cur = pg.slotBoxes[slotIdx] || aSlots[slotIdx] || [0.15, 0.15, 0.5, 0.5];
    const cx = cur[0] + cur[2] / 2, cy = cur[1] + cur[3] / 2;
    const area = Math.max(0.02, cur[2] * cur[3]);
    let nh = Math.sqrt(area / targetNormRatio);
    let nw = nh * targetNormRatio;
    const maxDim = 0.94;
    if (nw > maxDim) { nh *= maxDim / nw; nw = maxDim; }
    if (nh > maxDim) { nw *= maxDim / nh; nh = maxDim; }
    nw = Math.max(0.08, nw);
    nh = Math.max(0.08, nh);
    const nx = Math.max(0.02, Math.min(0.98 - nw, cx - nw / 2));
    const ny = Math.max(0.02, Math.min(0.98 - nh, cy - nh / 2));
    pg.slotBoxes[slotIdx] = [nx, ny, nw, nh];
    pushHistory();
    refreshAll();
  }

  function duplicateSlotAt(slotIdx = state.activeSlotIdx) {
    const pg = state.pages[state.activePageIdx];
    if (!pg || !Array.isArray(pg.slots) || !pg.slots[slotIdx]) return;
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const curCount = typeof pg.slotCount === 'number' ? pg.slotCount : Math.max(tpl && tpl.slots ? tpl.slots.length : 0, pg.slots.length);
    const aSlots = E.getAdaptedSlots(tpl, 1000, 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
    pg.slotBoxes = pg.slotBoxes || {};
    for (let i = 0; i < curCount; i++) {
      if (!pg.slotBoxes[i] && aSlots[i]) pg.slotBoxes[i] = [...aSlots[i]];
    }
    const srcBox = pg.slotBoxes[slotIdx] || aSlots[slotIdx] || [0.2, 0.2, 0.44, 0.44];
    const clone = JSON.parse(JSON.stringify(pg.slots[slotIdx]));
    const newIdx = pg.slots.length;
    pg.slots.push(clone);
    pg.slotCount = pg.slots.length;
    const nw = srcBox[2], nh = srcBox[3];
    pg.slotBoxes[newIdx] = [Math.min(0.98 - nw, srcBox[0] + 0.04), Math.min(0.98 - nh, srcBox[1] + 0.04), nw, nh];
    state.activeSlotIdx = newIdx;
    state.selectedLayerUid = 'slot:' + newIdx;
    state.slotDragMode = 'box';
    pushHistory();
    refreshAll();
  }

  document.addEventListener('click', (e) => {
    const rb = e.target.closest('[data-sratio]');
    if (!rb) return;
    if (rb.closest('#rp_slot') || rb.closest('#layerPropBox')) {
      applySlotAspectRatio(rb.dataset.sratio, state.activeSlotIdx);
    }
  });

  if ($('#slSlotShape')) {
    $('#slSlotShape').addEventListener('change', e => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      if (e.target.value && e.target.value !== 'auto') sl.shape = e.target.value;
      else delete sl.shape;
      pushHistory();
      refreshAll();
    });
  }
  if ($('#rngSlotRot')) {
    $('#rngSlotRot').addEventListener('input', e => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      sl.rot = parseInt(e.target.value, 10) || 0;
      if ($('#lblSlotRot')) $('#lblSlotRot').textContent = sl.rot + '°';
      drawPreview(); renderStrip(); renderLayerPanel();
    });
    $('#rngSlotRot').addEventListener('change', () => { pushHistory(); scheduleAutoSave(); });
  }
  if ($('#btnSlotResetRot')) {
    $('#btnSlotResetRot').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      sl.rot = 0;
      pushHistory();
      refreshAll();
    });
  }
  if ($('#btnSlotFlipX')) {
    $('#btnSlotFlipX').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      sl.flipX = !sl.flipX;
      pushHistory();
      refreshAll();
    });
  }
  if ($('#selSlotShadow')) {
    $('#selSlotShadow').addEventListener('change', e => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      if (e.target.value && e.target.value !== 'none') sl.shadow = e.target.value;
      else delete sl.shadow;
      pushHistory();
      refreshAll();
    });
  }
  if ($('#rngSlotBorderW')) {
    $('#rngSlotBorderW').addEventListener('input', e => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      sl.borderWidth = parseInt(e.target.value, 10) || 0;
      if ($('#lblSlotBorderW')) $('#lblSlotBorderW').textContent = sl.borderWidth + 'px';
      drawPreview(); renderStrip(); renderLayerPanel();
    });
    $('#rngSlotBorderW').addEventListener('change', () => { pushHistory(); scheduleAutoSave(); });
  }
  if ($('#inpSlotBorderC')) {
    $('#inpSlotBorderC').addEventListener('input', e => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      sl.borderColor = e.target.value;
      drawPreview(); renderStrip(); renderLayerPanel();
    });
    $('#inpSlotBorderC').addEventListener('change', () => { pushHistory(); scheduleAutoSave(); });
  }
  if ($('#btnSlotPanoramaSplit')) $('#btnSlotPanoramaSplit').addEventListener('click', applyPanoramaSplit);
  if ($('#btnDupSlot')) {
    $('#btnDupSlot').addEventListener('click', () => duplicateSlotAt(state.activeSlotIdx));
  }

  $('#selSlotFilter').addEventListener('change', e => {
    const pg = state.pages[state.activePageIdx];
    const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
    if (sl) { sl.filter = e.target.value; pushHistory(); refreshAll(); }
  });
  function updateSlotDimReadout(pg, sIdx, sl, ph) {
    const dimEl = $('#lblSlotPhotoDim');
    if (!dimEl || !pg || !sl || !ph) return;
    const pr = getActivePreset();
    const tpl = E.getTemplate(state.mode, pg.tplId);
    const aSlots = E.getAdaptedSlots(tpl, pr.w, pr.h, (pr && pr.bleedMm) || state.bleedMm || 0);
    const rect = (pg.slotBoxes && pg.slotBoxes[sIdx]) || aSlots[sIdx] || [0, 0, 1, 1];
    const z = Math.max(1, Number(sl.zoom) || 1);
    if (pr.mode === 'magazine' && pr.cmW) {
      const inchW = Math.max(0.5, rect[2] * pr.cmW / 2.54);
      const inchH = Math.max(0.5, rect[3] * pr.cmH / 2.54);
      const effDpi = Math.round(Math.min((ph.w || 0) / inchW, (ph.h || 0) / inchH) / z);
      const warn = effDpi < 180;
      dimEl.textContent = `${ph.w || '?'} × ${ph.h || '?'} px · ${effDpi} DPI${warn ? ' (! Low-Res)' : ''}`;
      dimEl.style.color = warn ? 'var(--warn, #f59e0b)' : 'var(--mu)';
    } else {
      const needW = Math.max(320, rect[2] * pr.w);
      const needH = Math.max(320, rect[3] * pr.h);
      const warn = ((ph.w || 0) / z) < needW * 0.7 || ((ph.h || 0) / z) < needH * 0.7;
      dimEl.textContent = `${ph.w || '?'} × ${ph.h || '?'} px${warn ? ' · ! Low-Res' : ' · OK'}`;
      dimEl.style.color = warn ? 'var(--warn, #f59e0b)' : 'var(--mu)';
    }
  }

  function updateCrop(key, val) {
    const pg = state.pages[state.activePageIdx];
    const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
    if (!sl) return;
    sl[key] = Number(val);
    if (key === 'zoom') {
      $('#lblZoom').textContent = `${Number(val).toFixed(2)}×`;
      const ph = sl.photoId ? state.photoMap[sl.photoId] : null;
      if (ph) updateSlotDimReadout(pg, state.activeSlotIdx, sl, ph);
    }
    drawPreview(); renderStrip(); scheduleAutoSave();
  }
  $('#rngZoom').addEventListener('input', e => updateCrop('zoom', e.target.value));
  $('#rngPanX').addEventListener('input', e => updateCrop('panX', e.target.value));
  $('#rngPanY').addEventListener('input', e => updateCrop('panY', e.target.value));
  $('#btnResetCrop').addEventListener('click', () => {
    const sl = state.pages[state.activePageIdx].slots[state.activeSlotIdx];
    if (sl) { sl.zoom = 1; sl.panX = 0; sl.panY = 0; sl.filter = 'color'; refreshAll(); }
  });

  let ioApi = null;
  function scheduleAutoSave() { if (ioApi) ioApi.scheduleAutoSave(); }
  function openExportModal() { if (ioApi) ioApi.openExportModal(); }
  function updateRelinkBanner() { if (ioApi) ioApi.updateRelinkBanner(); }
  function revokePhotoUrls(keepUrls) { if (ioApi) ioApi.revokePhotoUrls(keepUrls); }
  function revokeStickerUrls() {
    for (const s of (state.customStickers || [])) {
      if (s && s.url && String(s.url).startsWith('blob:')) {
        try { URL.revokeObjectURL(s.url); } catch (_) {}
      }
    }
  }

  let presentIdx = 0;
  let exitingPresentToWindow = false;
  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function requestMonitorFullscreen(el) {
    if (!el) return;
    try {
      const fn = el.requestFullscreen || el.webkitRequestFullscreen;
      if (typeof fn === 'function') {
        const res = fn.call(el, { navigationUI: 'hide' });
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (_) {}
  }

  function exitMonitorFullscreen() {
    if (!getFullscreenElement()) return;
    try {
      const fn = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof fn === 'function') {
        const res = fn.call(document);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (_) {}
  }

  function syncPresentFsButton() {
    const btn = $('#btnTogglePresentFs');
    if (!btn) return;
    const isFs = Boolean(getFullscreenElement());
    btn.textContent = isFs ? L('Normal', 'Windowed') : L('Layar Penuh', 'Fullscreen');
  }

  function renderPresentationPage() {
    const ov = $('#presentModal');
    const pc = $('#presentCanvas');
    if (!ov || !pc || !ov.classList.contains('open')) return;
    presentIdx = Math.max(0, Math.min(state.pages.length - 1, presentIdx));
    const preset = getActivePreset();
    const dp = (window.SmartLogDeviceProfiler && window.SmartLogDeviceProfiler.getDeviceProfile)
      ? window.SmartLogDeviceProfiler.getDeviceProfile()
      : { tier: 3 };
    const dpr = Math.min(dp.tier === 1 ? 1.25 : 2, window.devicePixelRatio || 1);
    const vw = ov.clientWidth || window.innerWidth || 1920;
    const vh = ov.clientHeight || window.innerHeight || 1080;
    const presCap = dp.tier === 1 ? 1600 : (dp.tier === 2 ? 2160 : 3840);
    const maxDim = Math.min(presCap, Math.max(1080, Math.round(Math.max(vw, vh) * dpr)));
    const scale = Math.min(maxDim / preset.w, maxDim / preset.h);
    pc.width = Math.max(400, Math.round(preset.w * scale));
    pc.height = Math.max(400, Math.round(preset.h * scale));
    E.renderPageToCanvas(pc, state.pages[presentIdx], {
      preset, themeId: state.themeId, textureId: state.textureId,
      frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
      photoMap: state.photoMap, customStickerMap: state.customStickerMap,
      brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
      pageNum: presentIdx + 1, totalPages: state.pages.length
    });
    if ($('#presentTitle')) $('#presentTitle').textContent = state.brandTitle || 'Smart FG Studio';
    if ($('#presentCounter')) $('#presentCounter').textContent = `${presentIdx + 1} / ${state.pages.length}`;
    if ($('#btnPresPrev')) $('#btnPresPrev').style.opacity = presentIdx > 0 ? '1' : '.32';
    if ($('#btnPresNext')) $('#btnPresNext').style.opacity = presentIdx < state.pages.length - 1 ? '1' : '.32';
    syncPresentFsButton();
  }

  function openPresentationMode(startIdx) {
    const ov = $('#presentModal');
    if (!ov) return;
    presentIdx = Number.isFinite(startIdx) ? startIdx : state.activePageIdx;
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
    requestMonitorFullscreen(ov);
    renderPresentationPage();
    requestAnimationFrame(() => renderPresentationPage());
  }

  function closePresentationMode() {
    const ov = $('#presentModal');
    if (!ov) return;
    if (getFullscreenElement() === ov) exitMonitorFullscreen();
    ov.classList.remove('open');
    ov.setAttribute('aria-hidden', 'true');
  }

  function handlePresentFullscreenChange() {
    const ov = $('#presentModal');
    if (!ov || !ov.classList.contains('open')) return;
    if (!getFullscreenElement()) {
      if (exitingPresentToWindow) {
        exitingPresentToWindow = false;
        renderPresentationPage();
      } else {
        closePresentationMode();
      }
    } else {
      exitingPresentToWindow = false;
      renderPresentationPage();
    }
  }
  document.addEventListener('fullscreenchange', handlePresentFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handlePresentFullscreenChange);
  window.addEventListener('resize', () => {
    const ov = $('#presentModal');
    if (ov && ov.classList.contains('open')) requestAnimationFrame(() => renderPresentationPage());
  });

  if ($('#btnPresentation')) $('#btnPresentation').addEventListener('click', () => openPresentationMode(state.activePageIdx));
  if ($('#btnTogglePresentFs')) $('#btnTogglePresentFs').addEventListener('click', () => {
    const ov = $('#presentModal');
    if (!ov) return;
    if (getFullscreenElement()) {
      exitingPresentToWindow = true;
      exitMonitorFullscreen();
    } else requestMonitorFullscreen(ov);
  });
  if ($('#btnClosePresent')) $('#btnClosePresent').addEventListener('click', closePresentationMode);

  // History popover wiring
  if ($('#btnHistory')) $('#btnHistory').addEventListener('click', (e) => { e.stopPropagation(); toggleHistoryPopover(); });
  if ($('#btnCloseHistory')) $('#btnCloseHistory').addEventListener('click', () => toggleHistoryPopover(false));
  if ($('#btnHistUndo')) $('#btnHistUndo').addEventListener('click', () => { if ($('#btnUndo') && !$('#btnUndo').disabled) $('#btnUndo').click(); });
  if ($('#btnHistRedo')) $('#btnHistRedo').addEventListener('click', () => { if ($('#btnRedo') && !$('#btnRedo').disabled) $('#btnRedo').click(); });
  if ($('#btnHistClear')) $('#btnHistClear').addEventListener('click', () => {
    if (!hist.stack.length) return;
    const curSnap = hist.stack[hist.idx] || hist.stack[hist.stack.length - 1];
    hist.stack = [curSnap];
    hist.labels = [L('Status Saat Ini', 'Current Snapshot')];
    hist.idx = 0;
    updateUndoUI();
    renderHistoryList();
  });
  document.addEventListener('click', (e) => {
    const pop = $('#historyPopover');
    if (pop && pop.classList.contains('open') && !pop.contains(e.target) && e.target !== $('#btnHistory')) {
      toggleHistoryPopover(false);
    }
  });

  // Seamless Panoramic Strip Preview (Carousel / Multi-Page)
  function renderStripPreviewModal() {
    const track = $('#stripTrack');
    if (!track) return;
    const preset = getActivePreset();
    const targetH = window.innerWidth < 768 ? 360 : 520;
    const ratio = preset.w / Math.max(1, preset.h);
    const tileW = Math.round(targetH * ratio);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const cw = Math.round(tileW * dpr);
    const ch = Math.round(targetH * dpr);
    const titleEl = $('#stripModalTitle');
    const subEl = $('#stripModalSub');
    const seamsLbl = $('#lblStripSeams');
    if (titleEl) titleEl.textContent = state.mode === 'carousel'
      ? L('Pratinjau Strip Panoramik Carousel', 'Carousel Seamless Strip Preview')
      : L('Pratinjau Bentang Halaman Berurutan', 'Sequential Spread Strip Preview');
    if (subEl) subEl.textContent = L(
      'Periksa sambungan antar-slide tanpa celah. Klik slide untuk langsung mengedit.',
      'Check edge-to-edge continuity across slides. Click any slide to jump and edit.'
    );
    if (seamsLbl) seamsLbl.textContent = L('Garis Batas Slide', 'Slide Seam Lines');
    track.classList.toggle('show-seams', $('#chkStripSeams') ? $('#chkStripSeams').checked : true);
    track.innerHTML = state.pages.map((pg, i) =>
      `<button type="button" class="strip-slide" data-spg="${i}" title="${L('Loncat ke halaman', 'Jump to page')} ${i + 1}">` +
      `<canvas width="${cw}" height="${ch}"></canvas>` +
      `<span class="strip-slide-lbl">${state.mode === 'carousel' ? 'Slide' : 'Spread'} ${i + 1}</span>` +
      `</button>`
    ).join('');
    track.querySelectorAll('.strip-slide canvas').forEach((tc, i) => {
      E.renderPageToCanvas(tc, state.pages[i], {
        preset, themeId: state.themeId, textureId: state.textureId,
        frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
        photoMap: state.photoMap, customStickerMap: state.customStickerMap,
        brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
        pageNum: i + 1, totalPages: state.pages.length
      });
    });
    track.querySelectorAll('[data-spg]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activePageIdx = Number(btn.dataset.spg);
        closeStripPreviewModal();
        refreshAll(true);
      });
    });
  }
  function openStripPreviewModal() {
    const ov = $('#stripPreviewModal');
    if (!ov) return;
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
    renderStripPreviewModal();
  }
  function closeStripPreviewModal() {
    const ov = $('#stripPreviewModal');
    if (!ov) return;
    ov.classList.remove('open');
    ov.setAttribute('aria-hidden', 'true');
  }
  if ($('#btnStripPreview')) $('#btnStripPreview').addEventListener('click', openStripPreviewModal);
  // v5.2.2 Mobile More Actions Menu
  if ($('#btnStageMore') && $('#stageMorePop')) {
    const mp = $('#stageMorePop');
    $('#btnStageMore').addEventListener('click', e => {
      e.stopPropagation();
      const open = mp.classList.toggle('open');
      mp.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
    mp.addEventListener('click', e => {
      const b = e.target.closest('[data-more-target]');
      if (!b) return;
      const target = document.getElementById(b.dataset.moreTarget);
      mp.classList.remove('open');
      mp.setAttribute('aria-hidden', 'true');
      if (target) target.click();
    });
    document.addEventListener('click', e => {
      if (mp.classList.contains('open') && !mp.contains(e.target) && !$('#btnStageMore').contains(e.target)) {
        mp.classList.remove('open');
        mp.setAttribute('aria-hidden', 'true');
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mp.classList.contains('open')) {
        mp.classList.remove('open');
        mp.setAttribute('aria-hidden', 'true');
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && mp.classList.contains('open')) {
        mp.classList.remove('open');
        mp.setAttribute('aria-hidden', 'true');
      }
      if (uiApi && typeof uiApi.syncAllSlidingPills === 'function') uiApi.syncAllSlidingPills();
    });
  }

  if ($('#btnCloseStrip')) $('#btnCloseStrip').addEventListener('click', closeStripPreviewModal);
  if ($('#chkStripSeams')) $('#chkStripSeams').addEventListener('change', (e) => {
    const track = $('#stripTrack');
    if (track) track.classList.toggle('show-seams', !!e.target.checked);
  });
  if ($('#btnPresPrev')) $('#btnPresPrev').addEventListener('click', () => {
    if (presentIdx > 0) { presentIdx--; renderPresentationPage(); }
  });
  if ($('#btnPresNext')) $('#btnPresNext').addEventListener('click', () => {
    if (presentIdx < state.pages.length - 1) { presentIdx++; renderPresentationPage(); }
  });
  if ($('#presentStage')) {
    let swipeX = null;
    $('#presentStage').addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      swipeX = e.clientX;
    });
    $('#presentStage').addEventListener('pointerup', (e) => {
      if (swipeX == null) return;
      const dx = e.clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) < 42) return;
      if (dx < 0 && presentIdx < state.pages.length - 1) { presentIdx++; renderPresentationPage(); }
      else if (dx > 0 && presentIdx > 0) { presentIdx--; renderPresentationPage(); }
    });
  }

  $('#selMomentType').addEventListener('change', (e) => {
    state.momentType = e.target.value;
    scheduleAutoSave();
  });
  $('#inpLocation').addEventListener('input', (e) => {
    state.location = e.target.value;
    scheduleAutoSave();
  });

  let isHydrating = true;

  // Custom Tray Sort Dropdown
  if ($('#btnTraySort')) {
    $('#btnTraySort').addEventListener('click', (e) => {
      e.stopPropagation();
      const wrap = $('#traySortWrap');
      const open = wrap.classList.toggle('open');
      $('#btnTraySort').setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $('#traySortMenu').addEventListener('click', (e) => {
      const opt = e.target.closest('[data-sortval]');
      if (!opt) return;
      const val = opt.dataset.sortval;
      state.traySort = val;
      if ($('#selTraySort')) $('#selTraySort').value = val;
      if ($('#lblTraySort')) $('#lblTraySort').textContent = opt.textContent;
      document.querySelectorAll('#traySortMenu .c-sel-opt').forEach(b => b.classList.toggle('act', b === opt));
      $('#traySortWrap').classList.remove('open');
      $('#btnTraySort').setAttribute('aria-expanded', 'false');
      renderTray();
    });
  }
  function closeAllCustomSelects() {
    document.querySelectorAll('.c-sel.open').forEach(w => {
      w.classList.remove('open');
      const b = w.querySelector('.c-sel-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('click', closeAllCustomSelects);
  window.addEventListener('scroll', (e) => {
    if (e.target && e.target.closest && e.target.closest('.c-sel-menu')) return;
    if (document.querySelector('.c-sel.open')) closeAllCustomSelects();
  }, { capture: true, passive: true });
  window.addEventListener('resize', closeAllCustomSelects, { passive: true });

  // Copy Page Style (Next Page / All Pages)
  function copyActivePageStyle(targets) {
    const srcPg = state.pages[state.activePageIdx];
    if (!srcPg || !targets.length) return;
    targets.forEach(pg => {
      pg.bgColor = srcPg.bgColor || '';
      pg.textureId = srcPg.textureId || state.textureId;
      pg.frameId = srcPg.frameId || state.frameId;
      pg.titleFont = srcPg.titleFont || '';
      pg.titleColor = srcPg.titleColor || '';
      pg.titleScale = srcPg.titleScale || 1;
      pg.titleLineHeight = srcPg.titleLineHeight || 1.25;
      pg.titleLetterSpacing = srcPg.titleLetterSpacing || 0;
      pg.quoteColor = srcPg.quoteColor || '';
      pg.quoteScale = srcPg.quoteScale || 1;
      pg.footerColor = srcPg.footerColor || '';
      pg.footerScale = srcPg.footerScale || 1;
    });
    refreshAll();
  }
  if ($('#btnCopyStyleNext')) {
    $('#btnCopyStyleNext').addEventListener('click', () => {
      const nextPg = state.pages[state.activePageIdx + 1];
      if (!nextPg) return;
      copyActivePageStyle([nextPg]);
    });
  }
  if ($('#btnCopyStyleAll')) {
    $('#btnCopyStyleAll').addEventListener('click', () => {
      copyActivePageStyle(state.pages.filter((_, i) => i !== state.activePageIdx));
    });
  }

  // Multi-Draft Manager (up to 20 projects)
  async function refreshDraftCount() {
    if (!DB || typeof DB.listDrafts !== 'function') return;
    try {
      const drafts = await DB.listDrafts();
      if ($('#draftCnt')) $('#draftCnt').textContent = drafts.length;
      return drafts;
    } catch (e) { return []; }
  }
  async function refreshDraftStorageBadge() {
    const badge = $('#draftStorageBadge');
    if (!badge || !DB || !DB.getStorageStats) return;
    try {
      const st = await DB.getStorageStats();
      badge.textContent = `${L('Penyimpanan Lokal', 'Local Storage')}: ${st.totalMB} MB`;
    } catch (e) {}
  }

  async function renderDraftModal() {
    const body = $('#draftListBody');
    if (!body || !DB) return;
    refreshDraftStorageBadge();
    const drafts = await refreshDraftCount();
    if (!drafts.length) {
      body.innerHTML = `<div class="draft-card" style="justify-content:center;color:var(--mu)">${L('Belum ada draf tersimpan. Klik "+ Simpan Draf Saat Ini" untuk menyimpan proyek ini.', 'No saved drafts yet. Click "+ Save Current Draft" to store this project.')}</div>`;
      return;
    }
    body.innerHTML = drafts.map(d => {
      const dt = d.updatedAt ? new Date(d.updatedAt).toLocaleString(EN ? 'en-US' : 'id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '';
      const modeLbl = d.mode === 'magazine' ? 'Magazine' : 'Carousel';
      return `<div class="draft-card">
        <div>
          <div style="font-weight:700;font-size:13px">${(d.draftName || 'Draft').replace(/</g, '&lt;')}</div>
          <div style="font-size:11px;color:var(--mu)">${modeLbl} · ${(d.pages || []).length} ${L('Hal','Pages')} · ${d.photoCount || 0} ${L('Foto','Photos')} · ${dt}</div>
        </div>
        <div style="display:flex;gap:6px">
          <button type="button" class="btn sm pr" data-dload="${d.id}">${L('Muat','Load')}</button>
          <button type="button" class="btn sm" data-ddel="${d.id}">${L('Hapus','Delete')}</button>
        </div>
      </div>`;
    }).join('');
  }
  if ($('#btnDrafts')) {
    $('#btnDrafts').addEventListener('click', async () => {
      $('#draftModal').classList.add('open');
      await renderDraftModal();
    });
  }
  if ($('#btnCloseDrafts')) {
    $('#btnCloseDrafts').addEventListener('click', () => $('#draftModal').classList.remove('open'));
  }
  if ($('#btnPruneOrphanMedia')) {
    $('#btnPruneOrphanMedia').addEventListener('click', async () => {
      if (!DB || !DB.pruneOrphanMedia) return;
      const btn = $('#btnPruneOrphanMedia');
      btn.disabled = true;
      try {
        const res = await DB.pruneOrphanMedia();
        await refreshDraftStorageBadge();
        const totalDel = (res.deletedPointers || 0) + (res.deletedBlobs || 0);
        const freedMB = ((res.freedBytes || 0) / (1024 * 1024)).toFixed(2);
        showToast(totalDel > 0
          ? L(`Berhasil membersihkan ${totalDel} sisa media yatim (${freedMB} MB dibebaskan). Foto aktif tetap aman.`, `Cleaned ${totalDel} orphan media record(s) (${freedMB} MB freed). Active photos remain intact.`)
          : L('Tidak ada sisa media yatim. Penyimpanan sudah bersih.', 'No orphan media found. Storage is already clean.'));
      } catch (e) {
        showToast(L('Gagal membersihkan sisa media.', 'Failed to clean orphan media.'));
      } finally {
        btn.disabled = false;
      }
    });
  }
  if ($('#draftListBody')) {
    $('#draftListBody').addEventListener('click', async (e) => {
      const loadBtn = e.target.closest('[data-dload]');
      const delBtn = e.target.closest('[data-ddel]');
      if (delBtn && DB) {
        await DB.deleteDraft(delBtn.dataset.ddel);
        await renderDraftModal();
        return;
      }
      if (loadBtn && DB) {
        const draft = await DB.loadDraftToActive(loadBtn.dataset.dload);
        if (!draft) return;
        revokePhotoUrls();
        revokeStickerUrls();
        state.photos = []; state.photoMap = {};
        state.customStickers = []; state.customStickerMap = {};
        const media = await DB.loadAllMedia('active');
        let seq = 0;
        for (const m of media) {
          if (!m.blob) continue;
          const loaded = await hydrateMediaItem(m, ++seq);
          if (m.kind === 'sticker') { state.customStickers.push(loaded); state.customStickerMap[m.id] = loaded; }
          else { state.photos.push(loaded); state.photoMap[m.id] = loaded; }
        }
        state.mode = draft.mode || 'carousel';
        state.presetId = draft.presetId || state.presetId;
        state.magBasis = draft.magBasis || 'closed';
        state.bleedMm = draft.bleedMm != null ? draft.bleedMm : 3;
        state.themeId = draft.themeId || 'velvet';
        state.textureId = draft.textureId || 'velvet';
        state.frameId = draft.frameId || 'stamp';
        state.fontId = draft.fontId || 'editorial';
        if (draft.fontMix && typeof draft.fontMix === 'object') state.fontMix = Object.assign({ enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' }, draft.fontMix);
        state.seriesId = draft.seriesId || 'velvet_editorial';
        state.momentType = draft.momentType || 'wedding';
        state.location = draft.location || '';
        state.brandTitle = draft.brandTitle || state.brandTitle;
        if (draft.exportDpi === 150 || draft.exportDpi === 300) state.exportDpi = draft.exportDpi;
        state.splitSpread = !!draft.splitSpread;
        state.cropMarks = !!draft.cropMarks;
        state.pages = Array.isArray(draft.pages) && draft.pages.length ? draft.pages : state.pages;
        state.activePageIdx = Math.min(draft.activePageIdx || 0, state.pages.length - 1);
        state.activeSlotIdx = 0;
        syncModePill();
        syncSelectOptions();
        refreshAll();
        $('#draftModal').classList.remove('open');
      }
    });
  }

  if ($('#btnSlotPickPhoto')) {
    $('#btnSlotPickPhoto').addEventListener('click', () => {
      const idx = state.activeSlotIdx || 0;
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = async () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        await addPhotoFiles([f], idx);
      };
      inp.click();
    });
  }
  if ($('#btnSlotClearPhoto')) {
    $('#btnSlotClearPhoto').addEventListener('click', () => {
      const pg = state.pages[state.activePageIdx];
      const sl = pg && pg.slots && pg.slots[state.activeSlotIdx];
      if (!sl) return;
      sl.photoId = null; sl.zoom = 1; sl.panX = 0; sl.panY = 0;
      refreshAll();
    });
  }

  $('#btnResetProject').addEventListener('click', () => {
    if ($('#resetModal')) $('#resetModal').classList.add('open');
  });
  if ($('#btnCloseResetModal')) $('#btnCloseResetModal').addEventListener('click', () => $('#resetModal').classList.remove('open'));
  if ($('#btnResetKeepTheme')) {
    $('#btnResetKeepTheme').addEventListener('click', async () => {
      $('#resetModal').classList.remove('open');
      state.pages = [createBlankPage(state.mode)];
      state.activePageIdx = 0; state.activeSlotIdx = 0;
      state.selectedLayerUid = 'slot:0';
      state.activeOrnamentUid = 'sticker';
      refreshAll();
    });
  }
  if ($('#btnResetZeroAll')) {
    $('#btnResetZeroAll').addEventListener('click', async () => {
      $('#resetModal').classList.remove('open');
      if (DB) await DB.clearProject().catch(() => {});
      if (typeof revokePhotoUrls === 'function') revokePhotoUrls();
      revokeStickerUrls();
      state.photos = []; state.photoMap = {};
      state.customStickers = []; state.customStickerMap = {};
      state.location = '';
      state.pages = [createBlankPage(state.mode)];
      state.activePageIdx = 0; state.activeSlotIdx = 0;
      state.selectedLayerUid = 'slot:0';
      state.activeOrnamentUid = 'sticker';
      const lbl = $('#saveStatus');
      if (lbl) lbl.textContent = '';
      refreshAll();
    });
  }

  async function hydrateMediaItem(m, fallbackSeq = 0) {
    const url = URL.createObjectURL(m.blob);
    const img = new Image();
    await new Promise(res => { img.onload = res; img.onerror = res; img.src = url; });
    return {
      id: m.id,
      name: m.name,
      url,
      img,
      w: m.w || img.naturalWidth || 1000,
      h: m.h || img.naturalHeight || 1000,
      exifTs: Number(m.exifTs) || 0,
      uploadSeq: Number(m.uploadSeq) || fallbackSeq || 0,
      faceBoxes: Array.isArray(m.faceBoxes) ? m.faceBoxes : [],
      primaryFaceBox: m.primaryFaceBox || null
    };
  }

  async function bootStudio() {
    if (DB && DB.loadProjectState) {
      try {
        if (!localStorage.getItem(PRESET_LIB_LS_KEY)) {
          const dbLib = await DB.loadProjectState('preset_library');
          if (dbLib && (dbLib.templates || dbLib.seriesPresets) && E.applyPresetLibrary) {
            E.applyPresetLibrary(dbLib);
            try { localStorage.setItem(PRESET_LIB_LS_KEY, JSON.stringify(dbLib)); } catch (e) {}
            renderSeriesList();
            renderTemplates();
          }
        }
      } catch (e) {}
    }
    if (DB && DB.loadCustomFonts) {
      try {
        const cFonts = await DB.loadCustomFonts();
        let loadedCustomCount = 0;
        for (const cf of (cFonts || [])) {
          if (cf && cf.buffer) {
            const ok = await registerAndSaveCustomFont(cf.id, cf.name, cf.family, cf.buffer, cf.source || 'file', true).catch(() => false);
            if (ok) loadedCustomCount++;
          }
        }
        if (loadedCustomCount > 0) {
          try { await document.fonts.ready; } catch (e) {}
          renderVisualPickers();
        }
      } catch (e) {}
    }
    syncSelectOptions();
    if (DB) {
      try {
        const handoff = await DB.consumeSortirHandoff();
        if (handoff && Array.isArray(handoff.items) && handoff.items.length) {
          await DB.clearProject().catch(() => {});
          let handoffSeq = 0;
          for (const hItem of handoff.items) {
            if (!hItem.blob) continue;
            const id = 'ph_' + Math.random().toString(36).slice(2, 9);
            const uploadSeq = ++handoffSeq;
            const exifTs = Number(hItem.exifTs) || (await readExifTimestamp(hItem.blob));
            const faceBoxes = Array.isArray(hItem.faceBoxes) ? hItem.faceBoxes : [];
            const primaryFaceBox = hItem.primaryFaceBox || (faceBoxes[0] || null);
            const loaded = await hydrateMediaItem({ id, name: hItem.name || 'photo.jpg', blob: hItem.blob, exifTs, uploadSeq, faceBoxes, primaryFaceBox }, uploadSeq);
            state.photos.push(loaded);
            state.photoMap[id] = loaded;
            await DB.saveMediaItem({ id, kind: 'photo', name: loaded.name, w: loaded.w, h: loaded.h, exifTs, uploadSeq, faceBoxes, primaryFaceBox, blob: hItem.blob }).catch(() => {});
          }
          if (handoff.projectName) state.brandTitle = slBrand.title || 'SMART FG STUDIO';
          const sp = E.SERIES_PRESETS.find(x => x.id === state.seriesId) || E.SERIES_PRESETS[0];
          state.pages = E.autoArrangePages(
            state.photos, state.mode, null,
            handoff.projectName || L('Momen Spesial','Special Moments'),
            slBrand.sub || '12.12.26', sp,
            { presetId: state.presetId, magBasis: state.magBasis, bleedMm: state.bleedMm, autoPageCount: true, momentType: state.momentType, location: state.location, brandTitle: state.brandTitle }
          );
          const lbl = $('#saveStatus');
          if (lbl) lbl.textContent = L(`${state.photos.length} foto dari Sortir Foto`, `${state.photos.length} photos from Sortir`);
          try {
            const u = new URL(window.location.href);
            if (u.searchParams.has('from')) {
              u.searchParams.delete('from');
              window.history.replaceState({}, '', u.pathname + (u.search ? u.search : '') + u.hash);
            }
          } catch (_) {}
          window._handoffLoaded = true;
        } else {
          let preferredMode = state.mode;
          try {
            const rawCoreBoot = localStorage.getItem('smartlog_v2_state') || '';
            if (rawCoreBoot) {
              const cc = (JSON.parse(rawCoreBoot) || {}).cfg || {};
              if (cc.studioDefaultMode === 'carousel' || cc.studioDefaultMode === 'magazine') preferredMode = cc.studioDefaultMode;
              if (cc.studioDefaultDpi === 150 || cc.studioDefaultDpi === 300) state.exportDpi = cc.studioDefaultDpi;
              if (cc.studioDefaultBleedMm != null && isFinite(+cc.studioDefaultBleedMm)) state.bleedMm = +cc.studioDefaultBleedMm;
              if (cc.studioDefaultFooter && String(cc.studioDefaultFooter).trim()) state.brandTitle = String(cc.studioDefaultFooter).trim();
            }
            const sm = sessionStorage.getItem('sl_studio_active_mode');
            if (sm === 'carousel' || sm === 'magazine') preferredMode = sm;
          } catch (_) {}
          const preferredKey = preferredMode === 'magazine' ? 'active_magazine' : 'active_carousel';
          const [savedMode, savedLegacy, media] = await Promise.all([
            DB.loadProjectState(preferredKey),
            DB.loadProjectState('active'),
            DB.loadAllMedia()
          ]);
          const saved = (savedMode && Array.isArray(savedMode.pages) && savedMode.pages.length) ? savedMode : savedLegacy;
          if (media && media.length) {
            let mediaSeq = 0;
            for (const m of media) {
              if (!m.blob) continue;
              const loaded = await hydrateMediaItem(m, ++mediaSeq);
              if (m.kind === 'sticker') {
                state.customStickers.push(loaded);
                state.customStickerMap[m.id] = loaded;
              } else {
                state.photos.push(loaded);
                state.photoMap[m.id] = loaded;
              }
            }
          }
          if (saved && Array.isArray(saved.pages) && saved.pages.length) {
            state.mode = saved.mode || state.mode;
            state.presetId = saved.presetId || state.presetId;
            state.magBasis = saved.magBasis || state.magBasis;
            state.bleedMm = saved.bleedMm != null ? saved.bleedMm : state.bleedMm;
            state.themeId = saved.themeId || state.themeId;
            if (saved.exportDpi === 150 || saved.exportDpi === 300) state.exportDpi = saved.exportDpi;
            if (typeof saved.splitSpread === 'boolean') state.splitSpread = saved.splitSpread;
            if (typeof saved.cropMarks === 'boolean') state.cropMarks = saved.cropMarks;
            state.textureId = saved.textureId || state.textureId;
            state.frameId = saved.frameId || state.frameId;
            state.fontId = saved.fontId || state.fontId;
            if (saved.fontMix && typeof saved.fontMix === 'object') state.fontMix = Object.assign({ enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' }, saved.fontMix);
            state.seriesId = saved.seriesId || state.seriesId;
            state.momentType = saved.momentType || state.momentType;
            state.location = saved.location || '';
            state.brandTitle = saved.brandTitle || state.brandTitle;
            state.pages = saved.pages;
            state.activePageIdx = Math.min(saved.activePageIdx || 0, state.pages.length - 1);
            syncModePill();
            syncSelectOptions();
            const lbl = $('#saveStatus');
            if (lbl) lbl.textContent = L('Dipulihkan otomatis', 'Restored');
          }
        }
      } catch (err) {}
    }
    isHydrating = false;
    if (window._handoffLoaded) { delete window._handoffLoaded; scheduleAutoSave(); }
    refreshDraftCount();
    refreshAll();
  }

  function applyLanguage() {
    document.documentElement.lang = EN ? 'en' : 'id';
    const baseBrand = (slBrand && (slBrand.tabTitle || slBrand.title)) ? (slBrand.tabTitle || slBrand.title).trim() : 'Smart FG Studio';
    const isDefaultStudio = /^smart\s*log\s*studio$/i.test(baseBrand);
    document.title = isDefaultStudio
      ? (EN ? 'Smart FG Studio — Carousel & Print Magazine' : 'Smart FG Studio — Carousel & Majalah Cetak')
      : `${baseBrand} — Studio`;
    const backLabel = (slBrand && slBrand.backTitle && slBrand.backTitle.trim()) ? slBrand.backTitle.trim() : 'Smart FG';
    setBtnIco('#backBtn', 'back', backLabel);
    setBtnIco('#btnUndo', 'undo', '');
    setBtnIco('#btnRedo', 'redo', '');
    setBtnIco('#btnZoomOut', 'minus', '', 13);
    setBtnIco('#btnZoomIn', 'plus', '', 13);
    setBtnIco('#btnMovePrev', 'chevL', '');
    setBtnIco('#btnMoveNext', 'chevR', '');
    setBtnIco('#btnDupPage', 'copy', '');
    setBtnIco('#btnToggleLeft', 'panelL', L('Foto', 'Photos'));
    setBtnIco('#btnToggleRight', 'panelR', L('Desain', 'Design'), 14, true);
    document.querySelectorAll('.wf-sep').forEach(el => { el.innerHTML = ic('arrowR', 12); });
    const bgIco = $('#bgLayerIco');
    if (bgIco) bgIco.innerHTML = ic('palette', 13);
    const gmBtn = $('#btnGridOverview');
    if (gmBtn) gmBtn.innerHTML = `${ic('grid', 13)}${L('Semua', 'All')} (<span id="wfPageCnt">${state.pages.length}</span>)`;
    setBtnIco('#btnCloseGrid', 'close', L('Tutup (Esc)', 'Close (Esc)'));
    if ($('#gridModalTitle')) $('#gridModalTitle').textContent = L('Semua Halaman', 'All Pages');
    if ($('#gridModalHint')) $('#gridModalHint').textContent = L('Klik untuk lompat · Seret untuk urutkan', 'Click to jump · Drag to reorder');
    if ($('#modeCarousel')) $('#modeCarousel').textContent = 'Carousel';
    if ($('#modeMagazine')) $('#modeMagazine').textContent = 'Magazine';
    requestAnimationFrame(syncModePill);
    if ($('#btnResetProject')) $('#btnResetProject').textContent = L('Reset', 'Reset');
    setBtnIco('#btnAutoArrange', 'sparkles', L('Susun Otomatis', 'Auto Arrange'));
    if (typeof applyRefClonerLanguage === 'function') applyRefClonerLanguage();
    if ($('#btnOpenExportModal')) $('#btnOpenExportModal').title = L('Pengaturan & Ekspor Proyek', 'Project Settings & Export');
    if ($('#btnUndo')) $('#btnUndo').title = L('Urungkan (Ctrl+Z)', 'Undo (Ctrl+Z)');
    if ($('#btnRedo')) $('#btnRedo').title = L('Ulangi (Ctrl+Y)', 'Redo (Ctrl+Y)');
    if ($('#btnZoomOut')) $('#btnZoomOut').title = L('Perkecil', 'Zoom Out');
    if ($('#btnZoomFit')) $('#btnZoomFit').title = L('Pas Layar', 'Fit to Screen');
    if ($('#btnZoomIn')) $('#btnZoomIn').title = L('Perbesar', 'Zoom In');
    if ($('#btnMovePrev')) $('#btnMovePrev').title = L('Geser ke kiri', 'Move Left');
    if ($('#btnMoveNext')) $('#btnMoveNext').title = L('Geser ke kanan', 'Move Right');
    if ($('#btnDupPage')) $('#btnDupPage').title = L('Duplikat Halaman', 'Duplicate Page');
    if ($('#btnNextTpl')) $('#btnNextTpl').title = L('Coba tata letak berikutnya', 'Try Next Layout');
    if ($('#btnGridOverview')) $('#btnGridOverview').title = L('Semua Halaman (G)', 'All Pages (G)');
    if ($('#btnResetProject')) $('#btnResetProject').title = L('Mulai proyek baru (draf tersimpan tetap aman)', 'Start new project (saved drafts stay safe)');
    if ($('#btnDrafts')) $('#btnDrafts').title = L('Kelola hingga 20 draf proyek', 'Manage up to 20 project drafts');
    const emDpi = $('#expModalDpi');
    if (emDpi && emDpi.options.length >= 3) {
      emDpi.options[0].textContent = L('150 DPI — Draft WA (Cepat & Ringan)', '150 DPI — Fast Draft (Lightweight)');
      emDpi.options[1].textContent = L('300 DPI — Cetak Lab (Standar Percetakan)', '300 DPI — Print Lab (Standard)');
      emDpi.options[2].textContent = L('Custom DPI (72–600)', 'Custom DPI (72–600)');
    }
    const emFmt = $('#expModalFormat');
    if (emFmt && emFmt.options.length) {
      const fmtLabels = {
        jpg: L('JPG Halaman Aktif', 'Active Page JPG'),
        png: L('PNG Halaman Aktif (Lossless)', 'Active Page PNG (Lossless)'),
        webp: L('WEBP Halaman Aktif (Ringan & Tajam)', 'Active Page WEBP (Compact & Sharp)'),
        zip: L('ZIP Semua Halaman', 'All Pages ZIP'),
        pdf: L('PDF Multi-Halaman', 'Multi-Page PDF'),
        psd: L('PSD Berlapis (Photoshop / Affinity)', 'Layered PSD (Photoshop / Affinity)')
      };
      Array.from(emFmt.options).forEach(opt => {
        if (fmtLabels[opt.value]) opt.textContent = fmtLabels[opt.value];
      });
    }
    const selSp = $('#selSpinePaper');
    if (selSp && selSp.options.length) {
      const spLabels = {
        art150: L('Art Paper 150gsm (Softcover)', 'Art Paper 150gsm (Softcover)'),
        matte190: L('Matte Paper 190gsm', 'Matte Paper 190gsm'),
        ivory230: L('Ivory 230gsm', 'Ivory 230gsm'),
        hardcover: L('Hardcover Lay-Flat (Board)', 'Hardcover Lay-Flat (Board)'),
        custom: L('Custom (mm/lembar lab cetak)', 'Custom (print lab mm/sheet)')
      };
      Array.from(selSp.options).forEach(opt => {
        if (spLabels[opt.value]) opt.textContent = spLabels[opt.value];
      });
    }
    const selCt = $('#selCaptionTone');
    if (selCt && selCt.options.length) {
      const ctLabels = {
        warm: L('Editorial Hangat', 'Warm Editorial'),
        minimal: L('Singkat & Elegan', 'Short & Minimal'),
        cta: L('Promo / Booking CTA', 'Promo / Booking CTA')
      };
      Array.from(selCt.options).forEach(opt => {
        if (ctLabels[opt.value]) opt.textContent = ctLabels[opt.value];
      });
    }
    setBtnIco('#btnAddPhotos', 'plus', L('Pilih Foto dari Perangkat', 'Add Photos from Device'));
    setBtnIco('#btnSwapMode', 'swap', ''); $('#btnSwapMode').title = L('Tukar posisi foto antar slot', 'Swap photos between slots');
    setBtnIco('#btnNextTpl', 'refresh', ''); $('#btnNextTpl').title = L('Coba tata letak berikutnya', 'Try next layout');
    setBtnIco('#btnStripPreview', 'strip', ''); if ($('#btnStripPreview')) { $('#btnStripPreview').title = L('Pratinjau Strip Panoramik', 'Panoramic strip preview'); $('#btnStripPreview').setAttribute('aria-label', L('Pratinjau Strip', 'Panoramic Strip')); }
    setBtnIco('#btnPresentation', 'play', ''); if ($('#btnPresentation')) { $('#btnPresentation').title = L('Mode Presentasi Layar Penuh', 'Fullscreen presentation'); $('#btnPresentation').setAttribute('aria-label', L('Presentasi', 'Presentation Mode')); }
    setBtnIco('#btnAddPage', 'plus', ''); if ($('#btnAddPage')) { $('#btnAddPage').title = L('Tambah Halaman Baru', 'Add new page'); $('#btnAddPage').setAttribute('aria-label', L('Tambah Halaman', 'Add Page')); }
    setBtnIco('#btnDelPage', 'trash', ''); if ($('#btnDelPage')) { $('#btnDelPage').title = L('Hapus Halaman Aktif', 'Delete active page'); $('#btnDelPage').setAttribute('aria-label', L('Hapus Halaman', 'Delete Page')); }
    if ($('#btnStageMore')) { $('#btnStageMore').innerHTML = ic('more', 16); $('#btnStageMore').title = L('Aksi Lainnya', 'More Actions'); $('#btnStageMore').setAttribute('aria-label', L('Aksi Lainnya', 'More Actions')); }
    const moreLabels = {
      btnMovePrev: L('Geser Kiri', 'Move Left'),
      btnMoveNext: L('Geser Kanan', 'Move Right'),
      btnSwapMode: L('Tukar Slot', 'Swap Slots'),
      btnStripPreview: L('Pratinjau Strip', 'Strip Preview'),
      btnPresentation: L('Presentasi', 'Present'),
      btnDupPage: L('Duplikat Halaman', 'Duplicate Page')
    };
    document.querySelectorAll('#stageMorePop [data-more-target]').forEach(b => {
      if (moreLabels[b.dataset.moreTarget]) b.textContent = moreLabels[b.dataset.moreTarget];
    });
    setBtnIco('#btnPresPrev', 'chevL', '');
    setBtnIco('#btnPresNext', 'chevR', '');
    if ($('#trayHint')) $('#trayHint').textContent = L('Seret foto langsung ke slot kanvas, atau ketuk slot lalu pilih foto.', 'Drag photos directly onto canvas slots, or tap slot then photo.');
    if ($('#btnApplyTexAll')) $('#btnApplyTexAll').textContent = L('Terapkan Tekstur ke Semua Halaman', 'Apply Texture to All Pages');
    if ($('#btnApplyFrameAll')) $('#btnApplyFrameAll').textContent = L('Terapkan Bingkai ke Semua Halaman', 'Apply Frame to All Pages');
    document.querySelectorAll('[data-i18n-id]').forEach(el => {
      el.textContent = EN ? el.getAttribute('data-i18n-en') : el.getAttribute('data-i18n-id');
    });
    document.querySelectorAll('[data-i18n-title-id]').forEach(el => {
      el.title = EN ? el.getAttribute('data-i18n-title-en') : el.getAttribute('data-i18n-title-id');
    });
    document.querySelectorAll('[data-i18n-ph-id]').forEach(el => {
      el.placeholder = EN ? el.getAttribute('data-i18n-ph-en') : el.getAttribute('data-i18n-ph-id');
    });
    document.querySelectorAll('[data-i18n-aria-id]').forEach(el => {
      el.setAttribute('aria-label', EN ? el.getAttribute('data-i18n-aria-en') : el.getAttribute('data-i18n-aria-id'));
    });
    const scopeTitles = {
      '[data-spscope="current"]': L('Terapkan hanya ke halaman aktif', 'Apply to current page only'),
      '[data-spscope="select"]': L('Pilih beberapa halaman tertentu', 'Select specific pages'),
      '[data-spscope="all"]': L('Terapkan ke semua halaman', 'Apply to all pages'),
      '[data-sfscope="slot"]': L('Hanya slot foto yang sedang dipilih', 'Selected photo slot only'),
      '[data-sfscope="page"]': L('Semua slot foto di halaman aktif', 'All photo slots on this page'),
      '[data-sfscope="all"]': L('Semua slot foto di semua halaman', 'All photo slots across all pages'),
      '#btnAutoTheme': L('Pilih tema otomatis yang serasi dengan warna foto', 'Automatically pick a theme matching photo colors'),
      '#btnResetBgColor': L('Kembalikan warna latar halaman ini ke bawaan tema', 'Reset this page background to active theme'),
      '#btnApplyBgAll': L('Terapkan warna latar ini ke semua halaman', 'Apply this background color to all pages'),
      '#btnCopyStyleNext': L('Salin gaya halaman ini ke halaman berikutnya', 'Copy this page style to the next page'),
      '#btnCopyStyleAll': L('Salin gaya halaman ini ke semua halaman', 'Copy this page style to all pages')
    };
    Object.entries(scopeTitles).forEach(([sel, t]) => { const el = $(sel); if (el) el.title = t; });
    setBtnIco('#btnAddSticker', 'plus', L('Unggah Stiker / Logo PNG', 'Upload PNG Sticker / Logo'));
    if ($('#btnResetCrop')) $('#btnResetCrop').textContent = L('Reset Posisi & Filter', 'Reset Crop & Filter');
    const rtabs = { layout: L('Layout', 'Layout'), style: L('Gaya', 'Style'), text: L('Teks', 'Text'), slot: L('Slot', 'Slot'), layer: L('Layer', 'Layers') };
    [['#btnAddExtraSlot', L('Tambah Slot Foto', 'Add Photo Slot')],
     ['#btnAddExtraText', L('Tambah Teks Bebas', 'Add Free Text')],
     ['#btnAddExtraSticker', L('Tambah Stiker', 'Add Sticker')],
     ['#btnOpenQrModal', L('Buat QR Code offline untuk link galeri atau WhatsApp studio', 'Create offline QR Code for gallery or studio WhatsApp link')],
     ['#btnAddOrnamentItem', L('Tambah Ornamen / Stiker ke halaman ini', 'Add Ornament / Sticker to this page')],
     ['#btnApplyLayoutAll', L('Terapkan layout ini ke semua halaman', 'Apply this layout to all pages')]
    ].forEach(([sel, t]) => { const el = $(sel); if (el) { el.title = t; el.setAttribute('aria-label', t); } });
    if ($('#lblBgLayerName')) $('#lblBgLayerName').textContent = L('Latar Belakang (Terkunci)', 'Background (Locked)');
    document.querySelectorAll('.rtab').forEach(b => { if (rtabs[b.dataset.rtab]) b.textContent = rtabs[b.dataset.rtab]; });
    const mobTabs = { stage: L('Kanvas', 'Canvas'), right: L('Desain', 'Design') };
    document.querySelectorAll('[data-mpane]').forEach(b => {
      if (b.dataset.mpane === 'left') {
        const cnt = ($('#mobPhCnt') && $('#mobPhCnt').textContent) || String((state.photos || []).length || 0);
        b.innerHTML = `${L('Foto', 'Photos')} (<span id="mobPhCnt">${cnt}</span>)`;
      } else if (mobTabs[b.dataset.mpane]) {
        b.textContent = mobTabs[b.dataset.mpane];
      }
    });
    const selBasis = $('#selMagBasis');
    if (selBasis && selBasis.options.length >= 2) {
      selBasis.options[0].textContent = L('1 Halaman Tertutup (Bentang ×2)', '1 Closed Page (Spread ×2)');
      selBasis.options[1].textContent = L('Bentang 2 Halaman Terbuka (Langsung)', '2-Page Open Spread (Direct)');
    }
    const selBleed = $('#selBleedMm');
    if (selBleed && selBleed.options.length >= 3) {
      selBleed.options[0].textContent = L('Tanpa Bleed (0 mm)', 'No Bleed (0 mm)');
      selBleed.options[1].textContent = L('Standar Cetak (+3 mm / sisi)', 'Print Standard (+3 mm / side)');
      selBleed.options[2].textContent = L('Album Tebal (+5 mm / sisi)', 'Thick Album (+5 mm / side)');
    }
    $('#inpLocation').placeholder = L('Contoh: Kudus / Ubud, Bali', 'e.g. Ubud, Bali');
    $('#inpTitle').placeholder = L('Contoh: Arga & Salma', 'e.g. Arga & Salma');
    $('#inpQuote').placeholder = L('Tulis cerita singkat atau kutipan puitis untuk halaman ini...', 'Write a short story or editorial quote for this page...');
    $('#inpEdgeText').placeholder = L('Contoh: CHAPTER I • JAKARTA', 'e.g. CHAPTER I • BALI');
    $('#inpBrand').placeholder = L('Nama Studio', 'Studio Name');
    const lg = $('#lblGuides'); if (lg) lg.textContent = L('Garis Bantu', 'Guides');

    const sSort = $('#selTraySort');
    if (sSort && sSort.options.length >= 3) {
      sSort.options[0].textContent = L('Urutan Upload', 'Upload Order');
      sSort.options[1].textContent = L('Kronologis EXIF (Terlama → Terbaru)', 'EXIF Chronological (Oldest → Newest)');
      sSort.options[2].textContent = L('Nama File (A–Z)', 'File Name (A–Z)');
    }
    if ($('#btnTrayMulti')) $('#btnTrayMulti').textContent = L('Pilih Banyak', 'Multi-Select');
    if ($('#btnBatchInsert')) $('#btnBatchInsert').textContent = L('Masukkan ke Halaman Ini', 'Insert to This Page');
    if ($('#btnBatchClear')) $('#btnBatchClear').textContent = L('Batal', 'Cancel');
    if ($('#btnDrafts')) $('#btnDrafts').innerHTML = `${L('Draf','Drafts')} (<span id="draftCnt">${($('#draftCnt') && $('#draftCnt').textContent) || '0'}</span>)`;
    const activeSortOpt = document.querySelector(`#traySortMenu [data-sortval="${state.traySort || 'upload'}"]`);
    if (activeSortOpt && $('#lblTraySort')) $('#lblTraySort').textContent = EN ? activeSortOpt.getAttribute('data-i18n-en') : activeSortOpt.getAttribute('data-i18n-id');
    syncSelectOptions();
  }


  // ==================== v5.8.1 HYBRID STORYBOARD ENGINE ====================
  function buildOfflineStoryboard(topicRaw, countRaw, styleKey, isEn, brandName) {
    const topic = String(topicRaw || '').trim() || (isEn ? 'Timeless Moments' : 'Momen Tak Terlupakan');
    const count = Math.max(5, Math.min(10, parseInt(countRaw, 10) || 7));
    const brand = String(brandName || 'Smart FG Studio').trim();
    const style = ['poetic', 'tips', 'promo'].includes(styleKey) ? styleKey : 'poetic';

    const banks = {
      poetic: {
        id: [
          { title: topic, subtitle: 'BAB I • KISAH YANG ABADI', quote: 'Setiap tatapan menyimpan cerita yang tak pernah selesai diceritakan.', footer: brand },
          { title: 'Awal yang Tenang', subtitle: 'DETIK PERTAMA', quote: 'Di antara cahaya pagi dan jeda singkat, kehangatan terasa begitu jujur.', footer: 'GESER →' },
          { title: 'Detail yang Berbicara', subtitle: 'TEKSTUR & RASA', quote: 'Tangan yang saling menggenggam, tawa kecil, dan senyum tanpa dibuat-buat.', footer: 'STORY' },
          { title: 'Ruang untuk Bernapas', subtitle: 'MOMEN INTIM', quote: 'Keindahan terbaik justru lahir saat kita berhenti terburu-buru.', footer: 'FRAME' },
          { title: 'Ritme yang Sama', subtitle: 'DUA LANGKAH', quote: 'Bukan tentang pose sempurna, melainkan rasa pulang di setiap bingkai.', footer: 'EDITORIAL' },
          { title: 'Cahaya Senja', subtitle: 'GOLDEN HOUR', quote: 'Langit melambat, memberi waktu agar kenangan ini tinggal lebih lama.', footer: 'CHAPTER II' },
          { title: 'Potret yang Utuh', subtitle: 'TANPA KATA', quote: 'Satu frame cukup untuk membawa kembali suasana hari itu bertahun-tahun nanti.', footer: 'ARCHIVE' },
          { title: 'Tawa yang Jujur', subtitle: 'CANDID', quote: 'Momen paling mahal adalah yang terjadi di antara hitungan kamera.', footer: 'JOURNAL' },
          { title: 'Jejak yang Disimpan', subtitle: 'WARISAN CERITA', quote: 'Hari ini berlalu, tetapi bingkai ini akan terus menyapa generasi berikutnya.', footer: 'KEEPSAKE' },
          { title: 'Abadikan Ceritamu', subtitle: 'RESERVASI SESI', quote: `Siap merangkai kisah ${topic} versimu bersama ${brand}? Kirim pesan sekarang.`, footer: brand }
        ],
        en: [
          { title: topic, subtitle: 'CHAPTER I • TIMELESS STORY', quote: 'Every glance holds a quiet story worth keeping forever.', footer: brand },
          { title: 'A Quiet Beginning', subtitle: 'FIRST MOMENTS', quote: 'Between soft morning light and gentle pauses, honesty shines effortlessly.', footer: 'SWIPE →' },
          { title: 'Details That Speak', subtitle: 'TEXTURE & FEEL', quote: 'Held hands, subtle laughter, and unforced smiles in their truest form.', footer: 'STORY' },
          { title: 'Room to Breathe', subtitle: 'INTIMATE FRAME', quote: 'The most lasting beauty appears when we simply slow down.', footer: 'FRAME' },
          { title: 'Shared Rhythm', subtitle: 'TWO STEPS', quote: 'Not about perfect poses, but the feeling of coming home in every frame.', footer: 'EDITORIAL' },
          { title: 'Golden Dusk', subtitle: 'GOLDEN HOUR', quote: 'The sky softens just long enough for this memory to stay a little longer.', footer: 'CHAPTER II' },
          { title: 'An Honest Portrait', subtitle: 'UNSPOKEN', quote: 'One frame is enough to bring back the warmth of this day years from now.', footer: 'ARCHIVE' },
          { title: 'Unscripted Laughter', subtitle: 'CANDID', quote: 'The richest moments happen right between the shutter counts.', footer: 'JOURNAL' },
          { title: 'Kept for Tomorrow', subtitle: 'HEIRLOOM', quote: 'Today passes quickly, yet these frames stay ready for every chapter ahead.', footer: 'KEEPSAKE' },
          { title: 'Tell Your Story', subtitle: 'BOOK A SESSION', quote: `Ready to craft your own ${topic} story with ${brand}? Reach out today.`, footer: brand }
        ]
      },
      tips: {
        id: [
          { title: topic, subtitle: 'PANDUAN PRAKTIS', quote: 'Simpan panduan ringkas ini agar hasil pemotretan makin maksimal dan santai.', footer: brand },
          { title: '1. Kunci Jam Emas', subtitle: 'PENCAHAYAAN', quote: 'Pilih waktu 06.30–08.30 atau 16.00–17.30 untuk cahaya lembut dan warna kulit natural.', footer: 'TIP 01' },
          { title: '2. Palet Warna Serasi', subtitle: 'WARDROBE', quote: 'Batasi 2–3 warna netral atau earth-tone agar fokus tetap pada ekspresi wajah.', footer: 'TIP 02' },
          { title: '3. Hindari Jadwal Mepet', subtitle: 'TIMELINE', quote: 'Sediakan jeda 15–20 menit antar lokasi supaya riasan dan mood tetap segar.', footer: 'TIP 03' },
          { title: '4. Gerak Natural', subtitle: 'ARAHAN POSE', quote: 'Berjalan pelan, berbincang santai, dan tertawa alami menghasilkan frame jauh lebih hidup.', footer: 'TIP 04' },
          { title: '5. Siapkan Properti Ringkas', subtitle: 'DETAIL PENDUKUNG', quote: 'Satu buket sederhana, surat tulisan tangan, atau aksesori bermakna sudah cukup kuat.', footer: 'TIP 05' },
          { title: '6. Cek Lokasi Sebelumnya', subtitle: 'SURVEI RINGAN', quote: 'Pastikan akses parkir, sudut teduh, dan alternatif indoor jika cuaca berubah.', footer: 'TIP 06' },
          { title: '7. Istirahat & Hidrasi', subtitle: 'ENERGI', quote: 'Tidur cukup malam sebelumnya dan bawa air minum agar ekspresi tetap segar.', footer: 'TIP 07' },
          { title: '8. Komunikasi Referensi', subtitle: 'MOODBOARD', quote: 'Kirim 3–5 contoh mood foto ke fotografer agar arah visual langsung selaras.', footer: 'TIP 08' },
          { title: 'Simpan & Konsultasi', subtitle: 'GRATIS BRIEFING', quote: `Butuh bantuan susun timeline ${topic}? Chat tim ${brand} untuk diskusi santai.`, footer: brand }
        ],
        en: [
          { title: topic, subtitle: 'PRACTICAL GUIDE', quote: 'Save this quick guide for a calmer shoot and stronger final frames.', footer: brand },
          { title: '1. Chase Golden Light', subtitle: 'LIGHTING', quote: 'Aim for early morning or late afternoon for soft shadows and natural skin tones.', footer: 'TIP 01' },
          { title: '2. Match Color Palettes', subtitle: 'WARDROBE', quote: 'Stick to 2–3 neutral or earth tones so attention stays on genuine expressions.', footer: 'TIP 02' },
          { title: '3. Add Buffer Time', subtitle: 'TIMELINE', quote: 'Keep a 15–20 minute cushion between spots so styling and energy stay fresh.', footer: 'TIP 03' },
          { title: '4. Move Naturally', subtitle: 'POSING', quote: 'Slow walks, real conversations, and candid laughs beat stiff poses every time.', footer: 'TIP 04' },
          { title: '5. Keep Props Minimal', subtitle: 'ACCENTS', quote: 'One thoughtful bouquet or handwritten note adds more story than clutter.', footer: 'TIP 05' },
          { title: '6. Scout Backup Shade', subtitle: 'LOCATION', quote: 'Know where shade and indoor options are in case the weather shifts suddenly.', footer: 'TIP 06' },
          { title: '7. Rest & Hydrate', subtitle: 'ENERGY', quote: 'Good sleep and water make a visible difference in relaxed, glowing portraits.', footer: 'TIP 07' },
          { title: '8. Share 3–5 References', subtitle: 'MOODBOARD', quote: 'Sending a few favorite frames upfront helps align visual expectations fast.', footer: 'TIP 08' },
          { title: 'Save & Chat With Us', subtitle: 'FREE CONSULT', quote: `Planning ${topic}? Message ${brand} to map out your shoot timeline effortlessly.`, footer: brand }
        ]
      },
      promo: {
        id: [
          { title: topic, subtitle: 'SLOT TERBATAS BULAN INI', quote: 'Amankan tanggal terbaikmu dengan paket lengkap & hasil edit editorial.', footer: brand },
          { title: 'Kenapa Harus Sekarang?', subtitle: 'VALUE UTAMA', quote: 'Jadwal akhir pekan cepat penuh — booking awal memastikan tim inti siap penuh.', footer: 'HIGHLIGHT' },
          { title: 'Apa yang Kamu Dapatkan', subtitle: 'INCLUSION', quote: 'Sesi terarah, sortir AI anti-blur, color grading elegan, dan galeri digital aman.', footer: 'PAKET' },
          { title: 'Proses Tanpa Ribet', subtitle: 'ALUR CEPAT', quote: 'Pilih foto langsung lewat link pribadi, pantau progres edit, dan unduh sekali klik.', footer: 'FLOW' },
          { title: 'Bonus Booking Minggu Ini', subtitle: 'PENAWARAN SPESIAL', quote: 'Gratis 1 desain Carousel siap posting untuk setiap reservasi yang terkonfirmasi.', footer: 'BONUS' },
          { title: 'Cocok untuk Berbagai Momen', subtitle: 'FLEKSIBEL', quote: 'Dari sesi intim berdua, perayaan keluarga, hingga dokumentasi acara formal.', footer: 'VERSATILE' },
          { title: 'Hasil Siap Cetak & Sosmed', subtitle: 'HIGH-RES', quote: 'Resolusi penuh untuk album cetak 300 DPI plus versi ringan siap unggah Instagram.', footer: 'OUTPUT' },
          { title: 'Dipercaya Banyak Klien', subtitle: 'KREDIBILITAS', quote: 'Komunikasi responsif, jadwal tepat waktu, dan standar kualitas yang konsisten.', footer: 'TRUST' },
          { title: 'Transparan Tanpa Biaya Tersembunyi', subtitle: 'HARGA JELAS', quote: 'Kuota foto, revisi, dan tarif add-on tercantum rapi sebelum sesi dimulai.', footer: 'CLEAR' },
          { title: 'Booking Slotmu Hari Ini', subtitle: 'HUBUNGI KAMI', quote: `Slot ${topic} terbatas! DM atau WhatsApp ${brand} sekarang untuk cek tanggal kosong.`, footer: brand }
        ],
        en: [
          { title: topic, subtitle: 'LIMITED SLOTS THIS MONTH', quote: 'Lock in your preferred date with complete coverage and editorial grading.', footer: brand },
          { title: 'Why Book Early?', subtitle: 'KEY VALUE', quote: 'Weekend dates fill up fast — early booking secures our core creative team.', footer: 'HIGHLIGHT' },
          { title: 'What Is Included', subtitle: 'PACKAGE', quote: 'Guided session, smart culling, refined color grading, and private online gallery.', footer: 'INCLUDE' },
          { title: 'Smooth Client Workflow', subtitle: 'EFFORTLESS', quote: 'Pick your favorites via personal link, track progress live, and download easily.', footer: 'FLOW' },
          { title: 'This Week Booking Bonus', subtitle: 'SPECIAL OFFER', quote: 'Complimentary ready-to-post carousel design with every confirmed reservation.', footer: 'BONUS' },
          { title: 'Tailored to Your Moment', subtitle: 'FLEXIBLE', quote: 'Built for intimate portraits, family milestones, and formal event coverage.', footer: 'VERSATILE' },
          { title: 'Print & Social Ready', subtitle: 'HIGH-RES', quote: 'Full 300 DPI print masters paired with crisp web-sized social exports.', footer: 'OUTPUT' },
          { title: 'Consistent Quality', subtitle: 'RELIABLE', quote: 'Responsive communication, punctual delivery, and dependable studio standards.', footer: 'TRUST' },
          { title: 'Transparent Pricing', subtitle: 'NO SURPRISES', quote: 'Photo quotas, revision limits, and add-on rates are clearly agreed upfront.', footer: 'CLEAR' },
          { title: 'Reserve Your Slot Today', subtitle: 'CONTACT US', quote: `Dates for ${topic} are limited! Message ${brand} now to check availability.`, footer: brand }
        ]
      }
    };

    const full = banks[style][isEn ? 'en' : 'id'];
    if (count === 10) return full.slice(0, 10);
    if (count === 5) return [full[0], full[1], full[2], full[4], full[9]];
    return [full[0], full[1], full[2], full[3], full[4], full[5], full[9]];
  }

  function parseStoryboardJson(rawText) {
    try {
      const cleaned = String(rawText || '').replace(/```json/gi, '').replace(/```/g, '').trim();
      const sIdx = cleaned.indexOf('[');
      const eIdx = cleaned.lastIndexOf(']');
      if (sIdx < 0 || eIdx <= sIdx) return null;
      const arr = JSON.parse(cleaned.slice(sIdx, eIdx + 1));
      if (!Array.isArray(arr) || !arr.length) return null;
      return arr.map((it) => ({
        title: String(it && it.title || '').trim().slice(0, 90),
        subtitle: String(it && it.subtitle || '').trim().slice(0, 70),
        quote: String(it && it.quote || '').trim().slice(0, 220),
        footer: String(it && it.footer || '').trim().slice(0, 50)
      })).filter((it) => it.title || it.quote);
    } catch (_) {
      return null;
    }
  }

  async function runStoryboardGenerator() {
    const btn = $('#btnGenerateStoryboard');
    const stEl = $('#sbStatusTxt');
    const topicInp = $('#inpSbTopic');
    const countSel = $('#selSbCount');
    const styleSel = $('#selSbStyle');
    if (!btn) return;

    const curPg = state.pages[state.activePageIdx] || state.pages[0];
    const fallbackTopic = (topicInp && topicInp.value.trim())
      || (curPg && (curPg.title || curPg.location))
      || state.projectTitle
      || (EN ? 'Studio Session' : 'Sesi Studio');
    if (topicInp && !topicInp.value.trim()) topicInp.value = fallbackTopic;

    const count = Math.max(5, Math.min(10, parseInt(countSel && countSel.value, 10) || 7));
    const style = (styleSel && styleSel.value) || 'poetic';
    const brandName = (slBrand && slBrand.title) || state.brandTitle || 'Smart FG Studio';

    btn.disabled = true;
    const origLabel = btn.textContent;
    btn.textContent = L('Meracik naskah...', 'Crafting scripts...');
    if (stEl) stEl.textContent = L('Mencoba AI Gemini online (fallback otomatis ke Offline Composer)...', 'Trying online Gemini AI (auto-fallback to Offline Composer)...');

    let slides = null;
    let usedOnline = false;
    try {
      const rawPrefs = localStorage.getItem('smartlog.v4.unified');
      const prefs = rawPrefs ? JSON.parse(rawPrefs) : null;
      let authObj = null;
      try { authObj = JSON.parse(localStorage.getItem('smartlog.v4.auth') || 'null'); } catch (_) {}
      const rawGasUrl = prefs && prefs.cfg && prefs.cfg.gasUrl ? String(prefs.cfg.gasUrl).trim() : '';
      const gasUrl = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(rawGasUrl) ? rawGasUrl : '';
      const appToken = (authObj && authObj.appToken ? String(authObj.appToken).trim() : '') || (prefs && prefs.cfg && prefs.cfg.appToken ? String(prefs.cfg.appToken).trim() : '');
      const pinHash = prefs && prefs.ownerPinHash ? String(prefs.ownerPinHash).trim() : '';
      if (gasUrl && navigator.onLine) {
        const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const tm = ac ? setTimeout(() => { try { ac.abort(); } catch (_) {} }, 10000) : 0;
        try {
          const styleLbl = style === 'tips' ? 'Edukasi & Tips' : (style === 'promo' ? 'Promo / Booking CTA' : 'Editorial Puitis');
          const res = await fetch(gasUrl, {
            method: 'POST',
            body: JSON.stringify({
              action: 'ASK_ASSISTANT',
              mode: 'storyboard',
              role: 'owner',
              appToken,
              pinHash,
              lang: EN ? 'en' : 'id',
              question: `Buat naskah carousel tepat ${count} slide. Topik: "${fallbackTopic}". Gaya: ${styleLbl}. Bahasa: ${EN ? 'English' : 'Bahasa Indonesia'}. Nama studio: "${brandName}". Kembalikan HANYA JSON array berisi objek {"title","subtitle","quote","footer"} dari Slide 1 (Hook Cover) sampai Slide ${count} (CTA Penutup).`
            }),
            signal: ac ? ac.signal : undefined
          });
          const data = await res.json();
          const candidateTxt = data && (data.answer || data.reply || data.text || '');
          const parsed = parseStoryboardJson(candidateTxt);
          if (parsed && parsed.length >= 3) {
            slides = parsed.slice(0, count);
            usedOnline = true;
          }
        } finally {
          if (tm) clearTimeout(tm);
        }
      }
    } catch (_) {}

    if (!slides || !slides.length) {
      slides = buildOfflineStoryboard(fallbackTopic, count, style, EN, brandName);
    }

    // Inject into state.pages WITHOUT deleting existing photos
    while (state.pages.length < slides.length) {
      const tplId = state.mode === 'carousel'
        ? (state.pages.length === 0 ? 'c_cover_full' : 'c_split_2v')
        : 'm_split_2';
      state.pages.push(E.createPage(state.mode, tplId));
    }
    slides.forEach((sc, idx) => {
      const pg = state.pages[idx];
      if (!pg) return;
      if (sc.title) pg.title = sc.title;
      if (sc.subtitle) pg.sub = sc.subtitle;
      if (sc.quote) pg.quote = sc.quote;
      if (sc.footer) pg.edgeText = sc.footer;
      if (typeof E.ensurePageLayers === 'function') E.ensurePageLayers(pg);
    });

    state.activePageIdx = 0;
    if (typeof pushHistory === 'function') pushHistory(L('Buat Naskah Slide', 'Generate Slide Script'));
    if (typeof refreshAll === 'function') refreshAll(true);
    if (typeof scheduleAutoSave === 'function') scheduleAutoSave();

    btn.disabled = false;
    btn.textContent = origLabel;
    if (stEl) {
      stEl.textContent = usedOnline
        ? L(`Selesai via Gemini AI: ${slides.length} slide diterapkan.`, `Done via Gemini AI: ${slides.length} slides applied.`)
        : L(`Selesai via Composer Offline: ${slides.length} slide diterapkan.`, `Done via Offline Composer: ${slides.length} slides applied.`);
    }
    if (typeof showToast === 'function') {
      showToast(L(`${slides.length} naskah slide diterapkan ke proyek!`, `${slides.length} slide scripts applied to project!`));
    }
  }

  const _sbBtn = $('#btnGenerateStoryboard');
  if (_sbBtn) _sbBtn.addEventListener('click', runStoryboardGenerator);
  const _sbBox = $('#storyboardAiBox');
  if (_sbBox) {
    _sbBox.addEventListener('toggle', () => {
      const inp = $('#inpSbTopic');
      if (_sbBox.open && inp && !inp.value.trim()) {
        const pg = state.pages[state.activePageIdx];
        inp.value = (pg && (pg.title || pg.location)) || state.projectTitle || '';
      }
    });
  }
  window.SmartLogStoryboard = { buildOfflineStoryboard, parseStoryboardJson };

  window.addEventListener('storage', (e) => {
    if (e.key === 'smartlog.v4.unified' || e.key === 'SL_STUDIO_BRAND') {
      const prevTitle = slBrand.title;
      const prevTabTitle = slBrand.tabTitle;
      const prevBackTitle = slBrand.backTitle;
      const next = readSmartLogPrefs();
      slBrand = next;
      applySmartLogTheme(next);
      syncStudioFavicon(next);
      uiTheme = next.theme;
      const nextEn = next.lang === 'en';
      if (next.title && (!state.brandTitle || state.brandTitle === prevTitle)) {
        state.brandTitle = next.title;
        if ($('#inpBrand')) $('#inpBrand').value = next.title;
        drawPreview();
      }
      if (nextEn !== EN) {
        EN = nextEn;
        applyLanguage();
        refreshAll(true);
      } else if (next.tabTitle !== prevTabTitle || next.title !== prevTitle || next.backTitle !== prevBackTitle) {
        applyLanguage();
      }
    }
  });

  let _toastTmr = 0;
  function showToast(msg, ms = 2800) {
    const lbl = $('#saveStatus');
    if (lbl) {
      lbl.textContent = String(msg || '');
      clearTimeout(_toastTmr);
      if (ms > 0) _toastTmr = setTimeout(() => { if (lbl.textContent === String(msg || '')) lbl.textContent = ''; }, ms);
    }
  }

  let _resizeRaf = 0;
  window.addEventListener('resize', () => {
    if (_resizeRaf) cancelAnimationFrame(_resizeRaf);
    _resizeRaf = requestAnimationFrame(() => { _resizeRaf = 0; syncResponsiveWorkspace(); syncModePill(); });
  });

  // v5.8.14: Guard against accidental refresh/close while editing unsaved Studio Layout changes
  let _slStudioUnsaved = false;
  document.addEventListener('input', () => { _slStudioUnsaved = true; }, { passive: true });
  document.addEventListener('change', () => { _slStudioUnsaved = true; }, { passive: true });
  window.addEventListener('beforeunload', (e) => {
    if (_slStudioUnsaved && state && ((state.photos && state.photos.length > 0) || (state.pages && state.pages.length > 1))) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  applyLanguage();

  if (window.SmartLogStudioIO && typeof window.SmartLogStudioIO.init === 'function') {
    ioApi = window.SmartLogStudioIO.init({
      E, DB, $, L, ic, state,
      get isHydrating() { return isHydrating; },
      getActivePreset, drawPreview, renderStrip, refreshAll,
      triggerCanvasAnim, openRightTab, syncAllCustomSelects,
      syncSelectOptions, renderThemes, renderDraftModal,
      studioConfirm, studioPrompt
    });
  }

  if (window.SmartLogStudioCanvas && typeof window.SmartLogStudioCanvas.init === 'function') {
    canvasApi = window.SmartLogStudioCanvas.init({
      E, $, L, state, canvas,
      getActivePreset, getStyleTargetPageIndices, drawPreview, renderLayerPanel,
      renderCtxQuickBar, renderColorSwatchBars, renderStrip, syncInputs,
      refreshAll, pushHistory, scheduleAutoSave, triggerCanvasAnim,
      addPhotoFiles, assignPhotoToSlotWithFraming, showToast, openRightTab,
      escHtml, renderTray, setMobilePane,
      get spacePanDrag() { return spacePanDrag; },
      set spacePanDrag(v) { spacePanDrag = v; }
    });
  }

  if (window.SmartLogStudioUI && typeof window.SmartLogStudioUI.init === 'function') {
    uiApi = window.SmartLogStudioUI.init({
      E, $, L, ic, escHtml, state, canvas,
      get EN() { return EN; },
      get canvasApi() { return canvasApi; },
      getActivePreset, pushHistory, scheduleAutoSave,
      syncPasteboardOverlay, updateSlotDimReadout, applyCanvasZoom, SKIP_CSEL_IDS
    });
  }

  var STUDIO_TIPS = {
    magBasis: {
      id: ['Patokan Percetakan Tujuan', 'Pilih 1 Halaman Tertutup jika percetakan membagi file per halaman tunggal, atau Bentang 2 Halaman jika memakai layout spread penuh 300 DPI.'],
      en: ['Target Print Basis', 'Use Single Closed Page when your print lab expects individual pages, or 2-Page Spread for full panoramic album spreads at 300 DPI.']
    },
    bleedMargin: {
      id: ['Batas Aman / Bleed Cetak', 'Garis aman agar teks dan wajah subjek tidak terpotong pisau trimming percetakan. Aktifkan Garis Bantu di atas kanvas untuk melihat batasnya.'],
      en: ['Safe Margin / Bleed', 'Protects text and faces from print-trimming blades. Toggle Guides above the canvas to preview safe zones.']
    },
    seriesPreset: {
      id: ['Series Preset (1-Klik)', 'Menerapkan paket tata letak sampul, isi, dan penutup secara seragam ke seluruh halaman sekaligus.'],
      en: ['1-Click Series Presets', 'Applies cohesive cover, body, and closing layouts across all slides in one click.']
    },
    styleScope: {
      id: ['Target Cakupan Gaya', 'Tentukan apakah perubahan warna, tekstur, dan bingkai berlaku untuk halaman ini saja, halaman terpilih, atau seluruh proyek.'],
      en: ['Style Target Scope', 'Choose whether background, texture, and frame changes apply to this page only, selected pages, or all pages.']
    },
    watermarkStudio: {
      id: ['Watermark Studio Otomatis', 'Tarik nama/identitas studio secara otomatis dari Pengaturan Smart FG dan tampilkan di tepi halaman.'],
      en: ['Auto Studio Watermark', 'Automatically pulls your studio brand name from Smart FG Settings onto the page margin.']
    }
  };
  var _hpTmr = null;
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-hp]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var k = b.getAttribute('data-hp'), item = STUDIO_TIPS[k];
    if (!item) return;
    var pair = EN ? item.en : item.id;
    var old = document.getElementById('hpToast');
    if (old) old.remove();
    clearTimeout(_hpTmr);
    var box = document.createElement('div');
    box.id = 'hpToast'; box.className = 'hp-toast';
    box.innerHTML = '<div style="flex:1"><b>' + escHtml(pair[0]) + '</b><span>' + escHtml(pair[1]) + '</span></div><button type="button" aria-label="Close">&times;</button>';
    box.querySelector('button').onclick = function(){ box.remove(); };
    document.body.appendChild(box);
    _hpTmr = setTimeout(function(){ if (box.parentNode) box.remove(); }, 7500);
  });


  // =====================================================================
  // v5.7.0: AI Reference Cloner UI Modal, Wireframe Inspector & Append Flow
  // =====================================================================
  function applyRefClonerLanguage() {
    const lblOpen = $('#lblOpenRefCloner');
    if (lblOpen) lblOpen.textContent = L('Tiru Referensi (AI)', 'Clone Reference (AI)');
    const btnOpen = $('#btnOpenRefCloner');
    if (btnOpen) {
      btnOpen.title = L('Tiru tata letak dari gambar referensi secara lokal (AI Vision)', 'Clone layout from reference images locally (AI Vision)');
      const ico = btnOpen.querySelector('.rc-launch-ico');
      if (ico && typeof ic === 'function') ico.innerHTML = ic('sparkles', 13);
    }
    if ($('#rcModalTitle')) $('#rcModalTitle').textContent = L('Tiru Referensi (AI Vision)', 'Clone Reference (AI Vision)');
    if ($('#rcModalSub')) $('#rcModalSub').textContent = L(
      '100% lokal di perangkat — unggah, seret, atau tempel (Ctrl+V) gambar referensi.',
      '100% local on-device — upload, drag, or paste (Ctrl+V) reference images.'
    );
    if ($('#rcDropTitle')) $('#rcDropTitle').textContent = L('Tarik gambar referensi ke sini atau klik untuk memilih', 'Drop reference images here or click to choose');
    if ($('#rcDropSub')) $('#rcDropSub').textContent = L('Mendukung JPG, PNG, WebP, HEIC · Tempel langsung dari Pinterest (Ctrl+V / Cmd+V)', 'Supports JPG, PNG, WebP, HEIC · Paste directly from Pinterest (Ctrl+V / Cmd+V)');
    if ($('#btnRefClonerPick')) $('#btnRefClonerPick').textContent = L('Pilih Gambar Referensi', 'Choose Reference Images');
    if ($('#lblRcModeAppend')) $('#lblRcModeAppend').textContent = L('Tambahkan ke Slide Berikutnya (Append)', 'Append as Next Slides');
    if ($('#lblRcModeReplace')) $('#lblRcModeReplace').textContent = L('Ganti Halaman Kosong / Mulai Baru', 'Replace Empty Page / Start Fresh');
    if ($('#btnRefClonerAddMore')) $('#btnRefClonerAddMore').textContent = L('+ Tambah Referensi Lagi', '+ Add More References');
    if ($('#btnRefClonerApply')) $('#btnRefClonerApply').textContent = L('Terapkan ke Proyek', 'Apply to Project');
  }

  function initReferenceClonerUI() {
    const modal = $('#refClonerModal');
    const btnOpen = $('#btnOpenRefCloner');
    if (!modal || !btnOpen) return;

    const drop = $('#refClonerDrop');
    const input = $('#refClonerInput');
    const btnPick = $('#btnRefClonerPick');
    const progWrap = $('#refClonerProgress');
    const laserBar = $('#rcLaserBar');
    const progTxt = $('#rcProgTxt');
    const cardsEl = $('#refClonerCards');
    const btnAddMore = $('#btnRefClonerAddMore');
    const btnApply = $('#btnRefClonerApply');
    const modeAppend = $('#rcModeAppend');
    const modeReplace = $('#rcModeReplace');

    const items = []; // { id, previewUrl, blueprint, includeText, includeOrnament, saved }
    let analyzing = false;

    const clearPreviewUrls = () => {
      while (items.length) {
        const it = items.pop();
        if (it && it.previewUrl) {
          try { URL.revokeObjectURL(it.previewUrl); } catch (_) {}
        }
      }
    };

    const projectHasContent = () => {
      if (!state.pages || !state.pages.length) return false;
      return state.pages.some(pg => (pg.slots || []).some(sl => sl && sl.photoId) || (pg.title && pg.title.trim()));
    };

    const openModal = () => {
      applyRefClonerLanguage();
      if (modeAppend && modeReplace) {
        if (projectHasContent()) modeAppend.checked = true;
        else modeReplace.checked = true;
      }
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      renderCards();
    };

    const closeModal = () => {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = '';
    };

    const renderCards = () => {
      if (!cardsEl) return;
      cardsEl.innerHTML = '';
      if (btnAddMore) btnAddMore.hidden = items.length === 0;
      if (btnApply) btnApply.disabled = analyzing || items.length === 0;

      items.forEach((item, idx) => {
        const bp = item.blueprint;
        const card = document.createElement('div');
        card.className = 'rc-card';

        const wrap = document.createElement('div');
        wrap.className = 'rc-wire-wrap';
        const img = document.createElement('img');
        img.src = item.previewUrl;
        img.alt = bp.sourceName || 'Reference';
        wrap.appendChild(img);

        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.classList.add('rc-wire-svg');

        // Photo slot boxes (interactive drag)
        (bp.slots || []).forEach((sl, sIdx) => {
          const r = sl.rect;
          const rectEl = document.createElementNS(svgNS, 'rect');
          rectEl.setAttribute('x', String(r[0] * 100));
          rectEl.setAttribute('y', String(r[1] * 100));
          rectEl.setAttribute('width', String(r[2] * 100));
          rectEl.setAttribute('height', String(r[3] * 100));
          rectEl.classList.add('rc-slot-box');

          let dragStart = null;
          rectEl.addEventListener('pointerdown', (ev) => {
            ev.stopPropagation();
            const bounds = wrap.getBoundingClientRect();
            dragStart = { x: ev.clientX, y: ev.clientY, rx: r[0], ry: r[1], bw: bounds.width, bh: bounds.height };
            rectEl.setPointerCapture(ev.pointerId);
          });
          rectEl.addEventListener('pointermove', (ev) => {
            if (!dragStart) return;
            const dx = (ev.clientX - dragStart.x) / Math.max(1, dragStart.bw);
            const dy = (ev.clientY - dragStart.y) / Math.max(1, dragStart.bh);
            r[0] = Math.max(0, Math.min(1 - r[2], Math.round((dragStart.rx + dx) * 1000) / 1000));
            r[1] = Math.max(0, Math.min(1 - r[3], Math.round((dragStart.ry + dy) * 1000) / 1000));
            rectEl.setAttribute('x', String(r[0] * 100));
            rectEl.setAttribute('y', String(r[1] * 100));
            const delBtn = wrap.querySelector(`[data-rc-del-slot="${idx}:${sIdx}"]`);
            if (delBtn) {
              delBtn.style.left = ((r[0] + r[2]) * 100) + '%';
              delBtn.style.top = (r[1] * 100) + '%';
            }
          });
          rectEl.addEventListener('pointerup', () => { dragStart = null; });
          rectEl.addEventListener('pointercancel', () => { dragStart = null; });
          svg.appendChild(rectEl);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'rc-slot-del';
          delBtn.textContent = '×';
          delBtn.dataset.rcDelSlot = `${idx}:${sIdx}`;
          delBtn.title = L('Hapus slot ini', 'Remove this slot');
          delBtn.style.left = ((r[0] + r[2]) * 100) + '%';
          delBtn.style.top = (r[1] * 100) + '%';
          delBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (bp.slots.length <= 1) return;
            bp.slots.splice(sIdx, 1);
            renderCards();
          });
          wrap.appendChild(delBtn);
        });

        // Text zone overlay (green)
        if (item.includeText && bp.typography && bp.typography.hasTitle && bp.typography.zone) {
          const z = bp.typography.zone;
          const tz = document.createElementNS(svgNS, 'rect');
          tz.setAttribute('x', String(z[0] * 100));
          tz.setAttribute('y', String(z[1] * 100));
          tz.setAttribute('width', String(z[2] * 100));
          tz.setAttribute('height', String(Math.max(4, z[3] * 100)));
          tz.setAttribute('fill', 'rgba(16,185,129,.20)');
          tz.setAttribute('stroke', '#10b981');
          tz.setAttribute('stroke-width', '1.4');
          svg.appendChild(tz);
        }

        // Ornament indicator (yellow)
        if (item.includeOrnament && bp.ornaments && bp.ornaments.stickerId && bp.ornaments.stickerId !== 'none') {
          const or = document.createElementNS(svgNS, 'rect');
          or.setAttribute('x', '78');
          or.setAttribute('y', '4');
          or.setAttribute('width', '16');
          or.setAttribute('height', '13');
          or.setAttribute('fill', 'rgba(245,158,11,.24)');
          or.setAttribute('stroke', '#f59e0b');
          or.setAttribute('stroke-width', '1.4');
          svg.appendChild(or);
        }

        wrap.insertBefore(svg, wrap.children[1]);
        card.appendChild(wrap);

        const hasBw = (bp.slots || []).some(s => s.filter === 'bw' || s.filter === 'noir');
        const meta = document.createElement('div');
        meta.className = 'rc-meta';
        meta.innerHTML = `<span class="rc-badge is-match">${bp.confidenceScore}% Match</span>`
          + `<span class="rc-swatch" style="background:${escHtml(bp.colorDna ? bp.colorDna.bgColor : '#fff')}" title="${escHtml(bp.colorDna ? bp.colorDna.bgColor : '')}"></span>`
          + `<span class="rc-badge">${bp.slots.length} Slot</span>`
          + `<span class="rc-badge">${hasBw ? 'B&amp;W' : 'Color'}</span>`;
        card.appendChild(meta);

        const toggles = document.createElement('div');
        toggles.className = 'rc-toggles';
        toggles.innerHTML = `<label><input type="checkbox" data-rc-tog-txt="${idx}" ${item.includeText ? 'checked' : ''}><span>${L('Teks', 'Text')}</span></label>`
          + `<label><input type="checkbox" data-rc-tog-orn="${idx}" ${item.includeOrnament ? 'checked' : ''}><span>${L('Ornamen', 'Ornament')}</span></label>`;
        toggles.querySelector(`[data-rc-tog-txt="${idx}"]`).addEventListener('change', (ev) => {
          item.includeText = ev.target.checked;
          renderCards();
        });
        toggles.querySelector(`[data-rc-tog-orn="${idx}"]`).addEventListener('change', (ev) => {
          item.includeOrnament = ev.target.checked;
          renderCards();
        });
        card.appendChild(toggles);

        const actions = document.createElement('div');
        actions.className = 'rc-card-actions';
        const btnSave = document.createElement('button');
        btnSave.type = 'button';
        btnSave.className = 'btn sm';
        btnSave.textContent = item.saved ? L('Tersimpan ✓', 'Saved ✓') : L('Simpan Layout', 'Save Layout');
        btnSave.disabled = !!item.saved;
        btnSave.addEventListener('click', () => {
          const RC = window.SmartLogReferenceCloner;
          if (!RC || typeof RC.blueprintToCustomTemplate !== 'function') return;
          const customTpl = RC.blueprintToCustomTemplate(bp, state.mode, L('Ref Klon #', 'Ref Clone #') + (idx + 1));
          if (E.TEMPLATES && Array.isArray(E.TEMPLATES[state.mode])) {
            E.TEMPLATES[state.mode].push(customTpl);
          }
          persistPresetLibrary();
          item.saved = true;
          renderCards();
          if (typeof refreshAll === 'function') refreshAll(true);
        });
        const btnDel = document.createElement('button');
        btnDel.type = 'button';
        btnDel.className = 'btn sm is-del';
        btnDel.textContent = '×';
        btnDel.title = L('Hapus kartu referensi', 'Remove reference card');
        btnDel.addEventListener('click', () => {
          try { URL.revokeObjectURL(item.previewUrl); } catch (_) {}
          items.splice(idx, 1);
          renderCards();
        });
        actions.appendChild(btnSave);
        actions.appendChild(btnDel);
        card.appendChild(actions);

        cardsEl.appendChild(card);
      });
    };

    const ingestFiles = async (fileList) => {
      const RC = window.SmartLogReferenceCloner;
      if (!RC || typeof RC.analyzeBatch !== 'function') return;
      const files = Array.from(fileList || []).filter(f => f && /^image\//i.test(f.type || 'image/jpeg'));
      if (!files.length) return;

      analyzing = true;
      if (btnApply) btnApply.disabled = true;
      if (progWrap) progWrap.hidden = false;
      if (laserBar) laserBar.style.width = '8%';
      if (progTxt) progTxt.textContent = L(`Membedah 0/${files.length} referensi…`, `Analyzing 0/${files.length} references…`);

      try {
        const bps = await RC.analyzeBatch(files, { mode: state.mode }, (done, total) => {
          const pct = Math.round((done / Math.max(1, total)) * 100);
          if (laserBar) laserBar.style.width = pct + '%';
          if (progTxt) progTxt.textContent = L(`Membedah ${done}/${total} referensi…`, `Analyzing ${done}/${total} references…`);
        });
        bps.forEach((bp, i) => {
          const url = URL.createObjectURL(files[i]);
          items.push({
            id: bp.id,
            previewUrl: url,
            blueprint: bp,
            includeText: !!(bp.typography && bp.typography.hasTitle),
            includeOrnament: state.mode !== 'magazine' && !!(bp.ornaments && bp.ornaments.stickerId && bp.ornaments.stickerId !== 'none'),
            saved: false
          });
        });
        if (items.length >= 2 && typeof RC.harmonizeBatchDNA === 'function') {
          const harm = RC.harmonizeBatchDNA(items.map(it => it.blueprint));
          items.forEach((it, i) => { it.blueprint = harm[i]; });
        }
      } catch (err) {
        if (progTxt) progTxt.textContent = (err && err.message) ? err.message : L('Gagal memproses gambar referensi', 'Failed to analyze reference image');
      } finally {
        analyzing = false;
        setTimeout(() => { if (progWrap && !analyzing) progWrap.hidden = true; }, 350);
        renderCards();
      }
    };

    const applyToProject = () => {
      const RC = window.SmartLogReferenceCloner;
      if (!RC || !items.length) return;
      const isAppend = !(modeReplace && modeReplace.checked);

      const usedPhotoIds = new Set();
      if (isAppend) {
        (state.pages || []).forEach(pg => (pg.slots || []).forEach(sl => {
          if (sl && sl.photoId) usedPhotoIds.add(sl.photoId);
        }));
      }
      const availablePhotos = (state.photos || []).filter(ph => ph && !usedPhotoIds.has(ph.id));

      const preparedBps = items.map(it => ({
        ...it.blueprint,
        typography: {
          ...it.blueprint.typography,
          hasTitle: it.includeText ? !!(it.blueprint.typography && it.blueprint.typography.hasTitle) : false
        },
        ornaments: it.includeOrnament
          ? it.blueprint.ornaments
          : { ...(it.blueprint.ornaments || {}), stickerId: 'none' }
      }));

      const clonedPages = RC.buildClonedPages(preparedBps, availablePhotos, state.mode, {});
      clonedPages.forEach(pg => {
        if (pg.customTemplate && E.TEMPLATES && Array.isArray(E.TEMPLATES[state.mode])) {
          const exists = E.TEMPLATES[state.mode].some(t => t.id === pg.customTemplate.id);
          if (!exists) E.TEMPLATES[state.mode].push(pg.customTemplate);
        }
        if (typeof E.ensurePageLayers === 'function') {
          E.ensurePageLayers(pg, pg.customTemplate || E.getTemplate(state.mode, pg.tplId));
        }
      });

      const startIdx = isAppend ? state.pages.length : 0;
      if (isAppend) state.pages.push(...clonedPages);
      else state.pages = clonedPages;

      state.activePageIdx = Math.max(0, Math.min(startIdx, state.pages.length - 1));
      pushHistory(L(`Tiru Referensi (${clonedPages.length} Slide)`, `Clone Reference (${clonedPages.length} Slides)`));
      closeModal();
      clearPreviewUrls();
      refreshAll(true);
      scheduleAutoSave();

      requestAnimationFrame(() => {
        const thumbs = document.querySelectorAll('#pageStrip .pg-thumb');
        for (let i = startIdx; i < thumbs.length; i++) {
          thumbs[i].classList.remove('rc-stagger-in');
          thumbs[i].style.animationDelay = ((i - startIdx) * 45) + 'ms';
          void thumbs[i].offsetWidth;
          thumbs[i].classList.add('rc-stagger-in');
        }
      });
    };

    btnOpen.addEventListener('click', openModal);
    modal.querySelectorAll('[data-rc-close="1"]').forEach(el => el.addEventListener('click', closeModal));
    if (btnPick && input) btnPick.addEventListener('click', (e) => { e.stopPropagation(); input.click(); });
    if (btnAddMore && input) btnAddMore.addEventListener('click', () => input.click());
    if (drop && input) {
      drop.addEventListener('click', () => input.click());
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('is-over');
        if (e.dataTransfer && e.dataTransfer.files) ingestFiles(e.dataTransfer.files);
      });
    }
    if (input) {
      input.addEventListener('change', () => {
        if (input.files && input.files.length) ingestFiles(input.files);
        input.value = '';
      });
    }
    if (btnApply) btnApply.addEventListener('click', applyToProject);

    // Ctrl+V / Cmd+V clipboard image paste while modal is open
    document.addEventListener('paste', (e) => {
      if (modal.hidden) return;
      const clip = e.clipboardData;
      if (!clip || !clip.items) return;
      const imgFiles = [];
      for (const item of clip.items) {
        if (item.kind === 'file' && /^image\//i.test(item.type)) {
          const f = item.getAsFile();
          if (f) imgFiles.push(f);
        }
      }
      if (imgFiles.length) {
        e.preventDefault();
        ingestFiles(imgFiles);
      }
    });

    // Escape closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) {
        e.preventDefault();
        closeModal();
      }
    });

    applyRefClonerLanguage();
  }

  initReferenceClonerUI();
  bootStudio();
})();
