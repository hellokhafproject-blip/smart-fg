(function (global) {
  'use strict';

  function init(ctx) {
    const {
      E, $, L, ic, escHtml, state, canvas,
      getActivePreset, pushHistory, scheduleAutoSave,
      syncPasteboardOverlay, updateSlotDimReadout, applyCanvasZoom, SKIP_CSEL_IDS
    } = ctx;

    function syncCustomSelectUI(sel) {
      if (!sel || SKIP_CSEL_IDS.has(sel.id)) return;
      sel.style.display = 'none';
      sel.setAttribute('aria-hidden', 'true');
      sel.tabIndex = -1;
      let wrap = sel.nextElementSibling;
      if (!wrap || !wrap.classList.contains('c-sel') || wrap.dataset.forId !== sel.id) {
        wrap = document.createElement('div');
        wrap.className = 'c-sel';
        wrap.dataset.forId = sel.id;
        wrap.innerHTML = `<button type="button" class="c-sel-btn" aria-expanded="false"><span class="c-sel-lbl"></span><svg class="c-sel-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="c-sel-menu"></div>`;
        sel.insertAdjacentElement('afterend', wrap);
        const btn = wrap.querySelector('.c-sel-btn');
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = !wrap.classList.contains('open');
          document.querySelectorAll('.c-sel.open').forEach(w => { w.classList.remove('open'); const b = w.querySelector('.c-sel-btn'); if (b) b.setAttribute('aria-expanded', 'false'); });
          if (willOpen) {
            wrap.classList.add('open');
            btn.setAttribute('aria-expanded', 'true');
            const menu = wrap.querySelector('.c-sel-menu');
            if (menu) {
              const rc = btn.getBoundingClientRect();
              const spaceBelow = Math.max(0, window.innerHeight - rc.bottom - 12);
              const spaceAbove = Math.max(0, rc.top - 12);
              if (spaceBelow < 230 && spaceAbove > spaceBelow) {
                menu.style.top = 'auto';
                menu.style.bottom = 'calc(100% + 4px)';
                menu.style.maxHeight = Math.min(220, Math.max(110, Math.floor(spaceAbove))) + 'px';
              } else {
                menu.style.top = 'calc(100% + 4px)';
                menu.style.bottom = 'auto';
                menu.style.maxHeight = Math.min(220, Math.max(110, Math.floor(spaceBelow))) + 'px';
              }
            }
          }
        });
        wrap.querySelector('.c-sel-menu').addEventListener('click', (e) => {
          const opt = e.target.closest('.c-sel-opt');
          if (!opt) return;
          sel.value = opt.dataset.val;
          wrap.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          syncCustomSelectUI(sel);
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
      const opts = Array.from(sel.options || []);
      const activeOpt = opts.find(o => o.value === sel.value) || opts[0];
      const lblEl = wrap.querySelector('.c-sel-lbl');
      if (lblEl) lblEl.textContent = activeOpt ? activeOpt.textContent : '';
      const menuEl = wrap.querySelector('.c-sel-menu');
      if (menuEl) {
        menuEl.innerHTML = opts.map(o => `<button type="button" class="c-sel-opt ${o.value === sel.value ? 'act' : ''}" data-val="${String(o.value).replace(/"/g, '&quot;')}">${o.textContent}</button>`).join('');
      }
    }
    function syncAllCustomSelects(root = document) {
      root.querySelectorAll('select').forEach(syncCustomSelectUI);
    }

    function syncDynamicRightControls() {
      const pg = state.pages[state.activePageIdx];
      const slotCount = pg && pg.slots ? pg.slots.length : 0;
      if (slotCount > 0) state.activeSlotIdx = Math.max(0, Math.min(slotCount - 1, state.activeSlotIdx || 0));
      else state.activeSlotIdx = 0;

      if ($('#magCleanFrameNote')) $('#magCleanFrameNote').style.display = state.mode === 'magazine' ? 'block' : 'none';

      const curAlign = (pg && pg.titleAlign) || 'center';
      document.querySelectorAll('#txtAlignSeg [data-talign]').forEach(b => b.classList.toggle('act', b.dataset.talign === curAlign));
      syncSlidingPill($('#txtAlignSeg'), '[data-talign].act');

      if ($('#lblSlotIdx')) $('#lblSlotIdx').textContent = `${L('Slot', 'Slot')} ${state.activeSlotIdx + 1}/${Math.max(1, slotCount)}`;
      const thumbEl = $('#slotStatusThumb');
      const nameEl = $('#lblSlotPhotoName');
      const dimEl = $('#lblSlotPhotoDim');
      const activeSlot = pg && pg.slots && pg.slots[state.activeSlotIdx];
      const activePh = activeSlot && activeSlot.photoId ? state.photoMap[activeSlot.photoId] : null;
      if (thumbEl && nameEl && dimEl) {
        if (activePh && activePh.url) {
          thumbEl.innerHTML = `<img src="${activePh.url}" alt="">`;
          nameEl.textContent = activePh.name || L('Foto Terpasang', 'Placed Photo');
          updateSlotDimReadout(pg, state.activeSlotIdx, activeSlot, activePh);
        } else {
          thumbEl.textContent = L('Kosong', 'Empty');
          nameEl.textContent = L('Slot masih kosong', 'Slot is empty');
          dimEl.textContent = L('Seret foto atau klik Ganti Foto', 'Drop photo or click Replace Photo');
          dimEl.style.color = 'var(--mu)';
        }
      }
      if ($('#btnTogglePageLock')) {
        const isLocked = !!(pg && pg.locked);
        $('#btnTogglePageLock').classList.toggle('pr', isLocked);
        $('#btnTogglePageLock').innerHTML = `${ic('lock', 12)}${isLocked ? L('Halaman Terkunci', 'Page Locked') : L('Kunci Halaman', 'Lock Page')}`;
      }
      if ($('#btnRotatePagePhotos')) {
        const filledCount = (pg && pg.slots) ? pg.slots.filter(s => s && s.photoId).length : 0;
        $('#btnRotatePagePhotos').disabled = !(pg && pg.slots && pg.slots.length >= 2 && filledCount >= 1);
      }
      if ($('#btnSlotClearPhoto')) $('#btnSlotClearPhoto').disabled = !activePh;
      if ($('#btnSlotCenterFace')) $('#btnSlotCenterFace').disabled = !activePh;
      if ($('#selSlotFrameOverride')) $('#selSlotFrameOverride').value = (activeSlot && activeSlot.frameId) || '';
      if ($('#slSlotShape')) $('#slSlotShape').value = (activeSlot && activeSlot.shape) || 'auto';
      if ($('#rngSlotRot')) {
        const rVal = (activeSlot && activeSlot.rot) || 0;
        $('#rngSlotRot').value = rVal;
        if ($('#lblSlotRot')) $('#lblSlotRot').textContent = rVal + '°';
      }
      if ($('#btnSlotFlipX')) $('#btnSlotFlipX').classList.toggle('pr', !!(activeSlot && activeSlot.flipX));
      if ($('#selSlotShadow')) $('#selSlotShadow').value = (activeSlot && activeSlot.shadow) || 'none';
      if ($('#rngSlotBorderW')) {
        const bwVal = (activeSlot && activeSlot.borderWidth) || 0;
        $('#rngSlotBorderW').value = bwVal;
        if ($('#lblSlotBorderW')) $('#lblSlotBorderW').textContent = bwVal + 'px';
      }
      if ($('#inpSlotBorderC')) $('#inpSlotBorderC').value = (activeSlot && activeSlot.borderColor) || E.THEMES[state.themeId].accent || '#FFFFFF';
      if ($('#btnDupSlot')) $('#btnDupSlot').disabled = !activeSlot;
      if ($('#btnSlotPanoramaSplit')) {
        const phPano = activeSlot && activeSlot.photoId ? state.photos.find(p => p.id === activeSlot.photoId) : null;
        const canPano = state.mode === 'carousel' && !!(phPano && phPano.w > phPano.h);
        $('#btnSlotPanoramaSplit').style.display = canPano ? '' : 'none';
      }
      if ($('#btnSlotPickPhoto')) $('#btnSlotPickPhoto').disabled = slotCount === 0;
      if ($('#btnDelPage')) $('#btnDelPage').disabled = state.pages.length <= 1;
      if ($('#btnMovePrev')) $('#btnMovePrev').disabled = state.activePageIdx <= 0;
      if ($('#btnMoveNext')) $('#btnMoveNext').disabled = state.activePageIdx >= state.pages.length - 1;
      if ($('#btnCopyStyleNext')) $('#btnCopyStyleNext').disabled = state.activePageIdx >= state.pages.length - 1;
      if ($('#selSlotSwap')) {
        const opts = [`<option value="">${L('Tukar dengan...', 'Swap with...')}</option>`];
        for (let i = 0; i < slotCount; i++) {
          if (i !== state.activeSlotIdx) opts.push(`<option value="${i}">${L('Slot', 'Slot')} ${i + 1}</option>`);
        }
        $('#selSlotSwap').innerHTML = opts.join('');
        $('#selSlotSwap').value = '';
      }
    }

    function syncSelectOptions() {
      const pSel = $('#selPreset');
      const pList = Object.values(E.PRESETS).filter(p => p.mode === state.mode);
      pSel.innerHTML = pList.map(p => `<option value="${p.id}">${ctx.EN ? (p.labelEn || p.label) : p.label}</option>`).join('');
      if (!pList.some(p => p.id === state.presetId)) state.presetId = pList[0].id;
      pSel.value = state.presetId;

      $('#selTexture').innerHTML = Object.values(E.TEXTURES).map(t => `<option value="${t.id}">${ctx.EN ? t.labelEn : t.labelId}</option>`).join('');
      $('#selFrame').innerHTML = Object.values(E.FRAMES).map(f => `<option value="${f.id}">${ctx.EN ? f.labelEn : f.labelId}</option>`).join('');
      $('#selSticker').innerHTML = Object.values(E.STICKERS).map(s => `<option value="${s.id}">${ctx.EN ? s.labelEn : s.labelId}</option>`).join('');
      $('#selMomentType').innerHTML = Object.entries(E.MOMENT_TYPES).map(([k, v]) => `<option value="${k}">${ctx.EN ? (v.nameEn || v.nameId) : v.nameId}</option>`).join('');
      $('#selFont').innerHTML = Object.values(E.FONT_PAIRINGS).map(f => `<option value="${escHtml(f.id)}">${escHtml(f.name)}</option>`).join('');
      $('#selSlotFilter').innerHTML = Object.values(E.PHOTO_FILTERS).map(f => `<option value="${f.id}">${ctx.EN ? f.labelEn : f.labelId}</option>`).join('');
      $('#selCustomSticker').innerHTML = state.customStickers.length
        ? state.customStickers.map(s => `<option value="${escHtml(s.id)}">${escHtml(s.name)}</option>`).join('')
        : `<option value="">${L('(Belum ada PNG diunggah)','(No PNG uploaded yet)')}</option>`;
      const slShp = $('#slSlotShape');
      if (slShp) {
        slShp.innerHTML = Object.values(E.SLOT_SHAPES || {}).map(s => `<option value="${s.id}">${ctx.EN ? s.labelEn : s.labelId}</option>`).join('');
      }
      const sfOv = $('#selSlotFrameOverride');
      if (sfOv) {
        sfOv.innerHTML = `<option value="">${L('Ikuti Halaman', 'Follow Page')}</option>` + Object.values(E.FRAMES).map(f => `<option value="${f.id}">${ctx.EN ? f.labelEn : f.labelId}</option>`).join('');
      }
      syncDynamicRightControls();
      syncAllCustomSelects();
    }

    const PRESET_ICONS = {
      overwrite: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
      rename: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
      del: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>'
    };

    function renderSeriesList() {
      const tOver = L('Timpa dengan gaya kanvas saat ini','Overwrite with current canvas style');
      const tRen = L('Ubah nama preset','Rename preset');
      const tDel = L('Hapus preset','Delete preset');
      if (!E.SERIES_PRESETS.length) {
        $('#seriesList').innerHTML = `<div style="font-size:11px;color:var(--mu);padding:8px 4px">${L('Belum ada series preset. Klik "+ Simpan Gaya Ini" atau "Pulihkan Preset Bawaan".','No series presets. Click "+ Save Style" or "Restore Default Presets".')}</div>`;
        return;
      }
      const _pr = getActivePreset();
      const _isSp = state.mode === 'magazine';
      const _prAr = _pr.w / Math.max(1, _pr.h);
      $('#seriesList').innerHTML = E.SERIES_PRESETS.map(sp => {
        const _effThemeId = sp.themeId || (_isSp ? 'ivory' : 'minimal');
        const thObj = E.THEMES[_effThemeId] || E.THEMES.ivory || {};
        const thBg = thObj.bg || (_isSp ? '#F4EFE6' : '#222');
        const thInk = thObj.text || thObj.ink || (_isSp ? '#221C17' : '#f1f5f9');
        const _prBleed = (_pr && _pr.bleedMm) || state.bleedMm || 0;
        const seq = (_isSp ? sp.magazineSeq : sp.carouselSeq) || [];
        const previewItems = Array.from({ length: 10 }, (_, idx) => seq[Math.min(idx, Math.max(0, seq.length - 1))] || {});
        const miniHtml = previewItems.map((item, idx) => {
          const tpl = item && item.tplId ? E.getTemplate(state.mode, item.tplId) : null;
          const svg = tpl ? E.renderTemplateSvg(tpl, _isSp, _prAr, _prBleed, thBg) : '';
          const hasOrn = !_isSp && item && item.stickerId && item.stickerId !== 'none';
          const hasTxt = !!(tpl && (tpl.hasTitle || tpl.hasQuote || tpl.bottomTitle));
          const hasTex = !_isSp && !!(item && typeof item.textureId === 'string' && item.textureId.startsWith('img:'));
          const isBw = !_isSp && !!(item && (item.filter === 'bw' || item.filter === 'noir'));
          const tipParts = [`${_isSp ? 'Spread' : 'Slide'} ${idx + 1}`];
          if (hasTex) tipParts.push(L('Tekstur', 'Texture'));
          if (isBw) tipParts.push('B&W');
          const miniStyle = ` style="background:${thBg};color:${thInk};border-color:color-mix(in srgb,${thInk} 28%,transparent)"`;
          return `<span class="sp-mini${_isSp ? ' is-spread' : ''}${isBw ? ' is-bw' : ''}"${miniStyle} title="${tipParts.join(' · ')}">
            ${svg}
            ${(hasOrn || hasTxt || hasTex || isBw) ? `<span class="sp-dots">${isBw ? '<i class="sp-dot-bw" title="B&W"></i>' : ''}${hasOrn ? '<i class="sp-dot-orn"></i>' : ''}${hasTxt ? '<i class="sp-dot-txt"></i>' : ''}${hasTex ? '<i class="sp-dot-tex"></i>' : ''}</span>` : ''}
          </span>`;
        }).join('');
        return `<div role="button" tabindex="0" class="sp-card ${sp.id === state.seriesId ? 'act' : ''}" data-series="${sp.id}">
          <div class="sp-head">
            <div style="flex:1;min-width:0"><b>${escHtml(ctx.EN ? sp.nameEn : sp.nameId)}</b>${sp.eventCat ? ` <span class="sp-ev-badge is-${escHtml(sp.eventCat)}">${escHtml(({wedding:'Wedding',graduation:L('Wisuda','Grad'),event:'Event',editorial:'Editorial'})[sp.eventCat] || sp.eventCat)}</span>` : ''}<small>${escHtml(ctx.EN ? sp.descEn : sp.descId)}</small></div>
            <div style="display:flex;align-items:center;gap:5px;flex:none">
              <span class="sw-dot" style="background:${thBg}"></span>
              <div class="preset-acts">
                <button type="button" class="p-act-btn" data-sp-overwrite="${sp.id}" title="${tOver}" aria-label="${tOver}">${PRESET_ICONS.overwrite}</button>
                <button type="button" class="p-act-btn" data-sp-rename="${sp.id}" title="${tRen}" aria-label="${tRen}">${PRESET_ICONS.rename}</button>
                <button type="button" class="p-act-btn del" data-sp-delete="${sp.id}" title="${tDel}" aria-label="${tDel}">${PRESET_ICONS.del}</button>
              </div>
            </div>
          </div>
          <div class="sp-strip${_isSp ? ' is-spread' : ''}" aria-label="${L('Pratinjau 10 slide','10-slide preview')}">${miniHtml}</div>
        </div>`;
      }).join('');
    }

    function renderVisualPickers() {
      const pg = state.pages[state.activePageIdx];
      const activeTex = (pg && pg.textureId) || state.textureId;
      const activeFrm = (pg && pg.frameId) || state.frameId;
      const ornRef = getActiveOrnamentRef(pg);
      const activeStk = ornRef ? (ornRef.kind === 'xsticker' ? ornRef.obj.stickerId : (pg.stickerId || 'none')) : 'none';
      const th = E.THEMES[state.themeId] || E.THEMES.velvet;

      const tg = $('#texGrid');
      if (tg) {
        tg.innerHTML = Object.values(E.TEXTURES).map(t => {
          let thumbHtml = '';
          if (t.id.startsWith('img:')) {
            thumbHtml = `<div class="vpick-thumb cover"><img src="./assets/textures/${t.id.slice(4)}.jpg" loading="lazy" alt=""></div>`;
          } else {
            let bgCss = `background:${th.bg};`;
            if (t.id === 'velvet') {
              bgCss = `background:${th.bg};background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.11) 0 2px,rgba(0,0,0,.24) 2px 5px);`;
            } else if (t.id === 'grain') {
              bgCss = `background:${th.bg};background-image:radial-gradient(rgba(255,255,255,.22) 1px,transparent 1px),radial-gradient(rgba(0,0,0,.22) 1px,transparent 1px);background-size:6px 6px;background-position:0 0,3px 3px;`;
            } else if (t.id === 'linen') {
              bgCss = `background:color-mix(in srgb,${th.bg} 76%,#EAE4D8);background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.09) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(0,0,0,.09) 0 1px,transparent 1px 4px);`;
            } else if (t.id === 'gradient') {
              bgCss = `background:linear-gradient(155deg,color-mix(in srgb,${th.accent} 44%,${th.bg}) 0%,${th.bg} 55%,#00000070 100%);`;
            } else if (t.id === 'duotone_wash') {
              bgCss = `background:radial-gradient(circle at 50% 45%,color-mix(in srgb,${th.bg} 78%,#ffffff) 10%,${th.bg} 58%,#00000099 100%);`;
            } else if (t.id === 'split_horizon') {
              bgCss = `background:linear-gradient(180deg,color-mix(in srgb,${th.accent} 38%,${th.bg}) 0 48%,${th.bg} 52% 100%);`;
            }
            thumbHtml = `<div class="vpick-thumb" style="${bgCss}"></div>`;
          }
          return `<button type="button" class="vpick-card ${t.id === activeTex ? 'act' : ''}" data-vtex="${t.id}" title="${ctx.EN ? t.labelEn : t.labelId}">${thumbHtml}<span class="vpick-lbl">${ctx.EN ? t.labelEn : t.labelId}</span></button>`;
        }).join('');
      }

      const fg = $('#frameGrid');
      if (fg) {
        fg.innerHTML = Object.values(E.FRAMES).map(f => {
          let thumbHtml = '';
          if (f.png) {
            thumbHtml = `<div class="vpick-thumb"><img src="./assets/frames/${f.png}" loading="lazy" alt=""></div>`;
          } else {
            let inner = '';
            if (f.id === 'clean') inner = `<span style="width:26px;height:24px;border:1px dashed var(--mu);opacity:.65;border-radius:2px"></span>`;
            else if (f.id === 'rounded') inner = `<span style="width:26px;height:24px;border:2px solid var(--tx);border-radius:7px;background:var(--pn2)"></span>`;
            else if (f.id === 'hairline') inner = `<span style="width:26px;height:24px;border:1px solid ${th.accent};background:var(--pn2)"></span>`;
            else if (f.id === 'border') inner = `<span style="width:26px;height:24px;border:4px solid #ffffff;box-shadow:0 1px 4px rgba(0,0,0,.3);background:var(--pn2)"></span>`;
            else if (f.id === 'double_rule') inner = `<span style="width:26px;height:24px;border:1.5px solid #C6A667;padding:2px;display:flex"><span style="flex:1;border:1px solid #C6A667"></span></span>`;
            else if (f.id === 'corner_brackets') inner = `<svg width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="#C6A667" stroke-width="2"><path d="M1 7V1h6M19 1h6v6M1 17v6h6M19 23h6v-6"/></svg>`;
            else if (f.id === 'polaroid' || f.id === 'polaroid_wide') inner = `<span style="width:24px;height:26px;background:#fff;padding:2px 2px ${f.id === 'polaroid_wide' ? '9px' : '6px'};display:flex;box-shadow:0 1px 4px rgba(0,0,0,.35)"><span style="flex:1;background:#334155"></span></span>`;
            else if (f.id === 'matte' || f.id === 'matte_dark') inner = `<span style="width:28px;height:24px;background:${f.id === 'matte_dark' ? '#141418' : '#f4f1ea'};padding:4px;display:flex;border:1px solid var(--bd)"><span style="flex:1;background:${f.id === 'matte_dark' ? '#475569' : '#94a3b8'}"></span></span>`;
            else if (f.id === 'stamp') inner = `<svg width="28" height="24" viewBox="0 0 28 24"><path d="M2 2h24v20H2z" fill="#F7F4EC" stroke="#cbd5e1" stroke-dasharray="2 1.5" stroke-width="1.5"/><rect x="5" y="5" width="18" height="14" fill="#475569"/></svg>`;
            else if (f.id === 'torn') inner = `<svg width="28" height="24" viewBox="0 0 28 24"><polygon points="2,3 8,1 14,4 20,1 26,3 25,21 19,23 13,20 7,23 2,21" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/></svg>`;
            else if (f.id === 'film35') inner = `<svg width="28" height="22" viewBox="0 0 28 22"><rect width="28" height="22" rx="2" fill="#18181b"/><rect x="5" y="4" width="18" height="14" fill="#475569"/><path d="M2 3v2M2 8v2M2 13v2M2 18v2M26 3v2M26 8v2M26 13v2M26 18v2" stroke="#f8fafc" stroke-width="1.5"/></svg>`;
            else if (f.id === 'arch') inner = `<span style="width:22px;height:26px;border:2px solid #C6A667;border-radius:12px 12px 2px 2px;background:var(--pn2)"></span>`;
            else if (f.id === 'oval') inner = `<span style="width:20px;height:26px;border:2px solid #C6A667;border-radius:999px;background:var(--pn2)"></span>`;
            else inner = `<span style="width:24px;height:24px;border:2px solid #C6A667;border-radius:999px;background:var(--pn2)"></span>`;
            thumbHtml = `<div class="vpick-thumb">${inner}</div>`;
          }
          return `<button type="button" class="vpick-card ${f.id === activeFrm ? 'act' : ''}" data-vfrm="${f.id}" title="${ctx.EN ? f.labelEn : f.labelId}">${thumbHtml}<span class="vpick-lbl">${ctx.EN ? f.labelEn : f.labelId}</span></button>`;
        }).join('');
      }

      const sg = $('#stickerGrid');
      if (sg) {
        sg.innerHTML = Object.values(E.STICKERS).map(s => {
          let thumbHtml = '';
          if (s.id.startsWith('png:')) {
            thumbHtml = `<div class="vpick-thumb"><img src="./assets/stickers/${s.id.slice(4)}.webp" loading="lazy" alt=""></div>`;
          } else if (s.id === 'none') {
            thumbHtml = `<div class="vpick-thumb">${ic('close', 16)}</div>`;
          } else if (s.id === 'wax_seal') {
            thumbHtml = `<div class="vpick-thumb"><img src="./assets/stickers/wax-seal.webp" loading="lazy" alt=""></div>`;
          } else if (s.id === 'washi_tape') {
            thumbHtml = `<div class="vpick-thumb"><svg width="30" height="22" viewBox="0 0 30 22"><rect x="2" y="6" width="26" height="9" rx="1" transform="rotate(-8 15 11)" fill="#EFE6D5" stroke="#C8B99E"/></svg></div>`;
          } else if (s.id === 'stamp_heart') {
            thumbHtml = `<div class="vpick-thumb"><img src="./assets/stickers/heart-var-1.webp" loading="lazy" alt=""></div>`;
          } else if (s.id === 'floral_corner') {
            thumbHtml = `<div class="vpick-thumb"><svg width="28" height="28" viewBox="0 0 28 28"><g transform="translate(14 16)"><ellipse cx="0" cy="-6" rx="2.6" ry="6.5" transform="rotate(-38)" fill="#C6A66733" stroke="#C6A667" stroke-width="1"/><ellipse cx="0" cy="-6" rx="2.6" ry="6.5" transform="rotate(-14)" fill="#C6A66733" stroke="#C6A667" stroke-width="1"/><ellipse cx="0" cy="-6" rx="2.6" ry="6.5" transform="rotate(12)" fill="#C6A66733" stroke="#C6A667" stroke-width="1"/><ellipse cx="0" cy="-6" rx="2.6" ry="6.5" transform="rotate(36)" fill="#C6A66733" stroke="#C6A667" stroke-width="1"/></g></svg></div>`;
          } else if (s.id === 'monogram_crest') {
            thumbHtml = `<div class="vpick-thumb"><svg width="28" height="28" viewBox="0 0 28 28"><circle cx="14" cy="14" r="11.5" fill="none" stroke="#C6A667" stroke-width="1.4"/><circle cx="14" cy="14" r="9.4" fill="none" stroke="#C6A667" stroke-width="0.7"/><polygon points="14,2.5 15,3.5 14,4.5 13,3.5" fill="#C6A667"/><polygon points="14,23.5 15,24.5 14,25.5 13,24.5" fill="#C6A667"/><polygon points="2.5,14 3.5,13 4.5,14 3.5,15" fill="#C6A667"/><polygon points="23.5,14 24.5,13 25.5,14 24.5,15" fill="#C6A667"/><text x="14" y="16.8" text-anchor="middle" font-size="8" font-weight="700" font-family="Georgia,serif" fill="#C6A667">S·L</text></svg></div>`;
          } else if (s.id === 'editorial_rule') {
            thumbHtml = `<div class="vpick-thumb"><svg width="42" height="20" viewBox="0 0 42 20"><polygon points="3,10 17,8.7 17,11.3" fill="#C6A667"/><polygon points="39,10 25,8.7 25,11.3" fill="#C6A667"/><path d="M21 5 Q22.2 8.8 26 10 Q22.2 11.2 21 15 Q19.8 11.2 16 10 Q19.8 8.8 21 5 Z" fill="#C6A667"/><circle cx="18.2" cy="10" r="0.8" fill="#C6A667"/><circle cx="23.8" cy="10" r="0.8" fill="#C6A667"/></svg></div>`;
          } else if (s.id === 'date_badge') {
            const _dt = new Date();
            const _mns = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
            const _dm = _mns[_dt.getMonth()];
            const _dd = String(_dt.getDate()).padStart(2, '0');
            const _dy = String(_dt.getFullYear());
            thumbHtml = `<div class="vpick-thumb"><svg width="30" height="36" viewBox="0 0 30 36"><rect x="2" y="2" width="26" height="32" fill="#FBF9F5" stroke="#C6A667" stroke-width="1"/><rect x="4" y="4" width="22" height="28" fill="none" stroke="#C6A667" stroke-width="0.6"/><text x="15" y="10" text-anchor="middle" font-size="4.5" font-weight="700" letter-spacing="1" fill="#C6A667">${_dm}</text><line x1="8" y1="12.5" x2="22" y2="12.5" stroke="#C6A667" stroke-width="0.6"/><text x="15" y="22.5" text-anchor="middle" font-size="11" font-weight="700" font-family="Georgia,serif" fill="#1E293B">${_dd}</text><text x="15" y="29.5" text-anchor="middle" font-size="4.2" fill="#64748B">${_dy}</text></svg></div>`;
          } else if (s.id === 'custom_png') {
            thumbHtml = `<div class="vpick-thumb">${ic('image', 16)}</div>`;
          } else {
            thumbHtml = `<div class="vpick-thumb">${ic('sparkles', 15)}</div>`;
          }
          return `<button type="button" class="vpick-card ${s.id === activeStk ? 'act' : ''}" data-vstk="${s.id}" title="${ctx.EN ? s.labelEn : s.labelId}">${thumbHtml}<span class="vpick-lbl">${ctx.EN ? s.labelEn : s.labelId}</span></button>`;
        }).join('');
      }

      const getFontWeightFor = (f) => {
        const fam = String(f.title || '').split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
        if (/black/i.test(f.id)) return 900;
        if (/light|airy/i.test(f.id)) return 300;
        if (/reg|fine/i.test(f.id)) return 400;
        if (/brittany|thesignature|authentic|cerita|april|aboutheart|alex brush|bebas|bodoni|baskerville|eb garamond|courier|system-ui/.test(fam)) return 400;
        return 700;
      };
      const safeFontAttr = (v) => String(v || '').replace(/"/g, "'");
      const fng = $('#fontGrid');
      if (fng) {
        const allFonts = Object.values(E.FONT_PAIRINGS).sort((a, b) => (b.isCustom ? 1 : 0) - (a.isCustom ? 1 : 0));
        fng.innerHTML = allFonts.map(f => {
          const fw = getFontWeightFor(f);
          const fst = /italic/i.test(f.id) ? 'italic' : 'normal';
          const delBtn = f.isCustom ? `<span class="font-del-btn" data-delfont="${f.id}" title="${L('Hapus Font','Delete Font')}">&times;</span>` : '';
          return `<button type="button" class="font-card ${f.id === state.fontId ? 'act' : ''}" data-vfnt="${f.id}" title="${String(f.name || '').replace(/"/g, '&quot;')}">
            ${delBtn}
            <div class="font-card-pair" style="justify-content:flex-start">
              <span class="font-card-sample" style="font-family:${safeFontAttr(f.title)};font-weight:${fw};font-style:${fst};font-size:21px">Aa Bb</span>
            </div>
            <span class="font-card-name" style="font-family:${safeFontAttr(f.sans)}">${escHtml(f.name)}</span>
          </button>`;
        }).join('');
        if (document.fonts && typeof document.fonts.load === 'function' && !fng.dataset.fontsTriggered) {
          fng.dataset.fontsTriggered = '1';
          const loads = [];
          Object.values(E.FONT_PAIRINGS).forEach(f => {
            const fw = getFontWeightFor(f);
            const tFam = String(f.title || '').split(',')[0].replace(/['"]/g, '').trim();
            const sFam = String(f.script || '').split(',')[0].replace(/['"]/g, '').trim();
            if (tFam && tFam !== 'Georgia' && tFam !== 'system-ui') loads.push(document.fonts.load(`${fw} 18px "${tFam}"`));
            if (sFam && sFam !== 'Georgia' && sFam !== 'system-ui') loads.push(document.fonts.load(`400 14px "${sFam}"`));
          });
          Promise.allSettled(loads).then(() => { drawPreview(); renderStrip(); });
          if (typeof document.fonts.addEventListener === 'function') {
            document.fonts.addEventListener('loadingdone', () => { drawPreview(); renderStrip(); });
          }
        }
      }
    }

    function renderFontMixUI() {
      const box = $('#fmBox');
      const grid = $('#fontGrid');
      const tPreset = $('#fmTabPreset');
      const tMix = $('#fmTabMix');
      if (!box || !grid || !tPreset || !tMix) return;
      const fm = state.fontMix || (state.fontMix = { enabled: false, title: 'boska', accent: 'telma', sans: 'switzer', lockup: 'stack' });
      tPreset.classList.toggle('act', !fm.enabled);
      tMix.classList.toggle('act', !!fm.enabled);
      grid.style.display = fm.enabled ? 'none' : '';
      box.classList.toggle('open', !!fm.enabled);

      const catLabel = { serif: L('Serif — Editorial', 'Serif — Editorial'), sans: L('Sans — Bersih / Folio', 'Sans — Clean / Folio'), display: L('Display — Kontras', 'Display — Contrast'), script: L('Script — Aksen', 'Script — Accent') };
      const buildOpts = (selId, includeNone) => {
        const groups = ['serif', 'sans', 'display', 'script'];
        const noneOpt = includeNone ? `<option value="none"${selId === 'none' ? ' selected' : ''}>${L('— Tanpa Aksen —', '— No Accent —')}</option>` : '';
        return noneOpt + groups.map(g => {
          const items = (E.FONT_MIX_CATALOG || []).filter(f => f.cat === g);
          if (!items.length) return '';
          return `<optgroup label="${catLabel[g]}">${items.map(f => `<option value="${f.id}"${f.id === selId ? ' selected' : ''}>${f.name} · ${L(f.moodId, f.moodEn)}</option>`).join('')}</optgroup>`;
        }).join('');
      };
      const sTitle = $('#fmSelTitle'), sAccent = $('#fmSelAccent'), sSans = $('#fmSelSans');
      if (sTitle && sTitle.dataset.ready !== '1') {
        sTitle.innerHTML = buildOpts(fm.title, false);
        sTitle.dataset.ready = '1';
      } else if (sTitle) sTitle.value = fm.title;
      if (sAccent && sAccent.dataset.ready !== '1') {
        sAccent.innerHTML = buildOpts(fm.accent || 'none', true);
        sAccent.dataset.ready = '1';
      } else if (sAccent) sAccent.value = fm.accent || 'none';
      if (sSans && sSans.dataset.ready !== '1') {
        sSans.innerHTML = buildOpts(fm.sans, false);
        sSans.dataset.ready = '1';
      } else if (sSans) sSans.value = fm.sans;

      const tItem = E.getFontMixItem ? E.getFontMixItem(fm.title) : null;
      const aItem = fm.accent && fm.accent !== 'none' && E.getFontMixItem ? E.getFontMixItem(fm.accent) : null;
      const sItem = E.getFontMixItem ? E.getFontMixItem(fm.sans) : null;
      const prev = $('#fmPreview');
      if (prev) {
        prev.dataset.lockup = fm.lockup || 'stack';
        const pt = $('#fmPrevTitle'), pa = $('#fmPrevAccent'), ps = $('#fmPrevSans');
        if (pt && tItem) {
          pt.style.fontFamily = tItem.family;
          pt.style.fontWeight = String(tItem.weight || 400);
          pt.style.fontStyle = tItem.style || 'normal';
        }
        if (pa) {
          if (aItem) {
            pa.style.display = '';
            pa.style.fontFamily = aItem.family;
            pa.style.fontWeight = String(aItem.weight || 400);
            pa.style.fontStyle = aItem.style || 'normal';
          } else {
            pa.style.display = 'none';
          }
        }
        if (ps && sItem) {
          ps.style.fontFamily = sItem.family;
          ps.style.fontWeight = String(sItem.weight || 400);
        }
      }
      const badge = $('#fmBadge');
      if (badge && E.validateFontMix) {
        const v = E.validateFontMix(fm.title, fm.accent, fm.sans);
        badge.className = 'fm-badge ' + (v.level === 'warn' ? 'warn' : 'ok');
        badge.textContent = (v.level === 'warn' ? '⚠ ' : '✓ ') + L(v.msgId, v.msgEn);
      }
      document.querySelectorAll('#fmLockups button').forEach(b => b.classList.toggle('act', b.dataset.lockup === (fm.lockup || 'stack')));
      const qk = $('#fmQuick');
      if (qk && qk.dataset.ready !== '1' && Array.isArray(E.FONT_MIX_QUICK_PAIRS)) {
        qk.innerHTML = E.FONT_MIX_QUICK_PAIRS.map(q => `<button type="button" data-fmq="${q.id}">${L(q.labelId, q.labelEn)}</button>`).join('');
        qk.dataset.ready = '1';
      }
    }

    function getStyleTargetPageIndices() {
      if (state.stylePageScope === 'all') return state.pages.map((_, i) => i);
      if (state.stylePageScope === 'select') {
        const arr = Array.from(state.styleSelectedPages || []).filter(i => i >= 0 && i < state.pages.length);
        return arr.length ? arr : [state.activePageIdx];
      }
      return [state.activePageIdx];
    }

    function renderStyleScopeUI() {
      const pBar = $('#stylePageScopeBar');
      if (pBar) pBar.querySelectorAll('[data-spscope]').forEach(b => b.classList.toggle('act', b.dataset.spscope === state.stylePageScope));
      const pList = $('#styleScopePages');
      if (pList) {
        pList.style.display = state.stylePageScope === 'select' ? 'flex' : 'none';
        if (state.stylePageScope === 'select') {
          pList.innerHTML = state.pages.map((_, i) => `<button type="button" class="scope-pg-btn ${state.styleSelectedPages.has(i) ? 'act' : ''}" data-spg="${i}">${i + 1}</button>`).join('');
        }
      }
      const fBar = $('#styleFrameScopeBar');
      if (fBar) fBar.querySelectorAll('[data-sfscope]').forEach(b => b.classList.toggle('act', b.dataset.sfscope === state.styleFrameScope));
    }

    function getActiveOrnamentRef(pg) {
      if (!pg) return null;
      if (state.activeOrnamentUid && state.activeOrnamentUid.startsWith('xsticker:')) {
        const id = state.activeOrnamentUid.slice(9);
        const xs = (pg.extraStickers || []).find(s => s.id === id);
        if (xs) return { kind: 'xsticker', uid: state.activeOrnamentUid, obj: xs };
      }
      if (pg.stickerId && pg.stickerId !== 'none') {
        return { kind: 'sticker', uid: 'sticker', obj: pg };
      }
      if (Array.isArray(pg.extraStickers) && pg.extraStickers.length) {
        const first = pg.extraStickers[0];
        state.activeOrnamentUid = 'xsticker:' + first.id;
        return { kind: 'xsticker', uid: state.activeOrnamentUid, obj: first };
      }
      state.activeOrnamentUid = 'sticker';
      return { kind: 'sticker', uid: 'sticker', obj: pg };
    }

    function renderOrnamentChips() {
      const el = $('#ornamentChips');
      const pg = state.pages[state.activePageIdx];
      if (!el || !pg) return;
      const chips = [];
      if (pg.stickerId && pg.stickerId !== 'none') {
        const st = E.STICKERS[pg.stickerId];
        const lbl = st ? (ctx.EN ? st.labelEn : st.labelId) : pg.stickerId;
        chips.push({ uid: 'sticker', lbl: `${L('Utama','Main')}: ${lbl}` });
      }
      (pg.extraStickers || []).forEach((xs, idx) => {
        const st = E.STICKERS[xs.stickerId];
        const lbl = st ? (ctx.EN ? st.labelEn : st.labelId) : xs.stickerId;
        chips.push({ uid: 'xsticker:' + xs.id, lbl: `#${idx + 2}: ${lbl}` });
      });
      const ref = getActiveOrnamentRef(pg);
      if (!chips.length) {
        el.innerHTML = `<span style="font-size:11px;color:var(--mu)">${L('Belum ada ornamen aktif. Pilih dari galeri di bawah atau klik + Tambah Ornamen.','No active ornament. Pick one below or click + Add Ornament.')}</span>`;
        return;
      }
      el.innerHTML = chips.map(c => `<button type="button" class="orn-chip ${ref && ref.uid === c.uid ? 'act' : ''}" data-ornuid="${c.uid}"><span>${c.lbl}</span><span class="orn-chip-del" data-orndel="${c.uid}" title="${L('Hapus','Delete')}">&times;</span></button>`).join('');
    }

    function getThemePaletteSwatches() {
      const t = E.THEMES[state.themeId] || E.THEMES.velvet;
      const raw = [t.bg, t.card, t.text, t.muted, t.accent, t.border, '#FFFFFF', '#111114'];
      const out = [];
      raw.forEach(c => {
        if (typeof c !== 'string' || !c.startsWith('#')) return;
        const up = c.toUpperCase();
        if (!out.includes(up)) out.push(up);
      });
      return out.slice(0, 8);
    }

    function renderColorSwatchBars(activeBgHex, activeTitleHex) {
      const swatches = getThemePaletteSwatches();
      const pg = state.pages[state.activePageIdx];
      const t = E.THEMES[state.themeId] || E.THEMES.velvet;
      const bgHex = String(activeBgHex || (pg && pg.bgColor) || t.bg || '#FFFFFF').toUpperCase();
      const titleHex = String(activeTitleHex || (pg && pg.titleColor) || t.text || '#FFFFFF').toUpperCase();
      const buildBar = (barId, activeHex, dataAttr, eyeTarget) => {
        const bar = $(barId);
        if (!bar) return;
        const eyeAct = state.eyedropperTarget === eyeTarget ? 'pr' : '';
        bar.innerHTML = `<div class="pal-dots">${swatches.map(hex =>
          `<button type="button" class="pal-dot ${hex === activeHex ? 'act' : ''}" ${dataAttr}="${hex}" style="background:${hex}" title="${hex}" aria-label="${hex}"></button>`
        ).join('')}</div>`
        + `<div class="pal-acts"><button type="button" class="pal-custom pal-ico" ${dataAttr}-custom="1" title="${L('Pilih warna kustom', 'Custom color picker')}" aria-label="${L('Warna Kustom', 'Custom Color')}">+</button>`
        + `<button type="button" class="pal-custom pal-ico ${eyeAct}" ${dataAttr}-eye="${eyeTarget}" title="${L('Ambil warna dari kanvas (Pipet)', 'Pick color from canvas')}" aria-label="${L('Pipet Warna', 'Eyedropper')}">${ic('pipette', 12)}</button></div>`;
      };
      buildBar('#bgSwatchBar', bgHex, 'data-bgsw', 'bg');
      buildBar('#titleSwatchBar', titleHex, 'data-ttlsw', 'title');
      if ($('#lblBgHex')) $('#lblBgHex').textContent = bgHex;
      if ($('#lblTitleHex')) $('#lblTitleHex').textContent = titleHex;
    }

    function renderThemes() {
      $('#themeSwatches').innerHTML = Object.values(E.THEMES).map(t => {
        const bg = t.bg || '#FFFFFF', tx = t.text || '#111114', ac = t.accent || tx;
        const tip = `${t.name} — BG ${String(bg).toUpperCase()} · ${L('Teks','Text')} ${String(tx).toUpperCase()}`;
        return `<button type="button" class="sw-btn ${t.id === state.themeId ? 'act' : ''}" data-theme="${t.id}" title="${tip}">`
          + `<span class="sw-chip" style="background:${bg}"><i style="background:${tx}"></i><em style="background:${ac}"></em></span>`
          + `<span class="sw-name">${t.name}</span></button>`;
      }).join('');
      renderColorSwatchBars();
    }

    function renderTemplates() {
      const pg = state.pages[state.activePageIdx];
      const activePr = getActivePreset();
      const isSpread = activePr.isSpread;
      const prAspect = activePr.w / Math.max(1, activePr.h);
      const rawList = E.TEMPLATES[state.mode] || [];
      const cats = state.mode === 'magazine'
        ? [['all',L('Semua','All')],['safe',L('Aman','Safe')],['1','0–1'],['2','2'],['3-4','3–4'],['5-6','5–6'],['7-12','7–12']]
        : [['all',L('Semua','All')],['1','1'],['2','2'],['3','3'],['4-6','4–6'],['7-9','7–12']];
      const tfBar = $('#tplFilterBar');
      if (tfBar) {
        const curBtns = tfBar.querySelectorAll('button[data-tcat]');
        const sameCats = curBtns.length === cats.length && cats.every(([k], i) => curBtns[i] && curBtns[i].dataset.tcat === k);
        if (sameCats) {
          cats.forEach(([k, lbl], i) => {
            curBtns[i].classList.toggle('pr', state.tplCat === k);
            if (curBtns[i].textContent !== lbl) curBtns[i].textContent = lbl;
          });
        } else {
          tfBar.innerHTML = cats.map(([k, lbl]) =>
            `<button type="button" class="btn sm ${state.tplCat === k ? 'pr' : ''}" data-tcat="${k}" style="min-height:26px;padding:0 8px;font-size:11px">${lbl}</button>`
          ).join('');
        }
        syncSlidingPill(tfBar, '[data-tcat].pr');
      }
      const list = rawList.filter(t => {
        if (state.tplCat === 'all') return true;
        if (state.mode === 'magazine') return state.tplCat === 'safe' ? !t.isPanoramic : t.cat === state.tplCat;
        const n = t.slots.length;
        if (state.tplCat === '4-6') return n >= 4 && n <= 6;
        if (state.tplCat === '7-9') return n >= 7;
        if (state.tplCat === '4+') return n >= 4;
        return String(n) === state.tplCat;
      });
      const tOver = L('Timpa dengan layout halaman ini','Overwrite with current page layout');
      const tRen = L('Ubah nama layout','Rename layout');
      const tDel = L('Hapus layout','Delete layout');
      if (!list.length) {
        $('#tplGrid').innerHTML = `<div style="grid-column:1/-1;font-size:11px;color:var(--mu);padding:8px 4px">${L('Tidak ada layout pada kategori ini.','No layouts in this category.')}</div>`;
        return;
      }
      const _actTh = (E.THEMES && E.THEMES[state.themeId]) || (E.THEMES && E.THEMES.ivory) || {};
      const _tBg = _actTh.bg || '#22242c';
      const _tInk = _actTh.text || _actTh.ink || '#f1f5f9';
      const _tBleed = (activePr && activePr.bleedMm) || state.bleedMm || 0;
      $('#tplGrid').innerHTML = list.map(t =>
        `<div role="button" tabindex="0" class="tpl-btn${state.mode === 'magazine' ? ' is-mag' : ''}${pg && pg.tplId === t.id ? ' act' : ''}" data-tpl="${t.id}">
          <div class="tpl-btn-main"><span class="tpl-svg-wrap${isSpread ? ' is-spread' : ''}" style="background:${_tBg};color:${_tInk};--tpl-bg:${_tBg};border-color:color-mix(in srgb,${_tInk} 26%,transparent)">${E.renderTemplateSvg(t, isSpread, prAspect, _tBleed, _tBg)}</span><span class="tpl-lbl">${escHtml(ctx.EN ? (t.nameEn || t.name) : t.name)}${state.mode === 'magazine' && t.isPanoramic ? ' <em class="tpl-pano-badge" title="Melintasi lipatan tengah — khusus album layflat">PANO</em>' : ''}</span></div>
          <div class="preset-acts">
            <button type="button" class="p-act-btn" data-tpl-overwrite="${t.id}" title="${tOver}" aria-label="${tOver}">${PRESET_ICONS.overwrite}</button>
            <button type="button" class="p-act-btn" data-tpl-rename="${t.id}" title="${tRen}" aria-label="${tRen}">${PRESET_ICONS.rename}</button>
            <button type="button" class="p-act-btn del" data-tpl-delete="${t.id}" title="${tDel}" aria-label="${tDel}">${PRESET_ICONS.del}</button>
          </div>
        </div>`
      ).join('');
    }

    function getSortedFilteredPhotos() {
      const usedCounts = new Map();
      state.pages.forEach(pg => (pg.slots || []).forEach(s => {
        if (s && s.photoId) usedCounts.set(s.photoId, (usedCounts.get(s.photoId) || 0) + 1);
      }));
      const list = state.photos.filter(p => {
        const cnt = usedCounts.get(p.id) || 0;
        if (state.trayFilter === 'unused') return cnt === 0;
        if (state.trayFilter === 'used') return cnt > 0;
        return true;
      });
      if (state.traySort === 'exif') {
        list.sort((a, b) => {
          const diff = (Number(a.exifTs) || 0) - (Number(b.exifTs) || 0);
          if (diff !== 0) return diff;
          return (a.uploadSeq || 0) - (b.uploadSeq || 0);
        });
      } else if (state.traySort === 'name') {
        list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), undefined, { numeric: true, sensitivity: 'base' }));
      } else {
        list.sort((a, b) => (a.uploadSeq || 0) - (b.uploadSeq || 0));
      }
      return { list, usedCounts };
    }

    function renderTray() {
      $('#mobPhCnt').textContent = state.photos.length;
      const { list, usedCounts } = getSortedFilteredPhotos();
      const selCount = state.selectedPhotoIds.size;
      if ($('#btnTrayMulti')) $('#btnTrayMulti').classList.toggle('pr', state.trayMulti);
      if ($('#trayBatchBar')) $('#trayBatchBar').style.display = state.trayMulti ? 'flex' : 'none';
      if ($('#lblBatchCount')) $('#lblBatchCount').textContent = L(`${selCount} dipilih`, `${selCount} selected`);
      if ($('#btnBatchInsert')) $('#btnBatchInsert').disabled = selCount === 0;
      $('#photoTray').innerHTML = list.map((p, i) => {
        const cnt = usedCounts.get(p.id) || 0;
        const isSel = state.trayMulti && state.selectedPhotoIds.has(p.id);
        const chk = state.trayMulti ? `<span class="ph-chk">${isSel ? ic('check', 10) : ''}</span>` : '';
        return `<div class="ph-item ${cnt ? 'used' : ''} ${isSel ? 'sel' : ''}" draggable="${state.trayMulti ? 'false' : 'true'}" data-ph="${escHtml(p.id)}" title="${escHtml(p.name)} (${p.w}×${p.h})"><img src="${p.url}" alt="">${chk}<span class="ph-badge">${cnt ? ic('check', 10) + (cnt > 1 ? ' ' + cnt : '') : (i + 1)}</span></div>`;
      }).join('');
    }

    function triggerCanvasAnim(cls) {
      const box = $('#canvasBox');
      if (!box || !cls || document.documentElement.dataset.anim === 'none') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      box.classList.remove('pg-anim-next', 'pg-anim-prev', 'canvas-drop-spring');
      void box.offsetWidth;
      box.classList.add(cls);
      if (box._animEndHandler) box.removeEventListener('animationend', box._animEndHandler);
      box._animEndHandler = (ev) => {
        if (ev.target !== box) return;
        box.classList.remove('pg-anim-next', 'pg-anim-prev', 'canvas-drop-spring');
        box.removeEventListener('animationend', box._animEndHandler);
        box._animEndHandler = null;
      };
      box.addEventListener('animationend', box._animEndHandler);
    }

    function renderStrip(stagger = false) {
      const strip = $('#pageStrip');
      const preset = getActivePreset();
      const thumbH = 56;
      const thumbW = Math.round(thumbH * (preset.w / preset.h));
      strip.innerHTML = state.pages.map((pg, i) =>
        `<button type="button" class="pg-thumb ${i === state.activePageIdx ? 'act' : ''}${stagger ? ' stagger-in' : ''}"${stagger ? ` style="--stagger-i:${i}"` : ''} draggable="true" data-pg="${i}"><canvas width="${thumbW * 2}" height="${thumbH * 2}"></canvas><span>${state.mode === 'carousel' ? L('Slide','Slide') : L('Spread','Spread')} ${i + 1}${pg.locked ? ' · 🔒' : ''}</span></button>`
      ).join('');
      strip.querySelectorAll('.pg-thumb canvas').forEach((tc, i) => {
        E.renderPageToCanvas(tc, state.pages[i], {
          preset, themeId: state.themeId, textureId: state.textureId,
          frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
          photoMap: state.photoMap, customStickerMap: state.customStickerMap,
          brandTitle: state.brandTitle, showGuides: false, selectedSlotIdx: -1,
          pageNum: i + 1, totalPages: state.pages.length
        });
      });
      const actThumb = strip.querySelector('.pg-thumb.act');
      if (actThumb && actThumb.scrollIntoView) {
        actThumb.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      }
    }

    function syncInputs() {
      const isMag = state.mode === 'magazine';
      if ($('#selTraySort')) $('#selTraySort').value = state.traySort || 'upload';
      if ($('#chkSplitSpread')) $('#chkSplitSpread').checked = !!state.splitSpread;
      $('#magPrintOpts').style.display = isMag ? 'block' : 'none';
      if (isMag) {
        $('#selMagBasis').value = state.magBasis;
        $('#selBleedMm').value = String(state.bleedMm);
        const pr = getActivePreset();
        const sheets = state.pages.length;
        $('#printSpecBox').innerHTML =
          `<b>Trim:</b> ${pr.trimCmW}×${pr.trimCmH} cm (${state.magBasis === 'closed' ? L('1 Hal Tertutup ','Closed Page ') + pr.baseW + '×' + pr.baseH : L('Bentang Langsung','Open Spread')})<br>` +
          `<b>+Bleed:</b> ${pr.cmW.toFixed(1)}×${pr.cmH.toFixed(1)} cm · ${pr.w}×${pr.h} px<br>` +
          `<b>Total:</b> ${sheets} ${L('Sheet','Sheet(s)')} (${sheets * 2} ${L('Halaman','Pages')}) · ${L('Cek kuota sheet percetakan.','Verify lab sheet limits.')}`;
      }
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;
      $('#selTexture').value = pg.textureId || state.textureId;
      $('#selFrame').value = pg.frameId || state.frameId;
      renderStyleScopeUI();
      renderOrnamentChips();
      const ornRef = getActiveOrnamentRef(pg);
      const isXStk = ornRef && ornRef.kind === 'xsticker';
      const activeStkId = isXStk ? (ornRef.obj.stickerId || 'none') : (pg.stickerId || 'none');
      $('#selSticker').value = activeStkId;
      $('#selCustomSticker').value = pg.customStickerId || (state.customStickers[0] ? state.customStickers[0].id : '');
      $('#customStickerWrap').style.display = (!isXStk && pg.stickerId === 'custom_png') ? 'block' : 'none';
      $('#stickerPosBox').style.display = (activeStkId && activeStkId !== 'none') ? 'block' : 'none';
      if (isXStk) {
        $('#rngStX').value = ornRef.obj.x || 0;
        $('#rngStY').value = ornRef.obj.y || 0;
        $('#rngStScale').value = ornRef.obj.scale || 1;
        $('#lblStScale').textContent = `${(ornRef.obj.scale || 1).toFixed(2)}×`;
        if ($('#rngStRot')) { $('#rngStRot').value = ornRef.obj.rot || 0; $('#lblStRot').textContent = `${ornRef.obj.rot || 0}°`; }
        const opVal = ornRef.obj.opacity != null ? ornRef.obj.opacity : 1;
        if ($('#rngStOp')) { $('#rngStOp').value = opVal; $('#lblStOp').textContent = `${Math.round(opVal * 100)}%`; }
      } else {
        $('#rngStX').value = pg.stickerX || 0;
        $('#rngStY').value = pg.stickerY || 0;
        $('#rngStScale').value = pg.stickerScale || 1;
        $('#lblStScale').textContent = `${(pg.stickerScale || 1).toFixed(2)}×`;
        if ($('#rngStRot')) { $('#rngStRot').value = pg.stickerRot || 0; $('#lblStRot').textContent = `${pg.stickerRot || 0}°`; }
        const tplStk = E.getTemplate(state.mode, pg.tplId);
        const lStk = E.ensurePageLayers(pg, tplStk).find(l => l.uid === 'sticker:main' || l.uid === 'sticker');
        const opVal = lStk && lStk.opacity != null ? lStk.opacity : 1;
        if ($('#rngStOp')) { $('#rngStOp').value = opVal; $('#lblStOp').textContent = `${Math.round(opVal * 100)}%`; }
      }

      $('#selMomentType').value = state.momentType;
      $('#inpLocation').value = state.location || '';
      if ($('#btnTrimClip')) $('#btnTrimClip').style.display = (state.mode === 'magazine') ? '' : 'none';
      $('#selFont').value = state.fontId;
      renderFontMixUI();
      $('#inpTitle').value = pg.title || '';
      $('#inpSub').value = pg.subtitle || '';
      $('#inpQuote').value = pg.quote || '';
      $('#inpEdgeText').value = pg.edgeText || '';
      $('#inpBrand').value = state.brandTitle || '';
      $('#rngTitleScale').value = pg.titleScale || 1;
      if ($('#rngLineHeight')) {
        const lh = pg.titleLineHeight || 1.25;
        $('#rngLineHeight').value = lh;
        if ($('#lblLineHeight')) $('#lblLineHeight').textContent = lh.toFixed(2);
      }
      if ($('#rngLetterSpacing')) {
        const ls = pg.titleLetterSpacing || 0;
        $('#rngLetterSpacing').value = ls;
        if ($('#lblLetterSpacing')) $('#lblLetterSpacing').textContent = (ls >= 0 ? '+' : '') + ls.toFixed(2) + 'em';
      }
      if ($('#chkAutoTheme')) $('#chkAutoTheme').checked = !!state.autoTheme;
      $('#lblTScale').textContent = `${(pg.titleScale || 1).toFixed(2)}×`;
      $('#rngTitleOffX').value = pg.titleOffsetX || 0;
      $('#rngTitleOffY').value = pg.titleOffsetY || 0;
      const curTitleHex = (pg.titleColor || E.THEMES[state.themeId].text || '#FFFFFF').toUpperCase();
      const curBgHex = (pg.bgColor || E.THEMES[state.themeId].bg || '#FFFFFF').toUpperCase();
      $('#inpTitleColor').value = curTitleHex;
      $('#inpBgColor').value = curBgHex;
      renderColorSwatchBars(curBgHex, curTitleHex);

      syncDynamicRightControls();
      const slot = (pg.slots && pg.slots[state.activeSlotIdx]) || { zoom: 1, panX: 0, panY: 0, filter: 'color' };
      $('#selSlotFilter').value = slot.filter || 'color';
      $('#rngZoom').value = slot.zoom || 1;
      $('#lblZoom').textContent = `${(slot.zoom || 1).toFixed(2)}×`;
      $('#rngPanX').value = slot.panX || 0;
      $('#rngPanY').value = slot.panY || 0;
      syncAllCustomSelects();
    }

    function renderPreFlight() {
      const pr = getActivePreset();
      const warns = E.runPreFlight(state.pages, pr, state.photoMap).slice();
      if (pr && pr.isSpread) {
        let gutterCross = 0;
        const _sm = E.getSpreadMetrics(pr, pr.bleedMm != null ? pr.bleedMm : (pr.bleedCm || 0) * 10, 8);
        const gMin = _sm.gutter ? _sm.gutter[0] : 0.485, gMax = _sm.gutter ? _sm.gutter[1] : 0.515;
        state.pages.forEach(pg => {
          if (pg.slotBoxes) {
            Object.values(pg.slotBoxes).forEach(b => {
              if (Array.isArray(b) && b.length >= 4) {
                const x1 = b[0], x2 = b[0] + b[2];
                // Only warn for narrow/partial crossings or non-full-bleed boxes
                if (x1 < gMin && x2 > gMax && b[2] < 0.85) gutterCross++;
              }
            });
          }
          if (Array.isArray(pg.extraTexts)) {
            pg.extraTexts.forEach(xt => {
              const cx = xt.x != null ? xt.x : 0.5;
              if (cx > gMin - 0.04 && cx < gMax + 0.04 && !xt.hidden) gutterCross++;
            });
          }
        });
        if (gutterCross > 0) warns.push({ type: 'gutter', count: gutterCross });
      }
      const box = $('#preFlightBox');
      const wf3 = $('#wfStep3');
      const wfPh = $('#wfPhotoCnt');
      const wfPg = $('#wfPageCnt');
      if (wfPh) wfPh.textContent = state.photos.length;
      if (wfPg) wfPg.textContent = state.pages.length;
      if (!warns.length) {
        box.className = 'pf-box ok';
        box.textContent = L('Semua slot terisi & resolusi siap ekspor.', 'All slots filled & resolution ready.');
        if (wf3) { wf3.className = 'wf-step ok'; wf3.innerHTML = `${ic('check', 12)} 3. ${L('Siap Ekspor', 'Export Ready')}`; }
      } else {
        const totalW = warns.reduce((a, b) => a + b.count, 0);
        box.className = 'pf-box wn';
        box.innerHTML = warns.map(w => {
          if (w.type === 'empty') return `• ${w.count} ${L('slot foto masih kosong.','photo slot(s) still empty.')}`;
          if (w.type === 'gutter') return `• ${w.count} ${L('elemen berada di lipatan tengah (gutter) — periksa agar teks/wajah tidak terpotong jilid.','element(s) near center fold (gutter) — verify text/faces avoid spine trim.')}`;
          return `• ${w.count} ${L('foto beresolusi rendah untuk ukuran output ini.','photo(s) may be low-res for this size.')}`;
        }).join('<br>');
        if (wf3) { wf3.className = 'wf-step wn'; wf3.innerHTML = `${ic('alert', 12)} 3. ${totalW} ${L('Catatan', 'Warning(s)')}`; }
      }
    }

    function renderCtxQuickBar() {
      const bar = $('#ctxQuickBar');
      const pg = state.pages[state.activePageIdx];
      if (!bar || !pg) return;
      if (state.multiSelectUids && state.multiSelectUids.size >= 2) {
        bar.innerHTML = `
          <div class="ctx-grp">
            <b>${state.multiSelectUids.size} ${L('Layer Terpilih','Layers Selected')}</b>
            <button type="button" class="btn sm" data-ctx="distH" title="${L('Sebar Rata Horizontal','Distribute Horizontally')}">${L('Rata H','Dist H')}</button>
            <button type="button" class="btn sm" data-ctx="distV" title="${L('Sebar Rata Vertikal','Distribute Vertically')}">${L('Rata V','Dist V')}</button>
            <button type="button" class="btn sm" data-ctx="matchSize" title="${L('Samakan Ukuran Slot Terpilih','Match Selected Slot Size')}">${L('Samakan','Match')}</button>
            <button type="button" class="btn sm pr" data-ctx="openLayer">${ic('sliders', 13)}${L('Align & Grup','Align & Group')}</button>
            <button type="button" class="btn sm" data-ctx="clearMulti">${ic('close', 13)}${L('Batal','Clear')}</button>
          </div>`;
        return;
      }
      const uid = state.selectedLayerUid || (pg.slots && pg.slots.length ? ('slot:' + state.activeSlotIdx) : '');
      if (!uid) {
        bar.innerHTML = `
          <div class="ctx-grp">
            <b>${L('Kanvas Kosong','Empty Canvas')}</b>
            <span style="color:var(--mu)">${L('Gunakan tab Layer untuk menambah + Slot Foto, Teks, atau Stiker','Use Layers tab to add + Photo Slot, Text, or Sticker')}</span>
          </div>
          <div class="ctx-grp">
            <button type="button" class="btn sm" data-ctx="openLayer">${ic('sliders', 13)}${L('Urutan Layer','Layers')}</button>
          </div>`;
        return;
      }
      if (uid.startsWith('slot:') && pg.slots && pg.slots[parseInt(uid.split(':')[1], 10) || 0]) {
        const idx = parseInt(uid.split(':')[1], 10) || 0;
        const sl = pg.slots && pg.slots[idx];
        const hasPh = !!(sl && sl.photoId);
        const isBw = sl && sl.filter === 'bw';
        const isBoxMode = state.slotDragMode === 'box';
        const phPano = hasPh ? state.photos.find(p => p.id === sl.photoId) : null;
        const canPano = state.mode === 'carousel' && !!(phPano && phPano.w > phPano.h);
        bar.innerHTML = `
          <div class="ctx-grp">
            <b>Slot ${idx + 1}</b>
            <button type="button" class="btn sm icon-only ${isBoxMode ? 'pr' : ''}" data-ctx="toggleSlotMode" title="${isBoxMode ? L('Mode: Geser Bingkai (klik untuk Geser Foto)','Mode: Move Box (click for Pan Photo)') : L('Mode: Geser Foto (klik untuk Geser Bingkai)','Mode: Pan Photo (click for Move Box)')}" aria-label="Toggle Drag Mode">${ic('move', 14)}</button>
            ${hasPh ? `<button type="button" class="btn sm icon-only" data-ctx="zout" title="Zoom Out">${ic('zout', 13)}</button>
            <button type="button" class="btn sm icon-only" data-ctx="zin" title="Zoom In">${ic('zin', 13)}</button>
            <button type="button" class="btn sm ${isBw ? 'pr' : ''}" data-ctx="bw">B&amp;W</button>
            ${idx > 0 ? `<button type="button" class="btn sm" data-ctx="hero">${ic('star', 13)}${L('Utama','Make Hero')}</button>` : ''}
            <button type="button" class="btn sm" data-ctx="clear">${ic('close', 13)}${L('Kosongkan','Clear')}</button>` : `<span class="ctx-hint">${window.innerWidth < 1024 ? L("Ketuk tab Foto", "Tap Photos tab") : L('Seret foto dari kiri','Drag photo from left')}</span>`}
          </div>
          <div class="ctx-grp">
            ${canPano ? `<button type="button" class="btn sm pr" data-ctx="panoramaSplit" title="${L('Bentangkan ke Slide Berikutnya (Panorama Split)','Span to Next Slide (Panorama Split)')}">${ic('chevR', 13)}${L('Panorama','Panorama')}</button>` : ''}
            <button type="button" class="btn sm icon-only" data-ctx="bringCenter" title="${L('Pusatkan slot ke kanvas','Center slot on canvas')}" aria-label="Center">${ic('alignC', 14)}</button>
            <button type="button" class="btn sm icon-only" data-ctx="cloneLayer" title="${L('Duplikat / kloning slot','Clone slot')}" aria-label="Clone">${ic('copy', 14)}</button>
            <button type="button" class="btn sm icon-only" data-ctx="openSlot" title="${L('Buka Detail Slot (crop, filter, bentuk)','Open Slot Detail')}" aria-label="Slot Detail">${ic('sliders', 14)}</button>
            <button type="button" class="btn sm icon-only tb-danger" id="btnCtxDelSlot" data-ctx="delSlot" title="${L('Hapus Slot ini','Delete Slot')}" aria-label="Delete Slot">${ic('trash', 14)}</button>
          </div>`;
      } else {
        const isExtra = uid.startsWith('xtext:') || uid.startsWith('xsticker:');
        const lbl = uid.startsWith('quote') ? L('Kutipan Terpilih','Selected Quote')
          : uid.startsWith('footer') ? L('Footer & Tepi','Footer & Edge')
          : (uid.startsWith('text') || uid.startsWith('xtext')) ? L('Teks Terpilih','Selected Text')
          : L('Ornamen Terpilih','Selected Ornament');
        bar.innerHTML = `
          <div class="ctx-grp">
            <b style="display:inline-flex;align-items:center;gap:4px">${(uid.startsWith('sticker') || uid.startsWith('xsticker')) ? ic('sparkles', 13) : ic('type', 13)}${lbl}</b>
            <button type="button" class="btn sm" data-ctx="bringCenter" title="${L('Pusatkan ke Kanvas','Bring to Center')}">${ic('alignC', 13)}${L('Pusatkan','Center')}</button>
            ${!uid.startsWith('footer') ? `<button type="button" class="btn sm" data-ctx="cloneLayer" title="${L('Kloning Layer','Clone Layer')}">${ic('copy', 13)}${L('Kloning','Clone')}</button>` : ''}
            <button type="button" class="btn sm" data-ctx="editLayer">${ic('edit', 13)}${L('Edit Properti','Edit Props')}</button>
            ${isExtra ? `<button type="button" class="btn sm" data-ctx="delLayer">${ic('trash', 13)}${L('Hapus','Delete')}</button>` : ''}
          </div>
          <div class="ctx-grp">
            <button type="button" class="btn sm" data-ctx="openLayer">${ic('sliders', 13)}${L('Urutan Layer','Layers')}</button>
          </div>`;
      }
    }

    function syncSlidingPill(container, activeSel, opts) {
      if (!container) return;
      const isTab = !!(opts && opts.isTab);
      container.classList.add('sl-pill-host');
      let pill = container.querySelector(':scope > .sl-pill');
      const act = container.querySelector(activeSel);
      if (!act || act.offsetWidth <= 0 || act.offsetHeight <= 0) {
        if (pill) pill.style.opacity = '0';
        return;
      }
      let isNew = false;
      if (!pill) {
        pill = document.createElement('span');
        pill.className = 'sl-pill no-anim' + (isTab ? ' is-tab' : '');
        pill.setAttribute('aria-hidden', 'true');
        container.insertBefore(pill, container.firstChild);
        isNew = true;
      }
      container.classList.add('has-sl-pill');
      const w = act.offsetWidth;
      const h = isTab ? 2.5 : act.offsetHeight;
      const x = act.offsetLeft;
      const y = isTab ? Math.max(0, container.clientHeight - 2.5) : act.offsetTop;
      pill.style.opacity = '1';
      pill.style.width = w + 'px';
      pill.style.height = h + 'px';
      pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (isNew) {
        void pill.offsetWidth;
        pill.classList.remove('no-anim');
      } else if (pill.classList.contains('no-anim')) {
        void pill.offsetWidth;
        pill.classList.remove('no-anim');
      }
    }
    if (!window._slPillResizeBound) {
      window._slPillResizeBound = true;
      let _slPillRsz = 0;
      window.addEventListener('resize', () => {
        clearTimeout(_slPillRsz);
        _slPillRsz = setTimeout(() => { try { syncAllSlidingPills(); } catch (_) {} }, 60);
      });
    }
    function syncAllSlidingPills() {
      syncSlidingPill($('#tplFilterBar'), '[data-tcat].pr');
      syncSlidingPill($('#trayFilterBar'), '[data-trf].pr, .btn.pr');
      syncSlidingPill($('#txtAlignSeg'), '[data-talign].act');
      syncSlidingPill(document.querySelector('.fm-tabs'), '.fm-tab.act');
      syncSlidingPill(document.querySelector('.rtabs'), '.rtab.act', { isTab: true });
      syncSlidingPill(document.querySelector('.mob-tabs'), '.btn.pr');
      document.querySelectorAll('.scope-seg').forEach(el => syncSlidingPill(el, '.scope-pill.act'));
      syncSlidingPill(document.querySelector('.exp-mode-tabs'), '.exp-mode-tab.act');
    }

    function drawPreview() {
      const preset = getActivePreset();
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;
      const dp = (window.SmartLogDeviceProfiler && window.SmartLogDeviceProfiler.getDeviceProfile)
        ? window.SmartLogDeviceProfiler.getDeviceProfile()
        : { tier: 3, maxPreviewPx: 1920 };
      const dpr = Math.min(dp.tier === 1 ? 1.25 : 2, window.devicePixelRatio || 1);
      const zoomMul = Math.max(1, state.viewZoom || 1);
      const tierCap = dp.tier === 1 ? 1080 : (dp.tier === 2 ? 1440 : (dp.tier >= 4 ? 2560 : 1920));
      const maxPreview = window.innerWidth < 768
        ? Math.round(Math.min(dp.tier === 1 ? 960 : 1280, 920 * Math.min(1.5, dpr)))
        : Math.round(Math.min(tierCap, 960 * dpr * Math.min(1.6, zoomMul)));
      const scale = Math.min(1, maxPreview / Math.max(preset.w, preset.h));
      canvas.width = Math.round(preset.w * scale);
      canvas.height = Math.round(preset.h * scale);
      applyCanvasZoom();
      $('#stageInfo').textContent = `${preset.mode === 'magazine' ? preset.trimCmW + '×' + preset.trimCmH + ' cm (Trim) · ' + preset.w + '×' + preset.h + ' px' : (ctx.EN ? (preset.labelEn || preset.label) : preset.label)} • ${state.pages.length} ${state.mode === 'carousel' ? 'Slide' : (L('Sheet', 'Sheet') + ' (' + (state.pages.length * 2) + ' ' + L('Hal', 'Pages') + ')')}`;

      E.renderPageToCanvas(canvas, pg, {
        preset, themeId: state.themeId, textureId: state.textureId,
        frameId: state.frameId, fontId: state.fontId, fontMix: state.fontMix ? Object.assign({}, state.fontMix) : null,
        photoMap: state.photoMap, customStickerMap: state.customStickerMap,
        brandTitle: state.brandTitle, showGuides: state.showGuides && !state.trimClip,
        selectedSlotIdx: state.activeSlotIdx,
        selectedLayerUid: state.selectedLayerUid,
        multiSelectUids: Array.from(state.multiSelectUids || []),
        swapTargetIdx: (ctx.canvasApi && ctx.canvasApi.getDrag() && ctx.canvasApi.getDrag().mode === 'swap') ? ctx.canvasApi.getDrag().targetIdx : -1,
        snapGuides: ctx.canvasApi ? ctx.canvasApi.getActiveSnapGuides() : null,
        pageNum: state.activePageIdx + 1, totalPages: state.pages.length
      });
      syncPasteboardOverlay();
    }

    function refreshAll(skipHistory = false) {
      renderSeriesList();
      renderThemes();
      renderVisualPickers();
      renderTemplates();
      renderTray();
      syncInputs();
      renderLayerPanel();
      renderPreFlight();
      renderCtxQuickBar();
      drawPreview();
      renderStrip();
      if (!skipHistory) pushHistory();
      scheduleAutoSave();
    }

    if (E.onAssetsReady) E.onAssetsReady(() => { drawPreview(); renderStrip(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { drawPreview(); renderStrip(); requestAnimationFrame(() => syncAllSlidingPills()); });
    }

    // ==================== Layer Panel & Direct Canvas Manipulation ====================
    function openRightTab(tabName) {
      if (window.innerWidth < 1024) {
        const mr = document.querySelector('[data-mpane="right"]');
        const prEl = $('#paneRight');
        if (mr && prEl && prEl.classList.contains('hide-mob')) mr.click();
      } else {
        const ws = document.querySelector('.ws');
        if (ws && ws.classList.contains('hide-right')) ws.classList.remove('hide-right');
      }
      document.querySelectorAll('.rtab').forEach(b => b.classList.toggle('act', b.dataset.rtab === tabName));
      syncSlidingPill(document.querySelector('.rtabs'), '.rtab.act', { isTab: true });
      document.querySelectorAll('.rpanel').forEach(pn => pn.classList.toggle('act', pn.id === 'rp_' + tabName));
      const rb = document.querySelector('#paneRight .rbody');
      if (rb) rb.scrollTop = 0;
      const pr = $('#paneRight');
      if (pr) pr.scrollTop = 0;
    }

    function getLayerLabel(pg, layer) {
      if (layer.kind === 'slot') {
        const sl = pg.slots && pg.slots[layer.idx];
        const ph = sl && sl.photoId ? state.photoMap[sl.photoId] : null;
        return `${ic('image', 13)} Slot ${layer.idx + 1}${ph ? ' · ' + (ph.name || '').slice(0, 14) : ''}`;
      }
      if (layer.kind === 'text') return `${ic('type', 13)} ${L('Judul & Subjudul', 'Title & Subtitle')}`;
      if (layer.kind === 'quote') return `${ic('type', 13)} ${L('Kutipan / Cerita', 'Quote / Story')}`;
      if (layer.kind === 'footer') return `${ic('type', 13)} ${L('Footer & Teks Tepi', 'Footer & Edge')}`;
      if (layer.kind === 'sticker') {
        const st = E.STICKERS[pg.stickerId];
        return `${ic('sparkles', 13)} ${st ? (ctx.EN ? st.labelEn : st.labelId) : L('Ornamen', 'Ornament')}`;
      }
      if (layer.kind === 'xtext') {
        const xt = (pg.extraTexts || []).find(t => t.id === layer.refId);
        return `${ic('type', 13)} ${(xt && xt.text ? xt.text : L('Teks Bebas', 'Free Text')).slice(0, 18)}`;
      }
      if (layer.kind === 'xsticker') {
        const xs = (pg.extraStickers || []).find(s => s.id === layer.refId);
        const st = xs && E.STICKERS[xs.stickerId];
        return `${ic('sparkles', 13)} ${st ? (ctx.EN ? st.labelEn : st.labelId) : L('Stiker', 'Sticker')}`;
      }
      return layer.uid;
    }

    function renderLayerPanel() {
      const pg = state.pages[state.activePageIdx];
      const listEl = $('#layerList');
      const propEl = $('#layerPropBox');
      if (!pg || !listEl || !propEl) return;
      const tpl = E.getTemplate(state.mode, pg.tplId);
      const layers = E.ensurePageLayers(pg, tpl);
      const disp = [...layers].reverse();

      const validUids = new Set(layers.map(l => l.uid));
      if (state.multiSelectUids && state.multiSelectUids.size) {
        Array.from(state.multiSelectUids).forEach(u => { if (!validUids.has(u)) state.multiSelectUids.delete(u); });
      }
      const multiBtn = $('#btnToggleMultiLayer');
      if (multiBtn) {
        const mCnt = state.multiSelectUids ? state.multiSelectUids.size : 0;
        multiBtn.classList.toggle('pr', !!state.multiSelectMode);
        multiBtn.textContent = mCnt >= 2
          ? L(`Mode Multi-Pilih (${mCnt} dipilih)`, `Multi-Select (${mCnt} selected)`)
          : L('Mode Multi-Pilih Layer (Ctrl/Cmd+Klik)', 'Multi-Select Layers (Ctrl/Cmd+Click)');
      }
      listEl.innerHTML = disp.map((l, revIdx) => {
        const _selNorm = state.selectedLayerUid === 'sticker' ? 'sticker:main' : state.selectedLayerUid;
        const _lNorm = l.uid === 'sticker' ? 'sticker:main' : l.uid;
        const isAct = !!_selNorm && _selNorm === _lNorm;
        const isMsel = state.multiSelectUids && state.multiSelectUids.has(l.uid);
        return `<div class="layer-row ${isAct ? 'act' : ''} ${isMsel ? 'msel' : ''} ${l.locked ? 'locked' : ''}" data-luid="${l.uid}">
          <span class="layer-grip" data-lgrip="${l.uid}" title="${L('Tahan & geser untuk urutkan','Hold & drag to reorder')}">${ic('grip', 12)}</span>
          <span class="layer-name">${getLayerLabel(pg, l)}</span>
          <div class="layer-acts">
            <button type="button" class="lbtn" data-lact="up" data-luid="${l.uid}" title="${L('Maju','Bring Forward')}" ${revIdx === 0 ? 'disabled' : ''}>${ic('up', 12)}</button>
            <button type="button" class="lbtn" data-lact="dn" data-luid="${l.uid}" title="${L('Mundur','Send Backward')}" ${revIdx === disp.length - 1 ? 'disabled' : ''}>${ic('down', 12)}</button>
            <button type="button" class="lbtn ${l.visible === false ? 'off' : ''}" data-lact="vis" data-luid="${l.uid}" title="${L('Tampil/Sembunyi','Show/Hide')}">${l.visible === false ? ic('eyeOff', 12) : ic('eye', 12)}</button>
            <button type="button" class="lbtn ${l.locked ? 'act' : ''}" data-lact="lock" data-luid="${l.uid}" title="${L('Kunci','Lock')}">${l.locked ? ic('lock', 12) : ic('unlock', 12)}</button>
            <button type="button" class="lbtn" data-lact="del" data-luid="${l.uid}" title="${L('Hapus Layer','Delete Layer')}">${ic('trash', 12)}</button>
          </div>
        </div>`;
      }).join('');

      const multiLayers = (state.multiSelectUids && state.multiSelectUids.size >= 2)
        ? layers.filter(l => state.multiSelectUids.has(l.uid))
        : [];
      if (multiLayers.length >= 2) {
        const lockedCnt = multiLayers.filter(l => l.locked).length;
        const unlockedCnt = multiLayers.length - lockedCnt;
        propEl.innerHTML = `
          <h4 style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <span>${L('Multi-Pilih & Sejajarkan','Multi-Select & Align')}</span>
            <span style="font-size:10.5px;color:var(--pr);font-weight:700">${multiLayers.length} ${L('Layer','Layers')}</span>
          </h4>
          ${lockedCnt > 0 ? `<div style="font-size:11px;color:var(--wn);margin-bottom:8px">${lockedCnt} ${L('layer terkunci dilewati otomatis','locked layer(s) skipped automatically')}</div>` : ''}
          <label class="fld">${L('Sejajarkan Horizontal','Align Horizontal')}
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:4px">
              <button type="button" class="btn sm" data-malign="left" ${unlockedCnt < 1 ? 'disabled' : ''}>${L('Kiri','Left')}</button>
              <button type="button" class="btn sm" data-malign="centerH" ${unlockedCnt < 1 ? 'disabled' : ''}>${L('Tengah-H','Center-H')}</button>
              <button type="button" class="btn sm" data-malign="right" ${unlockedCnt < 1 ? 'disabled' : ''}>${L('Kanan','Right')}</button>
            </div>
          </label>
          <label class="fld">${L('Sejajarkan Vertikal','Align Vertical')}
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:4px">
              <button type="button" class="btn sm" data-malign="top" ${unlockedCnt < 1 ? 'disabled' : ''}>${L('Atas','Top')}</button>
              <button type="button" class="btn sm" data-malign="centerV" ${unlockedCnt < 1 ? 'disabled' : ''}>${L('Tengah-V','Center-V')}</button>
              <button type="button" class="btn sm" data-malign="bottom" ${unlockedCnt < 1 ? 'disabled' : ''}>${L('Bawah','Bottom')}</button>
            </div>
          </label>
          <label class="fld">${L('Ratakan Jarak Merata','Distribute Spacing Evenly')}
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-top:4px">
              <button type="button" class="btn sm" data-mdist="h" ${unlockedCnt < 2 ? 'disabled' : ''}>${L('Jarak Horizontal','Horizontal Gap')}</button>
              <button type="button" class="btn sm" data-mdist="v" ${unlockedCnt < 2 ? 'disabled' : ''}>${L('Jarak Vertikal','Vertical Gap')}</button>
            </div>
          </label>
          <label class="fld">${L('Skala Grup','Group Scale')}
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-top:4px">
              <button type="button" class="btn sm" data-mscale="0.9" ${unlockedCnt < 1 ? 'disabled' : ''}>-10%</button>
              <button type="button" class="btn sm" data-mscale="1.1" ${unlockedCnt < 1 ? 'disabled' : ''}>+10%</button>
            </div>
          </label>
          <label class="fld">${L('Geser Grup Presisi','Group Precision Nudge')}
            <div class="nudge-pad">
              <button type="button" class="btn sm" data-mnudge="l" title="${L('Kiri','Left')}" ${unlockedCnt < 1 ? 'disabled' : ''}>${ic('chevL', 13)}</button>
              <button type="button" class="btn sm" data-mnudge="u" title="${L('Atas','Up')}" ${unlockedCnt < 1 ? 'disabled' : ''}>${ic('up', 13)}</button>
              <button type="button" class="btn sm" data-mnudge="d" title="${L('Bawah','Down')}" ${unlockedCnt < 1 ? 'disabled' : ''}>${ic('down', 13)}</button>
              <button type="button" class="btn sm" data-mnudge="r" title="${L('Kanan','Right')}" ${unlockedCnt < 1 ? 'disabled' : ''}>${ic('chevR', 13)}</button>
            </div>
          </label>
          <div style="font-size:11px;color:var(--mu);margin-bottom:8px">${L('Tips: Seret salah satu layer terpilih di kanvas untuk memindahkan grup bersama-sama.','Tip: Drag any selected layer on canvas to move the group together.')}</div>
          <button type="button" class="btn sm" data-mact="clearMulti" style="width:100%">${ic('close', 13)}${L('Batal Multi-Pilih','Clear Multi-Select')}</button>`;
        return;
      }

      const sel = layers.find(l => l.uid === state.selectedLayerUid) || layers[0];
      if (!sel) { propEl.innerHTML = ''; return; }
      const opPct = Math.round((sel.opacity != null ? sel.opacity : 1) * 100);
      const nudgeHtml = `
        <label class="fld">${L('Geser Presisi','Precision Nudge')}
          <div class="nudge-pad">
            <button type="button" class="btn sm" data-nudge="l" title="${L('Kiri','Left')}">${ic('chevL', 13)}</button>
            <button type="button" class="btn sm" data-nudge="u" title="${L('Atas','Up')}">${ic('up', 13)}</button>
            <button type="button" class="btn sm" data-nudge="d" title="${L('Bawah','Down')}">${ic('down', 13)}</button>
            <button type="button" class="btn sm" data-nudge="r" title="${L('Kanan','Right')}">${ic('chevR', 13)}</button>
          </div>
        </label>`;
      let extraHtml = '';
      if (sel.kind === 'slot') {
        const sl = pg.slots && pg.slots[sel.idx];
        if (sl) {
          const fOpts = Object.values(E.PHOTO_FILTERS).map(f => `<option value="${f.id}" ${f.id === (sl.filter || 'color') ? 'selected' : ''}>${ctx.EN ? f.labelEn : f.labelId}</option>`).join('');
          const frmOpts = `<option value="">${L('Ikuti Halaman','Follow Page')}</option>` + Object.values(E.FRAMES).map(f => `<option value="${f.id}" ${f.id === (sl.frameId || '') ? 'selected' : ''}>${ctx.EN ? f.labelEn : f.labelId}</option>`).join('');
          const shpOpts = Object.values(E.SLOT_SHAPES || {}).map(s => `<option value="${s.id}" ${s.id === (sl.shape || 'auto') ? 'selected' : ''}>${ctx.EN ? s.labelEn : s.labelId}</option>`).join('');
          const shdCur = sl.shadow || 'none';
          const hasCustomBox = !!(pg.slotBoxes && pg.slotBoxes[sel.idx]);
          extraHtml = `
            <div class="row2" style="margin-bottom:6px">
              <button type="button" class="btn sm ${state.slotDragMode === 'photo' ? 'pr' : ''}" data-lpact="modePhoto">${L('Geser Foto','Pan Photo')}</button>
              <button type="button" class="btn sm ${state.slotDragMode === 'box' ? 'pr' : ''}" data-lpact="modeBox">${L('Geser Bingkai','Move Box')}</button>
            </div>
            <label class="fld">${L('Bentuk Slot / Crop Mask','Slot Shape / Crop Mask')}
              <select id="lpSlotShape">${shpOpts}</select>
            </label>
            <label class="fld">${L('Bingkai Khusus Slot','Slot Frame Override')}
              <select id="lpSlotFrame">${frmOpts}</select>
            </label>
            <label class="fld">${L('Filter Foto','Photo Filter')}
              <select id="lpSlotFilter">${fOpts}</select>
            </label>
            <div class="row2">
              <label class="fld">${L('Rotasi Slot','Rotate Slot')} (<span id="lpSlotRotLbl">${sl.rot || 0}°</span>)
                <input type="range" id="lpSlotRot" min="-180" max="180" step="1" value="${sl.rot || 0}">
              </label>
              <label class="fld">${L('Zoom Foto','Photo Zoom')} (<span id="lpSlotZoomLbl">${(sl.zoom || 1).toFixed(2)}×</span>)
                <input type="range" id="lpSlotZoom" min="1" max="2.8" step="0.05" value="${sl.zoom || 1}">
              </label>
            </div>
            <button type="button" class="btn sm" data-lpact="resetSlotRot" style="width:100%;margin-bottom:8px">${L('Reset Rotasi 0°','Reset 0°')}</button>
            <label class="fld">${L('Bayangan Slot','Slot Shadow')}
              <select id="lpSlotShadow">
                <option value="none" ${shdCur === 'none' ? 'selected' : ''}>${L('Tanpa Bayangan','None')}</option>
                <option value="soft" ${shdCur === 'soft' ? 'selected' : ''}>${L('Halus (Soft)','Soft')}</option>
                <option value="editorial" ${shdCur === 'editorial' ? 'selected' : ''}>${L('Editorial Dalam','Editorial Deep')}</option>
              </select>
            </label>
            <div class="row2">
              <label class="fld">${L('Garis Tepi','Border')} (<span id="lpSlotBorderWLbl">${sl.borderWidth || 0}px</span>)
                <input type="range" id="lpSlotBorderW" min="0" max="16" step="1" value="${sl.borderWidth || 0}">
              </label>
              <label class="fld">${L('Warna Tepi','Border Color')}
                <input type="color" id="lpSlotBorderC" value="${sl.borderColor || E.THEMES[state.themeId].accent || '#FFFFFF'}" style="height:34px;width:100%;padding:2px;margin-top:4px">
              </label>
            </div>
            ${nudgeHtml}
            <label class="fld">${L('Rasio Cepat Kotak Slot','Quick Slot Box Ratio')}
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:4px">
                <button type="button" class="btn sm" data-sratio="1:1">1:1</button>
                <button type="button" class="btn sm" data-sratio="4:5">4:5</button>
                <button type="button" class="btn sm" data-sratio="3:2">3:2</button>
                <button type="button" class="btn sm" data-sratio="16:9">16:9</button>
              </div>
            </label>
            <div class="row2" style="margin-bottom:6px">
              <button type="button" class="btn sm" data-lpact="pickPhoto">${ic('image', 13)}${L('Pilih Foto','Pick Photo')}</button>
              <button type="button" class="btn sm" data-lpact="clearSlot">${ic('close', 13)}${L('Kosongkan','Clear')}</button>
            </div>
            <button type="button" class="btn sm" data-lpact="dupSlot" style="width:100%">${ic('copy', 13)}${L('Duplikat Slot','Duplicate Slot')}</button>
            ${hasCustomBox ? `<button type="button" class="btn sm" data-lpact="resetSlotBox" style="width:100%;margin-top:6px">${ic('refresh', 13)}${L('Reset Posisi & Ukuran Slot','Reset Slot Box')}</button>` : ''}`;
        }
      } else if (sel.kind === 'text') {
        const fntOpts = `<option value="">${L('Ikuti Proyek','Follow Project')}</option>` + Object.values(E.FONT_PAIRINGS).map(f => `<option value="${f.id}" ${f.id === (pg.titleFont || '') ? 'selected' : ''}>${f.name}</option>`).join('');
        extraHtml = `
          <label class="fld">${L('Judul Utama','Main Title')}
            <input type="text" id="lpTitle" value="${(pg.title || '').replace(/"/g, '&quot;')}">
          </label>
          <label class="fld">${L('Subjudul / Tanggal','Subtitle / Date')}
            <input type="text" id="lpSub" value="${(pg.subtitle || '').replace(/"/g, '&quot;')}">
          </label>
          <label class="fld">${L('Font Judul Khusus','Custom Title Font')}
            <select id="lpTitleFont">${fntOpts}</select>
          </label>
          <div class="row2">
            <label class="fld">${L('Perataan','Align')}
              <select id="lpTitleAlign">
                <option value="" ${!pg.titleAlign ? 'selected' : ''}>Auto</option>
                <option value="left" ${pg.titleAlign === 'left' ? 'selected' : ''}>${L('Kiri','Left')}</option>
                <option value="center" ${pg.titleAlign === 'center' ? 'selected' : ''}>${L('Tengah','Center')}</option>
                <option value="right" ${pg.titleAlign === 'right' ? 'selected' : ''}>${L('Kanan','Right')}</option>
              </select>
            </label>
            <label class="fld">${L('Warna Judul','Title Color')}
              <input type="color" id="lpTitleColor" value="${pg.titleColor || E.THEMES[state.themeId].text}" style="height:34px;width:100%;padding:2px;margin-top:4px">
            </label>
          </div>
          <label class="fld">${L('Skala Teks','Text Scale')}
            <input type="range" id="lpTitleScale" min="0.40" max="4.00" step="0.05" value="${pg.titleScale || 1}">
          </label>
          ${nudgeHtml}`;
      } else if (sel.kind === 'quote') {
        extraHtml = `
          <label class="fld">${L('Kutipan / Narasi','Quote / Story')}
            <textarea id="lpQuote" rows="3">${escHtml(pg.quote || '')}</textarea>
          </label>
          <div class="row2">
            <label class="fld">${L('Perataan','Align')}
              <select id="lpQuoteAlign">
                <option value="center" ${(pg.quoteAlign || 'center') === 'center' ? 'selected' : ''}>${L('Tengah','Center')}</option>
                <option value="left" ${pg.quoteAlign === 'left' ? 'selected' : ''}>${L('Kiri','Left')}</option>
                <option value="right" ${pg.quoteAlign === 'right' ? 'selected' : ''}>${L('Kanan','Right')}</option>
              </select>
            </label>
            <label class="fld">${L('Warna Kutipan','Quote Color')}
              <input type="color" id="lpQuoteColor" value="${pg.quoteColor || E.THEMES[state.themeId].muted}" style="height:34px;width:100%;padding:2px;margin-top:4px">
            </label>
          </div>
          <label class="fld">${L('Skala Kutipan','Quote Scale')}
            <input type="range" id="lpQuoteScale" min="0.40" max="4.00" step="0.05" value="${pg.quoteScale || 1}">
          </label>
          ${nudgeHtml}`;
      } else if (sel.kind === 'footer') {
        extraHtml = `
          <label class="fld">${L('Teks Kiri Footer','Footer Left')}
            <input type="text" id="lpFooterL" value="${(pg.footerLeft != null ? pg.footerLeft : '').replace(/"/g, '&quot;')}" placeholder="${L('Otomatis sesuai template','Auto from template')}">
          </label>
          <label class="fld">${L('Teks Tengah Footer','Footer Center')}
            <input type="text" id="lpFooterC" value="${(pg.footerCenter != null ? pg.footerCenter : '').replace(/"/g, '&quot;')}" placeholder="${L('Otomatis sesuai template','Auto from template')}">
          </label>
          <label class="fld">${L('Teks Kanan Footer','Footer Right')}
            <input type="text" id="lpFooterR" value="${(pg.footerRight != null ? pg.footerRight : '').replace(/"/g, '&quot;')}" placeholder="${L('Otomatis sesuai template','Auto from template')}">
          </label>
          <label class="fld">${L('Teks Tepi Vertikal','Vertical Edge Text')}
            <input type="text" id="lpEdge" value="${(pg.edgeText || '').replace(/"/g, '&quot;')}">
          </label>
          <div class="row2">
            <label class="fld">${L('Skala','Scale')}
              <input type="range" id="lpFooterScale" min="0.40" max="4.00" step="0.05" value="${pg.footerScale || 1}">
            </label>
            <label class="fld">${L('Warna','Color')}
              <input type="color" id="lpFooterColor" value="${pg.footerColor || E.THEMES[state.themeId].muted}" style="height:34px;width:100%;padding:2px;margin-top:4px">
            </label>
          </div>
          ${nudgeHtml}`;
      } else if (sel.kind === 'sticker') {
        extraHtml = `
          <div class="row2">
            <label class="fld">${L('Ukuran Ornamen','Ornament Scale')} (${(pg.stickerScale || 1).toFixed(2)}×)
              <input type="range" id="lpStScale" min="0.15" max="5.00" step="0.05" value="${pg.stickerScale || 1}">
            </label>
            <label class="fld">${L('Rotasi','Rotate')} (${pg.stickerRot || 0}°)
              <input type="range" id="lpStRot" min="-180" max="180" step="5" value="${pg.stickerRot || 0}">
            </label>
          </div>
          ${nudgeHtml}
          <button type="button" class="btn sm" data-lpact="openStyle" style="width:100%">${ic('sparkles', 13)}${L('Ganti Ornamen di Tab Gaya','Change Ornament in Style')}</button>`;
      } else if (sel.kind === 'xtext') {
        const xt = (pg.extraTexts || []).find(t => t.id === sel.refId);
        if (xt) {
          extraHtml = `
            <label class="fld">${L('Isi Teks','Text Content')}
              <textarea id="xtText" rows="2">${escHtml(xt.text || '')}</textarea>
            </label>
            <div class="row2">
              <label class="fld">${L('Gaya Font','Font Style')}
                <select id="xtStyle">
                  <option value="title" ${xt.fontStyle === 'title' ? 'selected' : ''}>Serif</option>
                  <option value="script" ${xt.fontStyle === 'script' ? 'selected' : ''}>Script</option>
                  <option value="sans" ${xt.fontStyle === 'sans' ? 'selected' : ''}>Sans</option>
                </select>
              </label>
              <label class="fld">${L('Warna','Color')}
                <input type="color" id="xtColor" value="${xt.color || E.THEMES[state.themeId].text}" style="height:34px;width:100%;padding:2px;margin-top:4px">
              </label>
            </div>
            <label class="fld">${L('Ukuran Teks','Font Size')}
              <input type="range" id="xtSize" min="0.012" max="0.16" step="0.002" value="${xt.fontSize || 0.036}">
            </label>
            <div class="row2">
              <label class="fld">${L('Rotasi','Rotate')} (<span id="lblXtRot">${xt.rot || 0}°</span>)
                <div style="display:flex;gap:4px;align-items:center">
                  <input type="range" id="xtRot" min="-180" max="180" step="5" value="${xt.rot || 0}" style="flex:1">
                  <button type="button" class="btn sm" data-lpact="resetXtRot" style="padding:0 6px;min-height:24px;font-size:10px">0°</button>
                </div>
              </label>
              <label class="fld">${L('Bayangan','Shadow')}
                <select id="xtShadow">
                  <option value="none" ${(!xt.shadow || xt.shadow === 'none') ? 'selected' : ''}>${L('Tanpa','None')}</option>
                  <option value="soft" ${xt.shadow === 'soft' ? 'selected' : ''}>${L('Lembut','Soft')}</option>
                  <option value="editorial" ${xt.shadow === 'editorial' ? 'selected' : ''}>${L('Editorial','Editorial')}</option>
                </select>
              </label>
            </div>
            ${nudgeHtml}
            <button type="button" class="btn sm" data-lpact="dupLayer" style="width:100%">${ic('copy', 13)}${L('Duplikat Teks','Duplicate Text')}</button>`;
        }
      } else if (sel.kind === 'xsticker') {
        const xs = (pg.extraStickers || []).find(s => s.id === sel.refId);
        if (xs) {
          const optsHtml = Object.values(E.STICKERS)
            .filter(s => s.id !== 'none' && (s.id !== 'custom_png' || state.customStickers.length > 0 || xs.stickerId === 'custom_png'))
            .map(s => `<option value="${s.id}" ${s.id === xs.stickerId ? 'selected' : ''}>${ctx.EN ? s.labelEn : s.labelId}</option>`).join('');
          const customSelHtml = (xs.stickerId === 'custom_png' && state.customStickers.length)
            ? `<label class="fld">${L('PNG Kustom','Custom PNG')}<select id="xsCustomSticker">${state.customStickers.map(cs => `<option value="${cs.id}" ${cs.id === xs.customStickerId ? 'selected' : ''}>${escHtml(cs.name || 'PNG')}</option>`).join('')}</select></label>`
            : '';
          extraHtml = `
            <label class="fld">${L('Pilih Stiker','Sticker')}
              <select id="xsSticker">${optsHtml}</select>
            </label>${customSelHtml}
            <div class="row2">
              <label class="fld">${L('Skala','Scale')}
                <input type="range" id="xsScale" min="0.15" max="5.00" step="0.05" value="${xs.scale || 1}">
              </label>
              <label class="fld">${L('Rotasi','Rotate')} (${xs.rot || 0}°)
                <input type="range" id="xsRot" min="-180" max="180" step="5" value="${xs.rot || 0}">
              </label>
            </div>
            ${nudgeHtml}
            <button type="button" class="btn sm" data-lpact="dupLayer" style="width:100%">${ic('copy', 13)}${L('Duplikat Stiker','Duplicate Sticker')}</button>`;
        }
      }

      const curPreset = getActivePreset();
      const aSlots = E.getAdaptedSlots(tpl, curPreset.w, curPreset.h, (curPreset && curPreset.bleedMm) || state.bleedMm || 0);
      let posX = 0, posY = 0, boxW = 0, boxH = 0, flipXOn = false, flipYOn = false, canFlip = true;
      if (sel.kind === 'slot') {
        const b = (pg.slotBoxes && pg.slotBoxes[sel.idx]) || aSlots[sel.idx] || [0, 0, 0.5, 0.5];
        posX = Math.round(b[0] * 100); posY = Math.round(b[1] * 100);
        boxW = Math.round(b[2] * 100); boxH = Math.round(b[3] * 100);
        const slObj = pg.slots && pg.slots[sel.idx];
        flipXOn = !!(slObj && slObj.flipX); flipYOn = !!(slObj && slObj.flipY);
      } else if (sel.kind === 'text') {
        posX = Math.round((pg.titleOffsetX || 0) * 100); posY = Math.round((pg.titleOffsetY || 0) * 100);
        flipXOn = !!pg.titleFlipX; flipYOn = !!pg.titleFlipY;
      } else if (sel.kind === 'quote') {
        posX = Math.round(((pg.quoteOffsetX != null ? pg.quoteOffsetX : pg.titleOffsetX) || 0) * 100);
        posY = Math.round(((pg.quoteOffsetY != null ? pg.quoteOffsetY : pg.titleOffsetY) || 0) * 100);
        flipXOn = !!pg.quoteFlipX; flipYOn = !!pg.quoteFlipY;
      } else if (sel.kind === 'footer') {
        posX = Math.round((pg.footerOffsetX || 0) * 100); posY = Math.round((pg.footerOffsetY || 0) * 100);
        canFlip = false;
      } else if (sel.kind === 'sticker') {
        posX = Math.round((pg.stickerX || 0) * 100); posY = Math.round((pg.stickerY || 0) * 100);
        flipXOn = !!pg.stickerFlipX; flipYOn = !!pg.stickerFlipY;
      } else if (sel.kind === 'xtext') {
        const xtObj = (pg.extraTexts || []).find(t => t.id === sel.refId);
        posX = Math.round(((xtObj && xtObj.x) || 0) * 100); posY = Math.round(((xtObj && xtObj.y) || 0) * 100);
        flipXOn = !!(xtObj && xtObj.flipX); flipYOn = !!(xtObj && xtObj.flipY);
      } else if (sel.kind === 'xsticker') {
        const xsObj = (pg.extraStickers || []).find(s => s.id === sel.refId);
        posX = Math.round(((xsObj && xsObj.x) || 0) * 100); posY = Math.round(((xsObj && xsObj.y) || 0) * 100);
        flipXOn = !!(xsObj && xsObj.flipX); flipYOn = !!(xsObj && xsObj.flipY);
      }
      const posMin = -150, posMax = sel.kind === 'slot' ? 250 : 150;
      let curRot = 0, canRot = false;
      if (sel.kind === 'slot') { const slObj = pg.slots && pg.slots[sel.idx]; curRot = Math.round((slObj && slObj.rot) || 0); canRot = true; }
      else if (sel.kind === 'sticker') { curRot = Math.round(pg.stickerRot || 0); canRot = true; }
      else if (sel.kind === 'xtext') { const xtObj = (pg.extraTexts || []).find(t => t.id === sel.refId); curRot = Math.round((xtObj && xtObj.rot) || 0); canRot = true; }
      else if (sel.kind === 'xsticker') { const xsObj = (pg.extraStickers || []).find(s => s.id === sel.refId); curRot = Math.round((xsObj && xsObj.rot) || 0); canRot = true; }
      const curShadow = sel.shadow || 'none';
      const dimRowHtml = sel.kind === 'slot' ? `
        <div class="row2" style="margin-top:4px">
          <label class="fld">${L('Lebar (%)','Width (%)')}<input type="number" id="lpDimW" min="4" max="300" step="1" value="${boxW}"></label>
          <label class="fld">${L('Tinggi (%)','Height (%)')}<input type="number" id="lpDimH" min="4" max="300" step="1" value="${boxH}"></label>
        </div>
        <div style="margin-top:6px">
          <div style="font-size:10.5px;color:var(--mu);margin-bottom:3px">${L('Rasio Potong Cepat','Quick Aspect Ratio')}</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">
            <button type="button" class="btn sm" style="padding:3px 2px;font-size:10.5px" data-lpact="setRatio:4:5">4:5</button>
            <button type="button" class="btn sm" style="padding:3px 2px;font-size:10.5px" data-lpact="setRatio:1:1">1:1</button>
            <button type="button" class="btn sm" style="padding:3px 2px;font-size:10.5px" data-lpact="setRatio:3:2">3:2</button>
            <button type="button" class="btn sm" style="padding:3px 2px;font-size:10.5px" data-lpact="setRatio:16:9">16:9</button>
          </div>
        </div>` : '';
      const rotHtml = canRot ? `
        <div style="margin-top:6px;margin-bottom:6px">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;margin-bottom:2px">
            <span>${L('Rotasi','Rotation')} (<span id="lblLayerRot">${curRot}°</span>)</span>
            <span style="display:flex;gap:3px">
              <button type="button" class="btn sm" style="padding:1px 6px;font-size:10px" data-lpact="rotStep:-90">-90°</button>
              <button type="button" class="btn sm" style="padding:1px 6px;font-size:10px" data-lpact="rotStep:0">0°</button>
              <button type="button" class="btn sm" style="padding:1px 6px;font-size:10px" data-lpact="rotStep:90">+90°</button>
            </span>
          </div>
          <input type="range" id="rngLayerRot" min="-180" max="180" step="1" value="${curRot}" style="width:100%">
        </div>` : '';
      const shadowHtml = `
        <div style="margin-top:6px;margin-bottom:8px">
          <div style="font-size:10.5px;color:var(--mu);margin-bottom:3px">${L('Bayangan (Drop Shadow)','Drop Shadow')}</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">
            <button type="button" class="btn sm ${curShadow==='none'?'pr':''}" style="padding:3px 4px;font-size:10.5px" data-lpact="setShadow:none">${L('Mati','Off')}</button>
            <button type="button" class="btn sm ${curShadow==='soft'?'pr':''}" style="padding:3px 4px;font-size:10.5px" data-lpact="setShadow:soft">${L('Lembut','Soft')}</button>
            <button type="button" class="btn sm ${curShadow==='strong'?'pr':''}" style="padding:3px 4px;font-size:10.5px" data-lpact="setShadow:strong">${L('Tegas','Strong')}</button>
          </div>
        </div>`;
      const transformCardHtml = `
        <div style="padding:8px;border-radius:10px;border:1px solid var(--bd);background:var(--pn);margin-bottom:10px">
          <div style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mu);margin-bottom:6px">${L('Transformasi & Perataan','Transform & Align')}</div>
          <div class="row2">
            <label class="fld">${L('Posisi X (%)','Pos X (%)')}<input type="number" id="lpPosX" min="${posMin}" max="${posMax}" step="1" value="${posX}"></label>
            <label class="fld">${L('Posisi Y (%)','Pos Y (%)')}<input type="number" id="lpPosY" min="${posMin}" max="${posMax}" step="1" value="${posY}"></label>
          </div>
          ${dimRowHtml}
          ${rotHtml}
          ${shadowHtml}
          <div class="align-icon-bar" style="margin-top:6px;margin-bottom:6px">
            ${canFlip ? `<button type="button" class="btn sm icon-act ${flipXOn ? 'pr' : ''}" data-lpact="flipObjX" title="${L('Balik Horizontal','Flip Horizontal')}" aria-label="${L('Balik Horizontal','Flip Horizontal')}">${ic('flipH', 15)}</button>
            <button type="button" class="btn sm icon-act ${flipYOn ? 'pr' : ''}" data-lpact="flipObjY" title="${L('Balik Vertikal','Flip Vertical')}" aria-label="${L('Balik Vertikal','Flip Vertical')}">${ic('flipV', 15)}</button>` : ''}
            <button type="button" class="btn sm icon-act" data-calign="both:center" title="${L('Pusatkan ke Kanvas (Tengah X & Y)','Bring to Center (X & Y)')}" aria-label="${L('Pusatkan ke Kanvas','Bring to Center')}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg></button>
          </div>
          <div class="fld" style="margin-bottom:6px"><span>${L('Ratakan','Align')}</span>
            <div class="align-icon-row">
              <button type="button" class="btn sm icon-act" data-calign="h:left" title="${L('Rata Kiri','Align Left')}" aria-label="${L('Rata Kiri','Align Left')}">${ic('alignL', 15)}</button>
              <button type="button" class="btn sm icon-act" data-calign="h:center" title="${L('Rata Tengah','Align Center')}" aria-label="${L('Rata Tengah','Align Center')}">${ic('alignC', 15)}</button>
              <button type="button" class="btn sm icon-act" data-calign="h:right" title="${L('Rata Kanan','Align Right')}" aria-label="${L('Rata Kanan','Align Right')}">${ic('alignR', 15)}</button>
              <button type="button" class="btn sm icon-act" data-calign="v:top" title="${L('Rata Atas','Align Top')}" aria-label="${L('Rata Atas','Align Top')}">${ic('alignT', 15)}</button>
              <button type="button" class="btn sm icon-act" data-calign="v:middle" title="${L('Rata Tengah-V','Align Middle')}" aria-label="${L('Rata Tengah-V','Align Middle')}">${ic('alignM', 15)}</button>
              <button type="button" class="btn sm icon-act" data-calign="v:bottom" title="${L('Rata Bawah','Align Bottom')}" aria-label="${L('Rata Bawah','Align Bottom')}">${ic('alignB', 15)}</button>
            </div>
          </div>
        </div>`;

      propEl.innerHTML = `
        <h4>${L('Properti Layer Terpilih','Selected Layer')}</h4>
        <div style="font-size:11.5px;font-weight:600;margin-bottom:8px">${getLayerLabel(pg, sel)}</div>
        ${transformCardHtml}
        <label class="fld">${L('Opasitas','Opacity')} (<span id="lblLayerOp">${opPct}%</span>)
          <input type="range" id="rngLayerOp" min="0.1" max="1" step="0.05" value="${sel.opacity != null ? sel.opacity : 1}">
        </label>
        ${extraHtml}`;
      syncAllCustomSelects(propEl);
    }

    return { syncAllSlidingPills, syncSlidingPill,
      syncAllCustomSelects,
      syncSelectOptions,
      renderSeriesList,
      renderVisualPickers,
      getStyleTargetPageIndices,
      renderStyleScopeUI,
      getActiveOrnamentRef,
      renderColorSwatchBars,
      renderThemes,
      renderTemplates,
      getSortedFilteredPhotos,
      renderTray,
      triggerCanvasAnim,
      renderStrip,
      syncInputs,
      renderPreFlight,
      renderCtxQuickBar,
      drawPreview,
      refreshAll,
      openRightTab,
      getLayerLabel,
      renderLayerPanel
    };
  }

  global.SmartLogStudioUI = { init };
})(window);