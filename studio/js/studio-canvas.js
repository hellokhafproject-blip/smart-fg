(function (global) {
  'use strict';

  function init(ctx) {
    const {
      E, $, L, state, canvas,
      getActivePreset, getStyleTargetPageIndices, drawPreview, renderLayerPanel,
      renderCtxQuickBar, renderColorSwatchBars, renderStrip, syncInputs,
      refreshAll, pushHistory, scheduleAutoSave, triggerCanvasAnim,
      addPhotoFiles, assignPhotoToSlotWithFraming, showToast, openRightTab,
      escHtml, renderTray, setMobilePane
    } = ctx;

    let drag = null;
    let activeSnapGuides = null;
    const SNAP_THR = 0.015;
    function snapVal(val, targets = [0.5]) {
      let best = null;
      let bestDist = SNAP_THR + 1e-9;
      for (const t of targets) {
        const d = Math.abs(val - t);
        if (d <= SNAP_THR && d < bestDist) {
          best = t;
          bestDist = d;
        }
      }
      return best !== null ? { val: best, snapped: best } : { val, snapped: null };
    }
    function buildSmartSnapTargets(pg, excludeIdx) {
      const xs = [0, 0.5, 1];
      const ys = [0, 0.5, 1];
      if (pg && Array.isArray(pg.slots)) {
        const sp = getActivePreset();
        const tpl = (typeof E.getTemplate === 'function' ? E.getTemplate(state.mode, pg.tplId) : null) || { slots: [] };
        const aSlots = (typeof E.getAdaptedSlots === 'function')
          ? E.getAdaptedSlots(tpl, canvas.width || (sp && sp.w) || 1000, canvas.height || (sp && sp.h) || 1000, (sp && sp.bleedMm) || state.bleedMm || 0)
          : [];
        pg.slots.forEach((sl, idx) => {
          if (idx === excludeIdx) return;
          const b = (pg.slotBoxes && pg.slotBoxes[idx]) || aSlots[idx];
          if (!b || b.length < 4) return;
          const [bx, by, bw, bh] = b;
          xs.push(bx, bx + bw / 2, bx + bw);
          ys.push(by, by + bh / 2, by + bh);
        });
      }
      return { x: xs, y: ys };
    }
    function hitTestSingleBox(nx, ny, b) {
      if (!b || !b.rect) return false;
      const ar = (canvas.width && canvas.height) ? (canvas.width / canvas.height) : 1;
      const [rx, ry, rw, rh2] = b.rect;
      let tx = nx, ty = ny;
      if (b.rotDeg) {
        const cx = rx + rw / 2, cy = ry + rh2 / 2;
        const dx = (nx - cx) * ar, dy = ny - cy;
        const rad = -(b.rotDeg * Math.PI) / 180;
        tx = (dx * Math.cos(rad) - dy * Math.sin(rad)) / ar + cx;
        ty = dx * Math.sin(rad) + dy * Math.cos(rad) + cy;
      }
      return tx >= rx && tx <= rx + rw && ty >= ry && ty <= ry + rh2;
    }

    function hitTestPoint(nx, ny, isTouch = false) {
      const rotH = canvas._rotateHandle;
      if (rotH && rotH.hx != null && rotH.hy != null) {
        const ar = (canvas.width && canvas.height) ? (canvas.width / canvas.height) : 1;
        const dist = Math.hypot((nx - rotH.hx) * ar, ny - rotH.hy);
        if (dist <= (isTouch ? 0.055 : 0.032)) {
          return { mode: 'rotate', uid: rotH.uid, kind: rotH.kind, idx: rotH.idx, refId: rotH.refId, cx: rotH.cx, cy: rotH.cy, rotDeg: rotH.rotDeg || 0, locked: false };
        }
      }
      const rh = canvas._resizeHandle;
      if (rh && rh.rect) {
        const [hx, hy, hw, hh] = rh.rect;
        const pad = isTouch ? 0.045 : 0.015;
        if (nx >= hx - pad && nx <= hx + hw + pad && ny >= hy - pad && ny <= hy + hh + pad) {
          return { mode: 'resize', ...rh };
        }
      }
      const boxes = canvas._hitBoxes || [];
      for (let i = boxes.length - 1; i >= 0; i--) {
        const b = boxes[i];
        if (hitTestSingleBox(nx, ny, b)) {
          return { mode: 'move', ...b };
        }
      }
      return null;
    }

    function toggleMultiSelectUid(uid) {
      if (!uid) return;
      if (!state.multiSelectUids) state.multiSelectUids = new Set();
      if (state.multiSelectUids.size === 0 && state.selectedLayerUid && state.selectedLayerUid !== uid) {
        state.multiSelectUids.add(state.selectedLayerUid);
      }
      if (state.multiSelectUids.has(uid)) {
        state.multiSelectUids.delete(uid);
        if (state.selectedLayerUid === uid) {
          const rem = Array.from(state.multiSelectUids);
          state.selectedLayerUid = rem.length ? rem[rem.length - 1] : uid;
        }
      } else {
        state.multiSelectUids.add(uid);
        state.selectedLayerUid = uid;
      }
      if (state.selectedLayerUid && state.selectedLayerUid.startsWith('slot:')) {
        state.activeSlotIdx = parseInt(state.selectedLayerUid.split(':')[1], 10) || 0;
      }
    }

    function buildGroupMoveItems(pg, tpl, layers) {
      const aSlots = E.getAdaptedSlots(tpl, canvas.width || 1000, canvas.height || 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
      const items = [];
      layers.forEach(l => {
        if (!l || l.locked || !state.multiSelectUids || !state.multiSelectUids.has(l.uid)) return;
        if (l.kind === 'slot') {
          const cur = (pg.slotBoxes && pg.slotBoxes[l.idx]) || aSlots[l.idx];
          if (!cur) return;
          const origBox = [...cur];
          items.push({
            uid: l.uid, kind: 'slot', idx: l.idx, origBox,
            minDx: -1.5 - origBox[0], maxDx: 2.5 - origBox[0],
            minDy: -1.5 - origBox[1], maxDy: 2.5 - origBox[1]
          });
        } else if (l.kind === 'text' || l.kind === 'quote' || l.kind === 'footer' || l.kind === 'sticker') {
          const lim = 1.5;
          const ox = l.kind === 'text' ? (pg.titleOffsetX || 0)
            : l.kind === 'quote' ? (pg.quoteOffsetX != null ? pg.quoteOffsetX : (pg.titleOffsetX || 0))
            : l.kind === 'footer' ? (pg.footerOffsetX || 0)
            : (pg.stickerX || 0);
          const oy = l.kind === 'text' ? (pg.titleOffsetY || 0)
            : l.kind === 'quote' ? (pg.quoteOffsetY != null ? pg.quoteOffsetY : (pg.titleOffsetY || 0))
            : l.kind === 'footer' ? (pg.footerOffsetY || 0)
            : (pg.stickerY || 0);
          items.push({
            uid: l.uid, kind: l.kind, ox, oy,
            minDx: -lim - ox, maxDx: lim - ox,
            minDy: -lim - oy, maxDy: lim - oy
          });
        } else if (l.kind === 'xtext') {
          const xt = (pg.extraTexts || []).find(t => t.id === l.refId);
          if (!xt) return;
          const ox = xt.x || 0, oy = xt.y || 0, lim = 1.5;
          items.push({
            uid: l.uid, kind: 'xtext', refId: l.refId, ox, oy,
            minDx: -lim - ox, maxDx: lim - ox,
            minDy: -lim - oy, maxDy: lim - oy
          });
        } else if (l.kind === 'xsticker') {
          const xs = (pg.extraStickers || []).find(s => s.id === l.refId);
          if (!xs) return;
          const ox = xs.x || 0, oy = xs.y || 0, lim = 1.5;
          items.push({
            uid: l.uid, kind: 'xsticker', refId: l.refId, ox, oy,
            minDx: -lim - ox, maxDx: lim - ox,
            minDy: -lim - oy, maxDy: lim - oy
          });
        }
      });
      return items;
    }

    function applyGroupDelta(pg, items, rawDx, rawDy) {
      if (!items || !items.length) return;
      let minDx = -Infinity, maxDx = Infinity, minDy = -Infinity, maxDy = Infinity;
      items.forEach(it => {
        minDx = Math.max(minDx, it.minDx);
        maxDx = Math.min(maxDx, it.maxDx);
        minDy = Math.max(minDy, it.minDy);
        maxDy = Math.min(maxDy, it.maxDy);
      });
      const dx = minDx <= maxDx ? Math.max(minDx, Math.min(maxDx, rawDx)) : 0;
      const dy = minDy <= maxDy ? Math.max(minDy, Math.min(maxDy, rawDy)) : 0;
      items.forEach(it => {
        if (it.kind === 'slot') {
          pg.slotBoxes = pg.slotBoxes || {};
          pg.slotBoxes[it.idx] = [it.origBox[0] + dx, it.origBox[1] + dy, it.origBox[2], it.origBox[3]];
        } else if (it.kind === 'text') {
          pg.titleOffsetX = it.ox + dx; pg.titleOffsetY = it.oy + dy;
        } else if (it.kind === 'quote') {
          pg.quoteOffsetX = it.ox + dx; pg.quoteOffsetY = it.oy + dy;
        } else if (it.kind === 'footer') {
          pg.footerOffsetX = it.ox + dx; pg.footerOffsetY = it.oy + dy;
        } else if (it.kind === 'sticker') {
          pg.stickerX = it.ox + dx; pg.stickerY = it.oy + dy;
        } else if (it.kind === 'xtext') {
          const xt = (pg.extraTexts || []).find(t => t.id === it.refId);
          if (xt) { xt.x = it.ox + dx; xt.y = it.oy + dy; }
        } else if (it.kind === 'xsticker') {
          const xs = (pg.extraStickers || []).find(s => s.id === it.refId);
          if (xs) { xs.x = it.ox + dx; xs.y = it.oy + dy; }
        }
      });
    }

    function alignSelectedLayers(alignType) {
      const pg = state.pages[state.activePageIdx];
      if (!pg || !state.multiSelectUids || state.multiSelectUids.size < 2) return;
      const tpl = E.getTemplate(state.mode, pg.tplId);
      const layers = E.ensurePageLayers(pg, tpl);
      const aSlots = E.getAdaptedSlots(tpl, canvas.width || 1000, canvas.height || 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
      const hitMap = new Map((canvas._hitBoxes || []).map(b => [b.uid, b.rect]));
      const entries = [];
      layers.forEach(l => {
        if (!l || l.locked || !state.multiSelectUids.has(l.uid)) return;
        let rect = hitMap.get(l.uid);
        if (!rect && l.kind === 'slot') rect = (pg.slotBoxes && pg.slotBoxes[l.idx]) || aSlots[l.idx];
        if (!rect) return;
        entries.push({ layer: l, rect: [...rect] });
      });
      if (entries.length < 2) return;
      const minX = Math.min(...entries.map(e => e.rect[0]));
      const maxX = Math.max(...entries.map(e => e.rect[0] + e.rect[2]));
      const minY = Math.min(...entries.map(e => e.rect[1]));
      const maxY = Math.max(...entries.map(e => e.rect[1] + e.rect[3]));
      const gCx = (minX + maxX) / 2;
      const gCy = (minY + maxY) / 2;

      entries.forEach(({ layer: l, rect }) => {
        let dx = 0, dy = 0;
        if (alignType === 'left') dx = minX - rect[0];
        else if (alignType === 'centerH') dx = (gCx - rect[2] / 2) - rect[0];
        else if (alignType === 'right') dx = (maxX - rect[2]) - rect[0];
        else if (alignType === 'top') dy = minY - rect[1];
        else if (alignType === 'centerV') dy = (gCy - rect[3] / 2) - rect[1];
        else if (alignType === 'bottom') dy = (maxY - rect[3]) - rect[1];

        if (l.kind === 'slot') {
          const cur = (pg.slotBoxes && pg.slotBoxes[l.idx]) || aSlots[l.idx];
          if (!cur) return;
          pg.slotBoxes = pg.slotBoxes || {};
          pg.slotBoxes[l.idx] = [
            Math.max(-1.5, Math.min(2.5, cur[0] + dx)),
            Math.max(-1.5, Math.min(2.5, cur[1] + dy)),
            cur[2], cur[3]
          ];
        } else if (l.kind === 'text') {
          pg.titleOffsetX = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetX || 0) + dx));
          pg.titleOffsetY = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetY || 0) + dy));
        } else if (l.kind === 'quote') {
          const qx = pg.quoteOffsetX != null ? pg.quoteOffsetX : (pg.titleOffsetX || 0);
          const qy = pg.quoteOffsetY != null ? pg.quoteOffsetY : (pg.titleOffsetY || 0);
          pg.quoteOffsetX = Math.max(-1.5, Math.min(1.5, qx + dx));
          pg.quoteOffsetY = Math.max(-1.5, Math.min(1.5, qy + dy));
        } else if (l.kind === 'footer') {
          pg.footerOffsetX = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetX || 0) + dx));
          pg.footerOffsetY = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetY || 0) + dy));
        } else if (l.kind === 'sticker') {
          pg.stickerX = Math.max(-1.5, Math.min(1.5, (pg.stickerX || 0) + dx));
          pg.stickerY = Math.max(-1.5, Math.min(1.5, (pg.stickerY || 0) + dy));
        } else if (l.kind === 'xtext') {
          const xt = (pg.extraTexts || []).find(t => t.id === l.refId);
          if (xt) {
            xt.x = Math.max(-1.5, Math.min(1.5, (xt.x || 0) + dx));
            xt.y = Math.max(-1.5, Math.min(1.5, (xt.y || 0) + dy));
          }
        } else if (l.kind === 'xsticker') {
          const xs = (pg.extraStickers || []).find(s => s.id === l.refId);
          if (xs) {
            xs.x = Math.max(-1.5, Math.min(1.5, (xs.x || 0) + dx));
            xs.y = Math.max(-1.5, Math.min(1.5, (xs.y || 0) + dy));
          }
        }
      });
      refreshAll();
    }

    function applyLayerDeltaByUid(pg, tpl, aSlots, l, dx, dy) {
      if (l.kind === 'slot') {
        const cur = (pg.slotBoxes && pg.slotBoxes[l.idx]) || aSlots[l.idx];
        if (!cur) return;
        pg.slotBoxes = pg.slotBoxes || {};
        pg.slotBoxes[l.idx] = [
          Math.max(-1.5, Math.min(2.5, cur[0] + dx)),
          Math.max(-1.5, Math.min(2.5, cur[1] + dy)),
          cur[2], cur[3]
        ];
      } else if (l.kind === 'text') {
        pg.titleOffsetX = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetX || 0) + dx));
        pg.titleOffsetY = Math.max(-1.5, Math.min(1.5, (pg.titleOffsetY || 0) + dy));
      } else if (l.kind === 'quote') {
        pg.quoteOffsetX = Math.max(-1.5, Math.min(1.5, (pg.quoteOffsetX != null ? pg.quoteOffsetX : (pg.titleOffsetX || 0)) + dx));
        pg.quoteOffsetY = Math.max(-1.5, Math.min(1.5, (pg.quoteOffsetY != null ? pg.quoteOffsetY : (pg.titleOffsetY || 0)) + dy));
      } else if (l.kind === 'footer') {
        pg.footerOffsetX = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetX || 0) + dx));
        pg.footerOffsetY = Math.max(-1.5, Math.min(1.5, (pg.footerOffsetY || 0) + dy));
      } else if (l.kind === 'sticker') {
        pg.stickerX = Math.max(-1.5, Math.min(1.5, (pg.stickerX || 0) + dx));
        pg.stickerY = Math.max(-1.5, Math.min(1.5, (pg.stickerY || 0) + dy));
      } else if (l.kind === 'xtext') {
        const xt = (pg.extraTexts || []).find(t => t.id === l.refId);
        if (xt) { xt.x = Math.max(-1.5, Math.min(1.5, (xt.x || 0) + dx)); xt.y = Math.max(-1.5, Math.min(1.5, (xt.y || 0) + dy)); }
      } else if (l.kind === 'xsticker') {
        const xs = (pg.extraStickers || []).find(s => s.id === l.refId);
        if (xs) { xs.x = Math.max(-1.5, Math.min(1.5, (xs.x || 0) + dx)); xs.y = Math.max(-1.5, Math.min(1.5, (xs.y || 0) + dy)); }
      }
    }

    function distributeSelectedLayers(axis) {
      const pg = state.pages[state.activePageIdx];
      if (!pg || !state.multiSelectUids || state.multiSelectUids.size < 2) return;
      const tpl = E.getTemplate(state.mode, pg.tplId);
      const layers = E.ensurePageLayers(pg, tpl);
      const aSlots = E.getAdaptedSlots(tpl, canvas.width || 1000, canvas.height || 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
      const hitMap = new Map((canvas._hitBoxes || []).map(b => [b.uid, b.rect]));
      const entries = [];
      layers.forEach(l => {
        if (!l || l.locked || !state.multiSelectUids.has(l.uid)) return;
        let rect = hitMap.get(l.uid);
        if (!rect && l.kind === 'slot') rect = (pg.slotBoxes && pg.slotBoxes[l.idx]) || aSlots[l.idx];
        if (!rect) return;
        entries.push({ layer: l, rect: [...rect] });
      });
      if (entries.length < 2) return;
      const posIdx = axis === 'h' ? 0 : 1;
      const dimIdx = axis === 'h' ? 2 : 3;
      entries.sort((a, b) => (a.rect[posIdx] + a.rect[dimIdx] / 2) - (b.rect[posIdx] + b.rect[dimIdx] / 2));
      const totalDim = entries.reduce((acc, e) => acc + e.rect[dimIdx], 0);
      if (entries.length === 2) {
        const gap = (1 - totalDim) / 3;
        const targets = [gap, gap + entries[0].rect[dimIdx] + gap];
        entries.forEach((e, i) => {
          const delta = targets[i] - e.rect[posIdx];
          applyLayerDeltaByUid(pg, tpl, aSlots, e.layer, axis === 'h' ? delta : 0, axis === 'v' ? delta : 0);
        });
      } else {
        const minStart = entries[0].rect[posIdx];
        const maxEnd = entries[entries.length - 1].rect[posIdx] + entries[entries.length - 1].rect[dimIdx];
        const gap = (maxEnd - minStart - totalDim) / (entries.length - 1);
        let cursor = minStart;
        entries.forEach((e) => {
          const delta = cursor - e.rect[posIdx];
          applyLayerDeltaByUid(pg, tpl, aSlots, e.layer, axis === 'h' ? delta : 0, axis === 'v' ? delta : 0);
          cursor += e.rect[dimIdx] + gap;
        });
      }
      refreshAll();
    }

    function scaleSelectedLayers(factor) {
      const pg = state.pages[state.activePageIdx];
      if (!pg || !state.multiSelectUids || state.multiSelectUids.size < 2) return;
      const tpl = E.getTemplate(state.mode, pg.tplId);
      const layers = E.ensurePageLayers(pg, tpl);
      const aSlots = E.getAdaptedSlots(tpl, canvas.width || 1000, canvas.height || 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
      const hitMap = new Map((canvas._hitBoxes || []).map(b => [b.uid, b.rect]));
      const entries = [];
      layers.forEach(l => {
        if (!l || l.locked || !state.multiSelectUids.has(l.uid)) return;
        let rect = hitMap.get(l.uid);
        if (!rect && l.kind === 'slot') rect = (pg.slotBoxes && pg.slotBoxes[l.idx]) || aSlots[l.idx];
        if (!rect) return;
        entries.push({ layer: l, rect: [...rect] });
      });
      if (!entries.length) return;
      const minX = Math.min(...entries.map(e => e.rect[0]));
      const maxX = Math.max(...entries.map(e => e.rect[0] + e.rect[2]));
      const minY = Math.min(...entries.map(e => e.rect[1]));
      const maxY = Math.max(...entries.map(e => e.rect[1] + e.rect[3]));
      const gCx = (minX + maxX) / 2;
      const gCy = (minY + maxY) / 2;
      entries.forEach(({ layer: l, rect }) => {
        const cx = rect[0] + rect[2] / 2;
        const cy = rect[1] + rect[3] / 2;
        const dx = (cx - gCx) * (factor - 1);
        const dy = (cy - gCy) * (factor - 1);
        if (l.kind === 'slot') {
          const cur = (pg.slotBoxes && pg.slotBoxes[l.idx]) || aSlots[l.idx];
          if (!cur) return;
          const nw = Math.max(0.08, Math.min(3.0, cur[2] * factor));
          const nh = Math.max(0.08, Math.min(3.0, cur[3] * factor));
          const ncx = (cur[0] + cur[2] / 2) + dx;
          const ncy = (cur[1] + cur[3] / 2) + dy;
          pg.slotBoxes = pg.slotBoxes || {};
          pg.slotBoxes[l.idx] = [
            Math.max(-1.5, Math.min(2.5, ncx - nw / 2)),
            Math.max(-1.5, Math.min(2.5, ncy - nh / 2)),
            nw, nh
          ];
        } else {
          if (l.kind === 'text') pg.titleScale = Math.max(0.4, Math.min(2.5, +(((pg.titleScale || 1) * factor).toFixed(2))));
          else if (l.kind === 'quote') pg.quoteScale = Math.max(0.4, Math.min(2.5, +(((pg.quoteScale || 1) * factor).toFixed(2))));
          else if (l.kind === 'footer') pg.footerScale = Math.max(0.4, Math.min(2.5, +(((pg.footerScale || 1) * factor).toFixed(2))));
          else if (l.kind === 'sticker') pg.stickerScale = Math.max(0.4, Math.min(2.5, +(((pg.stickerScale || 1) * factor).toFixed(2))));
          else if (l.kind === 'xtext') {
            const xt = (pg.extraTexts || []).find(t => t.id === l.refId);
            if (xt) xt.scale = Math.max(0.4, Math.min(2.5, +(((xt.scale || 1) * factor).toFixed(2))));
          } else if (l.kind === 'xsticker') {
            const xs = (pg.extraStickers || []).find(s => s.id === l.refId);
            if (xs) xs.scale = Math.max(0.4, Math.min(2.5, +(((xs.scale || 1) * factor).toFixed(2))));
          }
          applyLayerDeltaByUid(pg, tpl, aSlots, l, dx, dy);
        }
      });
      refreshAll();
    }

    function applyPanoramaSplit() {
      if (state.mode !== 'carousel') return;
      const pg = state.pages[state.activePageIdx];
      if (!pg || !pg.slots) return;
      const sl = pg.slots[state.activeSlotIdx];
      if (!sl || !sl.photoId) return;
      const ph = state.photos.find(p => p.id === sl.photoId);
      if (!ph || !(ph.w > ph.h)) {
        showToast(L('Pilih foto lanskap untuk Panorama Split', 'Select a landscape photo for Panorama Split'));
        return;
      }
      const tpl = E.getTemplate(state.mode, pg.tplId);
      const aSlots = E.getAdaptedSlots(tpl, canvas.width || 1000, canvas.height || 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
      const curBox = (pg.slotBoxes && pg.slotBoxes[state.activeSlotIdx]) || aSlots[state.activeSlotIdx] || [0.08, 0.14, 0.84, 0.62];
      const bandY = Math.max(0, Math.min(0.85, curBox[1]));
      const bandH = Math.max(0.15, Math.min(1 - bandY, curBox[3]));

      pg.slotBoxes = pg.slotBoxes || {};
      pg.slotBoxes[state.activeSlotIdx] = [0, bandY, 2.0, bandH];
      pg.frameId = 'clean';
      sl.rot = 0;
      sl.flipX = false;
      sl.shape = 'rect';
      sl.borderWidth = 0;
      sl.shadow = 'none';

      let nextPg = state.pages[state.activePageIdx + 1];
      if (!nextPg) {
        nextPg = E.createPage({
          mode: state.mode,
          tplId: pg.tplId || 'c_full',
          presetId: state.presetId,
          title: '',
          quote: '',
          footer: pg.footer || ''
        });
        state.pages.splice(state.activePageIdx + 1, 0, nextPg);
      }
      nextPg.frameId = 'clean';
      nextPg.slots = nextPg.slots && nextPg.slots.length ? nextPg.slots : [{ photoId: null, zoom: 1, panX: 0, panY: 0, filter: 'color', flipX: false }];
      nextPg.slots[0] = {
        ...nextPg.slots[0],
        photoId: sl.photoId,
        zoom: sl.zoom || 1,
        panX: sl.panX || 0,
        panY: sl.panY || 0,
        filter: sl.filter || 'color',
        rot: 0,
        flipX: false,
        shape: 'rect',
        borderWidth: 0,
        shadow: 'none'
      };
      nextPg.slotBoxes = nextPg.slotBoxes || {};
      nextPg.slotBoxes[0] = [-1.0, bandY, 2.0, bandH];

      refreshAll();
      showToast(L(`Panorama Split aktif pada Slide ${state.activePageIdx + 1} & ${state.activePageIdx + 2}`, `Panorama Split applied across Slide ${state.activePageIdx + 1} & ${state.activePageIdx + 2}`));
    }

    function toggleEyedropper(target) {
      state.eyedropperTarget = (state.eyedropperTarget === target) ? null : target;
      renderColorSwatchBars();
      canvas.style.cursor = state.eyedropperTarget ? 'crosshair' : 'default';
      if ($('#saveStatus')) {
        $('#saveStatus').textContent = state.eyedropperTarget
          ? L('Ketuk titik warna di atas kanvas... (Esc batal)', 'Tap any color on canvas... (Esc cancel)')
          : L('Siap', 'Ready');
      }
      if (state.eyedropperTarget && window.innerWidth < 1024) setMobilePane('stage');
    }

    function toggleTrimClip(forceVal) {
      state.trimClip = typeof forceVal === 'boolean' ? forceVal : !state.trimClip;
      if ($('#btnTrimClip')) $('#btnTrimClip').classList.toggle('pr', state.trimClip);
      drawPreview();
    }

    function cloneLayerAt(pg, uid, ox = 0.04, oy = 0.04) {
      if (!pg || !uid) return null;
      const tpl = E.getTemplate(state.mode, pg.tplId);
      if (uid.startsWith('slot:')) {
        const sIdx = parseInt(uid.split(':')[1], 10) || 0;
        if (!pg.slots || !pg.slots[sIdx]) return null;
        const curCount = typeof pg.slotCount === 'number' ? pg.slotCount : Math.max(tpl && tpl.slots ? tpl.slots.length : 0, pg.slots.length);
        const aSlots = E.getAdaptedSlots(tpl, 1000, 1000, (getActivePreset() && getActivePreset().bleedMm) || state.bleedMm || 0);
        pg.slotBoxes = pg.slotBoxes || {};
        for (let i = 0; i < curCount; i++) {
          if (!pg.slotBoxes[i] && aSlots[i]) pg.slotBoxes[i] = [...aSlots[i]];
        }
        const srcBox = pg.slotBoxes[sIdx] || aSlots[sIdx] || [0.2, 0.2, 0.44, 0.44];
        const clone = JSON.parse(JSON.stringify(pg.slots[sIdx]));
        const newIdx = pg.slots.length;
        pg.slots.push(clone);
        pg.slotCount = pg.slots.length;
        const newBox = [Math.max(-1.5, Math.min(2.5, srcBox[0] + ox)), Math.max(-1.5, Math.min(2.5, srcBox[1] + oy)), srcBox[2], srcBox[3]];
        pg.slotBoxes[newIdx] = newBox;
        state.activeSlotIdx = newIdx;
        state.selectedLayerUid = 'slot:' + newIdx;
        state.slotDragMode = 'box';
        return { uid: state.selectedLayerUid, kind: 'slot', idx: newIdx, origBox: [...newBox] };
      }
      if (uid.startsWith('xtext:')) {
        const src = (pg.extraTexts || []).find(t => ('xtext:' + t.id) === uid);
        if (!src) return null;
        const id = 'xt_' + Math.random().toString(36).slice(2, 8);
        const copy = { ...src, id, x: Math.max(-1.5, Math.min(1.5, (src.x || 0) + ox)), y: Math.max(-1.5, Math.min(1.5, (src.y || 0) + oy)) };
        pg.extraTexts.push(copy);
        state.selectedLayerUid = 'xtext:' + id;
        return { uid: state.selectedLayerUid, kind: 'xtext', refId: id, ox: copy.x, oy: copy.y };
      }
      if (uid.startsWith('xsticker:')) {
        const src = (pg.extraStickers || []).find(s => ('xsticker:' + s.id) === uid);
        if (!src) return null;
        const id = 'xs_' + Math.random().toString(36).slice(2, 8);
        const copy = { ...src, id, x: Math.max(-1.5, Math.min(1.5, (src.x || 0) + ox)), y: Math.max(-1.5, Math.min(1.5, (src.y || 0) + oy)) };
        pg.extraStickers.push(copy);
        state.selectedLayerUid = 'xsticker:' + id;
        state.activeOrnamentUid = 'xsticker:' + id;
        return { uid: state.selectedLayerUid, kind: 'xsticker', refId: id, ox: copy.x, oy: copy.y };
      }
      if ((uid === 'sticker:main' || uid === 'sticker') && pg.stickerId && pg.stickerId !== 'none') {
        if (!Array.isArray(pg.extraStickers)) pg.extraStickers = [];
        const id = 'xs_' + Math.random().toString(36).slice(2, 8);
        const copy = { id, stickerId: pg.stickerId, customStickerId: pg.customStickerId, x: Math.max(-1.5, Math.min(1.5, (pg.stickerX || 0) + ox)), y: Math.max(-1.5, Math.min(1.5, (pg.stickerY || 0) + oy)), scale: pg.stickerScale || 1, rot: pg.stickerRot || 0, flipX: !!pg.stickerFlipX, flipY: !!pg.stickerFlipY };
        pg.extraStickers.push(copy);
        state.selectedLayerUid = 'xsticker:' + id;
        state.activeOrnamentUid = 'xsticker:' + id;
        return { uid: state.selectedLayerUid, kind: 'xsticker', refId: id, ox: copy.x, oy: copy.y };
      }
      if (uid === 'text:main' || uid === 'text' || uid === 'quote:main' || uid === 'quote') {
        const isQ = uid.startsWith('quote');
        const txt = isQ ? (pg.quote || '').trim() : (pg.title || '').trim();
        if (!txt) return null;
        if (!Array.isArray(pg.extraTexts)) pg.extraTexts = [];
        const id = 'xt_' + Math.random().toString(36).slice(2, 8);
        const bx = isQ ? (pg.quoteOffsetX != null ? pg.quoteOffsetX : (pg.titleOffsetX || 0)) : (pg.titleOffsetX || 0);
        const by = isQ ? (pg.quoteOffsetY != null ? pg.quoteOffsetY : (pg.titleOffsetY || 0)) : (pg.titleOffsetY || 0);
        const copy = { id, text: txt, x: Math.max(-1.5, Math.min(1.5, bx + ox)), y: Math.max(-1.5, Math.min(1.5, by + oy)), fontSize: isQ ? 0.024 : 0.044, color: (isQ ? pg.quoteColor : pg.titleColor) || E.THEMES[state.themeId].text, fontStyle: 'title', align: (isQ ? pg.quoteAlign : pg.titleAlign) || 'center' };
        pg.extraTexts.push(copy);
        state.selectedLayerUid = 'xtext:' + id;
        return { uid: state.selectedLayerUid, kind: 'xtext', refId: id, ox: copy.x, oy: copy.y };
      }
      return null;
    }

    function syncPasteboardOverlay() {
      const ov = $('#pasteboardOverlay');
      if (!ov || !canvas) return;
      const showSz = state.mode === 'carousel' && !!state.showSafeZone && !state.trimClip;
      const showFlow = state.mode === 'carousel' && !!state.showSeamlessFlow && !state.trimClip;
      const showMainGuides = !!state.showGuides && !state.trimClip;
      if (!showMainGuides && !showSz && !showFlow) {
        ov.innerHTML = '';
        ov.style.display = 'none';
        return;
      }
      const cw = canvas.offsetWidth || canvas.clientWidth || 1;
      const ch = canvas.offsetHeight || canvas.clientHeight || 1;
      ov.style.display = 'block';
      ov.style.left = canvas.offsetLeft + 'px';
      ov.style.top = canvas.offsetTop + 'px';
      ov.style.width = cw + 'px';
      ov.style.height = ch + 'px';
      ov.setAttribute('viewBox', `0 0 ${cw} ${ch}`);

      const boxes = canvas._hitBoxes || [];
      const parts = [];
      const multiSet = (Array.isArray(Array.from(state.multiSelectUids || [])) && state.multiSelectUids && state.multiSelectUids.size >= 2)
        ? state.multiSelectUids
        : null;

      if (multiSet) {
        boxes.forEach(mBox => {
          if (!mBox || !mBox.rect || !multiSet.has(mBox.uid) || mBox.uid === state.selectedLayerUid) return;
          const [rx, ry, rw, rh] = mBox.rect;
          const sx = rx * cw, sy = ry * ch, sw = rw * cw, sh = rh * ch;
          const cx = sx + sw / 2, cy = sy + sh / 2;
          const rot = mBox.rotDeg ? ` transform="rotate(${mBox.rotDeg} ${cx.toFixed(1)} ${cy.toFixed(1)})"` : '';
          const col = mBox.locked ? '#F59E0B' : '#0EA5E9';
          parts.push(`<rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="${sw.toFixed(1)}" height="${sh.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.8" stroke-dasharray="5 4"${rot}/>`);
        });
      }

      boxes.forEach(ob => {
        if (!ob || !ob.rect || ob.uid === state.selectedLayerUid) return;
        const [ox, oy, ow, oh] = ob.rect;
        if (ox < 0 || oy < 0 || (ox + ow) > 1 || (oy + oh) > 1) {
          const sx = ox * cw, sy = oy * ch, sw = ow * cw, sh = oh * ch;
          const cx = sx + sw / 2, cy = sy + sh / 2;
          const rot = ob.rotDeg ? ` transform="rotate(${ob.rotDeg} ${cx.toFixed(1)} ${cy.toFixed(1)})"` : '';
          parts.push(`<rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="${sw.toFixed(1)}" height="${sh.toFixed(1)}" fill="rgba(15,23,42,0.10)" stroke="rgba(100,116,139,0.55)" stroke-width="1.2" stroke-dasharray="4 4" pointer-events="none"${rot}/>`);
        }
      });

      if (state.selectedLayerUid) {
        const selBox = boxes.find(h => h.uid === state.selectedLayerUid);
        if (selBox && selBox.rect) {
          const [rx, ry, rw, rh] = selBox.rect;
          const sx = rx * cw, sy = ry * ch, sw = rw * cw, sh = rh * ch;
          const cx = sx + sw / 2, cy = sy + sh / 2;
          const rot = selBox.rotDeg ? ` transform="rotate(${selBox.rotDeg} ${cx.toFixed(1)} ${cy.toFixed(1)})"` : '';
          const col = selBox.locked ? '#F59E0B' : '#3B82F6';
          const isOut = rx < 0 || ry < 0 || (rx + rw) > 1 || (ry + rh) > 1;
          if (isOut) {
            // Subtle dim mask strictly OUTSIDE trim/bleed [0..cw, 0..ch] so user clearly sees what gets cropped
            parts.push(`<defs><mask id="pbOutMask"><rect x="${(sx - 20).toFixed(1)}" y="${(sy - 20).toFixed(1)}" width="${(sw + 40).toFixed(1)}" height="${(sh + 40).toFixed(1)}" fill="#fff"/><rect x="0" y="0" width="${cw}" height="${ch}" fill="#000"/></mask></defs>`);
            parts.push(`<rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="${sw.toFixed(1)}" height="${sh.toFixed(1)}" fill="rgba(15,23,42,0.28)" mask="url(#pbOutMask)" pointer-events="none"${rot}/>`);
          }
          parts.push(`<rect class="${isOut ? 'pb-hit' : ''}" data-pb-uid="${escHtml(selBox.uid)}" x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="${sw.toFixed(1)}" height="${sh.toFixed(1)}" fill="${isOut ? 'rgba(59,130,246,0.04)' : 'none'}" stroke="${col}" stroke-width="2" stroke-dasharray="6 4"${rot}/>`);
          if (isOut) {
            const lblY = Math.max(14, Math.min(ch - 8, sy < 0 ? 14 : (sy + sh > ch ? ch - 8 : sy + 14)));
            parts.push(`<g pointer-events="none"><rect x="6" y="${(lblY - 12).toFixed(1)}" width="154" height="16" rx="4" fill="rgba(15,23,42,0.78)"/><text x="12" y="${lblY.toFixed(1)}" fill="#FFFFFF" font-size="9.5" font-family="system-ui,sans-serif" font-weight="600">${L('Di luar kanvas (terpotong)','Outside canvas (cropped)')}</text></g>`);
          }
          canvas._rotateHandle = null;
          if (!selBox.locked && !multiSet && canvas._resizeHandle && canvas._resizeHandle.rect) {
            const isCoarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
            const hs = isCoarse ? 20 : 14;
            const hx = sx + sw - hs / 2, hy = sy + sh - hs / 2;
            parts.push(`<rect class="pb-handle" data-pb-handle="1" x="${hx.toFixed(1)}" y="${hy.toFixed(1)}" width="${hs}" height="${hs}" rx="2" fill="#FFFFFF" stroke="#3B82F6" stroke-width="2"${rot}/>`);
            const canRotate = (selBox.kind === 'slot' || selBox.kind === 'sticker' || selBox.kind === 'xtext' || selBox.kind === 'xsticker');
            if (canRotate) {
              const stemLen = isCoarse ? 28 : 22;
              const kr = isCoarse ? 9 : 7;
              const rkx = sx + sw / 2, rky = sy - stemLen;
              parts.push(`<g class="pb-rot" data-pb-rot="1"${rot}><line x1="${rkx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${rkx.toFixed(1)}" y2="${(rky + kr).toFixed(1)}" stroke="#3B82F6" stroke-width="1.8" pointer-events="none"/><circle cx="${rkx.toFixed(1)}" cy="${rky.toFixed(1)}" r="${kr}" fill="#FFFFFF" stroke="#3B82F6" stroke-width="2"/><path d="M ${(rkx - 2.6).toFixed(1)} ${(rky - 0.6).toFixed(1)} A 3 3 0 1 1 ${(rkx + 1.2).toFixed(1)} ${(rky + 2.8).toFixed(1)}" fill="none" stroke="#3B82F6" stroke-width="1.4" stroke-linecap="round" pointer-events="none"/></g>`);
              const _rad = ((selBox.rotDeg || 0) * Math.PI) / 180;
              const _vx = rkx - cx, _vy = rky - cy;
              const _rotX = cx + _vx * Math.cos(_rad) - _vy * Math.sin(_rad);
              const _rotY = cy + _vx * Math.sin(_rad) + _vy * Math.cos(_rad);
              canvas._rotateHandle = { uid: selBox.uid, kind: selBox.kind, idx: selBox.idx, refId: selBox.refId, cx: cx / cw, cy: cy / ch, hx: _rotX / cw, hy: _rotY / ch, rotDeg: selBox.rotDeg || 0 };
            }
            if (selBox.kind === 'slot') {
              const pillL = Math.min(28, Math.max(12, sw * 0.30));
              const pillH = Math.min(28, Math.max(12, sh * 0.30));
              const thick = isCoarse ? 10 : 7;
              parts.push(`<rect class="pb-edge-ns" data-pb-edge="n" x="${(sx + sw / 2 - pillL / 2).toFixed(1)}" y="${(sy - thick / 2).toFixed(1)}" width="${pillL.toFixed(1)}" height="${thick}" rx="3.5" fill="#FFFFFF" stroke="#3B82F6" stroke-width="1.8"${rot}/>`);
              parts.push(`<rect class="pb-edge-ns" data-pb-edge="s" x="${(sx + sw / 2 - pillL / 2).toFixed(1)}" y="${(sy + sh - thick / 2).toFixed(1)}" width="${pillL.toFixed(1)}" height="${thick}" rx="3.5" fill="#FFFFFF" stroke="#3B82F6" stroke-width="1.8"${rot}/>`);
              parts.push(`<rect class="pb-edge-ew" data-pb-edge="w" x="${(sx - thick / 2).toFixed(1)}" y="${(sy + sh / 2 - pillH / 2).toFixed(1)}" width="${thick}" height="${pillH.toFixed(1)}" rx="3.5" fill="#FFFFFF" stroke="#3B82F6" stroke-width="1.8"${rot}/>`);
              parts.push(`<rect class="pb-edge-ew" data-pb-edge="e" x="${(sx + sw - thick / 2).toFixed(1)}" y="${(sy + sh / 2 - pillH / 2).toFixed(1)}" width="${thick}" height="${pillH.toFixed(1)}" rx="3.5" fill="#FFFFFF" stroke="#3B82F6" stroke-width="1.8"${rot}/>`);
            }
          }
        }
      }
      if (!showMainGuides) parts.length = 0;
      if (showSz) {
        const topH = Math.round(ch * 0.08);
        const botH = Math.round(ch * 0.16);
        const botY = ch - botH;
        const iconW = Math.round(cw * 0.13);
        const iconY = Math.round(ch * 0.44);
        const iconH = Math.max(20, botY - iconY);
        const fs = Math.max(9, Math.min(12, Math.round(cw * 0.028)));
        parts.push(`<rect x="0" y="0" width="${cw}" height="${topH}" fill="rgba(239,68,68,0.14)" stroke="rgba(239,68,68,0.55)" stroke-width="1" stroke-dasharray="4 3"/>`);
        parts.push(`<text x="${Math.round(cw / 2)}" y="${Math.round(topH / 2 + fs * 0.35)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="rgba(220,38,38,0.92)" font-family="Inter,system-ui,sans-serif">HEADER IG / TIKTOK</text>`);
        parts.push(`<rect x="0" y="${botY}" width="${cw}" height="${botH}" fill="rgba(239,68,68,0.16)" stroke="rgba(239,68,68,0.6)" stroke-width="1" stroke-dasharray="4 3"/>`);
        parts.push(`<text x="${Math.round(cw / 2)}" y="${Math.round(botY + botH / 2 + fs * 0.35)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="rgba(220,38,38,0.95)" font-family="Inter,system-ui,sans-serif">CAPTION / DOTS / CTA</text>`);
        parts.push(`<rect x="${cw - iconW}" y="${iconY}" width="${iconW}" height="${iconH}" fill="rgba(245,158,11,0.15)" stroke="rgba(245,158,11,0.65)" stroke-width="1" stroke-dasharray="4 3"/>`);
        parts.push(`<text x="${cw - Math.round(iconW / 2)}" y="${Math.round(iconY + iconH / 2)}" text-anchor="middle" font-size="${Math.max(8, fs - 1)}" font-weight="700" fill="rgba(180,83,9,0.95)" font-family="Inter,system-ui,sans-serif" transform="rotate(-90 ${cw - Math.round(iconW / 2)} ${Math.round(iconY + iconH / 2)})">IKON</text>`);
      }
      if (showFlow) {
        const idx = state.activePageIdx || 0;
        const tot = (state.pages || []).length || 1;
        const isFirst = idx === 0;
        const isLast = idx >= tot - 1;
        const roleLabel = isFirst ? L('COVER', 'COVER') : (isLast ? L('PENUTUP', 'CLOSING') : L(`ISI ${idx + 1}/${tot}`, `BODY ${idx + 1}/${tot}`));
        const ffs = Math.max(9, Math.round(cw * 0.025));
        const yTop = Math.round(ch * 0.22);
        const yBot = Math.round(ch * 0.88);
        // Horizontal continuity guide lines
        parts.push(`<line x1="0" y1="${yTop}" x2="${cw}" y2="${yTop}" stroke="rgba(16,185,129,0.75)" stroke-width="1.2" stroke-dasharray="6 4" pointer-events="none"/>`);
        parts.push(`<line x1="0" y1="${yBot}" x2="${cw}" y2="${yBot}" stroke="rgba(16,185,129,0.75)" stroke-width="1.2" stroke-dasharray="6 4" pointer-events="none"/>`);
        parts.push(`<g pointer-events="none"><rect x="6" y="${yTop - 13}" width="128" height="14" rx="4" fill="rgba(5,150,105,0.82)"/><text x="11" y="${yTop - 3}" fill="#fff" font-size="${Math.max(8, ffs - 1)}" font-weight="700" font-family="system-ui,sans-serif">${L('KONTINUITAS ATAS', 'UPPER FLOW LINE')}</text></g>`);
        parts.push(`<g pointer-events="none"><rect x="6" y="${yBot - 13}" width="132" height="14" rx="4" fill="rgba(5,150,105,0.82)"/><text x="11" y="${yBot - 3}" fill="#fff" font-size="${Math.max(8, ffs - 1)}" font-weight="700" font-family="system-ui,sans-serif">${L('GARIS FOOTER / SWIPE', 'FOOTER / SWIPE LINE')}</text></g>`);
        // Left & right seam connectors
        if (!isFirst) {
          parts.push(`<line x1="1" y1="0" x2="1" y2="${ch}" stroke="rgba(16,185,129,0.9)" stroke-width="3" stroke-dasharray="8 4" pointer-events="none"/>`);
          parts.push(`<g pointer-events="none"><rect x="6" y="${Math.round(ch / 2 - 11)}" width="74" height="20" rx="10" fill="rgba(5,150,105,0.9)"/><text x="43" y="${Math.round(ch / 2 + 3)}" text-anchor="middle" fill="#fff" font-size="${Math.max(8, ffs - 1)}" font-weight="700" font-family="system-ui,sans-serif">← Slide ${idx}</text></g>`);
        }
        if (!isLast) {
          parts.push(`<line x1="${cw - 1}" y1="0" x2="${cw - 1}" y2="${ch}" stroke="rgba(16,185,129,0.9)" stroke-width="3" stroke-dasharray="8 4" pointer-events="none"/>`);
          parts.push(`<g pointer-events="none"><rect x="${cw - 80}" y="${Math.round(ch / 2 - 11)}" width="74" height="20" rx="10" fill="rgba(5,150,105,0.9)"/><text x="${cw - 43}" y="${Math.round(ch / 2 + 3)}" text-anchor="middle" fill="#fff" font-size="${Math.max(8, ffs - 1)}" font-weight="700" font-family="system-ui,sans-serif">Slide ${idx + 2} →</text></g>`);
        }
        // Slide role badge
        const bw = Math.max(76, roleLabel.length * 7 + 16);
        parts.push(`<g pointer-events="none"><rect x="${Math.round((cw - bw) / 2)}" y="6" width="${bw}" height="18" rx="9" fill="rgba(5,150,105,0.88)"/><text x="${Math.round(cw / 2)}" y="18" text-anchor="middle" fill="#fff" font-size="${Math.max(8.5, ffs - 0.5)}" font-weight="800" font-family="system-ui,sans-serif">${roleLabel}</text></g>`);
      }
      ov.innerHTML = parts.join('');
    }

    function handleCanvasPointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      if (!drag) {
        if (state.eyedropperTarget) { canvas.style.cursor = 'crosshair'; return; }
        if (e.target === canvas) {
          const hit = hitTestPoint(nx, ny, e.pointerType === 'touch');
          if (!hit) canvas.style.cursor = 'default';
          else if (hit.locked) canvas.style.cursor = 'not-allowed';
          else if (hit.mode === 'rotate') canvas.style.cursor = 'grab';
          else if (hit.mode === 'resize') canvas.style.cursor = 'nwse-resize';
          else if (hit.kind === 'slot' && state.slotDragMode !== 'box') canvas.style.cursor = 'grab';
          else canvas.style.cursor = 'move';
        }
        return;
      }

      const dx = (e.clientX - drag.x) / rect.width;
      const dy = (e.clientY - drag.y) / rect.height;
      if (Math.abs(e.clientX - drag.x) > 3 || Math.abs(e.clientY - drag.y) > 3) drag.moved = true;
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;

      if (drag.mode === 'edgeResize' && drag.kind === 'slot' && drag.origBox) {
        pg.slotBoxes = pg.slotBoxes || {};
        let rdx = dx, rdy = dy;
        if (drag.rotDeg) {
          const ar = (canvas.width && canvas.height) ? (canvas.width / canvas.height) : 1;
          const rad = -(drag.rotDeg * Math.PI) / 180;
          const px = dx * ar, py = dy;
          rdx = (px * Math.cos(rad) - py * Math.sin(rad)) / ar;
          rdy = px * Math.sin(rad) + py * Math.cos(rad);
        }
        let [bx, by, bw, bh] = drag.origBox;
        const sgX = [], sgY = [];
        const smartT = !drag.rotDeg ? buildSmartSnapTargets(pg, drag.idx) : { x: [0, 0.5, 1], y: [0, 0.5, 1] };
        if (drag.edge === 'e') {
          bw = Math.max(0.04, Math.min(3.00, bw + rdx));
          if (!drag.rotDeg) {
            const rSnap = snapVal(bx + bw, smartT.x);
            if (rSnap.snapped !== null && (rSnap.snapped - bx) >= 0.04) { bw = rSnap.snapped - bx; sgX.push(rSnap.snapped); }
          }
        } else if (drag.edge === 's') {
          bh = Math.max(0.04, Math.min(3.00, bh + rdy));
          if (!drag.rotDeg) {
            const bSnap = snapVal(by + bh, smartT.y);
            if (bSnap.snapped !== null && (bSnap.snapped - by) >= 0.04) { bh = bSnap.snapped - by; sgY.push(bSnap.snapped); }
          }
        } else if (drag.edge === 'w') {
          const right = bx + bw;
          let nxPos = Math.max(-1.50, Math.min(right - 0.04, bx + rdx));
          if (!drag.rotDeg) {
            const lSnap = snapVal(nxPos, smartT.x);
            if (lSnap.snapped !== null && (right - lSnap.snapped) >= 0.04) { nxPos = lSnap.snapped; sgX.push(lSnap.snapped); }
          }
          bw = Math.max(0.04, Math.min(3.00, right - nxPos));
          bx = right - bw;
        } else if (drag.edge === 'n') {
          const bottom = by + bh;
          let nyPos = Math.max(-1.50, Math.min(bottom - 0.04, by + rdy));
          if (!drag.rotDeg) {
            const tSnap = snapVal(nyPos, smartT.y);
            if (tSnap.snapped !== null && (bottom - tSnap.snapped) >= 0.04) { nyPos = tSnap.snapped; sgY.push(tSnap.snapped); }
          }
          bh = Math.max(0.04, Math.min(3.00, bottom - nyPos));
          by = bottom - bh;
        }
        activeSnapGuides = (sgX.length || sgY.length) ? { x: sgX, y: sgY } : null;
        pg.slotBoxes[drag.idx] = [bx, by, bw, bh];
        syncInputs();
        drawPreview();
        return;
      }

      if (drag.mode === 'groupMove') {
        applyGroupDelta(pg, drag.items, dx, dy);
        syncInputs();
        drawPreview();
        return;
      }

      if (drag.mode === 'rotate') {
        const ar = (canvas.width && canvas.height) ? (canvas.width / canvas.height) : 1;
        let deg = (Math.atan2(ny - drag.cy, (nx - drag.cx) * ar) * 180 / Math.PI) + 90;
        while (deg > 180) deg -= 360;
        while (deg < -180) deg += 360;
        if (e.shiftKey) deg = Math.round(deg / 15) * 15;
        deg = Math.round(deg);
        if (drag.kind === 'slot' && pg.slots && pg.slots[drag.idx]) pg.slots[drag.idx].rot = deg;
        else if (drag.kind === 'sticker') pg.stickerRot = deg;
        else if (drag.kind === 'xtext') { const xt = (pg.extraTexts || []).find(t => t.id === drag.refId); if (xt) xt.rot = deg; }
        else if (drag.kind === 'xsticker') { const xs = (pg.extraStickers || []).find(s => s.id === drag.refId); if (xs) xs.rot = deg; }
        const rngRot = $('#rngLayerRot'), lblRot = $('#lblLayerRot');
        if (rngRot) rngRot.value = deg;
        if (lblRot) lblRot.textContent = deg + '°';
        drawPreview();
        return;
      }

      if (drag.mode === 'resize') {
        const delta = (dx + dy) * 1.4;
        if (drag.kind === 'slot' && drag.origBox) {
          pg.slotBoxes = pg.slotBoxes || {};
          let rdx = dx, rdy = dy;
          if (drag.rotDeg) {
            const ar = (canvas.width && canvas.height) ? (canvas.width / canvas.height) : 1;
            const rad = -(drag.rotDeg * Math.PI) / 180;
            const px = dx * ar, py = dy;
            rdx = (px * Math.cos(rad) - py * Math.sin(rad)) / ar;
            rdy = px * Math.sin(rad) + py * Math.cos(rad);
          }
          let nw = Math.max(0.04, Math.min(3.00, drag.origBox[2] + rdx));
          let nh = Math.max(0.04, Math.min(3.00, drag.origBox[3] + rdy));
          const sgX = [], sgY = [];
          if (!drag.rotDeg) {
            const smartC = buildSmartSnapTargets(pg, drag.idx);
            const rEdge = snapVal(drag.origBox[0] + nw, smartC.x);
            if (rEdge.snapped !== null && (rEdge.snapped - drag.origBox[0]) >= 0.04) {
              nw = rEdge.snapped - drag.origBox[0];
              sgX.push(rEdge.snapped);
            }
            const bEdge = snapVal(drag.origBox[1] + nh, smartC.y);
            if (bEdge.snapped !== null && (bEdge.snapped - drag.origBox[1]) >= 0.04) {
              nh = bEdge.snapped - drag.origBox[1];
              sgY.push(bEdge.snapped);
            }
          }
          activeSnapGuides = (sgX.length || sgY.length) ? { x: sgX, y: sgY } : null;
          pg.slotBoxes[drag.idx] = [drag.origBox[0], drag.origBox[1], nw, nh];
        } else if (drag.kind === 'text') pg.titleScale = Math.max(0.40, Math.min(4.00, drag.origScale + delta));
        else if (drag.kind === 'quote') pg.quoteScale = Math.max(0.40, Math.min(4.00, drag.origScale + delta));
        else if (drag.kind === 'footer') pg.footerScale = Math.max(0.40, Math.min(4.00, drag.origScale + delta));
        else if (drag.kind === 'sticker') pg.stickerScale = Math.max(0.15, Math.min(5.00, drag.origScale + delta));
        else if (drag.kind === 'xtext') {
          const xt = (pg.extraTexts || []).find(t => t.id === drag.refId);
          if (xt) xt.fontSize = Math.max(0.012, Math.min(0.16, drag.origScale + delta * 0.06));
        } else if (drag.kind === 'xsticker') {
          const xs = (pg.extraStickers || []).find(s => s.id === drag.refId);
          if (xs) xs.scale = Math.max(0.15, Math.min(5.00, drag.origScale + delta));
        }
        syncInputs();
        drawPreview();
        return;
      }

      if (drag.mode === 'swap' && drag.kind === 'slot') {
        const over = hitTestPoint(nx, ny, e.pointerType === 'touch');
        const nextTarget = (over && over.kind === 'slot' && over.idx !== drag.idx) ? over.idx : -1;
        if (drag.targetIdx !== nextTarget) {
          drag.targetIdx = nextTarget;
          drawPreview();
        }
        return;
      }

      if (drag.kind === 'slot') {
        if (drag.boxMode && drag.origBox) {
          pg.slotBoxes = pg.slotBoxes || {};
          let sx = Math.max(-1.50, Math.min(2.50, drag.origBox[0] + dx));
          let sy = Math.max(-1.50, Math.min(2.50, drag.origBox[1] + dy));
          const bw = drag.origBox[2], bh = drag.origBox[3];
          const sgX = [], sgY = [];
          const smartM = buildSmartSnapTargets(pg, drag.idx);
          const cxSnap = snapVal(sx + bw / 2, smartM.x);
          if (cxSnap.snapped !== null) { sx = cxSnap.snapped - bw / 2; sgX.push(cxSnap.snapped); }
          else {
            const lxSnap = snapVal(sx, smartM.x);
            const rxSnap = snapVal(sx + bw, smartM.x);
            if (lxSnap.snapped !== null) { sx = lxSnap.snapped; sgX.push(lxSnap.snapped); }
            else if (rxSnap.snapped !== null) { sx = rxSnap.snapped - bw; sgX.push(rxSnap.snapped); }
          }
          const cySnap = snapVal(sy + bh / 2, smartM.y);
          if (cySnap.snapped !== null) { sy = cySnap.snapped - bh / 2; sgY.push(cySnap.snapped); }
          else {
            const tySnap = snapVal(sy, smartM.y);
            const bySnap = snapVal(sy + bh, smartM.y);
            if (tySnap.snapped !== null) { sy = tySnap.snapped; sgY.push(tySnap.snapped); }
            else if (bySnap.snapped !== null) { sy = bySnap.snapped - bh; sgY.push(bySnap.snapped); }
          }
          activeSnapGuides = (sgX.length || sgY.length) ? { x: sgX, y: sgY } : null;
          pg.slotBoxes[drag.idx] = [sx, sy, bw, bh];
          drawPreview();
          return;
        }
        const sl = pg.slots[drag.idx];
        if (!sl) return;
        sl.panX = Math.max(-1, Math.min(1, drag.ox + (e.clientX - drag.x) / 120));
        sl.panY = Math.max(-1, Math.min(1, drag.oy + (e.clientY - drag.y) / 120));
        syncInputs();
        drawPreview();
      } else if (drag.kind === 'text' || drag.kind === 'quote' || drag.kind === 'footer' || drag.kind === 'sticker' || drag.kind === 'xtext' || drag.kind === 'xsticker') {
        const sgX = [], sgY = [];
        let vx = Math.max(-1.50, Math.min(1.50, drag.ox + dx));
        let vy = Math.max(-1.50, Math.min(1.50, drag.oy + dy));
        const sx = snapVal(vx, [0]);
        const sy = snapVal(vy, [0]);
        if (sx.snapped !== null) { vx = 0; sgX.push(0.5); }
        if (sy.snapped !== null) { vy = 0; sgY.push(0.5); }
        activeSnapGuides = (sgX.length || sgY.length) ? { x: sgX, y: sgY } : null;
        if (drag.kind === 'text') { pg.titleOffsetX = vx; pg.titleOffsetY = vy; syncInputs(); }
        else if (drag.kind === 'quote') { pg.quoteOffsetX = vx; pg.quoteOffsetY = vy; }
        else if (drag.kind === 'footer') { pg.footerOffsetX = vx; pg.footerOffsetY = vy; }
        else if (drag.kind === 'sticker') { pg.stickerX = vx; pg.stickerY = vy; syncInputs(); }
        else if (drag.kind === 'xtext') {
          const xt = (pg.extraTexts || []).find(t => t.id === drag.refId);
          if (xt) { xt.x = vx; xt.y = vy; }
        } else if (drag.kind === 'xsticker') {
          const xs = (pg.extraStickers || []).find(s => s.id === drag.refId);
          if (xs) { xs.x = vx; xs.y = vy; }
        }
        drawPreview();
      }
    }
    window.addEventListener('pointermove', handleCanvasPointerMove);

    function startCanvasPointerDown(e, fromPasteboard = false) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;

      if (state.eyedropperTarget && !fromPasteboard) {
        const px = Math.max(0, Math.min(canvas.width - 1, Math.round(nx * canvas.width)));
        const py = Math.max(0, Math.min(canvas.height - 1, Math.round(ny * canvas.height)));
        try {
          const p = canvas.getContext('2d').getImageData(px, py, 1, 1).data;
          const hex = '#' + [p[0], p[1], p[2]].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
          const tgt = state.eyedropperTarget;
          state.eyedropperTarget = null;
          canvas.style.cursor = 'default';
          if (tgt === 'bg') {
            getStyleTargetPageIndices().forEach(i => { if (state.pages[i]) state.pages[i].bgColor = hex; });
            if ($('#inpBgColor')) $('#inpBgColor').value = hex;
            renderColorSwatchBars(hex, null);
          } else {
            pg.titleColor = hex;
            if ($('#inpTitleColor')) $('#inpTitleColor').value = hex;
            renderColorSwatchBars(null, hex);
          }
          drawPreview(); renderStrip(); pushHistory(); scheduleAutoSave();
          if ($('#saveStatus')) $('#saveStatus').textContent = L('Warna diambil: ', 'Picked color: ') + hex;
        } catch (_) {
          state.eyedropperTarget = null;
          canvas.style.cursor = 'default';
          renderColorSwatchBars();
        }
        return;
      }

      const edgeEl = e.target && e.target.closest ? e.target.closest('[data-pb-edge]') : null;
      if (edgeEl && state.selectedLayerUid) {
        const selBox = (canvas._hitBoxes || []).find(b => b.uid === state.selectedLayerUid);
        if (selBox && selBox.kind === 'slot' && !selBox.locked && selBox.rect) {
          drag = { mode: 'edgeResize', edge: edgeEl.dataset.pbEdge, kind: 'slot', idx: selBox.idx, rotDeg: selBox.rotDeg || 0, x: e.clientX, y: e.clientY, origBox: [...selBox.rect], moved: false };
          return;
        }
      }

      const hit = hitTestPoint(nx, ny, e.pointerType === 'touch');
      if (!hit) {
        if (state.viewZoom > 1.01 && $('#canvasBox')) {
          const box = $('#canvasBox');
          ctx.spacePanDrag = { x: e.clientX, y: e.clientY, sl: box.scrollLeft, st: box.scrollTop };
        }
        return;
      }

      if (hit.kind === 'slot' && e.shiftKey) {
        drag = { mode: 'swap', kind: 'slot', idx: hit.idx, targetIdx: -1, x: e.clientX, y: e.clientY, moved: false, shiftSwap: true };
        try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
        drawPreview();
        return;
      }
      if (hit.kind === 'slot' && state.swapSource && state.swapSource.pageIdx === state.activePageIdx) {
        const a = state.swapSource.slotIdx, b = hit.idx;
        const tmp = pg.slots[a]; pg.slots[a] = pg.slots[b]; pg.slots[b] = tmp;
        state.swapSource = null;
        $('#btnSwapMode').classList.remove('pr');
        state.activeSlotIdx = b;
        state.selectedLayerUid = 'slot:' + b;
        refreshAll();
        triggerCanvasAnim('canvas-drop-spring');
        return;
      }

      if (e.ctrlKey || e.metaKey || e.shiftKey || state.multiSelectMode) {
        toggleMultiSelectUid(hit.uid);
        if (hit.uid === 'sticker:main' || hit.uid === 'sticker' || hit.uid.startsWith('xsticker:')) state.activeOrnamentUid = hit.uid === 'sticker:main' ? 'sticker' : hit.uid;
        syncInputs();
        renderLayerPanel();
        renderCtxQuickBar();
        drawPreview();
        return;
      }

      if (state.multiSelectUids && state.multiSelectUids.size >= 2 && state.multiSelectUids.has(hit.uid)) {
        const tpl = E.getTemplate(state.mode, pg.tplId);
        const layers = E.ensurePageLayers(pg, tpl);
        const items = buildGroupMoveItems(pg, tpl, layers);
        state.selectedLayerUid = hit.uid;
        if (hit.kind === 'slot') state.activeSlotIdx = hit.idx;
        syncInputs();
        renderLayerPanel();
        renderCtxQuickBar();
        drawPreview();
        if (items.length) {
          drag = { mode: 'groupMove', x: e.clientX, y: e.clientY, items, moved: false };
          try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }
        return;
      }

      if (state.multiSelectUids) state.multiSelectUids.clear();
      state.selectedLayerUid = hit.uid;
      if (hit.uid === 'sticker:main' || hit.uid === 'sticker' || hit.uid.startsWith('xsticker:')) state.activeOrnamentUid = hit.uid === 'sticker:main' ? 'sticker' : hit.uid;
      if (hit.kind === 'slot') state.activeSlotIdx = hit.idx;
      syncInputs();
      renderLayerPanel();
      try {
        const _normUid = state.selectedLayerUid === 'sticker' ? 'sticker:main' : state.selectedLayerUid;
        const _rowEl = document.querySelector(`#layerList .layer-row[data-luid="${_normUid}"]`) || document.querySelector(`#layerList .layer-row[data-luid="${state.selectedLayerUid}"]`);
        if (_rowEl && _rowEl.scrollIntoView) _rowEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (_) {}
      renderCtxQuickBar();
      drawPreview();

      if (hit.locked) return;

      if (e.altKey && hit.mode === 'move') {
        const cloned = cloneLayerAt(pg, hit.uid, 0, 0);
        if (cloned) {
          if (cloned.kind === 'slot') {
            drag = { mode: 'move', kind: 'slot', boxMode: true, idx: cloned.idx, x: e.clientX, y: e.clientY, origBox: [...cloned.origBox], moved: false };
          } else {
            drag = { mode: 'move', kind: cloned.kind, refId: cloned.refId, x: e.clientX, y: e.clientY, ox: cloned.ox || 0, oy: cloned.oy || 0, moved: false };
          }
          renderLayerPanel(); renderCtxQuickBar(); drawPreview();
          return;
        }
      }

      if (hit.mode === 'rotate') {
        drag = { mode: 'rotate', kind: hit.kind, idx: hit.idx, refId: hit.refId, cx: hit.cx, cy: hit.cy, x: e.clientX, y: e.clientY, moved: false };
        canvas.style.cursor = 'grabbing';
        try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
        return;
      }

      if (hit.mode === 'resize') {
        let origScale = 1, origBox = null;
        if (hit.kind === 'slot') {
          const hb = (canvas._hitBoxes || []).find(b => b.uid === hit.uid);
          origBox = hb && hb.rect ? [...hb.rect] : [0.1, 0.1, 0.5, 0.5];
        }
        else if (hit.kind === 'text') origScale = pg.titleScale || 1;
        else if (hit.kind === 'quote') origScale = pg.quoteScale || 1;
        else if (hit.kind === 'footer') origScale = pg.footerScale || 1;
        else if (hit.kind === 'sticker') origScale = pg.stickerScale || 1;
        else if (hit.kind === 'xtext') origScale = ((pg.extraTexts || []).find(t => t.id === hit.refId) || {}).fontSize || 0.036;
        else if (hit.kind === 'xsticker') origScale = ((pg.extraStickers || []).find(s => s.id === hit.refId) || {}).scale || 1;
        drag = { mode: 'resize', kind: hit.kind, idx: hit.idx, refId: hit.refId, rotDeg: hit.rotDeg || 0, x: e.clientX, y: e.clientY, origScale, origBox, moved: false };
        try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
        return;
      }

      if (hit.kind === 'slot') {
        if (state.slotDragMode === 'box') {
          const hb = (canvas._hitBoxes || []).find(b => b.uid === hit.uid);
          const origBox = hb && hb.rect ? [...hb.rect] : [0.1, 0.1, 0.5, 0.5];
          drag = { mode: 'move', kind: 'slot', boxMode: true, idx: hit.idx, x: e.clientX, y: e.clientY, origBox, moved: false };
          try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
        } else {
          const sl = pg.slots[hit.idx];
          if (sl && sl.photoId) {
            drag = { mode: 'move', kind: 'slot', idx: hit.idx, x: e.clientX, y: e.clientY, ox: sl.panX || 0, oy: sl.panY || 0, moved: false };
            try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
          }
        }
      } else if (hit.kind === 'text') {
        drag = { mode: 'move', kind: 'text', x: e.clientX, y: e.clientY, ox: pg.titleOffsetX || 0, oy: pg.titleOffsetY || 0, moved: false };
        try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
      } else if (hit.kind === 'quote') {
        drag = { mode: 'move', kind: 'quote', x: e.clientX, y: e.clientY, ox: pg.quoteOffsetX != null ? pg.quoteOffsetX : (pg.titleOffsetX || 0), oy: pg.quoteOffsetY != null ? pg.quoteOffsetY : (pg.titleOffsetY || 0), moved: false };
        try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
      } else if (hit.kind === 'footer') {
        drag = { mode: 'move', kind: 'footer', x: e.clientX, y: e.clientY, ox: pg.footerOffsetX || 0, oy: pg.footerOffsetY || 0, moved: false };
        try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
      } else if (hit.kind === 'sticker') {
        drag = { mode: 'move', kind: 'sticker', x: e.clientX, y: e.clientY, ox: pg.stickerX || 0, oy: pg.stickerY || 0, moved: false };
        try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
      } else if (hit.kind === 'xtext') {
        const xt = (pg.extraTexts || []).find(t => t.id === hit.refId);
        if (xt) {
          drag = { mode: 'move', kind: 'xtext', refId: hit.refId, x: e.clientX, y: e.clientY, ox: xt.x || 0, oy: xt.y || 0, moved: false };
          try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }
      } else if (hit.kind === 'xsticker') {
        const xs = (pg.extraStickers || []).find(s => s.id === hit.refId);
        if (xs) {
          drag = { mode: 'move', kind: 'xsticker', refId: hit.refId, x: e.clientX, y: e.clientY, ox: xs.x || 0, oy: xs.y || 0, moved: false };
          try { if (!fromPasteboard) canvas.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    }
    // v5.5.1 Two-finger pinch-to-zoom for mobile/touch editing
    const _touchPts = new Map();
    let _pinchState = null;
    function _touchDist() {
      const vals = Array.from(_touchPts.values());
      if (vals.length < 2) return 0;
      const dx = vals[0].x - vals[1].x;
      const dy = vals[0].y - vals[1].y;
      return Math.hypot(dx, dy);
    }
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        _touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (_touchPts.size === 2) {
          drag = null;
          activeSnapGuides = null;
          _pinchState = { startDist: Math.max(12, _touchDist()), startZoom: state.viewZoom || 1 };
          return;
        }
      }
      startCanvasPointerDown(e, false);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' && _touchPts.has(e.pointerId)) {
        _touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (_pinchState && _touchPts.size >= 2) {
          const curDist = _touchDist();
          if (curDist > 12) {
            const nextZ = Math.max(0.4, Math.min(3.0, _pinchState.startZoom * (curDist / _pinchState.startDist)));
            state.viewZoom = Math.round(nextZ * 100) / 100;
            if (typeof applyCanvasZoom === 'function') applyCanvasZoom();
          }
          e.preventDefault();
        }
      }
    }, { passive: false });
    const _endPinchPtr = (e) => {
      if (_touchPts.has(e.pointerId)) _touchPts.delete(e.pointerId);
      if (_touchPts.size < 2) _pinchState = null;
    };
    window.addEventListener('pointerup', _endPinchPtr);
    window.addEventListener('pointercancel', _endPinchPtr);
    if ($('#canvasBox')) {
      $('#canvasBox').addEventListener('pointerdown', (e) => {
        if (e.target === canvas) return;
        if (e.target.closest('#pasteboardOverlay') || e.target === $('#canvasBox')) {
          startCanvasPointerDown(e, true);
        }
      });
    }

    function handleCanvasPointerUp() {
      if (!drag && !activeSnapGuides) return;
      const hadSnap = !!activeSnapGuides;
      activeSnapGuides = null;
      if (drag && drag.mode === 'swap' && drag.moved && drag.targetIdx >= 0) {
        const pg = state.pages[state.activePageIdx];
        if (pg && pg.slots && pg.slots[drag.idx] && pg.slots[drag.targetIdx]) {
          const tmp = pg.slots[drag.idx];
          pg.slots[drag.idx] = pg.slots[drag.targetIdx];
          pg.slots[drag.targetIdx] = tmp;
          state.activeSlotIdx = drag.targetIdx;
          state.selectedLayerUid = 'slot:' + drag.targetIdx;
          state.swapSource = null;
          if ($('#btnSwapMode')) $('#btnSwapMode').classList.remove('pr');
          drag = null;
          refreshAll();
          triggerCanvasAnim('canvas-drop-spring');
          return;
        }
      }
      if (drag && drag.mode === 'swap' && !drag.moved && drag.shiftSwap) {
        const uid = 'slot:' + drag.idx;
        drag = null;
        toggleMultiSelectUid(uid);
        syncInputs();
        renderLayerPanel();
        renderCtxQuickBar();
        drawPreview();
        return;
      }
      const wasSwap = drag && drag.mode === 'swap';
      if (drag && drag.moved && !wasSwap) { renderLayerPanel(); renderStrip(); drawPreview(); pushHistory(); scheduleAutoSave(); }
      else if (hadSnap || wasSwap) drawPreview();
      drag = null;
    }
    window.addEventListener('pointerup', handleCanvasPointerUp);
    window.addEventListener('pointercancel', () => { if (drag || activeSnapGuides) { activeSnapGuides = null; drag = null; drawPreview(); } });

    canvas.addEventListener('dblclick', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const hit = hitTestPoint(nx, ny, false);
      if (!hit || hit.locked) return;
      if (hit.kind === 'text' || hit.kind === 'quote' || hit.kind === 'xtext') {
        state.selectedLayerUid = hit.uid;
        if (typeof openRightTab === 'function') openRightTab(hit.kind === 'xtext' ? 'layers' : 'text');
        const targetEl = hit.kind === 'quote' ? $('#inpQuote') : (hit.kind === 'text' ? $('#inpTitle') : null);
        if (targetEl) {
          setTimeout(() => {
            try { targetEl.focus(); if (targetEl.select) targetEl.select(); } catch (_) {}
          }, 60);
        }
        renderLayerPanel();
        drawPreview();
      }
    });

    $('#trayFilterBar').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-trf]');
      if (!btn) return;
      state.trayFilter = btn.dataset.trf;
      const bar = $('#trayFilterBar');
      document.querySelectorAll('#trayFilterBar [data-trf]').forEach(b => b.classList.toggle('pr', b === btn));
      if (bar) {
        let pill = bar.querySelector(':scope > .sl-pill');
        if (!pill) {
          pill = document.createElement('span');
          pill.className = 'sl-pill';
          pill.setAttribute('aria-hidden', 'true');
          bar.classList.add('sl-pill-host');
          bar.insertBefore(pill, bar.firstChild);
        }
        bar.classList.add('has-sl-pill');
        const w = btn.offsetWidth, x = btn.offsetLeft;
        if (w > 0) {
          pill.style.opacity = '1';
          pill.style.width = w + 'px';
          pill.style.transform = `translateX(${x}px)`;
        }
      }
      renderTray();
    });

    $('#photoTray').addEventListener('dragstart', (e) => {
      const item = e.target.closest('.ph-item');
      if (!item || !e.dataTransfer) return;
      e.dataTransfer.setData('text/plain', item.dataset.ph);
      e.dataTransfer.effectAllowed = 'copy';
    });

    $('#paneLeft').addEventListener('dragover', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault();
    });
    $('#paneLeft').addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        e.preventDefault();
        addPhotoFiles(e.dataTransfer.files);
      }
    });

    canvas.addEventListener('dragover', (e) => {
      e.preventDefault();
      canvas.classList.add('drop-over');
    });
    canvas.addEventListener('dragleave', () => canvas.classList.remove('drop-over'));
    canvas.addEventListener('drop', async (e) => {
      e.preventDefault();
      canvas.classList.remove('drop-over');
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const boxes = (canvas._hitBoxes || []).filter(b => b && b.kind === 'slot' && b.rect);
      const hitSlot = [...boxes].reverse().find(b => hitTestSingleBox(nx, ny, b));
      const pg = state.pages[state.activePageIdx];
      if (!pg) return;
      const targetIdx = hitSlot ? hitSlot.idx : state.activeSlotIdx;

      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        const beforeLen = state.photos.length;
        await addPhotoFiles(e.dataTransfer.files);
        const added = state.photos[beforeLen];
        if (added && pg.slots && pg.slots[targetIdx]) {
          assignPhotoToSlotWithFraming(pg, targetIdx, added.id);
          state.activeSlotIdx = targetIdx;
          state.selectedLayerUid = 'slot:' + targetIdx;
          refreshAll();
          triggerCanvasAnim('canvas-drop-spring');
        }
        return;
      }

      const phId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
      if (phId && state.photoMap[phId] && pg.slots && pg.slots[targetIdx]) {
        assignPhotoToSlotWithFraming(pg, targetIdx, phId);
        state.activeSlotIdx = targetIdx;
        state.selectedLayerUid = 'slot:' + targetIdx;
        refreshAll();
        triggerCanvasAnim('canvas-drop-spring');
      }
    });

    return {
      hitTestPoint,
      toggleMultiSelectUid,
      buildGroupMoveItems,
      applyGroupDelta,
      alignSelectedLayers,
      distributeSelectedLayers,
      scaleSelectedLayers,
      applyPanoramaSplit,
      toggleEyedropper,
      toggleTrimClip,
      cloneLayerAt,
      syncPasteboardOverlay,
      getDrag: () => drag,
      getActiveSnapGuides: () => activeSnapGuides,
      resetInteraction: () => { drag = null; activeSnapGuides = null; }
    };
  }

  global.SmartLogStudioCanvas = { init };
})(window);