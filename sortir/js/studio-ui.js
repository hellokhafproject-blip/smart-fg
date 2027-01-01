/**
 * studio-ui.js
 * Controller UI/UX Sortir Foto Cerdas (v2.8.13):
 * - Scanning Loader dengan %, ETA, tombol Batalkan, & transisi keluar 250ms
 * - IntersectionObserver + Antrean Konkurensi 4-Foto + LRU Cache 150 thumbnail (EXIF-auto-rotate)
 * - High-Res Preview LRU Cache (maks 6 slot) untuk Modal Fokus Wajah & Bandingkan
 * - Panel Sensitivitas Skor AI Real-Time (0ms re-filter di memori)
 * - Modal Fokus Wajah 100% Eye-Zoom (auto-center faceBox / 50% 50%, Pinch, Double-Tap, Pan, Swipe)
 * - Modal Bandingkan 2–4 Panel (Sync Zoom/Pan Real-Time, Highlight Skor Tajam Tertinggi, Pilih/Tolak per panel)
 * - Session Resume otomatis dari SmartLogSortirDB dengan Banner Re-Link Folder Asli
 */

let lucideApi = null;
const FALLBACK_SVGS = {
  'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  'aperture': '<circle cx="12" cy="12" r="10"/><path d="m14.31 8 5.74 9.94"/><path d="M9.69 8h11.48"/><path d="m7.38 12 5.74-9.94"/><path d="M9.69 16 3.95 6.06"/><path d="M14.31 16H2.83"/><path d="m16.62 12-5.74 9.94"/>',
  'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'folder-open': '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  'scan-search': '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/>',
  'columns-2': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/>',
  'folder-check': '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="m9 13 2 2 4-4"/>',
  'layout-grid': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  'sparkles': '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  'eye-off': '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  'check-circle-2': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'sliders-horizontal': '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/>',
  'list-checks': '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  'tag': '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  'cloud-upload': '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
  'images': '<path d="M18 22H4a2 2 0 0 1-2-2V6"/><path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"/><circle cx="12" cy="8" r="2"/><rect width="16" height="16" x="6" y="2" rx="2"/>',
  'cpu': '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  'hard-drive': '<line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'check-check': '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
  'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  'square': '<rect width="18" height="18" x="3" y="3" rx="2"/>',
  'archive': '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  'file-code-2': '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m5 12-3 3 3 3"/><path d="m9 18 3-3-3-3"/>',
  'terminal': '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  'zap': '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'layers': '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>'
};
import {
  detectFileEngineCapabilities,
  openFolderChromium,
  parseFallbackFileList,
  annotateBinaryDuplicates,
  copySelectedToFolderChromium,
  writeXmpSidecarsChromium,
  exportSelectedAsZip,
  exportXmpBundleAsZip,
  downloadOrganizerScript
} from './file-adapter.js';
import { extractPhotoPreviewAndMeta, getAdaptiveDeviceProfile, getDeviceMaxPreviewDim, buildCappedPreviewBlobUrl, normalizeCameraModelName, applyCameraClockOffsets } from './raw-extractor.js';
import { ThumbnailLRUCache, highResPreviewCache } from './lru-cache.js';
import {
  saveSessionMeta,
  savePhotoResultsBatch,
  updatePhotoUserStatus,
  listSessions,
  loadSession,
  deleteSession
} from './db-session.js';
import { CullingWorkerPool, clusterBurstPhotos } from './worker-pool.js';
import { isClipGroupingEnabled, setClipGroupingEnabled, getClipStatus, groupPhotosWithClip } from './clip-grouping.js';

if (typeof window !== 'undefined' && window.__SL_ACCESS_DENIED) {
  throw new Error('SL_ACCESS_DENIED');
}

function readMainAppCfg() {
  try {
    const raw = localStorage.getItem('smartlog.v4.unified');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && parsed.cfg && typeof parsed.cfg === 'object') ? parsed.cfg : {};
  } catch (_) {
    return {};
  }
}
const _bootAppCfg = readMainAppCfg();
const _cfgLruLimit = Number(_bootAppCfg.sortirLruLimit) > 0
  ? Math.min(500, Math.max(30, Math.round(Number(_bootAppCfg.sortirLruLimit))))
  : 0;
const initialDeviceProfile = getAdaptiveDeviceProfile();
const _devMemGb = (typeof navigator !== 'undefined' && Number(navigator.deviceMemory)) || 0;
const _rawLruLimit = _cfgLruLimit || initialDeviceProfile.thumbCacheMax || 150;
const thumbCache = new ThumbnailLRUCache((_devMemGb > 0 && _devMemGb <= 4) ? Math.min(_rawLruLimit, 80) : _rawLruLimit);
highResPreviewCache.setMaxEntries(initialDeviceProfile.highResCacheMax || 6);
if (typeof window !== 'undefined' && window.SmartLogDeviceProfiler && typeof window.SmartLogDeviceProfiler.onProfileChange === 'function') {
  window.SmartLogDeviceProfiler.onProfileChange((prof) => {
    const liveCfg = readMainAppCfg();
    const liveLru = Number(liveCfg.sortirLruLimit) > 0
      ? Math.min(500, Math.max(30, Math.round(Number(liveCfg.sortirLruLimit))))
      : 0;
    thumbCache.setMaxEntries(liveLru || prof.thumbCacheMax || 150);
    highResPreviewCache.setMaxEntries(prof.highResCacheMax || 6);
  });
}
const caps = detectFileEngineCapabilities();

const PRESETS = {
  loose: { minSharp: 150, minBright: 35, maxBright: 235, requireEyes: false },
  standard: { minSharp: 360, minBright: 60, maxBright: 220, requireEyes: true },
  strict: { minSharp: 680, minBright: 75, maxBright: 205, requireEyes: true }
};

const state = {
  sessionId: null,
  projectName: '',
  engine: caps.engine,
  rootHandle: null,
  entries: [],
  entryMap: new Map(),
  results: [],
  resultMap: new Map(),
  filtered: [],
  activeFilter: 'all',
  viewMode: 'grid',
  styleFilter: 'all',
  selectedId: null,
  checkedIds: new Set(),
  needsRelink: false,
  isRelinking: false,
  isProcessing: false,
  isScanning: false,
  isExporting: false,
  cameraOffsets: {},
  staggerReveal: false,
  pool: null,
  sensitivity: { ...PRESETS.standard }
};

function updateBeforeUnloadGuard() {
  if (typeof window === 'undefined') return;
  if (state.isScanning || state.isExporting) {
    window.onbeforeunload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };
  } else {
    window.onbeforeunload = null;
  }
}

const $ = (sel) => document.querySelector(sel);
const els = {
  workspace: $('#workspace'),
  emptyState: $('#emptyState'),
  vgridViewport: $('#vgridViewport'),
  vgridCanvas: $('#vgridCanvas'),
  vgridWindow: $('#vgridWindow'),
  btnPickFolder: $('#btnPickFolder'),
  btnPickFolderEmpty: $('#btnPickFolderEmpty'),
  fallbackInput: $('#fallbackFolderInput'),
  btnFaceZoom: $('#btnFaceZoom'),
  btnCompare: $('#btnCompare'),
  btnExportMain: $('#btnExportMain'),
  btnSendToStudio: $('#btnSendToStudio'),
  btnExportLabel: $('#btnExportLabel'),
  btnToggleSens: $('#btnToggleSens'),
  btnCacheAiModel: $('#btnCacheAiModel'),
  lblCacheAiModel: $('#lblCacheAiModel'),
  btnClipGroup: $('#btnClipGroup'),
  lblClipGroup: $('#lblClipGroup'),
  sensitivityPanel: $('#sensitivityPanel'),
  rngMinSharp: $('#rngMinSharp'),
  rngMinBright: $('#rngMinBright'),
  rngMaxBright: $('#rngMaxBright'),
  chkRequireEyes: $('#chkRequireEyes'),
  valMinSharp: $('#valMinSharp'),
  valMinBright: $('#valMinBright'),
  valMaxBright: $('#valMaxBright'),
  relinkBanner: $('#relinkBanner'),
  relinkBannerText: $('#relinkBannerText'),
  selResumeTtl: $('#selResumeTtl'),
  btnDismissResume: $('#btnDismissResume'),
  btnRelinkFolder: $('#btnRelinkFolder'),
  batchBar: $('#batchBar'),
  batchInfoText: $('#batchInfoText'),
  btnPickAllAi: $('#btnPickAllAi'),
  btnCopyFilenames: $('#btnCopyFilenames'),
  btnClockSync: $('#btnClockSync'),
  clockSyncModal: $('#clockSyncModal'),
  clockSyncList: $('#clockSyncList'),
  btnClockSyncClose: $('#btnClockSyncClose'),
  btnClockSyncReset: $('#btnClockSyncReset'),
  btnClockSyncApply: $('#btnClockSyncApply'),
  batterySaverBadge: $('#batterySaverBadge'),
  btnClientList: $('#btnClientList'),
  styleFilterSelect: $('#styleFilterSelect'),
  styleFilterBtn: $('#styleFilterBtn'),
  exportStageSelect: $('#exportStageSelect'),
  btnExportXmp: $('#btnExportXmp'),
  btnExportDiag: $('#btnExportDiag'),
  btnAutoCalibrate: $('#btnAutoCalibrate'),
  btnLogSheets: $('#btnLogSheets'),
  filterTabs: $('#filterTabs'),
  sessionMetaText: $('#sessionMetaText'),
  loadingSplash: $('#loadingSplash'),
  loadingText: $('#loadingText'),
  loadingPct: $('#loadingPct'),
  loadingEta: $('#loadingEta'),
  loadingProgFill: $('#loadingProgFill'),
  loadingSub: $('#loadingSub'),
  btnCancelScan: $('#btnCancelScan'),
  zoomModal: $('#zoomModal'),
  zoomTitle: $('#zoomTitle'),
  zoomExifInfo: $('#zoomExifInfo'),
  zoomStage: $('#zoomStage'),
  zoomCanvasWrap: $('#zoomCanvasWrap'),
  zoomImg: $('#zoomImg'),
  zoomDetectBadge: $('#zoomDetectBadge'),
  zoomFocusBox: $('#zoomFocusBox'),
  zoomFocusTag: $('#zoomFocusTag'),
  zoomFaceNav: $('#zoomFaceNav'),
  zoomFacePrevBtn: $('#zoomFacePrevBtn'),
  zoomFaceCycleBtn: $('#zoomFaceCycleBtn'),
  zoomFaceCycleLabel: $('#zoomFaceCycleLabel'),
  zoomFaceNextBtn: $('#zoomFaceNextBtn'),
  zoomPrevBtn: $('#zoomPrevBtn'),
  zoomNextBtn: $('#zoomNextBtn'),
  zoomToggleScale: $('#zoomToggleScale'),
  zoomPickBtn: $('#zoomPickBtn'),
  zoomRejectBtn: $('#zoomRejectBtn'),
  zoomCloseBtn: $('#zoomCloseBtn'),
  compareModal: $('#compareModal'),
  compareHeaderTitle: $('#compareHeaderTitle'),
  compareGrid: $('#compareGrid'),
  cmpSyncToggle: $('#cmpSyncToggle'),
  cmpAddSwapBtn: $('#cmpAddSwapBtn'),
  compareCloseBtn: $('#compareCloseBtn'),
  cmpPickerModal: $('#cmpPickerModal'),
  cmpPickerList: $('#cmpPickerList'),
  cmpPickerCancelBtn: $('#cmpPickerCancelBtn'),
  cmpPickerApplyBtn: $('#cmpPickerApplyBtn'),
  fallbackExportModal: $('#fallbackExportModal'),
  fbBtnZip: $('#fbBtnZip'),
  fbBtnBat: $('#fbBtnBat'),
  fbBtnMac: $('#fbBtnMac'),
  fbBtnXmp: $('#fbBtnXmp'),
  fbCloseBtn: $('#fbCloseBtn'),
  clientListModal: $('#clientListModal'),
  clientListInput: $('#clientListInput'),
  clientQuotaInput: $('#clientQuotaInput'),
  clientQuotaBadge: $('#clientQuotaBadge'),
  chkPairRaw: $('#chkPairRaw'),
  chkFocusOnly: $('#chkFocusOnly'),
  clientMatchReport: $('#clientMatchReport'),
  btnClientListClose: $('#btnClientListClose'),
  btnApplyClientList: $('#btnApplyClientList'),
  viewModeSwitch: $('#viewModeSwitch'),
  btnViewGrid: $('#btnViewGrid'),
  btnViewLoupe: $('#btnViewLoupe'),
  loupeWorkspace: $('#loupeWorkspace'),
  loupeFilename: $('#loupeFilename'),
  loupeIndexPill: $('#loupeIndexPill'),
  loupeAiBadge: $('#loupeAiBadge'),
  loupeUserBadge: $('#loupeUserBadge'),
  loupeStage: $('#loupeStage'),
  loupeImgWrap: $('#loupeImgWrap'),
  loupeImg: $('#loupeImg'),
  loupeFocusBox: $('#loupeFocusBox'),
  loupeFocusTag: $('#loupeFocusTag'),
  loupeNavPrev: $('#loupeNavPrev'),
  loupeNavNext: $('#loupeNavNext'),
  loupePrevBtn: $('#loupePrevBtn'),
  loupeNextBtn: $('#loupeNextBtn'),
  loupeRejectBtn: $('#loupeRejectBtn'),
  loupeAutoAdvanceBtn: $('#loupeAutoAdvanceBtn'),
  zoomAutoAdvanceBtn: $('#zoomAutoAdvanceBtn'),
  loupeNeutralBtn: $('#loupeNeutralBtn'),
  loupePickBtn: $('#loupePickBtn'),
  loupeZoomBtn: $('#loupeZoomBtn'),
  loupeFilmstrip: $('#loupeFilmstrip'),
  toastBox: $('#toastBox')
};

function renderLucide(root = document) {
  if (lucideApi) {
    try {
      lucideApi.createIcons({ icons: lucideApi.icons, attrs: { 'stroke-width': 1.75 }, root });
      return;
    } catch (_) {}
  }
  root.querySelectorAll('i[data-lucide]').forEach((el) => {
    const name = el.getAttribute('data-lucide');
    const paths = FALLBACK_SVGS[name];
    if (!paths) return;
    const w = el.getAttribute('width') || '16';
    const h = el.getAttribute('height') || '16';
    const st = el.getAttribute('style') || '';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    if (st) svg.setAttribute('style', st);
    svg.innerHTML = paths;
    el.replaceWith(svg);
  });
}

import('https://cdn.jsdelivr.net/npm/lucide@0.468.0/+esm')
  .then((m) => {
    if (m?.createIcons && m?.icons) {
      lucideApi = m;
      renderLucide(document);
    }
  })
  .catch(() => {});

let toastTimer = null;
function showToast(msg) {
  els.toastBox.textContent = msg;
  els.toastBox.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toastBox.classList.add('hidden'), 3200);
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function applySortirTabBranding() {
  try {
    const unified = JSON.parse(localStorage.getItem('smartlog.v4.unified') || '{}');
    const cfg = unified?.cfg || {};
    const vendor = unified?.vendor || {};
    const brand = (cfg.tabTitle || cfg.brandName || 'Smart FG').trim();
    document.title = L(`Sortir Foto · ${brand}`, `Photo Culling · ${brand}`);

    const acc = (cfg.acc && /^#[0-9a-f]{3,8}$/i.test(cfg.acc.trim())) ? cfg.acc.trim() : '#6a47e0';
    const ini = (cfg.brandName || 'SL').trim().split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase() || 'SL';
    const svgCam = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${acc}"/><path d="M18 23h7l3-4h8l3 4h7a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V27a4 4 0 0 1 4-4z" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="32" cy="36" r="7" fill="none" stroke="#fff" stroke-width="3.5"/></svg>`)}`;
    const svgIni = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${acc}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Inter,sans-serif" font-size="26" font-weight="800" fill="#fff">${ini}</text></svg>`)}`;
    const blankGif = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    const br = unified?.brand || cfg.brand || {};
    const logoSrc = (br.mode === 'upload' && br.customDataUrl) ? br.customDataUrl : (cfg.brandLogo || vendor.logoImg || '');
    const tIcon = cfg.tabIcon || 'none';
    const favEl = document.getElementById('appFavicon');
    if (!favEl) return;

    if (tIcon === 'none') { favEl.setAttribute('href', blankGif); return; }
    if (tIcon === 'cam') { favEl.setAttribute('href', svgCam); return; }
    if (tIcon === 'initials') { favEl.setAttribute('href', svgIni); return; }
    if (tIcon === 'logo') {
      if (!logoSrc) { favEl.setAttribute('href', svgCam); return; }
      if (window._favIconKey === logoSrc && window._favIconPng) {
        if (favEl.getAttribute('href') !== window._favIconPng) favEl.setAttribute('href', window._favIconPng);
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
          favEl.setAttribute('href', pngUrl);
        } catch (_) {}
      };
      fim.src = logoSrc;
    }
  } catch (_) {}
}

function readSmartLogCredentials() {
  try {
    const unified = JSON.parse(localStorage.getItem('smartlog.v4.unified') || '{}');
    const auth = JSON.parse(localStorage.getItem('smartlog.v4.auth') || '{}');
    return {
      gasUrl: unified?.cfg?.gasUrl || '',
      appToken: auth?.appToken || '',
      ownerPinHash: unified?.ownerPinHash || ''
    };
  } catch (_) {
    return { gasUrl: '', appToken: '', ownerPinHash: '' };
  }
}

function openLoadingSplash({ cancellable = false } = {}) {
  els.loadingSplash.classList.remove('hidden', 'closing');
  els.btnCancelScan.classList.toggle('hidden', !cancellable);
}

function closeLoadingSplashSmooth() {
  if (els.loadingSplash.classList.contains('hidden')) return;
  els.loadingSplash.classList.add('closing');
  setTimeout(() => {
    els.loadingSplash.classList.add('hidden');
    els.loadingSplash.classList.remove('closing');
  }, 250);
}

function formatEta(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return 'Menghitung...';
  const s = Math.ceil(seconds);
  if (s < 60) return `Sisa ~${s} dtk`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `Sisa ~${m} mnt ${rem} dtk`;
}

/**
 * Evaluasi kelolosan AI secara real-time (0ms) berdasar slider sensitivitas saat ini.
 */
function evaluateAiDecision(item) {
  if (item.isCorrupt || item.aiCategory === 'corrupt') {
    return { pass: false, reason: 'corrupt', label: 'File Rusak', badgeCls: 'badge-warn' };
  }
  if (item.isDuplicate || item.aiCategory === 'duplicate') {
    return { pass: false, reason: 'duplicate', label: 'Duplikat Biner', badgeCls: 'badge-warn' };
  }

  const s = state.sensitivity;
  const sharp = Number(item.blurScore) || 0;
  const bright = Number(item.brightness) || 128;
  const frameB = item.frameBrightness != null ? Number(item.frameBrightness) : bright;
  const clipR = Number(item.faceClipRatio) || 0;
  const facesCount = Number(item.facesDetected || 0);
  const hasFace = facesCount > 0 || item.earLeft != null || (Boolean(item.faceBox) && !item.isFallbackHotspot);
  const sceneType = item.sceneType || (!hasFace ? 'object' : facesCount >= 3 ? 'group' : facesCount === 2 ? 'couple' : 'solo');

  // Aturan mata kontekstual: Group quorum >= 4 orang (lolos jika >= 80% mata terbuka), Object diabaikan
  let eyesClosed = false;
  if (sceneType !== 'object' && hasFace) {
    if (sceneType === 'group' && facesCount >= 4 && Array.isArray(item.faceBoxes) && item.faceBoxes.length >= 4) {
      const maxH = Math.max(...item.faceBoxes.map((fb) => Number(fb.h) || 0));
      const core = item.faceBoxes.filter((fb) => (Number(fb.h) || 0) >= maxH * 0.45);
      const pool = core.length > 0 ? core : item.faceBoxes;
      const openCount = pool.filter((fb) => !fb.eyesClosed).length;
      eyesClosed = (openCount / pool.length) < 0.80;
    } else {
      const _minEar = item.earLeft != null ? Math.min(Number(item.earLeft), Number(item.earRight ?? item.earLeft)) : null;
      const _isNaturalNarrow = Boolean(
        item.eyeNaturalNarrow ||
        (item.burstEarMedian != null && Number(item.burstEarMedian) < 0.19 && _minEar != null && _minEar >= Number(item.burstEarMedian) * 0.78)
      );
      eyesClosed = _isNaturalNarrow ? false : Boolean(
        item.eyesClosed ||
        (_minEar != null && _minEar < 0.18)
      );
    }
  }

  // Style & Artistic Guards v3: lindungi 10+ gaya fotografi nyata (Strobist, Silhouette, Chiaroscuro, Rim, Neon, High-Key, Moody, Direct Flash, Bokeh, Motion)
  const flags = Array.isArray(item.styleFlags) ? item.styleFlags : [];
  const skinP75 = item.skinP75 != null ? Number(item.skinP75) : bright;
  const skinP50 = item.skinP50 != null ? Number(item.skinP50) : bright;
  const bgB = item.bgBrightness != null ? Number(item.bgBrightness) : frameB;
  const lTag = String(item.lightingTag || '');

  const isArtisticLowKey = Boolean(
    item.exposureProtected ||
    lTag === 'Low-Key / Strobist' ||
    flags.includes('strobist_low_key') ||
    (frameB < 58 && skinP75 >= 72 && skinP75 <= 215 && (bgB <= 4 || skinP75 / bgB >= 1.85))
  );
  const isSilhouette = lTag === 'Silhouette' || flags.includes('silhouette') || (hasFace && skinP75 < 62 && bgB >= 132 && (bgB - skinP75 >= 78));
  const isChiaroscuro = lTag === 'Chiaroscuro / Side Light' || flags.includes('chiaroscuro');
  const isRimBacklight = lTag === 'Rim Light / Backlight' || flags.includes('rim_backlight');
  const isNeonStage = lTag === 'Neon / Stage Light' || flags.includes('neon_stage');
  const isMoodyMatte = lTag === 'Moody / Matte' || flags.includes('moody_matte');
  const isDirectFlash = lTag === 'Direct Flash' || flags.includes('direct_flash');
  const isArtisticHighKey = lTag === 'High-Key / Studio' || flags.includes('high_key') || (frameB > 208 && skinP50 <= 228 && clipR < 0.22);
  const isProtectedDark = isArtisticLowKey || isSilhouette || isChiaroscuro || isRimBacklight || isNeonStage || isMoodyMatte || isDirectFlash;
  const isBokehProtected = Boolean(item.bokehProtected || flags.includes('bokeh_shallow_dof'));
  const isIntentionalMotion = Boolean(item.intentionalMotion || flags.includes('panning_motion'));

  if (s.requireEyes && eyesClosed) {
    return { pass: false, reason: 'eyes_closed', label: L('Mata Terpejam', 'Eyes Closed'), badgeCls: 'badge-warn' };
  }

  let effectiveMinSharp = sceneType === 'group' ? Math.round(s.minSharp * 0.78) : (sceneType === 'object' ? Math.round(s.minSharp * 0.80) : s.minSharp);
  if (isBokehProtected) effectiveMinSharp = Math.round(effectiveMinSharp * 0.68);
  else if (isSilhouette) effectiveMinSharp = Math.round(effectiveMinSharp * 0.72);

  if (sharp < effectiveMinSharp && !isIntentionalMotion) {
    const blurLbl = item.blurType === 'camera_shake'
      ? L('Blur / Goyang', 'Blur / Shake')
      : L('Blur / Kurang Tajam', 'Blur / Soft');
    return { pass: false, reason: 'blurry', label: blurLbl, badgeCls: 'badge-warn' };
  }

  // Relative Burst Scoring: foto dalam burst yang kalah tajam relatif (< 0.68) ikut terdeteksi
  if (item.clusterId && !item.isBestShot && item.relativeSharpness != null && Number(item.relativeSharpness) < 0.68) {
    return { pass: false, reason: 'blurry', label: L('Kalah Tajam (Burst)', 'Softer (Burst)'), badgeCls: 'badge-warn' };
  }

  const darkMetric = hasFace ? skinP75 : bright;
  const brightMetric = hasFace ? skinP50 : bright;
  if ((!isProtectedDark && darkMetric < s.minBright) || (!isArtisticHighKey && !(isDirectFlash && clipR < 0.34) && brightMetric > s.maxBright)) {
    return { pass: false, reason: 'exposure', label: L('Cahaya Ekstrem', 'Extreme Exposure'), badgeCls: 'badge-warn' };
  }

  let passLabel = sceneType === 'object' ? L('Lolos AI (Objek)', 'AI Pass (Object)') : (sceneType === 'group' ? L('Lolos AI (Grup)', 'AI Pass (Group)') : L('Lolos AI', 'AI Pass'));
  if (isIntentionalMotion && sharp < effectiveMinSharp) passLabel = L('Lolos · Motion', 'Pass · Motion');
  else if (isSilhouette) passLabel = L('Lolos · Silhouette', 'Pass · Silhouette');
  else if (lTag === 'Low-Key / Strobist') passLabel = L('Lolos · Strobist', 'Pass · Strobist');
  else if (isBokehProtected) passLabel = L('Lolos · Bokeh', 'Pass · Bokeh');
  else if (isChiaroscuro) passLabel = L('Lolos · Side Light', 'Pass · Side Light');
  else if (isNeonStage) passLabel = L('Lolos · Stage/Neon', 'Pass · Stage/Neon');
  else if (isArtisticHighKey) passLabel = L('Lolos · High-Key', 'Pass · High-Key');
  else if (isRimBacklight) passLabel = L('Lolos · Backlight', 'Pass · Backlight');

  return {
    pass: true,
    reason: 'pass',
    label: passLabel,
    badgeCls: 'badge-pass'
  };
}

function getEyeStatusMeta(item) {
  const hasFace = (item.facesDetected || 0) > 0 || item.earLeft != null || (Boolean(item.faceBox) && !item.isFallbackHotspot);
  if (!hasFace) return { text: 'Objek / Tanpa Wajah', cls: '' };
  const closed = Boolean(
    item.eyesClosed ||
      (item.earLeft != null && Math.min(item.earLeft, item.earRight ?? item.earLeft) < 0.18)
  );
  return closed
    ? { text: 'Mata Terpejam', cls: 'cmp-eye-closed' }
    : { text: 'Mata Terbuka', cls: 'cmp-eye-ok' };
}

function getPickedResults() {
  return state.results.filter((r) => r.userStatus === 'picked');
}

function formatPickedSizeEstimate(totalBytes) {
  const bytes = Math.max(0, Number(totalBytes) || 0);
  if (bytes >= 1024 * 1024 * 1024) {
    return `~${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `~${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes > 0) {
    return `~${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return '0 MB';
}

function computePickedTotalBytes() {
  let total = 0;
  const seenKeys = new Set();
  for (const r of getPickedResults()) {
    const entry = state.entryMap.get(r.photoId);
    const primarySize = Math.max(
      0,
      Number(entry?.size) || Number(entry?.file?.size) || Number(r.fileSize) || Number(r.size) || 0
    );
    const primaryKey = `${r.photoId}:primary`;
    if (!seenKeys.has(primaryKey)) {
      seenKeys.add(primaryKey);
      total += primarySize;
    }
    const rawCompanion = r.pairedRawFile || entry?.pairedRawFile || entry?.rawFile || entry?.rawEntry || null;
    const rawSize = Math.max(
      0,
      Number(rawCompanion?.size) || Number(r.pairedRawSize) || 0
    );
    if (rawSize > 0) {
      const rawKey = `${r.photoId}:raw:${rawCompanion?.name || rawSize}`;
      if (!seenKeys.has(rawKey)) {
        seenKeys.add(rawKey);
        total += rawSize;
      }
    }
  }
  return total;
}

function computeCounts() {
  const c = { all: 0, ai_pass: 0, ai_issue: 0, picked: 0, undecided: 0, duplicates: 0, corrupt: 0 };
  for (const r of state.results) {
    if (r.isDuplicate || r.aiCategory === 'duplicate') { c.duplicates++; continue; }
    if (r.isCorrupt || r.aiCategory === 'corrupt') { c.corrupt++; continue; }
    c.all++;
    const ai = evaluateAiDecision(r);
    if (ai.pass) c.ai_pass++;
    else c.ai_issue++;
    if (r.userStatus === 'picked') c.picked++;
    else if (r.userStatus !== 'rejected') c.undecided++;
  }
  return c;
}

function refreshStyleFilterDropdown(counts) {
  const sel = els.styleFilterSelect;
  const btn = els.styleFilterBtn;
  if (!sel || !btn) return;
  const tagCounts = new Map();
  for (const r of state.results) {
    if (r.isDuplicate || r.isCorrupt || r.aiCategory === 'duplicate' || r.aiCategory === 'corrupt') continue;
    if (r.lightingTag && r.lightingTag !== '-') {
      tagCounts.set(r.lightingTag, (tagCounts.get(r.lightingTag) || 0) + 1);
    }
    if (r.sceneTag && r.sceneTag !== '-' && r.sceneTag !== r.lightingTag) {
      tagCounts.set(r.sceneTag, (tagCounts.get(r.sceneTag) || 0) + 1);
    }
    if (r.bokehProtected) {
      tagCounts.set('Bokeh / Shallow DOF', (tagCounts.get('Bokeh / Shallow DOF') || 0) + 1);
    }
    if (r.intentionalMotion) {
      tagCounts.set('Panning / Motion', (tagCounts.get('Panning / Motion') || 0) + 1);
    }
  }

  const prev = state.styleFilter || 'all';
  const opts = [['all', L('Gaya & Cahaya: Semua', 'Style & Light: All')]];
  for (const [tag, cnt] of tagCounts.entries()) {
    opts.push([`tag:${tag}`, `${tag} (${cnt})`]);
  }
  if (counts.corrupt > 0) opts.push(['special:corrupt', `File Rusak (${counts.corrupt})`]);
  if (counts.duplicates > 0) opts.push(['special:duplicate', `Duplikat Biner (${counts.duplicates})`]);

  sel.innerHTML = opts.map(([val, lbl]) => `<option value="${escapeHtml(val)}">${escapeHtml(lbl)}</option>`).join('');
  const stillValid = opts.some(([val]) => val === prev);
  state.styleFilter = stillValid ? prev : 'all';
  sel.value = state.styleFilter;
  btn.disabled = false;
  if (typeof sel._syncCustomLbl === 'function') sel._syncCustomLbl();
}

function updateCountsAndTabs() {
  const counts = computeCounts();
  refreshStyleFilterDropdown(counts);
  for (const [k, v] of Object.entries(counts)) {
    const el = $(`#cnt-${k}`);
    if (el) el.textContent = String(v);
  }

  els.filterTabs.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === state.activeFilter);
  });
  syncFilterPill();

  const hasPhotos = state.results.length > 0;
  const pickedCount = counts.picked;
  const exportBlocked = state.needsRelink || state.entryMap.size === 0;

  els.btnFaceZoom.disabled = !hasPhotos;
  els.btnCompare.disabled = state.filtered.length < 2;
  els.btnClientList.disabled = !hasPhotos;
  const detectedCams = getDetectedCameraModels();
  if (els.btnClockSync) {
    els.btnClockSync.classList.toggle('hidden', detectedCams.length <= 1);
  }
  els.btnExportMain.disabled = pickedCount === 0 || exportBlocked;
  if (els.btnSendToStudio) els.btnSendToStudio.disabled = pickedCount === 0 || exportBlocked;
  els.btnExportXmp.disabled = pickedCount === 0 || exportBlocked;
  els.btnLogSheets.disabled = !hasPhotos;
  if (els.btnExportDiag) els.btnExportDiag.disabled = !hasPhotos;
  if (els.btnAutoCalibrate) els.btnAutoCalibrate.disabled = !hasPhotos;

  if (els.relinkBanner) {
    els.relinkBanner.classList.toggle('hidden', !(hasPhotos && state.needsRelink));
    if (hasPhotos && state.needsRelink && els.relinkBannerText) {
      const remMs = getResumeRemainingMs();
      const remTxt = remMs !== null ? ` · Berakhir dalam ${formatRemainingTime(remMs)}` : '';
      const hasLegacyScan = state.results.some((r) => !r.isCorrupt && !r.isDuplicate && Number(r.analysisVersion || 1) < 2);
      const legacyTxt = hasLegacyScan ? ' · Deteksi wajah versi baru tersedia (pilih ulang folder untuk akurasi maksimal).' : '';
      els.relinkBannerText.textContent = `Sesi "${state.projectName}" (${counts.all} foto) dipulihkan dari penyimpanan lokal. Hubungkan ulang folder asli untuk mengaktifkan pratinjau penuh & ekspor.${remTxt}${legacyTxt}`;
    }
    if (els.selResumeTtl) els.selResumeTtl.value = String(getResumeTtlHours());
  }

  const targetFolder = els.exportStageSelect?.value || 'Foto_Terpilih';
  const _tfEnMap = { Foto_Terpilih: 'Selected_Photos', Siap_Edit: 'Ready_To_Edit', Siap_Upload: 'Ready_To_Upload' };
  const targetFolderLabel = isEnUi() ? (_tfEnMap[targetFolder] || targetFolder) : targetFolder;
  const pickedBytes = pickedCount > 0 ? computePickedTotalBytes() : 0;
  const pickedSizeText = pickedBytes > 0 ? ` · ${formatPickedSizeEstimate(pickedBytes)}` : '';
  const pickedUnitLbl = L('Foto', 'Photos');
  if (caps.hasDirectoryPicker) {
    els.btnExportLabel.textContent = pickedCount > 0
      ? L(`Terpilih: ${pickedCount} ${pickedUnitLbl} (${formatPickedSizeEstimate(pickedBytes)})`, `Picked: ${pickedCount} ${pickedUnitLbl} (${formatPickedSizeEstimate(pickedBytes)})`)
      : L(`Simpan ke '${targetFolderLabel}' (0)`, `Save to '${targetFolderLabel}' (0)`);
  } else {
    els.btnExportLabel.textContent = pickedCount > 0
      ? L(`Ekspor ${pickedCount} ${pickedUnitLbl} (${formatPickedSizeEstimate(pickedBytes)})`, `Export ${pickedCount} ${pickedUnitLbl} (${formatPickedSizeEstimate(pickedBytes)})`)
      : L(`Ekspor '${targetFolderLabel}' (0)`, `Export '${targetFolderLabel}' (0)`);
  }

  // Bar Aksi Cepat Kontekstual per Tab
  const showPickAll = hasPhotos && state.activeFilter === 'ai_pass' && counts.ai_pass > 0;
  const showCopyList = hasPhotos && state.activeFilter === 'picked' && counts.picked > 0;
  els.btnPickAllAi.classList.toggle('hidden', !showPickAll);
  els.btnCopyFilenames.classList.toggle('hidden', !showCopyList);
  els.batchBar.classList.toggle('hidden', !showPickAll && !showCopyList);
  if (showPickAll) {
    els.batchInfoText.textContent = L(
      `${counts.ai_pass} foto memenuhi standar AI saat ini.`,
      `${counts.ai_pass} photos pass the current AI threshold.`
    );
  } else if (showCopyList) {
    els.batchInfoText.textContent = L(
      L(`Terpilih: ${counts.picked} Foto${pickedSizeText} siap untuk antrean edit / ekspor.`, `Picked: ${counts.picked} Photos${pickedSizeText} ready for edit / export.`),
      `Picked: ${counts.picked} Photos${pickedSizeText} ready for edit / export queue.`
    );
  }

  if (hasPhotos) {
    const dupNote = counts.duplicates ? ` · ${counts.duplicates} duplikat dilewati` : '';
    const corrNote = counts.corrupt ? ` · ${counts.corrupt} rusak` : '';
    const chkNote = state.checkedIds.size ? ` · ${state.checkedIds.size} dicentang` : '';
    els.sessionMetaText.textContent = `${state.projectName} · ${counts.picked} terpilih · ${counts.ai_pass} lolos AI dari ${counts.all} foto${dupNote}${corrNote}${chkNote}`;
  }
}

function applyFilter() {
  const f = state.activeFilter;
  const sf = state.styleFilter || 'all';
  let baseList = state.results;

  if (sf === 'special:corrupt') {
    baseList = state.results.filter((r) => r.isCorrupt || r.aiCategory === 'corrupt');
  } else if (sf === 'special:duplicate') {
    baseList = state.results.filter((r) => r.isDuplicate || r.aiCategory === 'duplicate');
  } else {
    // Pada tab 'Semua Foto', tampilkan seluruh foto (kecuali duplikat biner) agar tidak ada foto yang hilang
    if (f === 'all' && sf === 'all') {
      baseList = state.results.filter((r) => !r.isDuplicate && r.aiCategory !== 'duplicate');
    } else {
      baseList = state.results.filter((r) => !r.isDuplicate && !r.isCorrupt && r.aiCategory !== 'duplicate' && r.aiCategory !== 'corrupt');
    }
    if (sf.startsWith('tag:')) {
      const targetTag = sf.slice(4);
      baseList = baseList.filter((r) =>
        r.lightingTag === targetTag ||
        r.sceneTag === targetTag ||
        (targetTag === 'Bokeh / Shallow DOF' && r.bokehProtected) ||
        (targetTag === 'Panning / Motion' && r.intentionalMotion)
      );
    }
  }

  if (sf.startsWith('special:')) {
    state.filtered = baseList;
  } else if (f === 'all') {
    state.filtered = baseList;
  } else if (f === 'ai_pass') {
    state.filtered = baseList.filter((r) => evaluateAiDecision(r).pass);
  } else if (f === 'ai_issue') {
    state.filtered = baseList.filter((r) => !evaluateAiDecision(r).pass);
  } else if (f === 'picked') {
    state.filtered = baseList.filter((r) => r.userStatus === 'picked');
  } else if (f === 'undecided') {
    state.filtered = baseList.filter((r) => r.userStatus !== 'picked' && r.userStatus !== 'rejected');
  }

  if (!state.filtered.some((r) => r.photoId === state.selectedId)) {
    state.selectedId = state.filtered[0]?.photoId || null;
  }

  els.emptyState.classList.toggle('hidden', state.results.length > 0);
  updateCountsAndTabs();
  if (state.results.length === 0) {
    if (els.vgridViewport) els.vgridViewport.classList.add('hidden');
    if (els.loupeWorkspace) els.loupeWorkspace.classList.add('hidden');
  } else if (state.viewMode === 'loupe') {
    if (els.vgridViewport) els.vgridViewport.classList.add('hidden');
    if (els.loupeWorkspace) els.loupeWorkspace.classList.remove('hidden');
    renderLoupeView();
  } else {
    if (els.loupeWorkspace) els.loupeWorkspace.classList.add('hidden');
    if (els.vgridViewport) els.vgridViewport.classList.remove('hidden');
    renderVirtualGrid();
  }
}

/**
 * Antrean Konkurensi Maks 4 Thumbnail + IntersectionObserver (Anti-Freeze)
 */
const MAX_THUMB_CONCURRENCY = 4;
let activeThumbWorkers = 0;
const thumbPendingQueue = [];
const thumbQueuedSet = new Set();
const thumbLoadMap = new Map();

function enqueueThumbLoad(photoId) {
  if (thumbCache.has(photoId) || thumbLoadMap.has(photoId) || thumbQueuedSet.has(photoId)) return;
  if (!state.entryMap.has(photoId)) return;
  thumbQueuedSet.add(photoId);
  thumbPendingQueue.push(photoId);
  pumpThumbQueue();
}

function pumpThumbQueue() {
  while (activeThumbWorkers < MAX_THUMB_CONCURRENCY && thumbPendingQueue.length > 0) {
    const photoId = thumbPendingQueue.shift();
    thumbQueuedSet.delete(photoId);
    if (thumbCache.has(photoId)) continue;

    activeThumbWorkers++;
    const p = buildThumbnailUrl(photoId)
      .then((url) => {
        if (!url) return;
        const box = els.vgridWindow.querySelector(
          `.photo-card[data-id="${CSS.escape(photoId)}"] .photo-thumb-box`
        );
        if (box && box.querySelector('.thumb-skeleton')) {
          const img = document.createElement('img');
          img.src = url;
          img.alt = state.resultMap.get(photoId)?.name || L('Foto', 'Photo');
          box.querySelector('.thumb-skeleton').replaceWith(img);
        }
      })
      .finally(() => {
        activeThumbWorkers--;
        thumbLoadMap.delete(photoId);
        pumpThumbQueue();
      });

    thumbLoadMap.set(photoId, p);
  }
}

async function buildOrientedBlobUrl(file, orientation, maxDim = getDeviceMaxPreviewDim()) {
  const extracted = await extractPhotoPreviewAndMeta(file);
  const previewBlob = extracted.previewBlob;
  const ori = Number(orientation || extracted.orientation || 1);
  const quality = maxDim && maxDim <= 640 ? 0.82 : 0.88;
  return buildCappedPreviewBlobUrl(previewBlob, ori, maxDim, quality);
}

async function buildThumbnailUrl(photoId) {
  try {
    const entry = state.entryMap.get(photoId);
    if (!entry) return null;
    const file = await entry.getFile();
    const ori = state.resultMap.get(photoId)?.orientation || 1;
    const res = await buildOrientedBlobUrl(file, ori, 480);
    thumbCache.set(photoId, { url: res.url, width: res.w, height: res.h, byteSize: res.byteSize });
    return res.url;
  } catch (_) {
    return null;
  }
}

/**
 * Mengambil URL pratinjau resolusi penuh melalui HighResPreviewLRUCache (maks 6 slot).
 * Otomatis me-revoke slot terlama saat lebih dari 6 foto resolusi penuh dimuat.
 */
async function getFullPreviewUrl(photoId) {
  const cached = highResPreviewCache.get(photoId);
  if (cached?.url) return cached.url;

  const entry = state.entryMap.get(photoId);
  if (!entry) return null;
  try {
    const file = await entry.getFile();
    const ori = state.resultMap.get(photoId)?.orientation || 1;
    const maxDim = getDeviceMaxPreviewDim();
    const res = await buildOrientedBlobUrl(file, ori, maxDim);
    if (!res?.url) return null;
    highResPreviewCache.set(photoId, {
      url: res.url,
      width: res.w,
      height: res.h,
      byteSize: res.byteSize
    });
    return res.url;
  } catch (_) {
    return null;
  }
}

const thumbObserver = new IntersectionObserver(
  (entriesObs) => {
    for (const e of entriesObs) {
      if (e.isIntersecting) {
        const id = e.target.dataset.lazyId;
        if (id) enqueueThumbLoad(id);
        thumbObserver.unobserve(e.target);
      }
    }
  },
  { root: null, rootMargin: '260px' }
);

// Virtualized Grid Layout Calculator (4" 320px -> 4K 3840px)
let lastMeasuredMetaH = 92;

function getGridMetrics() {
  const vw = els.workspace.clientWidth;
  const isTiny = vw <= 380;
  const isMobile = vw <= 640;
  const is4K = vw >= 2000;
  const pad = isMobile ? 20 : (is4K ? 64 : 40);
  const gap = isMobile ? 10 : (is4K ? 18 : 14);
  const minW = isTiny ? 136 : (isMobile ? 156 : (is4K ? 268 : 228));
  const width = Math.max(260, vw - pad);
  const cols = Math.max(isMobile ? 2 : 1, Math.floor((width + gap) / (minW + gap)));
  const colW = (width - gap * (cols - 1)) / cols;
  const thumbH = Math.round((colW * 3) / 4);
  const rowHeight = thumbH + lastMeasuredMetaH + gap;
  return { cols, rowHeight, gap };
}

function engineBadgeMeta(source) {
  const raw = String(source || '').toLowerCase();
  const hasBurst = raw.includes('+burst');
  const base = raw.replace('+burst', '').trim();
  let code = '';
  let cls = '';
  let tip = 'Tidak ada deteksi wajah';
  if (base === 'mediapipe') {
    code = 'MP';
    cls = 'eng-mp';
    tip = 'MediaPipe Worker';
  } else if (base === 'mediapipe-main') {
    code = 'MT';
    cls = 'eng-mt';
    tip = 'MediaPipe Main-Thread Fallback';
  } else if (base === 'native') {
    code = 'NAT';
    cls = 'eng-nat';
    tip = 'Browser FaceDetector Native';
  } else if (base === 'ycbcr') {
    code = 'OFF';
    cls = 'eng-off';
    tip = 'Offline Integral Image Fallback';
  }
  if (!code && hasBurst) {
    code = 'BR';
    cls = 'eng-br';
    tip = 'Cross-Burst Propagation';
  } else if (code && hasBurst) {
    code += '+BR';
    cls += ' eng-br';
    tip += ' + Cross-Burst Propagation';
  }
  return { code, cls, tip, base: base || 'none', propagated: hasBurst };
}

function badgeMetaFor(item) {
  if (item.userStatus === 'picked') return { cls: 'badge-picked', text: L('Terpilih', 'Picked') };
  if (item.userStatus === 'rejected') return { cls: 'badge-rej', text: L('Ditolak', 'Rejected') };
  const ai = evaluateAiDecision(item);
  if (ai.pass && item.isBestShot) return { cls: 'badge-best', text: L('Lolos AI · Terbaik', 'AI Pass · Best') };
  return { cls: ai.badgeCls, text: ai.label };
}

function renderVirtualGrid() {
  const items = state.filtered;
  if (!state.results.length) {
    els.emptyState.classList.remove('hidden');
    els.vgridViewport.classList.add('hidden');
    return;
  }

  els.emptyState.classList.add('hidden');
  els.vgridViewport.classList.remove('hidden');

  if (!items.length) {
    els.vgridCanvas.style.height = '200px';
    els.vgridWindow.style.transform = 'translateY(0px)';
    els.vgridWindow.style.gridTemplateColumns = '1fr';
    els.vgridWindow.innerHTML =
      '<div class="empty-state" style="margin:20px auto;padding:22px"><p style="margin:0">Tidak ada foto pada tab ini.</p></div>';
    return;
  }

  const { cols, rowHeight, gap } = getGridMetrics();
  els.vgridWindow.style.gap = `${gap}px`;
  const totalRows = Math.ceil(items.length / cols);
  const totalHeight = totalRows * rowHeight;

  const isPageScroll = window.innerWidth <= 768;
  const scrollTop = isPageScroll
    ? Math.max(0, window.scrollY - els.vgridViewport.offsetTop)
    : els.workspace.scrollTop;
  const viewH = isPageScroll ? window.innerHeight : els.workspace.clientHeight;

  const startRow = Math.max(0, Math.floor(scrollTop / rowHeight) - 2);
  const endRow = Math.min(totalRows - 1, Math.ceil((scrollTop + viewH) / rowHeight) + 2);

  const startIdx = startRow * cols;
  const endIdx = Math.min(items.length, (endRow + 1) * cols);

  els.vgridCanvas.style.height = `${totalHeight}px`;
  els.vgridWindow.style.transform = `translateY(${startRow * rowHeight}px)`;
  els.vgridWindow.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;

  const visibleIds = new Set();
  const htmlParts = [];
  const doStagger = state.staggerReveal;
  state.staggerReveal = false;

  for (let i = startIdx; i < endIdx; i++) {
    const item = items[i];
    visibleIds.add(item.photoId);
    const badge = badgeMetaFor(item);
    const isSel = item.photoId === state.selectedId;
    const isChecked = state.checkedIds.has(item.photoId);
    const isPicked = item.userStatus === 'picked';
    const isRejected = item.userStatus === 'rejected';
    const cached = thumbCache.get(item.photoId);
    const staggerDelay = doStagger ? `style="animation-delay:${Math.min((i - startIdx) * 20, 220)}ms"` : '';
    const hasFile = state.entryMap.has(item.photoId);

    htmlParts.push(`
      <article class="photo-card ${doStagger ? 'stagger-in' : ''} ${isSel ? 'selected' : ''} ${isPicked ? 'is-picked' : ''} ${isRejected ? 'is-rejected' : ''}" data-id="${escapeHtml(item.photoId)}" ${staggerDelay}>
        <div class="photo-thumb-box" data-act="select-zoom" data-id="${escapeHtml(item.photoId)}" data-lazy-id="${escapeHtml(item.photoId)}">
          ${cached?.url ? `<img src="${cached.url}" alt="${escapeHtml(item.name)}" loading="lazy">` : (hasFile ? '<div class="thumb-skeleton"></div>' : '<span style="font-size:11px;color:var(--muted);padding:8px;text-align:center">Perlu Tautkan Folder</span>')}
          <span class="badge-top-left ${badge.cls}">${escapeHtml(badge.text)}</span>
          ${item.isPaired ? `<span class="badge-pair">${escapeHtml(item.pairLabel || 'RAW+JPG')}</span>` : (item.isRaw ? `<span class="badge-raw">${escapeHtml(item.ext)}</span>` : '')}
          <button type="button" class="card-check-btn ${isChecked ? 'checked' : ''}" data-act="toggle-check" data-id="${escapeHtml(item.photoId)}" title="Centang untuk Bandingkan (2–4 foto)">
            <i data-lucide="check" width="14" height="14"></i>
          </button>
        </div>
        <div class="photo-meta">
          <div class="photo-name" title="${escapeHtml(item.relativePath)}">${escapeHtml(item.name)}</div>
          <div class="photo-metrics">
            <span>${L('Tajam', 'Sharp')}: ${Math.round(item.blurScore || 0)}</span>
            <span>Cahaya: ${Math.round(item.brightness || 0)}</span>
            ${(() => { const em = engineBadgeMeta(item.detectionSource); return em.code ? `<span class="badge-engine ${em.cls}" title="Engine Deteksi: ${escapeHtml(em.tip)}">${escapeHtml(em.code)}</span>` : ''; })()}
          </div>
          ${(item.lightingTag && item.lightingTag !== '-') || (item.sceneTag && item.sceneTag !== '-') ? `<div class="photo-style-row">${item.lightingTag && item.lightingTag !== '-' ? `<span class="style-pill accent"><i data-lucide="${item.lightingTag==='Direct Flash'?'zap':'sun'}" width="10" height="10"></i>${escapeHtml(item.lightingTag)}</span>` : ''}${item.sceneTag && item.sceneTag !== '-' ? `<span class="style-pill">${escapeHtml(item.sceneTag)}</span>` : ''}</div>` : ''}
          <div class="photo-actions">
            <button type="button" class="act-btn ${isPicked ? 'on-pick' : ''}" data-act="pick" data-id="${escapeHtml(item.photoId)}">
              <i data-lucide="check" width="13" height="13"></i>
              <span>Lolos</span>
            </button>
            <button type="button" class="act-btn ${isRejected ? 'on-reject' : ''}" data-act="reject" data-id="${escapeHtml(item.photoId)}">
              <i data-lucide="x" width="13" height="13"></i>
              <span>Tolak</span>
            </button>
          </div>
        </div>
      </article>
    `);
  }

  thumbObserver.disconnect();
  els.vgridWindow.innerHTML = htmlParts.join('');
  renderLucide(els.vgridWindow);
  thumbCache.trimOutsideViewport(visibleIds);

  const firstMeta = els.vgridWindow.querySelector('.photo-meta');
  if (firstMeta && firstMeta.offsetHeight > 50 && Math.abs(firstMeta.offsetHeight - lastMeasuredMetaH) > 2) {
    lastMeasuredMetaH = firstMeta.offsetHeight;
  }

  els.vgridWindow.querySelectorAll('.photo-thumb-box[data-lazy-id]').forEach((box) => {
    const id = box.dataset.lazyId;
    if (id && !thumbCache.has(id) && state.entryMap.has(id)) {
      thumbObserver.observe(box);
    }
  });
}

async function setPhotoUserStatus(photoId, newStatus) {
  const item = state.resultMap.get(photoId);
  if (!item) return;
  item.userStatus = item.userStatus === newStatus ? 'auto' : newStatus;
  await updatePhotoUserStatus(state.sessionId, photoId, item.userStatus);
  applyFilter();
  if (!els.zoomModal.classList.contains('hidden')) {
    syncZoomModalButtons();
  }
  if (!els.compareModal.classList.contains('hidden')) {
    syncComparePaneStates();
  }
}

const NAV_THROTTLE_MS = 150;
let lastNavAt = 0;
let navRequestId = 0;

function selectRelative(delta) {
  if (!state.filtered.length) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastNavAt < NAV_THROTTLE_MS) return;
  lastNavAt = now;
  const idx = state.filtered.findIndex((r) => r.photoId === state.selectedId);
  const nextIdx = idx === -1 ? 0 : Math.max(0, Math.min(state.filtered.length - 1, idx + delta));
  const nextItem = state.filtered[nextIdx];
  if (!nextItem) return;
  state.selectedId = nextItem.photoId;

  if (state.viewMode === 'loupe') {
    renderLoupeView();
    return;
  }

  const { cols, rowHeight } = getGridMetrics();
  const targetRow = Math.floor(nextIdx / cols);
  const targetTop = targetRow * rowHeight;
  if (window.innerWidth > 768) {
    if (targetTop < els.workspace.scrollTop || targetTop + rowHeight > els.workspace.scrollTop + els.workspace.clientHeight) {
      els.workspace.scrollTop = Math.max(0, targetTop - rowHeight);
    }
  }
  renderVirtualGrid();

  if (!els.zoomModal.classList.contains('hidden')) {
    openFaceZoomModal(nextItem.photoId);
  }
}

// ============================================================================
// Modal Fokus Wajah: 100% Eye-Zoom + High-Res LRU Cache + Touch Gestures
// ============================================================================
const zState = { scale: 1, tx: 0, ty: 0, faceIndex: 0, dispW: 0, dispH: 0 };

function getItemFaces(item) {
  if (!item) return [];
  if (Array.isArray(item.faceBoxes) && item.faceBoxes.length > 0) return item.faceBoxes;
  if (item.faceBox && Number.isFinite(item.faceBox.x) && Number.isFinite(item.faceBox.y)) {
    return [{
      ...item.faceBox,
      sharpness: item.blurScore,
      eyesClosed: Boolean(item.eyesClosed)
    }];
  }
  return [];
}

function getZoomTargets(item) {
  if (!item) return { sceneType: 'object', targets: [] };
  const detectedFaceCount = Number(item.facesDetected || 0);
  const sceneType = item.sceneType || (
    detectedFaceCount === 0 ? 'object'
      : detectedFaceCount === 1 ? 'solo'
        : detectedFaceCount === 2 ? 'couple'
          : 'group'
  );

  if (sceneType === 'object' || detectedFaceCount === 0) {
    const spots = Array.isArray(item.focusHotspots) && item.focusHotspots.length > 0
      ? item.focusHotspots
      : getItemFaces(item);
    return {
      sceneType: 'object',
      targets: spots.map((sp, i) => ({
        ...sp,
        isHotspot: true,
        hotspotIdx: i + 1,
        hotspotTotal: spots.length
      }))
    };
  }

  const faces = getItemFaces(item);
  if (sceneType === 'group' && faces.length > 0) {
    let gBox = item.groupBoundingBox;
    if (!gBox) {
      let minX = 1, minY = 1, maxX = 0, maxY = 0;
      for (const f of faces) {
        if (f.x < minX) minX = f.x;
        if (f.y < minY) minY = f.y;
        if (f.x + f.w > maxX) maxX = f.x + f.w;
        if (f.y + f.h > maxY) maxY = f.y + f.h;
      }
      gBox = {
        x: Math.max(0, minX - 0.03),
        y: Math.max(0, minY - 0.03),
        w: Math.min(1, maxX - minX + 0.06),
        h: Math.min(1, maxY - minY + 0.06)
      };
    }
    const groupTarget = {
      ...gBox,
      isGroupFit: true,
      sharpness: item.blurScore,
      eyesClosed: Boolean(item.eyesClosed)
    };
    return {
      sceneType: 'group',
      targets: [
        groupTarget,
        ...faces.map((fc, i) => ({ ...fc, faceIdx: i + 1, faceTotal: faces.length }))
      ]
    };
  }

  return {
    sceneType,
    targets: faces.map((fc, i) => ({ ...fc, faceIdx: i + 1, faceTotal: faces.length }))
  };
}

function syncZoomCanvasSize() {
  const stageW = els.zoomStage.clientWidth || 360;
  const stageH = els.zoomStage.clientHeight || 360;
  const natW = els.zoomImg.naturalWidth || stageW;
  const natH = els.zoomImg.naturalHeight || stageH;
  const imgRatio = natW / Math.max(1, natH);
  const stageRatio = stageW / Math.max(1, stageH);

  let dispW = stageW;
  let dispH = stageH;
  if (imgRatio > stageRatio) {
    dispW = stageW;
    dispH = stageW / Math.max(0.01, imgRatio);
  } else {
    dispH = stageH;
    dispW = stageH * imgRatio;
  }

  zState.dispW = Math.max(1, Math.round(dispW));
  zState.dispH = Math.max(1, Math.round(dispH));
  if (els.zoomCanvasWrap) {
    els.zoomCanvasWrap.style.width = `${zState.dispW}px`;
    els.zoomCanvasWrap.style.height = `${zState.dispH}px`;
  }
  return { stageW, stageH, dispW: zState.dispW, dispH: zState.dispH };
}

function updateZoomFocusOverlay(item, faceIdx = zState.faceIndex) {
  const { sceneType, targets } = getZoomTargets(item);
  const detectedFaceCount = Number(item?.facesDetected || 0);
  const safeIdx = targets.length ? ((faceIdx % targets.length) + targets.length) % targets.length : 0;
  const box = targets[safeIdx] || null;

  if (els.zoomDetectBadge) {
    const isBoxUncertain = Boolean(box && box.eyeUncertain && !box.isHotspot && !box.isGroupFit && sceneType !== 'object');
    els.zoomDetectBadge.classList.remove('hidden', 'is-hotspot', 'is-faces', 'is-uncertain');
    if (isBoxUncertain) {
      els.zoomDetectBadge.textContent = L('Wajah Jauh (Cek Manual)', 'Distant Face (Manual Check)');
      els.zoomDetectBadge.classList.add('is-uncertain');
    } else if (sceneType === 'group') {
      els.zoomDetectBadge.textContent = isEnUi() ? `Group Focus (${detectedFaceCount} Faces)` : `Fokus Grup (${detectedFaceCount} Wajah)`;
      els.zoomDetectBadge.classList.add('is-faces');
    } else if (detectedFaceCount > 0) {
      els.zoomDetectBadge.textContent = detectedFaceCount > 1 ? L(`Fokus Wajah (${detectedFaceCount} Subjek)`, `Face Focus (${detectedFaceCount} Subjects)`) : L('Fokus Wajah', 'Face Focus');
      els.zoomDetectBadge.classList.add('is-faces');
    } else {
      els.zoomDetectBadge.textContent = L('Fokus Area Tajam (Objek)', 'Sharp Area Focus (Object)');
      els.zoomDetectBadge.classList.add('is-hotspot');
    }
  }

  if (els.zoomFaceNav) {
    const hasMulti = targets.length > 1;
    els.zoomFaceNav.classList.toggle('hidden', !hasMulti);
    if (hasMulti && els.zoomFaceCycleLabel && box) {
      if (box.isGroupFit) {
        els.zoomFaceCycleLabel.textContent = L('Semua Grup (Fit Baris Wajah)', 'Full Group (Fit Faces)');
      } else if (box.isHotspot || sceneType === 'object') {
        els.zoomFaceCycleLabel.textContent = L(`Titik Tajam ${safeIdx + 1}/${targets.length}`, `Sharp Spot ${safeIdx + 1}/${targets.length}`);
      } else if (sceneType === 'group') {
        els.zoomFaceCycleLabel.textContent = L(`Wajah ${box.faceIdx}/${box.faceTotal}`, `Face ${box.faceIdx}/${box.faceTotal}`);
      } else {
        els.zoomFaceCycleLabel.textContent = L(`Wajah ${safeIdx + 1}/${targets.length}`, `Face ${safeIdx + 1}/${targets.length}`);
      }
    }
  }

  if (!els.zoomFocusBox) return;
  if (!box) {
    els.zoomFocusBox.classList.add('hidden');
    return;
  }

  els.zoomFocusBox.style.left = `${(box.x * 100).toFixed(3)}%`;
  els.zoomFocusBox.style.top = `${(box.y * 100).toFixed(3)}%`;
  els.zoomFocusBox.style.width = `${(box.w * 100).toFixed(3)}%`;
  els.zoomFocusBox.style.height = `${(box.h * 100).toFixed(3)}%`;
  els.zoomFocusBox.classList.remove('hidden', 'is-sharp', 'is-warn', 'is-alert');

  const faceSharp = box.sharpness != null ? Number(box.sharpness) : Number(item?.blurScore || 0);
  const minSharp = Number(state?.sensitivity?.minSharp || 220);
  const isUncertain = Boolean(box.eyeUncertain) && !box.isHotspot && !box.isGroupFit && sceneType !== 'object';
  const isClosed = !isUncertain && Boolean(box.eyesClosed) && !box.isHotspot && sceneType !== 'object';
  const isBlurry = faceSharp < (sceneType === 'group' ? Math.round(minSharp * 0.78) : (sceneType === 'object' ? Math.round(minSharp * 0.80) : minSharp));

  if (isClosed) {
    els.zoomFocusBox.classList.add('is-alert');
  } else if (isUncertain || isBlurry) {
    els.zoomFocusBox.classList.add('is-warn');
  } else {
    els.zoomFocusBox.classList.add('is-sharp');
  }

  // Titik bidik bola mata (iris-anchored eyeCenter) relatif terhadap kotak wajah
  let dotEl = els.zoomFocusBox.querySelector('.eye-center-dot');
  if (!box.isHotspot && !box.isGroupFit && sceneType !== 'object' && Number.isFinite(box.eyeCenterX) && Number.isFinite(box.eyeCenterY) && box.w > 0 && box.h > 0) {
    if (!dotEl) {
      dotEl = document.createElement('span');
      dotEl.className = 'eye-center-dot';
      els.zoomFocusBox.appendChild(dotEl);
    }
    const rx = Math.max(5, Math.min(95, ((box.eyeCenterX - box.x) / box.w) * 100));
    const ry = Math.max(5, Math.min(95, ((box.eyeCenterY - box.y) / box.h) * 100));
    dotEl.style.left = `${rx.toFixed(2)}%`;
    dotEl.style.top = `${ry.toFixed(2)}%`;
    dotEl.classList.remove('hidden');
  } else if (dotEl) {
    dotEl.classList.add('hidden');
  }

  if (els.zoomFocusTag) {
    if (box.isGroupFit) {
      els.zoomFocusTag.textContent = L(`Baris Wajah Grup (${Math.round(faceSharp)})`, `Group Face Row (${Math.round(faceSharp)})`);
    } else if (box.isHotspot || sceneType === 'object') {
      els.zoomFocusTag.textContent = L(`Titik Tajam ${safeIdx + 1}/${targets.length} (${Math.round(faceSharp)})`, `Sharp Spot ${safeIdx + 1}/${targets.length} (${Math.round(faceSharp)})`);
    } else {
      const facePrefix = box.faceTotal > 1 ? L(`Wajah ${box.faceIdx}/${box.faceTotal} · `, `Face ${box.faceIdx}/${box.faceTotal} · `) : '';
      const statusTxt = isUncertain
        ? L('Wajah Jauh (Cek Manual)', 'Distant Face (Manual Check)')
        : (isClosed ? L('Merem', 'Eyes Closed') : (isBlurry ? L(`Kurang Tajam (${Math.round(faceSharp)})`, `Soft (${Math.round(faceSharp)})`) : L(`Tajam (${Math.round(faceSharp)})`, `Sharp (${Math.round(faceSharp)})`)));
      els.zoomFocusTag.textContent = `${facePrefix}${statusTxt}`;
    }
  }
}

function applyZoomCss(animate = false) {
  const targetEl = els.zoomCanvasWrap || els.zoomImg;
  targetEl.style.transition = animate ? 'transform .28s cubic-bezier(.22, 1, .36, 1)' : 'none';
  targetEl.style.transform = `translate3d(${zState.tx}px, ${zState.ty}px, 0) scale(${zState.scale})`;
  targetEl.style.setProperty('--z-scale', String(Math.max(1, zState.scale)));
  els.zoomToggleScale.textContent = zState.scale > 1.05 ? L('Lihat Penuh (Fit)', 'Fit View') : L('Fokus Wajah (100%)', 'Face Focus (100%)');
}

function resetZoomToFit(animate = true) {
  zState.scale = 1;
  zState.tx = 0;
  zState.ty = 0;
  applyZoomCss(animate);
}

function focusZoomOnFace(item, animate = true, faceIdx = zState.faceIndex) {
  const { stageW, stageH, dispW, dispH } = syncZoomCanvasSize();
  const { sceneType, targets } = getZoomTargets(item);

  if (targets.length > 0) {
    const safeIdx = ((faceIdx % targets.length) + targets.length) % targets.length;
    zState.faceIndex = safeIdx;
    const box = targets[safeIdx];
    let targetScale;
    if (box.isGroupFit) {
      const grpPxW = Math.max(16, (box.w || 0.4) * dispW);
      const grpPxH = Math.max(16, (box.h || 0.25) * dispH);
      const fitScale = Math.min((0.84 * stageW) / grpPxW, (0.65 * stageH) / grpPxH);
      targetScale = Math.max(1.15, Math.min(4.5, fitScale));
    } else if (box.isHotspot || sceneType === 'object') {
      const spotPxH = Math.max(12, (box.h || 0.125) * dispH);
      const spotScale = (0.34 * stageH) / spotPxH;
      targetScale = Math.max(1.8, Math.min(4.8, spotScale));
    } else {
      const facePxH = Math.max(8, (box.h || 0.15) * dispH);
      const adaptiveScale = (0.40 * stageH) / facePxH;
      targetScale = Math.max(1.3, Math.min(8.0, adaptiveScale));
    }

    const useEyeAnchor = !box.isHotspot && !box.isGroupFit && sceneType !== 'object' && Number.isFinite(box.eyeCenterX) && Number.isFinite(box.eyeCenterY);
    const fx = useEyeAnchor ? box.eyeCenterX : (box.x + (box.w || 0) / 2);
    const fy = useEyeAnchor ? box.eyeCenterY : (box.y + (box.h || 0) / 2);

    zState.scale = targetScale;
    zState.tx = Math.round((0.5 - fx) * dispW * targetScale);
    zState.ty = Math.round((0.5 - fy) * dispH * targetScale);
    updateZoomFocusOverlay(item, safeIdx);
  } else {
    zState.faceIndex = 0;
    const natW = els.zoomImg.naturalWidth || dispW;
    const fitRatio = natW > 0 && dispW > 0 ? natW / dispW : 2.2;
    zState.scale = Math.max(1.8, Math.min(2.8, fitRatio));
    zState.tx = 0;
    zState.ty = 0;
    updateZoomFocusOverlay(item, 0);
  }
  applyZoomCss(animate);
}

function cycleZoomFace(delta = 1) {
  const item = state.resultMap.get(state.selectedId);
  const { targets } = getZoomTargets(item);
  if (targets.length <= 1) return;
  zState.faceIndex = (zState.faceIndex + delta + targets.length) % targets.length;
  focusZoomOnFace(item, true, zState.faceIndex);
}

function syncZoomModalButtons() {
  const item = state.resultMap.get(state.selectedId);
  if (!item) return;
  els.zoomPickBtn.classList.toggle('active-toggle', item.userStatus === 'picked');
  els.zoomRejectBtn.classList.toggle('active-toggle', item.userStatus === 'rejected');
}

async function openFaceZoomModal(photoId = state.selectedId) {
  if (!state.filtered.length && !state.results.length) return;
  let item = (photoId && state.resultMap.get(photoId)) || state.filtered[0] || state.results[0];
  if (!item) return;

  if (state.selectedId !== item.photoId) {
    state.selectedId = item.photoId;
    renderVirtualGrid();
  }

  if (state.needsRelink && !state.entryMap.has(item.photoId)) {
    showToast('Hubungkan ulang folder asli terlebih dahulu untuk membuka pratinjau resolusi penuh.');
    return;
  }

  els.zoomTitle.textContent = L(`${item.name} · Tajam ${Math.round(item.blurScore || 0)} · Cahaya ${Math.round(item.brightness || 0)}`, `${item.name} · Sharp ${Math.round(item.blurScore || 0)} · Light ${Math.round(item.brightness || 0)}`);
  if (els.zoomExifInfo) {
    const ex = item.exifMeta || {};
    const expStr = ex.exposureTime ? (ex.exposureTime < 1 ? `1/${Math.round(1 / ex.exposureTime)}s` : `${ex.exposureTime}s`) : '';
    const eyeMeta = getEyeStatusMeta(item);
    const parts = [
      eyeMeta.text,
      item.isPaired ? 'RAW + JPG' : '',
      item.lightingTag && item.lightingTag !== '-' ? item.lightingTag : '',
      item.sceneTag && item.sceneTag !== '-' ? item.sceneTag : '',
      ex.model || '',
      ex.focalLength ? `${ex.focalLength}mm` : '',
      expStr,
      ex.iso ? `ISO ${ex.iso}` : '',
      ex.flashFired === true ? 'Flash' : ''
    ].filter(Boolean);
    els.zoomExifInfo.textContent = parts.join(' · ');
  }

  zState.faceIndex = 0;
  els.zoomModal.classList.remove('hidden');
  syncZoomModalButtons();
  updateZoomFocusOverlay(item, 0);
  resetZoomToFit(false);

  const reqGen = ++navRequestId;
  const reqId = item.photoId;
  const cachedHiRes = highResPreviewCache.get(reqId)?.url || '';
  const cachedThumb = thumbCache.get(reqId)?.url || '';
  const initialUrl = cachedHiRes || cachedThumb;

  els.zoomImg.onload = () => {
    if (reqGen === navRequestId && state.selectedId === reqId && !els.zoomModal.classList.contains('hidden')) {
      focusZoomOnFace(item, !els.zoomImg.dataset.upgradedFromThumb, zState.faceIndex);
      delete els.zoomImg.dataset.upgradedFromThumb;
    }
  };

  if (initialUrl) {
    delete els.zoomImg.dataset.upgradedFromThumb;
    els.zoomImg.src = initialUrl;
    if (els.zoomImg.complete && els.zoomImg.naturalWidth > 0) {
      focusZoomOnFace(item, true, zState.faceIndex);
    }
  } else {
    els.zoomImg.removeAttribute('src');
  }

  if (cachedHiRes) return;

  const hiResUrl = await getFullPreviewUrl(reqId);
  if (!hiResUrl || reqGen !== navRequestId || state.selectedId !== reqId || els.zoomModal.classList.contains('hidden')) {
    return;
  }

  if (els.zoomImg.src !== hiResUrl) {
    if (cachedThumb) els.zoomImg.dataset.upgradedFromThumb = '1';
    els.zoomImg.src = hiResUrl;
    if (els.zoomImg.complete && els.zoomImg.naturalWidth > 0) {
      focusZoomOnFace(item, !cachedThumb, zState.faceIndex);
      delete els.zoomImg.dataset.upgradedFromThumb;
    }
  }
}

function closeFaceZoomModal() {
  ++navRequestId;
  els.zoomModal.classList.add('hidden');
  els.zoomImg.onload = null;
  els.zoomImg.src = '';
  delete els.zoomImg.dataset.upgradedFromThumb;
  if (els.zoomDetectBadge) els.zoomDetectBadge.classList.add('hidden');
  if (els.zoomFocusBox) els.zoomFocusBox.classList.add('hidden');
  if (els.zoomFaceNav) els.zoomFaceNav.classList.add('hidden');
}

// Gesture Handling pada #zoomStage (Pinch, Double-Tap, Pan, Swipe, Wheel)
(() => {
  let lastTapAt = 0;
  let pointerMode = null; // 'pan' | 'swipe' | 'pinch'
  let startX = 0;
  let startY = 0;
  let baseTx = 0;
  let baseTy = 0;
  let pinchStartDist = 0;
  let pinchStartScale = 1;

  function touchDist(t1, t2) {
    return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  }

  els.zoomStage.addEventListener('touchstart', (ev) => {
    if (ev.touches.length === 2) {
      pointerMode = 'pinch';
      pinchStartDist = touchDist(ev.touches[0], ev.touches[1]);
      pinchStartScale = zState.scale;
      return;
    }
    if (ev.touches.length === 1) {
      const now = Date.now();
      const t = ev.touches[0];
      if (now - lastTapAt < 280) {
        lastTapAt = 0;
        if (zState.scale > 1.1) resetZoomToFit(true);
        else focusZoomOnFace(state.resultMap.get(state.selectedId), true);
        return;
      }
      lastTapAt = now;
      startX = t.clientX;
      startY = t.clientY;
      baseTx = zState.tx;
      baseTy = zState.ty;
      pointerMode = zState.scale > 1.05 ? 'pan' : 'swipe';
    }
  }, { passive: true });

  els.zoomStage.addEventListener('touchmove', (ev) => {
    if (pointerMode === 'pinch' && ev.touches.length === 2) {
      const d = touchDist(ev.touches[0], ev.touches[1]);
      zState.scale = Math.max(1, Math.min(8, pinchStartScale * (d / Math.max(10, pinchStartDist))));
      if (zState.scale <= 1.02) {
        zState.tx = 0;
        zState.ty = 0;
      }
      applyZoomCss(false);
    } else if (pointerMode === 'pan' && ev.touches.length === 1) {
      const t = ev.touches[0];
      zState.tx = baseTx + (t.clientX - startX);
      zState.ty = baseTy + (t.clientY - startY);
      applyZoomCss(false);
    }
  }, { passive: true });

  els.zoomStage.addEventListener('touchend', (ev) => {
    if (pointerMode === 'swipe' && ev.changedTouches.length === 1 && zState.scale <= 1.05) {
      const dx = ev.changedTouches[0].clientX - startX;
      const dy = ev.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        selectRelative(dx < 0 ? 1 : -1);
      }
    }
    if (ev.touches.length === 0) pointerMode = null;
  });

  // Mouse drag, dblclick & wheel zoom untuk Desktop
  let mouseDragging = false;
  els.zoomStage.addEventListener('mousedown', (ev) => {
    if (zState.scale <= 1.05) return;
    mouseDragging = true;
    startX = ev.clientX;
    startY = ev.clientY;
    baseTx = zState.tx;
    baseTy = zState.ty;
  });
  window.addEventListener('mousemove', (ev) => {
    if (!mouseDragging) return;
    zState.tx = baseTx + (ev.clientX - startX);
    zState.ty = baseTy + (ev.clientY - startY);
    applyZoomCss(false);
  });
  window.addEventListener('mouseup', () => { mouseDragging = false; });

  els.zoomStage.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const delta = ev.deltaY < 0 ? 1.15 : 0.87;
    zState.scale = Math.max(1, Math.min(8, zState.scale * delta));
    if (zState.scale <= 1.03) {
      zState.scale = 1;
      zState.tx = 0;
      zState.ty = 0;
    }
    applyZoomCss(false);
  }, { passive: false });

  els.zoomStage.addEventListener('dblclick', () => {
    if (zState.scale > 1.1) resetZoomToFit(true);
    else focusZoomOnFace(state.resultMap.get(state.selectedId), true);
  });
})();

// ============================================================================
// Modal Bandingkan Foto (2-4 Panel Synchronized Split-Screen Compare)
// ============================================================================
let cmpIds = [];
let cmpSyncZoom = true;
let cmpRequestId = 0;
const cmpTransforms = new Map(); // photoId -> { scale, tx, ty }

function getCompareTransform(photoId) {
  if (!cmpTransforms.has(photoId)) {
    cmpTransforms.set(photoId, { scale: 1, tx: 0, ty: 0 });
  }
  return cmpTransforms.get(photoId);
}

function applyCompareTransformToDom(sourcePhotoId, animate = false) {
  const srcT = getCompareTransform(sourcePhotoId);
  const targets = cmpSyncZoom ? cmpIds : [sourcePhotoId];
  for (const id of targets) {
    if (cmpSyncZoom && id !== sourcePhotoId) {
      cmpTransforms.set(id, { scale: srcT.scale, tx: srcT.tx, ty: srcT.ty });
    }
    const img = els.compareGrid.querySelector(`.compare-pane[data-id="${CSS.escape(id)}"] .compare-pane-img img`);
    if (img) {
      img.style.transition = animate ? 'transform .2s cubic-bezier(.22, 1, .36, 1)' : 'none';
      img.style.transform = `translate3d(${srcT.tx}px, ${srcT.ty}px, 0) scale(${srcT.scale})`;
    }
  }
}

function resolveCompareCandidates() {
  const list = state.filtered.length ? state.filtered : state.results;
  if (list.length < 2) return [];
  const maxSlots = Math.max(2, Math.min(4, Number(getAdaptiveDeviceProfile().maxCompareSlots) || 4));

  if (state.checkedIds.size >= 2) {
    const pickedFromChecks = [];
    for (const r of list) {
      if (state.checkedIds.has(r.photoId)) pickedFromChecks.push(r);
      if (pickedFromChecks.length >= maxSlots) break;
    }
    if (pickedFromChecks.length >= 2) return pickedFromChecks;
  }

  const active = (state.selectedId && state.resultMap.get(state.selectedId)) || list[0];
  if (active && active.clusterId) {
    const clusterPeers = list.filter((r) => r.clusterId === active.clusterId);
    if (clusterPeers.length >= 2) {
      // Pastikan foto aktif berada di urutan pertama
      const sorted = [active, ...clusterPeers.filter((r) => r.photoId !== active.photoId)];
      return sorted.slice(0, maxSlots);
    }
  }

  const idx = Math.max(0, list.findIndex((r) => r.photoId === active?.photoId));
  const candidates = [];
  for (let offset = 0; offset < list.length && candidates.length < Math.min(2, list.length); offset++) {
    const item = list[(idx + offset) % list.length];
    if (item && !candidates.some((c) => c.photoId === item.photoId)) {
      candidates.push(item);
    }
  }
  return candidates;
}

function syncComparePaneStates() {
  for (const id of cmpIds) {
    const item = state.resultMap.get(id);
    const pane = els.compareGrid.querySelector(`.compare-pane[data-id="${CSS.escape(id)}"]`);
    if (!item || !pane) continue;
    pane.classList.toggle('is-picked', item.userStatus === 'picked');
    pane.classList.toggle('is-rejected', item.userStatus === 'rejected');
    const pickBtn = pane.querySelector('[data-cmp-act="pick"]');
    const rejBtn = pane.querySelector('[data-cmp-act="reject"]');
    if (pickBtn) pickBtn.classList.toggle('active-toggle', item.userStatus === 'picked');
    if (rejBtn) rejBtn.classList.toggle('active-toggle', item.userStatus === 'rejected');
  }
}

async function renderComparePanes(items) {
  cmpIds = items.map((i) => i.photoId);
  cmpTransforms.clear();
  for (const id of cmpIds) {
    cmpTransforms.set(id, { scale: 1, tx: 0, ty: 0 });
  }

  const maxBlur = Math.max(...items.map((i) => Number(i.blurScore) || 0));
  els.compareGrid.setAttribute('data-count', String(items.length));
  if (els.compareHeaderTitle) {
    els.compareHeaderTitle.textContent = L(`Bandingkan Foto (${items.length} Panel)`, `Compare Photos (${items.length} Panels)`);
  }

  const cmpGen = ++cmpRequestId;

  els.compareGrid.innerHTML = items.map((item) => {
    const blur = Math.round(item.blurScore || 0);
    const isBestSharp = blur === Math.round(maxBlur) && maxBlur > 0;
    const eyeMeta = getEyeStatusMeta(item);
    const isPicked = item.userStatus === 'picked';
    const isRejected = item.userStatus === 'rejected';
    const initialUrl = highResPreviewCache.get(item.photoId)?.url || thumbCache.get(item.photoId)?.url || '';
    return `
      <div class="compare-pane ${isPicked ? 'is-picked' : ''} ${isRejected ? 'is-rejected' : ''}" data-id="${escapeHtml(item.photoId)}">
        <div class="compare-pane-head">
          <span class="compare-pane-title" title="${escapeHtml(item.relativePath)}">${escapeHtml(item.name)}</span>
          <div class="compare-pane-badges">
            <span class="cmp-pill ${isBestSharp ? 'cmp-score-best' : ''}">Tajam: ${blur}${isBestSharp ? ' ★' : ''}</span>
            <span class="cmp-pill ${eyeMeta.cls}">${escapeHtml(eyeMeta.text)}</span>
          </div>
        </div>
        <div class="compare-pane-img" data-cmp-stage="${escapeHtml(item.photoId)}">
          ${initialUrl ? `<img src="${initialUrl}" alt="${escapeHtml(item.name)}">` : '<div class="thumb-skeleton"></div>'}
        </div>
        <div class="compare-pane-foot">
          <button type="button" class="btn btn-emerald btn-sm ${isPicked ? 'active-toggle' : ''}" data-cmp-act="pick" data-id="${escapeHtml(item.photoId)}">✅ Pilih Foto Ini</button>
          <button type="button" class="btn btn-danger btn-sm ${isRejected ? 'active-toggle' : ''}" data-cmp-act="reject" data-id="${escapeHtml(item.photoId)}">❌ Tolak</button>
        </div>
      </div>
    `;
  }).join('');

  els.compareModal.classList.remove('hidden');

  await Promise.all(items.map(async (item) => {
    const cachedHiRes = highResPreviewCache.get(item.photoId)?.url;
    if (cachedHiRes) return;
    const url = await getFullPreviewUrl(item.photoId);
    if (cmpGen !== cmpRequestId || els.compareModal.classList.contains('hidden')) return;
    const stage = els.compareGrid.querySelector(`.compare-pane-img[data-cmp-stage="${CSS.escape(item.photoId)}"]`);
    if (!stage) return;
    if (url) {
      const existingImg = stage.querySelector('img');
      if (existingImg) {
        existingImg.src = url;
      } else {
        stage.innerHTML = `<img src="${url}" alt="${escapeHtml(item.name)}">`;
      }
      applyCompareTransformToDom(item.photoId, false);
    } else if (!stage.querySelector('img')) {
      stage.innerHTML = '<span style="font-size:12px;color:var(--muted)">Pratinjau tidak tersedia</span>';
    }
  }));
}

async function openCompareModal() {
  if (state.needsRelink && state.entryMap.size === 0) {
    showToast('Hubungkan ulang folder asli terlebih dahulu untuk membandingkan foto.');
    return;
  }
  const items = resolveCompareCandidates();
  if (items.length < 2) {
    showToast('Minimal butuh 2 foto di tab ini untuk membandingkan.');
    return;
  }
  await renderComparePanes(items);
}

function closeCompareModal() {
  ++cmpRequestId;
  els.compareModal.classList.add('hidden');
  els.compareGrid.innerHTML = '';
  cmpIds = [];
  cmpTransforms.clear();
}

// Synchronized Zoom & Pan Gesture Handling pada #compareGrid
(() => {
  let activeDragId = null;
  let startX = 0;
  let startY = 0;
  let baseTx = 0;
  let baseTy = 0;
  let pinchId = null;
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let lastTapAt = 0;
  let lastTapId = null;

  function touchDist(t1, t2) {
    return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  }

  els.compareGrid.addEventListener('click', (ev) => {
    const actBtn = ev.target.closest('[data-cmp-act]');
    if (!actBtn) return;
    const id = actBtn.dataset.id;
    const act = actBtn.dataset.cmpAct;
    if (id && act === 'pick') setPhotoUserStatus(id, 'picked');
    else if (id && act === 'reject') setPhotoUserStatus(id, 'rejected');
  });

  els.compareGrid.addEventListener('dblclick', (ev) => {
    const stage = ev.target.closest('.compare-pane-img');
    if (!stage) return;
    const id = stage.dataset.cmpStage;
    const cur = getCompareTransform(id);
    if (cur.scale > 1.1) {
      cur.scale = 1; cur.tx = 0; cur.ty = 0;
    } else {
      cur.scale = 2.4; cur.tx = 0; cur.ty = 0;
    }
    applyCompareTransformToDom(id, true);
  });

  els.compareGrid.addEventListener('wheel', (ev) => {
    const stage = ev.target.closest('.compare-pane-img');
    if (!stage) return;
    ev.preventDefault();
    const id = stage.dataset.cmpStage;
    const cur = getCompareTransform(id);
    const delta = ev.deltaY < 0 ? 1.15 : 0.87;
    cur.scale = Math.max(1, Math.min(5, cur.scale * delta));
    if (cur.scale <= 1.03) { cur.scale = 1; cur.tx = 0; cur.ty = 0; }
    applyCompareTransformToDom(id, false);
  }, { passive: false });

  els.compareGrid.addEventListener('mousedown', (ev) => {
    const stage = ev.target.closest('.compare-pane-img');
    if (!stage) return;
    const id = stage.dataset.cmpStage;
    const cur = getCompareTransform(id);
    if (cur.scale <= 1.05) return;
    activeDragId = id;
    startX = ev.clientX;
    startY = ev.clientY;
    baseTx = cur.tx;
    baseTy = cur.ty;
  });

  window.addEventListener('mousemove', (ev) => {
    if (!activeDragId) return;
    const cur = getCompareTransform(activeDragId);
    cur.tx = baseTx + (ev.clientX - startX);
    cur.ty = baseTy + (ev.clientY - startY);
    applyCompareTransformToDom(activeDragId, false);
  });

  window.addEventListener('mouseup', () => { activeDragId = null; });

  els.compareGrid.addEventListener('touchstart', (ev) => {
    const stage = ev.target.closest('.compare-pane-img');
    if (!stage) return;
    const id = stage.dataset.cmpStage;
    if (ev.touches.length === 2) {
      pinchId = id;
      pinchStartDist = touchDist(ev.touches[0], ev.touches[1]);
      pinchStartScale = getCompareTransform(id).scale;
      return;
    }
    if (ev.touches.length === 1) {
      const now = Date.now();
      if (lastTapId === id && now - lastTapAt < 280) {
        lastTapAt = 0;
        const cur = getCompareTransform(id);
        if (cur.scale > 1.1) { cur.scale = 1; cur.tx = 0; cur.ty = 0; }
        else { cur.scale = 2.4; cur.tx = 0; cur.ty = 0; }
        applyCompareTransformToDom(id, true);
        return;
      }
      lastTapAt = now;
      lastTapId = id;
      const cur = getCompareTransform(id);
      if (cur.scale > 1.05) {
        activeDragId = id;
        startX = ev.touches[0].clientX;
        startY = ev.touches[0].clientY;
        baseTx = cur.tx;
        baseTy = cur.ty;
      }
    }
  }, { passive: true });

  els.compareGrid.addEventListener('touchmove', (ev) => {
    if (pinchId && ev.touches.length === 2) {
      const d = touchDist(ev.touches[0], ev.touches[1]);
      const cur = getCompareTransform(pinchId);
      cur.scale = Math.max(1, Math.min(5, pinchStartScale * (d / Math.max(10, pinchStartDist))));
      if (cur.scale <= 1.03) { cur.scale = 1; cur.tx = 0; cur.ty = 0; }
      applyCompareTransformToDom(pinchId, false);
    } else if (activeDragId && ev.touches.length === 1) {
      const cur = getCompareTransform(activeDragId);
      cur.tx = baseTx + (ev.touches[0].clientX - startX);
      cur.ty = baseTy + (ev.touches[0].clientY - startY);
      applyCompareTransformToDom(activeDragId, false);
    }
  }, { passive: true });

  els.compareGrid.addEventListener('touchend', (ev) => {
    if (ev.touches.length < 2) pinchId = null;
    if (ev.touches.length === 0) activeDragId = null;
  });
})();

function openComparePickerModal() {
  const list = state.filtered.length ? state.filtered : state.results;
  const tempSelected = new Set(cmpIds);
  els.cmpPickerList.innerHTML = list.slice(0, 120).map((item) => `
    <button type="button" class="cmp-pick-item ${tempSelected.has(item.photoId) ? 'active' : ''}" data-pick-id="${escapeHtml(item.photoId)}">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(item.name)}</span>
    </button>
  `).join('');
  els.cmpPickerModal.classList.remove('hidden');

  els.cmpPickerList.onclick = (ev) => {
    const btn = ev.target.closest('[data-pick-id]');
    if (!btn) return;
    const id = btn.dataset.pickId;
    if (tempSelected.has(id)) {
      tempSelected.delete(id);
      btn.classList.remove('active');
    } else {
      if (tempSelected.size >= 4) {
        showToast('Maksimal 4 foto untuk dibandingkan sekaligus.');
        return;
      }
      tempSelected.add(id);
      btn.classList.add('active');
    }
  };

  els.cmpPickerApplyBtn.onclick = async () => {
    if (tempSelected.size < 2) {
      showToast(L('Pilih minimal 2 foto.', 'Select at least 2 photos.'));
      return;
    }
    state.checkedIds = new Set(tempSelected);
    els.cmpPickerModal.classList.add('hidden');
    renderVirtualGrid();
    updateCountsAndTabs();
    const chosen = list.filter((r) => tempSelected.has(r.photoId)).slice(0, 4);
    await renderComparePanes(chosen);
  };
}

// ============================================================================
// Session Resume & Re-Link Folder Asli
// ============================================================================
function relinkEntriesToSession(scanResult) {
  const { engine, rootHandle, entries } = scanResult;
  state.engine = engine;
  state.rootHandle = rootHandle;
  state.entries = entries;
  state.entryMap = new Map(entries.map((e) => [e.id, e]));

  // Fallback pencocokan berdasarkan nama file bila relativePath berbeda
  const byName = new Map();
  for (const e of entries) {
    const key = String(e.name || '').toLowerCase();
    if (!byName.has(key)) byName.set(key, e);
  }

  for (const r of state.results) {
    if (!state.entryMap.has(r.photoId)) {
      const matched = byName.get(String(r.name || '').toLowerCase());
      if (matched) {
        state.entryMap.set(r.photoId, matched);
      }
    }
  }

  state.needsRelink = false;
  state.isRelinking = false;
  stopResumeExpiryWatcher();
  thumbCache.clear();
  highResPreviewCache.clear();
  updateCountsAndTabs();
  renderVirtualGrid();
  showToast(L('Folder asli berhasil dihubungkan ulang. Ekspor & pratinjau penuh aktif!', 'Original folder relinked. Full previews & export enabled!'));
}

const RESUME_TTL_KEY = 'SL_SORTIR_RESUME_TTL_HOURS';
const ALLOWED_RESUME_TTLS = [3, 6, 12, 24];
let resumeExpiryTimer = null;

function getResumeTtlHours() {
  try {
    const raw = Number(localStorage.getItem(RESUME_TTL_KEY));
    if (ALLOWED_RESUME_TTLS.includes(raw)) return raw;
  } catch (_) {}
  return 12;
}

function setResumeTtlHours(hours) {
  const val = ALLOWED_RESUME_TTLS.includes(Number(hours)) ? Number(hours) : 12;
  try { localStorage.setItem(RESUME_TTL_KEY, String(val)); } catch (_) {}
  return val;
}

function getResumeRemainingMs() {
  if (!state.needsRelink || !state.sessionSavedAt) return null;
  const ttlMs = getResumeTtlHours() * 3600 * 1000;
  return Math.max(0, (state.sessionSavedAt + ttlMs) - Date.now());
}

function formatRemainingTime(ms) {
  const totalMin = Math.max(1, Math.ceil(ms / 60000));
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hrs > 0 && mins > 0) return `${hrs}j ${mins}m`;
  if (hrs > 0) return `${hrs} jam`;
  return `${mins} menit`;
}

function stopResumeExpiryWatcher() {
  if (resumeExpiryTimer) {
    clearInterval(resumeExpiryTimer);
    resumeExpiryTimer = null;
  }
}

async function expireAndResetToDefault(sessionId, notify = true) {
  stopResumeExpiryWatcher();
  if (sessionId) {
    try { await deleteSession(sessionId); } catch (_) {}
  }
  state.sessionId = null;
  state.projectName = '';
  state.rootHandle = null;
  state.entries = [];
  state.entryMap = new Map();
  state.results = [];
  state.resultMap = new Map();
  state.filtered = [];
  state.selectedId = null;
  state.needsRelink = false;
  state.isRelinking = false;
  state.sessionSavedAt = 0;
  thumbCache.clear();
  highResPreviewCache.clear();
  applyFilter();
  if (notify) {
    showToast(L(`Sesi lokal kedaluwarsa (> ${getResumeTtlHours()} jam). Kembali ke tampilan awal Sortir Foto Cerdas.`, `Local session expired (> ${getResumeTtlHours()} hrs). Returning to Photo Culling start screen.`));
  }
}

function startResumeExpiryWatcher() {
  stopResumeExpiryWatcher();
  if (!state.needsRelink || !state.sessionSavedAt) return;
  resumeExpiryTimer = setInterval(() => {
    if (!state.needsRelink || !state.results.length) {
      stopResumeExpiryWatcher();
      return;
    }
    const rem = getResumeRemainingMs();
    if (rem !== null && rem <= 0) {
      expireAndResetToDefault(state.sessionId, true);
    } else {
      updateCountsAndTabs();
    }
  }, 30000);
}

async function resumeLatestSessionIfAny() {
  try {
    const sessions = await listSessions();
    if (!sessions || !sessions.length) return;
    const ttlMs = getResumeTtlHours() * 3600 * 1000;
    const now = Date.now();

    let latestValid = null;
    for (const s of sessions) {
      if (!s?.sessionId) continue;
      const savedAt = Number(s.updatedAt || s.createdAt || 0);
      if (!savedAt || (now - savedAt) >= ttlMs) {
        await deleteSession(s.sessionId).catch(() => {});
      } else if (!latestValid) {
        latestValid = s;
      }
    }

    if (!latestValid) return;
    const loaded = await loadSession(latestValid.sessionId);
    if (!loaded?.session || !Array.isArray(loaded.results) || !loaded.results.length) return;

    state.sessionId = loaded.session.sessionId;
    state.projectName = loaded.session.projectName || 'Sesi Sortir';
    state.engine = loaded.session.engineType || caps.engine;
    state.rootHandle = null;
    state.entries = [];
    state.entryMap = new Map();
    state.results = loaded.results;
    state.resultMap = new Map(loaded.results.map((r) => [r.photoId, r]));
    state.selectedId = loaded.results[0]?.photoId || null;
    state.needsRelink = true;
    state.sessionSavedAt = Number(loaded.session.updatedAt || loaded.session.createdAt || now);
    applyFilter();
    startResumeExpiryWatcher();
  } catch (_) {
    // Abaikan jika IndexedDB belum tersedia
  }
}

// ============================================================================
// Sesi Pemindaian Folder + ETA + Cancel + Sheets Sync
// ============================================================================
async function syncSessionLogToSheets(manual = false) {
  if (!state.results.length) return;
  const creds = readSmartLogCredentials();
  if (!creds.gasUrl) {
    if (manual) showToast('URL Apps Script belum diatur di Pengaturan Smart FG.');
    return;
  }

  const counts = computeCounts();
  const payload = {
    action: 'simpan_log_sortir_foto',
    appToken: creds.appToken,
    pinHash: creds.ownerPinHash,
    role: 'owner',
    data: {
      sessionId: state.sessionId,
      projectName: state.projectName || 'Sesi Sortir',
      sessionDate: new Date().toISOString().slice(0, 10),
      totalPhotos: state.results.length,
      passedPhotos: counts.picked || counts.ai_pass,
      rejectedPhotos: counts.ai_issue,
      bestShots: state.results.filter((r) => r.isBestShot).length,
      updatedBy: 'Owner'
    }
  };

  const _logAc = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const _logTm = _logAc ? setTimeout(() => { try { _logAc.abort(); } catch (_) {} }, 12000) : 0;
  try {
    const res = await fetch(creds.gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: _logAc ? _logAc.signal : undefined
    });
    const json = await res.json();
    if (json?.ok && manual) {
      showToast('Riwayat sesi tersimpan ke tab Log_Sortir_Foto.');
    } else if (manual && !json?.ok) {
      showToast(json?.message || json?.error || L('Gagal mencatat ke Google Sheets.', 'Failed to log session to Google Sheets.'));
    }
  } catch (err) {
    if (manual) showToast(err?.name === 'AbortError' ? L('Koneksi timeout (12 dtk).', 'Connection timed out (12s).') : L('Gagal terhubung ke Google Sheets.', 'Failed to connect to Google Sheets.'));
  } finally {
    if (_logTm) clearTimeout(_logTm);
  }
}

async function startCullingSession(scanResult) {
  if (state.isScanning) {
    showToast('Pemindaian sedang berlangsung, tunggu selesai atau batalkan terlebih dahulu.');
    return;
  }
  const { engine, rootName, rootHandle, entries } = scanResult;
  if (!entries.length) {
    closeLoadingSplashSmooth();
    showToast(L('Tidak ditemukan file JPG/PNG/WEBP/RAW yang didukung di folder ini.', 'No supported JPG/PNG/WEBP/RAW files found in this folder.'));
    return;
  }

  const _liveSortirCfg = readMainAppCfg();
  const _maxFilesWarn = (_liveSortirCfg.sortirMaxFilesWarn != null && Number(_liveSortirCfg.sortirMaxFilesWarn) > 0)
    ? Math.min(5000, Math.max(50, Math.round(Number(_liveSortirCfg.sortirMaxFilesWarn))))
    : 300;
  if (_maxFilesWarn > 0 && entries.length > _maxFilesWarn) {
    const okBulk = await showSortirConfirm(
      L('Konfirmasi Folder Besar', 'Large Folder Warning'),
      L(
        `Folder ini berisi ${entries.length.toLocaleString('id-ID')} foto (melebihi batas peringatan ${_maxFilesWarn.toLocaleString('id-ID')} foto — atur hingga 5.000 di Settings → Data & Cloud → Batas Peringatan File Sortir).\n\nLanjutkan pemindaian semua file sekaligus?`,
        `This folder contains ${entries.length.toLocaleString('en-US')} photos (above the ${_maxFilesWarn.toLocaleString('en-US')} warning limit — adjustable up to 5,000 in Settings → Data & Cloud → Culling File Warning Limit).\n\nContinue scanning all files now?`
      ),
      L('Lanjutkan Scan', 'Continue Scan'),
      L('Batal', 'Cancel')
    );
    if (!okBulk) {
      closeLoadingSplashSmooth();
      showToast(L('Pemindaian dibatalkan.', 'Scan cancelled.'));
      return;
    }
  }
  const dp = getAdaptiveDeviceProfile();
  const rawCount = entries.filter((e) => e && e.isRaw).length;
  if (dp && dp.tier <= 2 && rawCount > 1500) {
    const proceed = await showSortirConfirm(
      L('Peringatan Memori RAW (Mobile)', 'Mobile RAW Memory Warning'),
      L(
        `Folder ini berisi ${rawCount.toLocaleString('id-ID')} file RAW pada perangkat ${dp.label || 'Mobile'}.\n\nMemindai > 1.500 file RAW sekaligus berisiko memenuhi memori browser. Tetap lanjutkan?`,
        `This folder contains ${rawCount.toLocaleString('en-US')} RAW files on ${dp.label || 'Mobile'}.\n\nScanning > 1,500 RAW files at once may exhaust browser memory. Continue anyway?`
      ),
      L('Tetap Lanjutkan', 'Continue Anyway'),
      L('Batal', 'Cancel')
    );
    if (!proceed) {
      closeLoadingSplashSmooth();
      showToast(L('Pemindaian dibatalkan. Disarankan membagi folder RAW.', 'Scan cancelled. Consider splitting the RAW folder.'));
      return;
    }
  }

  thumbCache.clear();
  highResPreviewCache.clear();
  state.checkedIds.clear();
  state.cameraOffsets = {};
  state.needsRelink = false;
  state.isRelinking = false;
  if (state.pool) state.pool.abort();

  state.sessionId = `SRT-${Date.now()}`;
  state.projectName = rootName || 'Sesi Sortir';
  state.engine = engine;
  state.rootHandle = rootHandle;
  state.entries = entries;
  state.entryMap = new Map(entries.map((e) => [e.id, e]));
  state.results = [];
  state.resultMap = new Map();
  state.activeFilter = 'all';
  state.isProcessing = true;
  state.isScanning = true;
  updateBeforeUnloadGuard();

  const scanStartAt = performance.now();
  openLoadingSplash({ cancellable: true });
  els.loadingProgFill.style.width = '0%';
  els.loadingPct.textContent = '0%';
  els.loadingEta.textContent = 'Menghitung sisa waktu...';
  els.loadingText.textContent = L(`Memeriksa ketajaman dan ekspresi foto... (0 dari ${entries.length} foto)`, `Analyzing sharpness & expressions... (0 of ${entries.length} photos)`);
  els.loadingSub.textContent = `Memproses ${entries.length} file lokal secara paralel`;

  let results = [];
  let wasCancelled = false;
  try {
    await saveSessionMeta({
      sessionId: state.sessionId,
      projectName: state.projectName,
      rootName,
      engineType: engine,
      totalPhotos: entries.length,
      processedCount: 0,
      stats: {}
    });

    state.pool = new CullingWorkerPool();
    results = await state.pool.processAll(entries, {
      onProgress: (done, total, currentName) => {
        const pct = Math.round((done / total) * 100);
        const elapsedSec = (performance.now() - scanStartAt) / 1000;
        const etaSec = done >= 3 ? (elapsedSec / done) * (total - done) : -1;

        els.loadingProgFill.style.width = `${pct}%`;
        els.loadingPct.textContent = `${pct}%`;
        els.loadingEta.textContent = formatEta(etaSec);
        els.loadingText.textContent = L(`Memeriksa ketajaman dan ekspresi foto... (${done} dari ${total} foto)`, `Analyzing sharpness & expressions... (${done} of ${total} photos)`);
        els.loadingSub.textContent = currentName;
      },
      onBatchReady: async (batch) => {
        await savePhotoResultsBatch(state.sessionId, batch);
      },
      onPowerModeChange: (isLowPower) => {
        if (els.batterySaverBadge) {
          els.batterySaverBadge.classList.toggle('hidden', !isLowPower);
        }
      }
    });
    wasCancelled = state.pool?.aborted;
  } finally {
    state.isScanning = false;
    state.isProcessing = false;
    if (els.batterySaverBadge) els.batterySaverBadge.classList.add('hidden');
    updateBeforeUnloadGuard();
    closeLoadingSplashSmooth();
  }

  if (!results.length) {
    showToast('Pemindaian dibatalkan.');
    return;
  }

  await savePhotoResultsBatch(state.sessionId, results);
  state.results = results;
  state.resultMap = new Map(results.map((r) => [r.photoId, r]));
  state.selectedId = results[0]?.photoId || null;
  state.staggerReveal = true;

  applyFilter();

  const counts = computeCounts();
  await saveSessionMeta({
    sessionId: state.sessionId,
    projectName: state.projectName,
    rootName,
    engineType: engine,
    totalPhotos: results.length,
    processedCount: results.length,
    stats: counts
  });

  showToast(
    wasCancelled
      ? `Pemindaian dihentikan (${results.length} foto berhasil dimuat).`
      : L(`Selesai menganalisis ${results.length} foto (${counts.ai_pass} Lolos AI).`, `Finished analyzing ${results.length} photos (${counts.ai_pass} AI Pass).`)
  );
  syncSessionLogToSheets(false);
}

// ============================================================================
// Ekspor & Daftar Klien
// ============================================================================
async function handleMainExport() {
  if (state.needsRelink || state.entryMap.size === 0) {
    showToast(L('Klik "Pilih Ulang Folder Asli untuk Ekspor" terlebih dahulu.', 'Click "Relink Original Folder to Export" first.'));
    return;
  }
  const picked = getPickedResults();
  if (!picked.length) {
    showToast(L('Belum ada foto berstatus Terpilih untuk diekspor.', 'No Picked photos available to export yet.'));
    return;
  }
  const entries = picked.map((r) => state.entryMap.get(r.photoId)).filter(Boolean);
  const targetFolder = els.exportStageSelect?.value || 'Foto_Terpilih';

  if (caps.hasDirectoryPicker && state.rootHandle) {
    state.isExporting = true;
    updateBeforeUnloadGuard();
    openLoadingSplash({ cancellable: false });
    els.loadingText.textContent = isEnUi() ? `Copying 0 / ${entries.length} photos...` : `Menyalin 0 / ${entries.length} foto...`;
    els.loadingPct.textContent = '0%';
    els.loadingEta.textContent = '';
    els.loadingProgFill.style.width = '0%';
    try {
      const res = await copySelectedToFolderChromium(
        state.rootHandle,
        entries,
        (done, total, name) => {
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          els.loadingProgFill.style.width = `${pct}%`;
          els.loadingPct.textContent = `${pct}%`;
          els.loadingText.textContent = isEnUi() ? `Copying ${done} / ${total} photos...` : `Menyalin ${done} / ${total} foto...`;
          els.loadingSub.textContent = `${name} → '${targetFolder}'`;
        },
        targetFolder
      );
      showToast(`${res.copied} foto berhasil disalin ke folder '${res.folderName}'.`);
    } catch (err) {
      showToast(err?.message || L('Gagal menyalin file ke folder.', 'Failed to copy files to folder.'));
    } finally {
      state.isExporting = false;
      updateBeforeUnloadGuard();
      closeLoadingSplashSmooth();
    }
  } else {
    els.fallbackExportModal.classList.remove('hidden');
  }
}

async function handleExportXmp() {
  if (state.needsRelink || state.entryMap.size === 0) {
    showToast(L('Klik "Pilih Ulang Folder Asli untuk Ekspor" terlebih dahulu.', 'Click "Relink Original Folder to Export" first.'));
    return;
  }
  const picked = getPickedResults();
  if (!picked.length) return;
  const entries = picked.map((r) => state.entryMap.get(r.photoId)).filter(Boolean);
  const ratingMap = new Map(
    picked.map((r) => [r.photoId, { rating: r.isBestShot ? 5 : 4, label: r.isBestShot ? 'Green' : 'Yellow' }])
  );

  if (caps.hasDirectoryPicker && state.rootHandle) {
    state.isExporting = true;
    updateBeforeUnloadGuard();
    openLoadingSplash({ cancellable: false });
    els.loadingText.textContent = 'Membuat label Lightroom (.XMP)...';
    els.loadingPct.textContent = '0%';
    els.loadingEta.textContent = '';
    try {
      const res = await writeXmpSidecarsChromium(entries, (e) => ratingMap.get(e.id), (done, total) => {
        const pct = Math.round((done / total) * 100);
        els.loadingProgFill.style.width = `${pct}%`;
        els.loadingPct.textContent = `${pct}%`;
      });
      showToast(`${res.written} file label .XMP berhasil diperbarui/dibuat.`);
    } finally {
      state.isExporting = false;
      updateBeforeUnloadGuard();
      closeLoadingSplashSmooth();
    }
  } else {
    state.isExporting = true;
    updateBeforeUnloadGuard();
    try {
      await exportXmpBundleAsZip(entries, (e) => ratingMap.get(e.id), `${state.projectName}_Label_XMP.zip`);
      showToast('Paket label .XMP berhasil diunduh.');
    } catch (err) {
      showToast(err?.message || L('Gagal mengunduh paket .XMP.', 'Failed to download .XMP bundle.'));
    } finally {
      state.isExporting = false;
      updateBeforeUnloadGuard();
    }
  }
}

const IMAGE_OR_RAW_EXT_RE = /\.(jpe?g|png|webp|cr2|cr3|nef|arw|raf|dng)$/i;
const ID_MONTH_RE = /\b\d{1,2}\s+(?:jan(?:uari)?|feb(?:ruari)?|mar(?:et)?|apr(?:il)?|mei|may|jun(?:i)?|jul(?:i)?|agu(?:stus)?|aug|sep(?:tember)?|okt(?:ober)?|oct|nov(?:ember)?|des(?:ember)?|dec)\s+(?:19|20)?\d{2}\b/gi;
const SOP_META_PHRASE_RE = /\b(?:paket|total|kuota|maks(?:imal)?|jumlah|terpilih)\s*[:=\-]?\s*\d{1,4}(?:\s*(?:foto|file|pcs|buah|lembar|shot))?\b/gi;
const UNIT_COUNT_RE = /\b\d{1,4}\s*(?:foto|file|pcs|buah|lembar|shot|rb|ribu|jt|juta)\b/gi;

function getClientQuotaTarget() {
  const raw = parseInt(els.clientQuotaInput?.value, 10);
  if (!Number.isFinite(raw) || raw < 1) return 20;
  return Math.min(500, raw);
}

function parseClientFilenameList(rawText) {
  let text = String(rawText || '');

  // Bersihkan URL, tanggal numerik/teks, jam, nomor HP, dan frasa metadata SOP Admin
  text = text
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\b\d{4}[\/\-.]\d{1,2}[\/\-.]\d{1,2}\b/g, ' ')
    .replace(/\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b/g, ' ')
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, ' ')
    .replace(ID_MONTH_RE, ' ')
    .replace(SOP_META_PHRASE_RE, ' ')
    .replace(UNIT_COUNT_RE, ' ')
    .replace(/(?<![a-zA-Z_])\d{8,}(?![a-zA-Z])/g, ' ');

  // Pisahkan per baris dan hapus nomor urut daftar di awal baris (mis. "1. ANG00031" atau "2) 045")
  const lines = text.split(/\r?\n/).map((line) =>
    line.replace(/^\s*\d{1,3}\s*[.)\-:]\s+(?=\S)/, '').trim()
  );

  const items = [];
  const seen = new Set();

  for (const line of lines) {
    if (!line) continue;
    const rawTokens = line.split(/[,;\t\s]+/);
    for (let tok of rawTokens) {
      tok = tok.trim().replace(/^[("'*•·#\-–—]+|[)"'.,:;!?]+$/g, '');
      if (!tok) continue;

      const base = tok.split(/[\\/]/).pop().trim();
      if (!base) continue;

      // Abaikan kode bulan/tahun tunggal atau simbol tanpa digit
      if (!/\d/.test(base)) continue;

      // 1) Nama file lengkap berekstensi (mis. ANG00031.JPG / IMG_0104.ARW)
      if (IMAGE_OR_RAW_EXT_RE.test(base)) {
        const key = `full:${base.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({ kind: 'full', raw: base, low: base.toLowerCase() });
        }
        continue;
      }

      // 2) Nomor urut alfanumerik kamera (mis. ANG00031, IMG_0123, DSC-0458, DSCF1234)
      if (/^[a-zA-Z][a-zA-Z0-9_-]{1,}\d$/.test(base) || /^[a-zA-Z]{2,}\d{2,}$/.test(base)) {
        const key = `stem:${base.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({ kind: 'stem', raw: base, low: base.toLowerCase() });
        }
        continue;
      }

      // 3) Angka pendek di akhir nama file (mis. 31, 45, 0120) — lewati tahun berdiri sendiri (1900–2099)
      if (/^\d{1,6}$/.test(base)) {
        if (base.length === 4 && /^(19|20)\d{2}$/.test(base)) continue;
        const numVal = String(parseInt(base, 10));
        if (!numVal || numVal === 'NaN') continue;
        const key = `num:${numVal}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({ kind: 'num', raw: base, low: numVal });
        }
      }
    }
  }

  return items;
}

function matchClientItemsToResults(items, pairRaw = true) {
  const wantedFull = new Set();
  const wantedStem = new Set();
  const wantedNums = new Set();

  for (const it of items) {
    if (it.kind === 'full') {
      wantedFull.add(it.low);
      if (pairRaw) {
        const dot = it.low.lastIndexOf('.');
        if (dot > 0) wantedStem.add(it.low.slice(0, dot));
      }
    } else if (it.kind === 'stem') {
      wantedStem.add(it.low);
    } else if (it.kind === 'num') {
      wantedNums.add(it.low);
    }
  }

  const matchedIds = new Set();
  const matchedFull = new Set();
  const matchedStem = new Set();
  const matchedNum = new Set();

  for (const r of state.results) {
    const full = String(r.name || '').toLowerCase();
    const dot = full.lastIndexOf('.');
    const stem = dot > 0 ? full.slice(0, dot) : full;
    const numMatch = stem.match(/(\d+)$/);
    const trailingNum = numMatch ? String(parseInt(numMatch[1], 10)) : null;

    const hitFull = wantedFull.has(full);
    const hitStem = wantedStem.has(stem);
    const hitNum = trailingNum !== null && wantedNums.has(trailingNum);

    if (hitFull || hitStem || hitNum) {
      matchedIds.add(r.photoId);
      if (hitFull) matchedFull.add(full);
      if (hitStem) matchedStem.add(stem);
      if (hitNum) matchedNum.add(trailingNum);
    }
  }

  const missing = [];
  for (const it of items) {
    if (it.kind === 'full') {
      const dot = it.low.lastIndexOf('.');
      const stem = dot > 0 ? it.low.slice(0, dot) : it.low;
      if (!matchedFull.has(it.low) && !(pairRaw && matchedStem.has(stem))) missing.push(it.raw);
    } else if (it.kind === 'stem') {
      if (!matchedStem.has(it.low)) missing.push(it.raw);
    } else if (it.kind === 'num') {
      if (!matchedNum.has(it.low)) missing.push(it.raw);
    }
  }

  return { matchedIds, missing };
}

function updateClientQuotaBadge(matchedCount = null) {
  const badge = els.clientQuotaBadge;
  if (!badge) return;
  const quota = getClientQuotaTarget();

  let count = matchedCount;
  if (count === null) {
    const raw = String(els.clientListInput?.value || '').trim();
    if (!raw) {
      count = getPickedResults().length;
    } else {
      const items = parseClientFilenameList(raw);
      const pairRaw = els.chkPairRaw ? els.chkPairRaw.checked : true;
      count = matchClientItemsToResults(items, pairRaw).matchedIds.size;
    }
  }

  const addon = Math.max(0, count - quota);
  badge.classList.remove('is-addon', 'is-empty');
  if (count === 0) {
    badge.classList.add('is-empty');
    badge.textContent = isEnUi() ? `Selected: 0 / ${quota} Package Photos` : `Terpilih: 0 / ${quota} Foto Paket`;
  } else if (addon > 0) {
    badge.classList.add('is-addon');
    badge.textContent = isEnUi() ? `Selected: ${count} / ${quota} Package Photos (+${addon} Add-on)` : `Terpilih: ${count} / ${quota} Foto Paket (+${addon} Add-on)`;
  } else {
    badge.textContent = isEnUi() ? `Selected: ${count} / ${quota} Package Photos` : `Terpilih: ${count} / ${quota} Foto Paket`;
  }

  document.querySelectorAll('.quota-chip[data-quota]').forEach((chip) => {
    chip.classList.toggle('is-active', parseInt(chip.dataset.quota, 10) === quota);
  });
}

async function applyClientFilenameList() {
  const items = parseClientFilenameList(els.clientListInput.value);
  if (!items.length) {
    showToast('Tempel minimal 1 nama file atau nomor urut foto dari daftar klien.');
    return;
  }

  const pairRaw = els.chkPairRaw.checked;
  const focusOnly = els.chkFocusOnly.checked;
  const quota = getClientQuotaTarget();
  const { matchedIds, missing } = matchClientItemsToResults(items, pairRaw);

  for (const r of state.results) {
    if (matchedIds.has(r.photoId)) r.userStatus = 'picked';
    else if (focusOnly) r.userStatus = 'rejected';
  }

  await savePhotoResultsBatch(state.sessionId, state.results);
  updateClientQuotaBadge(matchedIds.size);

  const addon = Math.max(0, matchedIds.size - quota);
  const quotaNote = addon > 0
    ? ` <span style="color:#fcd34d;font-weight:700">(+${addon} Add-on di atas kuota ${quota})</span>`
    : ` (Kuota paket: ${matchedIds.size} / ${quota})`;

  els.clientMatchReport.classList.remove('hidden');
  els.clientMatchReport.innerHTML = `
    <div><strong>${matchedIds.size} file cocok</strong> ditandai sebagai <em>Terpilih</em> dari ${items.length} entri di daftar klien.${quotaNote}</div>
    ${missing.length ? `<div class="match-missing">Tidak ditemukan di folder (${missing.length}): ${escapeHtml(missing.slice(0, 12).join(', '))}${missing.length > 12 ? ', ...' : ''}</div>` : ''}
  `;

  state.activeFilter = 'picked';
  applyFilter();
  const suffixAddon = addon > 0 ? ` (+${addon} Add-on)` : '';
  showToast(L(`${matchedIds.size} foto terpilih${suffixAddon} siap diekspor ke '${els.exportStageSelect?.value || 'Foto_Terpilih'}'.`, `${matchedIds.size} picked photo(s)${suffixAddon} ready to export to '${els.exportStageSelect?.value || 'Foto_Terpilih'}'.`));
}

async function triggerPickFolder(relinkOnly = false) {
  state.isRelinking = Boolean(relinkOnly);
  if (caps.hasDirectoryPicker) {
    try {
      const scan = await openFolderChromium((count, name) => {
        openLoadingSplash({ cancellable: false });
        els.loadingText.textContent = relinkOnly
          ? `Menghubungkan ulang folder asli... (${count} file)`
          : `Memindai folder foto... (${count} file ditemukan)`;
        els.loadingPct.textContent = '';
        els.loadingEta.textContent = '';
        els.loadingSub.textContent = name;
      });
      if (relinkOnly) {
        closeLoadingSplashSmooth();
        relinkEntriesToSession(scan);
      } else {
        await startCullingSession(scan);
      }
    } catch (err) {
      state.isRelinking = false;
      closeLoadingSplashSmooth();
      if (err?.name !== 'AbortError') {
        showToast(err?.message || L('Gagal membuka folder foto.', 'Failed to open photo folder.'));
      }
    }
  } else {
    els.fallbackInput.value = '';
    els.fallbackInput.click();
  }
}

// ============================================================================
// Event Listeners
// ============================================================================
els.btnPickFolder.addEventListener('click', () => triggerPickFolder(false));
els.btnPickFolderEmpty.addEventListener('click', () => triggerPickFolder(false));
if (els.btnRelinkFolder) {
  els.btnRelinkFolder.addEventListener('click', () => triggerPickFolder(true));
}
els.selResumeTtl?.addEventListener('change', (e) => {
  const hrs = setResumeTtlHours(e.target.value);
  const rem = getResumeRemainingMs();
  if (rem !== null && rem <= 0) {
    expireAndResetToDefault(state.sessionId, true);
  } else {
    updateCountsAndTabs();
    showToast(`Batas simpan sesi lokal diatur ke ${hrs} jam.`);
  }
});
els.btnDismissResume?.addEventListener('click', () => {
  expireAndResetToDefault(state.sessionId, false);
  showToast('Sesi lokal ditutup. Kembali ke tampilan awal.');
});
els.fallbackInput.addEventListener('change', async (ev) => {
  const files = ev.target.files;
  if (!files || !files.length) {
    state.isRelinking = false;
    return;
  }
  const scan = parseFallbackFileList(files);
  if (state.isRelinking) {
    relinkEntriesToSession(scan);
  } else {
    await annotateBinaryDuplicates(scan.entries);
    await startCullingSession(scan);
  }
});
if (els.styleFilterSelect) {
  els.styleFilterSelect.addEventListener('change', () => {
    state.styleFilter = els.styleFilterSelect.value || 'all';
    applyFilter();
  });
}

els.btnCancelScan.addEventListener('click', () => {
  if (state.pool) state.pool.abort();
  closeLoadingSplashSmooth();
});

els.filterTabs.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.tab-btn');
  if (!btn) return;
  state.activeFilter = btn.dataset.filter;
  applyFilter();
});

// Live Sensitivity Controls (0ms Re-Filter)
els.btnToggleSens.addEventListener('click', () => {
  const open = els.sensitivityPanel.classList.toggle('hidden');
  els.btnToggleSens.classList.toggle('active-toggle', !open);
});

function syncSensitivityUiFromState() {
  els.rngMinSharp.value = String(state.sensitivity.minSharp);
  els.rngMinBright.value = String(state.sensitivity.minBright);
  els.rngMaxBright.value = String(state.sensitivity.maxBright);
  els.chkRequireEyes.checked = Boolean(state.sensitivity.requireEyes);
  els.valMinSharp.textContent = String(state.sensitivity.minSharp);
  els.valMinBright.textContent = String(state.sensitivity.minBright);
  els.valMaxBright.textContent = String(state.sensitivity.maxBright);
}

function onSensitivityChange() {
  state.sensitivity.minSharp = Number(els.rngMinSharp.value);
  state.sensitivity.minBright = Math.min(Number(els.rngMinBright.value), Number(els.rngMaxBright.value) - 10);
  state.sensitivity.maxBright = Math.max(Number(els.rngMaxBright.value), state.sensitivity.minBright + 10);
  state.sensitivity.requireEyes = els.chkRequireEyes.checked;
  syncSensitivityUiFromState();
  els.sensitivityPanel.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('active-toggle'));
  if (state.results.length) applyFilter();
}

[els.rngMinSharp, els.rngMinBright, els.rngMaxBright, els.chkRequireEyes].forEach((el) => {
  el.addEventListener('input', onSensitivityChange);
});

els.sensitivityPanel.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.preset;
    if (!PRESETS[key]) return;
    state.sensitivity = { ...PRESETS[key] };
    syncSensitivityUiFromState();
    els.sensitivityPanel.querySelectorAll('[data-preset]').forEach((b) => {
      b.classList.toggle('active-toggle', b === btn);
    });
    if (state.results.length) applyFilter();
  });
});

// Batch Actions
els.btnPickAllAi.addEventListener('click', async () => {
  const targets = state.results.filter((r) => evaluateAiDecision(r).pass && r.userStatus !== 'picked');
  if (!targets.length) {
    showToast('Semua foto yang lolos AI sudah terpilih.');
    return;
  }
  for (const item of targets) item.userStatus = 'picked';
  await savePhotoResultsBatch(state.sessionId, targets);
  applyFilter();
  showToast(L(`${targets.length} foto Lolos AI ditambahkan ke Terpilih / Final.`, `${targets.length} AI-passed photo(s) added to Picked / Final.`));
});

els.btnCopyFilenames.addEventListener('click', async () => {
  const picked = getPickedResults();
  if (!picked.length) return;
  const text = picked.map((r) => r.name).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${picked.length} nama file disalin ke clipboard.`);
  } catch (_) {
    showToast(L('Gagal menyalin otomatis. Gunakan Daftar Klien untuk cek manual.', 'Auto-copy failed. Use Client List to check manually.'));
  }
});

// Scroll & Resize Listeners
els.workspace.addEventListener('scroll', () => {
  if (state.results.length) renderVirtualGrid();
}, { passive: true });
window.addEventListener('scroll', () => {
  if (window.innerWidth <= 768 && state.results.length) renderVirtualGrid();
}, { passive: true });
new ResizeObserver(() => {
  if (state.results.length) renderVirtualGrid();
}).observe(els.workspace);

// Card Actions
els.vgridWindow.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-act]');
  if (btn) {
    const act = btn.dataset.act;
    const id = btn.dataset.id;
    if (act === 'pick') setPhotoUserStatus(id, 'picked');
    else if (act === 'reject') setPhotoUserStatus(id, 'rejected');
    else if (act === 'toggle-check') {
      ev.stopPropagation();
      if (state.checkedIds.has(id)) {
        state.checkedIds.delete(id);
      } else {
        if (state.checkedIds.size >= 4) {
          showToast('Maksimal 4 foto yang dapat dicentang untuk Bandingkan.');
          return;
        }
        state.checkedIds.add(id);
      }
      renderVirtualGrid();
      updateCountsAndTabs();
    } else if (act === 'select-zoom') {
      state.selectedId = id;
      renderVirtualGrid();
      openFaceZoomModal(id);
    }
    return;
  }
  const card = ev.target.closest('.photo-card');
  if (card) {
    state.selectedId = card.dataset.id;
    renderVirtualGrid();
  }
});

// Modal Zoom Actions
els.btnFaceZoom.addEventListener('click', () => openFaceZoomModal());
els.zoomPrevBtn.addEventListener('click', () => selectRelative(-1));
els.zoomNextBtn.addEventListener('click', () => selectRelative(1));
els.zoomToggleScale.addEventListener('click', () => {
  if (zState.scale > 1.05) resetZoomToFit(true);
  else focusZoomOnFace(state.resultMap.get(state.selectedId), true);
});
const AUTO_ADVANCE_KEY = 'SL_SORTIR_AUTO_ADVANCE';
let _autoAdvanceTimer = null;

function getAutoAdvanceEnabled() {
  try {
    const raw = localStorage.getItem(AUTO_ADVANCE_KEY);
    if (raw === null) return true; // default aktif pada mode Loupe & Fokus Wajah
    return raw === '1' || raw === 'true';
  } catch (_) {
    return true;
  }
}

function syncAutoAdvanceButtons() {
  const enabled = getAutoAdvanceEnabled();
  const titleTxt = L(
    'Otomatis lanjut ke foto berikutnya setelah menekan P atau X',
    'Automatically advance to the next photo after pressing P or X'
  );
  [els.loupeAutoAdvanceBtn, els.zoomAutoAdvanceBtn].forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle('is-active', enabled);
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.title = titleTxt;
  });
}

function toggleAutoAdvance() {
  const next = !getAutoAdvanceEnabled();
  try {
    localStorage.setItem(AUTO_ADVANCE_KEY, next ? '1' : '0');
  } catch (_) {}
  syncAutoAdvanceButtons();
  showToast(next
    ? L('Auto-Lanjut (P/X) aktif', 'Auto-Advance (P/X) enabled')
    : L('Auto-Lanjut (P/X) nonaktif', 'Auto-Advance (P/X) disabled'));
}

function triggerStatusWithAutoAdvance(photoId, status) {
  if (!photoId) return;
  const inZoom = els.zoomModal && !els.zoomModal.classList.contains('hidden');
  const inLoupe = state.viewMode === 'loupe';
  const prevIdx = state.filtered.findIndex((r) => r.photoId === photoId);
  const flashBtn = status === 'picked'
    ? (inZoom ? els.zoomPickBtn : (inLoupe ? els.loupePickBtn : null))
    : (inZoom ? els.zoomRejectBtn : (inLoupe ? els.loupeRejectBtn : null));

  setPhotoUserStatus(photoId, status);

  if (!(inZoom || inLoupe) || !getAutoAdvanceEnabled()) return;
  if (_autoAdvanceTimer) {
    clearTimeout(_autoAdvanceTimer);
    _autoAdvanceTimer = null;
  }
  if (flashBtn) flashBtn.classList.add('is-advance-flash');

  _autoAdvanceTimer = setTimeout(() => {
    _autoAdvanceTimer = null;
    if (flashBtn) flashBtn.classList.remove('is-advance-flash');
    // Jika foto masih ada di daftar terfilter saat ini, maju 1 foto (berhenti rapi di foto terakhir).
    // Jika foto keluar dari filter (mis. tab 'Belum Diputuskan'), applyFilter() sudah memindahkan seleksi.
    const curIdx = state.filtered.findIndex((r) => r.photoId === photoId);
    if (curIdx >= 0 && curIdx < state.filtered.length - 1) {
      selectRelative(1);
    } else if (curIdx === -1 && prevIdx >= 0 && state.filtered.length > 0) {
      const nextItem = state.filtered[Math.min(prevIdx, state.filtered.length - 1)];
      if (nextItem && nextItem.photoId !== state.selectedId) {
        state.selectedId = nextItem.photoId;
        if (state.viewMode === 'loupe') renderLoupeView();
        else {
          renderVirtualGrid();
          if (els.zoomModal && !els.zoomModal.classList.contains('hidden')) openFaceZoomModal(nextItem.photoId);
        }
      }
    } else if (curIdx === -1 && prevIdx >= 0 && state.filtered.length === 0) {
      return;
    }
  }, 120);
}

if (els.zoomAutoAdvanceBtn) els.zoomAutoAdvanceBtn.addEventListener('click', toggleAutoAdvance);
if (els.loupeAutoAdvanceBtn) els.loupeAutoAdvanceBtn.addEventListener('click', toggleAutoAdvance);
syncAutoAdvanceButtons();
window.addEventListener('smartfg:langchange', syncAutoAdvanceButtons);

els.zoomPickBtn.addEventListener('click', () => {
  if (state.selectedId) triggerStatusWithAutoAdvance(state.selectedId, 'picked');
});
els.zoomRejectBtn.addEventListener('click', () => {
  if (state.selectedId) triggerStatusWithAutoAdvance(state.selectedId, 'rejected');
});
els.zoomCloseBtn.addEventListener('click', closeFaceZoomModal);
if (els.zoomFaceCycleBtn) els.zoomFaceCycleBtn.addEventListener('click', () => cycleZoomFace(1));
if (els.zoomFaceNextBtn) els.zoomFaceNextBtn.addEventListener('click', () => cycleZoomFace(1));
if (els.zoomFacePrevBtn) els.zoomFacePrevBtn.addEventListener('click', () => cycleZoomFace(-1));
window.addEventListener('resize', () => {
  if (!els.zoomModal.classList.contains('hidden') && els.zoomImg.naturalWidth > 0) {
    if (zState.scale > 1.05) focusZoomOnFace(state.resultMap.get(state.selectedId), false, zState.faceIndex);
    else syncZoomCanvasSize();
  }
});

// Compare & Export Actions
els.btnCompare.addEventListener('click', openCompareModal);
els.compareCloseBtn.addEventListener('click', closeCompareModal);
if (els.cmpSyncToggle) {
  els.cmpSyncToggle.addEventListener('click', () => {
    cmpSyncZoom = !cmpSyncZoom;
    els.cmpSyncToggle.textContent = `Sync Zoom: ${cmpSyncZoom ? 'ON' : 'OFF'}`;
    els.cmpSyncToggle.setAttribute('aria-pressed', String(cmpSyncZoom));
    els.cmpSyncToggle.classList.toggle('active-toggle', cmpSyncZoom);
  });
}
if (els.cmpAddSwapBtn) {
  els.cmpAddSwapBtn.addEventListener('click', openComparePickerModal);
}
if (els.cmpPickerCancelBtn) {
  els.cmpPickerCancelBtn.addEventListener('click', () => els.cmpPickerModal.classList.add('hidden'));
}

els.exportStageSelect.addEventListener('change', () => updateCountsAndTabs());
async function handleSendToStudio() {
  if (state.needsRelink || state.entryMap.size === 0) {
    showToast(L('Klik "Pilih Ulang Folder Asli untuk Ekspor" terlebih dahulu.', 'Click "Relink Original Folder to Export" first.'));
    return;
  }
  const picked = getPickedResults();
  if (!picked.length) {
    showToast(L('Belum ada foto berstatus Terpilih untuk dikirim ke Studio Layout.', 'No Picked photos available to send to Studio Layout yet.'));
    return;
  }
  if (!window.SmartLogStudioDB) {
    showToast('Modul penyimpanan Studio belum siap.');
    return;
  }
  showToast(`Menyiapkan ${picked.length} foto untuk Studio Layout...`);
  const items = [];
  for (const r of picked) {
    const entry = state.entryMap.get(r.photoId);
    if (!entry) continue;
    try {
      let blob = null;
      if (typeof entry.getFile === 'function') {
        const rawOrImgFile = await entry.getFile();
        if (entry.isRaw) {
          const extracted = await extractPhotoPreviewAndMeta(rawOrImgFile);
          blob = extracted?.previewBlob || null;
        } else {
          blob = rawOrImgFile;
        }
      }
      if (blob) {
        const rawFaces = getItemFaces(r);
        const faceBoxes = rawFaces
          .filter(fb => fb && Number.isFinite(fb.x) && Number.isFinite(fb.y) && Number.isFinite(fb.w) && Number.isFinite(fb.h))
          .slice(0, 6)
          .map(fb => ({
            x: Math.max(0, Math.min(1, Number(fb.x))),
            y: Math.max(0, Math.min(1, Number(fb.y))),
            w: Math.max(0.01, Math.min(1, Number(fb.w))),
            h: Math.max(0.01, Math.min(1, Number(fb.h)))
          }));
        let primaryFaceBox = null;
        if (faceBoxes.length) {
          primaryFaceBox = faceBoxes.reduce((best, cur) => ((cur.w * cur.h) > (best.w * best.h) ? cur : best), faceBoxes[0]);
        }
        const exifTs = Number(r.timestamp) || Number(entry.lastModified) || 0;
        const _w = Number(r.width || r.naturalWidth || 0);
        const _h = Number(r.height || r.naturalHeight || 0);
        let _ori = 'unknown';
        if (_w > 0 && _h > 0) {
          _ori = _w > _h * 1.05 ? 'landscape' : (_h > _w * 1.05 ? 'portrait' : 'square');
        }
        items.push({
          name: entry.name || 'photo.jpg',
          blob,
          isBestShot: !!r.isBestShot,
          faceBoxes,
          primaryFaceBox,
          exifTs,
          width: _w,
          height: _h,
          orientation: _ori
        });
      }
    } catch (err) {}
  }
  if (!items.length) {
    showToast(L('Gagal membaca file foto terpilih.', 'Failed to read selected photo files.'));
    return;
  }
  await window.SmartLogStudioDB.saveSortirHandoff(state.projectName || '', items);
  window.location.href = '../studio/?from=sortir';
}

els.btnExportMain.addEventListener('click', handleMainExport);
if (els.btnSendToStudio) els.btnSendToStudio.addEventListener('click', handleSendToStudio);

function handleExportDiagJson() {
  if (!state.results.length) return;
  const engineCounts = { mediapipe: 0, 'mediapipe-main': 0, native: 0, ycbcr: 0, none: 0, burstPropagated: 0 };
  const falsePositives = [];
  const falseNegatives = [];
  const pickedBlur = [];
  const rejectedBlur = [];
  const passedBlur = [];
  let userPicked = 0;
  let userRejected = 0;

  for (const r of state.results) {
    if (r.isCorrupt || r.aiCategory === 'corrupt' || r.isDuplicate || r.aiCategory === 'duplicate') continue;
    const em = engineBadgeMeta(r.detectionSource);
    if (engineCounts[em.base] !== undefined) engineCounts[em.base]++;
    else engineCounts.none++;
    if (em.propagated) engineCounts.burstPropagated++;

    const ai = evaluateAiDecision(r);
    const blur = Math.round(Number(r.blurScore) || 0);
    if (ai.pass) passedBlur.push(blur);

    if (r.userStatus === 'picked') {
      userPicked++;
      pickedBlur.push(blur);
      if (!ai.pass) {
        falseNegatives.push({
          name: r.name,
          aiCategory: r.aiCategory,
          reason: ai.label,
          blurScore: blur,
          brightness: Math.round(Number(r.brightness) || 0),
          minEar: (r.earLeft != null && r.earRight != null) ? Number(Math.min(r.earLeft, r.earRight).toFixed(3)) : null,
          detectionSource: r.detectionSource || 'none',
          sceneType: r.sceneType || 'auto'
        });
      }
    } else if (r.userStatus === 'rejected') {
      userRejected++;
      rejectedBlur.push(blur);
      if (ai.pass) {
        falsePositives.push({
          name: r.name,
          aiCategory: r.aiCategory,
          reason: ai.label,
          blurScore: blur,
          brightness: Math.round(Number(r.brightness) || 0),
          minEar: (r.earLeft != null && r.earRight != null) ? Number(Math.min(r.earLeft, r.earRight).toFixed(3)) : null,
          detectionSource: r.detectionSource || 'none',
          sceneType: r.sceneType || 'auto'
        });
      }
    }
  }

  const avg = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
  const minVal = (arr) => arr.length ? Math.min(...arr) : null;
  const curBlurThresh = Number(els.rngBlur?.value || state.settings?.blurThreshold || 0);
  const suggestions = [];

  const fnBlur = falseNegatives.filter((x) => x.aiCategory === 'blurry').map((x) => x.blurScore);
  if (fnBlur.length >= 2 && curBlurThresh > 0) {
    const rec = Math.max(10, Math.round(avg(fnBlur) * 0.92));
    suggestions.push(`Anda memilih ${fnBlur.length} foto yang ditandai buram oleh AI (rata-rata ketajaman ${avg(fnBlur)}). Pertimbangkan menurunkan ambang batas tajam ke sekitar ${rec}.`);
  }
  const fpBlur = falsePositives.map((x) => x.blurScore);
  if (fpBlur.length >= 2 && avg(fpBlur) !== null && curBlurThresh > 0 && avg(fpBlur) <= curBlurThresh * 1.25) {
    const rec = Math.round(avg(fpBlur) * 1.15);
    suggestions.push(`Anda menolak ${fpBlur.length} foto yang lolos AI (rata-rata ketajaman ${avg(fpBlur)}). Pertimbangkan menaikkan ambang batas tajam ke sekitar ${rec}.`);
  }
  if (engineCounts.ycbcr > 0) {
    suggestions.push(`${engineCounts.ycbcr} foto menggunakan fallback offline Integral Image (OFF). Jalankan ulang saat online untuk akurasi MediaPipe penuh jika diperlukan.`);
  }
  if (!suggestions.length) {
    suggestions.push('Belum ada pola deviasi signifikan antara keputusan AI dan kurasi manual Anda pada sesi ini.');
  }

  const report = {
    schema: 'smartlog-sortir-calibration-v1',
    generatedAt: new Date().toISOString(),
    projectName: state.projectName || 'Sesi Sortir',
    totalEvaluated: state.results.length,
    summary: {
      userPicked,
      userRejected,
      falsePositivesCount: falsePositives.length,
      falseNegativesCount: falseNegatives.length,
      avgBlurPassed: avg(passedBlur),
      avgBlurPicked: avg(pickedBlur),
      minBlurPicked: minVal(pickedBlur),
      avgBlurRejected: avg(rejectedBlur)
    },
    currentThresholds: {
      blurThreshold: curBlurThresh || null
    },
    engineCounts,
    adaptiveSuggestions: suggestions,
    overrides: {
      falsePositives: falsePositives.slice(0, 100),
      falseNegatives: falseNegatives.slice(0, 100)
    }
  };

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = String(state.projectName || 'Sortir').replace(/[^a-zA-Z0-9_-]+/g, '_');
  a.href = url;
  a.download = `${safeName}_Kalibrasi_Sortir.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (typeof showToast === 'function') showToast('Laporan kalibrasi JSON berhasil diunduh.', 'ok');
}

els.btnExportXmp.addEventListener('click', handleExportXmp);
function handleAutoCalibrate() {
  const valid = state.results.filter((r) => !r.isCorrupt && r.aiCategory !== 'corrupt' && !r.isDuplicate && r.aiCategory !== 'duplicate' && Number(r.blurScore) > 0);
  if (valid.length < 3) {
    showToast(L('Minimal butuh 3 foto teranalisis untuk Auto-Adjust.', 'At least 3 analyzed photos are needed for Auto-Adjust.'), 'warn');
    return;
  }

  const sharpVals = valid.map((r) => Number(r.blurScore) || 0).sort((a, b) => a - b);
  const brightVals = valid
    .filter((r) => !r.exposureProtected)
    .map((r) => Number(r.skinP75 != null ? r.skinP75 : r.brightness) || 128)
    .sort((a, b) => a - b);
  const pickQ = (arr, q) => arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * q))] : null;

  // Baseline sesi: ambil persentil ke-32 ketajaman agar foto terbaik acara malam/indoor tetap lolos
  let nextSharp = Math.round((pickQ(sharpVals, 0.32) || 360));
  const picked = valid.filter((r) => r.userStatus === 'picked').map((r) => Number(r.blurScore) || 0);
  const rejected = valid.filter((r) => r.userStatus === 'rejected').map((r) => Number(r.blurScore) || 0);
  const manualCount = picked.length + rejected.length;

  if (manualCount >= 3) {
    const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
    if (picked.length >= 2) {
      const pFloor = Math.round(Math.min(...picked) * 0.92);
      nextSharp = Math.round(nextSharp * 0.45 + pFloor * 0.55);
    }
    if (rejected.length >= 2) {
      const rAvg = Math.round(avg(rejected));
      if (rAvg > nextSharp && rAvg <= nextSharp * 1.45) {
        nextSharp = Math.round(nextSharp * 0.5 + (rAvg * 1.08) * 0.5);
      }
    }
  }

  nextSharp = Math.max(50, Math.min(2000, Math.round(nextSharp / 10) * 10));
  const nextMinBright = brightVals.length >= 3
    ? Math.max(20, Math.min(110, Math.round((pickQ(brightVals, 0.12) || 55) / 5) * 5))
    : state.sensitivity.minBright;
  const nextMaxBright = brightVals.length >= 3
    ? Math.max(175, Math.min(245, Math.round((pickQ(brightVals, 0.94) || 220) / 5) * 5))
    : state.sensitivity.maxBright;

  state.sensitivity.minSharp = nextSharp;
  state.sensitivity.minBright = Math.min(nextMinBright, nextMaxBright - 20);
  state.sensitivity.maxBright = Math.max(nextMaxBright, state.sensitivity.minBright + 20);
  syncSensitivityUiFromState();
  els.sensitivityPanel.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('active-toggle'));
  if (state.results.length) applyFilter();

  const srcNote = manualCount >= 3
    ? L(`${valid.length} foto & ${manualCount} pilihan manual`, `${valid.length} photos & ${manualCount} manual picks`)
    : L(`${valid.length} foto sesi ini`, `${valid.length} session photos`);
  showToast(L(`Auto-Adjust selesai: Tajam ≥ ${state.sensitivity.minSharp}, Cahaya ${state.sensitivity.minBright}–${state.sensitivity.maxBright} (${srcNote}).`, `Auto-Adjust done: Sharp ≥ ${state.sensitivity.minSharp}, Light ${state.sensitivity.minBright}–${state.sensitivity.maxBright} (${srcNote}).`), 'ok');
}

if (els.btnAutoCalibrate) els.btnAutoCalibrate.addEventListener('click', handleAutoCalibrate);
if (els.btnExportDiag) els.btnExportDiag.addEventListener('click', handleExportDiagJson);
els.btnLogSheets.addEventListener('click', () => syncSessionLogToSheets(true));

els.fbCloseBtn.addEventListener('click', () => els.fallbackExportModal.classList.add('hidden'));
els.fbBtnZip.addEventListener('click', async () => {
  els.fallbackExportModal.classList.add('hidden');
  const entries = getPickedResults().map((r) => state.entryMap.get(r.photoId)).filter(Boolean);
  const tf = els.exportStageSelect?.value || 'Foto_Terpilih';
  state.isExporting = true;
  updateBeforeUnloadGuard();
  openLoadingSplash({ cancellable: false });
  els.loadingText.textContent = `Mengemas ${entries.length} foto ke arsip ZIP...`;
  els.loadingPct.textContent = '0%';
  els.loadingEta.textContent = '';
  try {
    const res = await exportSelectedAsZip(
      entries,
      `${state.projectName || 'Sortir'}_${tf}.zip`,
      (done, total, name, meta) => {
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        els.loadingProgFill.style.width = `${pct}%`;
        els.loadingPct.textContent = `${pct}%`;
        if (meta && meta.partCount > 1) {
          els.loadingText.textContent = isEnUi() ? `Packing ZIP Part ${meta.partIndex}/${meta.partCount} (${done} / ${total} photos)...` : `Mengemas ZIP Bagian ${meta.partIndex}/${meta.partCount} (${done} / ${total} foto)...`;
          els.loadingSub.textContent = `${meta.partFilename} — ${name}`;
        } else {
          els.loadingText.textContent = isEnUi() ? `Packing ${done} / ${total} photos into ZIP...` : `Mengemas ${done} / ${total} foto ke arsip ZIP...`;
          els.loadingSub.textContent = name;
        }
      },
      tf
    );
    if (res && res.partCount > 1) {
      showToast(L(`Paket Foto selesai diunduh dalam ${res.partCount} bagian (${res.total} file).`, `Photo bundle downloaded in ${res.partCount} part(s) (${res.total} files).`));
    } else {
      showToast(L('Paket Foto (ZIP) berhasil diunduh.', 'Photo bundle (ZIP) downloaded.'));
    }
  } finally {
    state.isExporting = false;
    updateBeforeUnloadGuard();
    closeLoadingSplashSmooth();
  }
});
els.fbBtnBat.addEventListener('click', () => {
  const entries = getPickedResults().map((r) => state.entryMap.get(r.photoId)).filter(Boolean);
  downloadOrganizerScript(entries, 'windows', els.exportStageSelect?.value || 'Foto_Terpilih');
  showToast('Skrip Windows (.bat) diunduh.');
});
els.fbBtnMac.addEventListener('click', () => {
  const entries = getPickedResults().map((r) => state.entryMap.get(r.photoId)).filter(Boolean);
  downloadOrganizerScript(entries, 'mac', els.exportStageSelect?.value || 'Foto_Terpilih');
  showToast('Skrip macOS (.command) diunduh.');
});
els.fbBtnXmp.addEventListener('click', () => {
  els.fallbackExportModal.classList.add('hidden');
  handleExportXmp();
});

els.btnClientList.addEventListener('click', () => {
  els.clientMatchReport.classList.add('hidden');
  els.clientListModal.classList.remove('hidden');
  updateClientQuotaBadge();
  els.clientListInput.focus();
});
if (els.clientListInput) {
  els.clientListInput.addEventListener('input', () => updateClientQuotaBadge());
}
if (els.clientQuotaInput) {
  els.clientQuotaInput.addEventListener('input', () => updateClientQuotaBadge());
}
if (els.chkPairRaw) {
  els.chkPairRaw.addEventListener('change', () => updateClientQuotaBadge());
}
document.querySelectorAll('.quota-chip[data-quota]').forEach((chip) => {
  chip.addEventListener('click', () => {
    if (els.clientQuotaInput) els.clientQuotaInput.value = chip.dataset.quota;
    updateClientQuotaBadge();
  });
});
els.btnClientListClose.addEventListener('click', () => els.clientListModal.classList.add('hidden'));
els.btnApplyClientList.addEventListener('click', applyClientFilenameList);

// v5.8.0: Jembatan 1-klik impor pilihan klien dari Portal SOP (sessionStorage: sl_sortir_client_picks)
(function importPendingClientPicksBridge() {
  try {
    const raw = sessionStorage.getItem('sl_sortir_client_picks');
    if (!raw) return;
    const payload = JSON.parse(raw);
    sessionStorage.removeItem('sl_sortir_client_picks');
    const picks = Array.isArray(payload?.picks) ? payload.picks.map((x) => String(x || '').trim()).filter(Boolean) : [];
    if (!picks.length) return;
    if (els.clientListInput) els.clientListInput.value = picks.join('\n');
    if (els.clientQuotaInput && Number(payload.quota) > 0) {
      els.clientQuotaInput.value = String(Math.round(Number(payload.quota)));
    }
    if (els.clientMatchReport) els.clientMatchReport.classList.add('hidden');
    if (els.clientListModal) els.clientListModal.classList.remove('hidden');
    updateClientQuotaBadge();
    const projTxt = payload.project ? ` (${payload.project})` : '';
    showToast(L(
      `${picks.length} pilihan foto klien${projTxt} dimuat. Pilih folder foto lokal lalu klik Terapkan.`,
      `${picks.length} client picks${projTxt} loaded. Select your local photo folder then click Apply.`
    ));
  } catch (_) {}
})();

// Keyboard Shortcuts (Desktop)
document.addEventListener('keydown', (ev) => {
  if (ev.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName)) return;
  if (!state.results.length) return;

  if (ev.key === 'Escape') {
    if (els.cmpPickerModal && !els.cmpPickerModal.classList.contains('hidden')) {
      els.cmpPickerModal.classList.add('hidden');
      return;
    }
    closeFaceZoomModal();
    closeCompareModal();
    els.fallbackExportModal.classList.add('hidden');
    els.clientListModal.classList.add('hidden');
    return;
  }

  if (ev.key === 'ArrowRight') {
    ev.preventDefault();
    selectRelative(1);
  } else if (ev.key === 'ArrowLeft') {
    ev.preventDefault();
    selectRelative(-1);
  } else if (ev.key === 'p' || ev.key === 'P' || ev.key === '1') {
    ev.preventDefault();
    if (state.selectedId) triggerStatusWithAutoAdvance(state.selectedId, 'picked');
  } else if (ev.key === 'x' || ev.key === 'X' || ev.key === '0') {
    ev.preventDefault();
    if (state.selectedId) triggerStatusWithAutoAdvance(state.selectedId, 'rejected');
  } else if (ev.key === 'Tab' && !els.zoomModal.classList.contains('hidden')) {
    ev.preventDefault();
    cycleZoomFace(ev.shiftKey ? -1 : 1);
  } else if (ev.key === 'u' || ev.key === 'U') {
    ev.preventDefault();
    if (state.selectedId) setPhotoUserStatus(state.selectedId, 'auto');
  } else if (ev.code === 'Space' || ev.key === 'z' || ev.key === 'Z') {
    ev.preventDefault();
    if (els.zoomModal.classList.contains('hidden')) openFaceZoomModal();
    else closeFaceZoomModal();
  } else if (ev.key === 'c' || ev.key === 'C') {
    ev.preventDefault();
    if (els.compareModal.classList.contains('hidden')) openCompareModal();
    else closeCompareModal();
  }
});

// ============================================================================
// Mode Tampilan Grid | Loupe (Photo Mechanic Style + Filmstrip)
// ============================================================================
let loupeRenderSeq = 0;

function isEnUi() {
  return document.documentElement.lang === 'en';
}
function showSortirConfirm(title, body, okLabel, cancelLabel) {
  return new Promise((resolve) => {
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,6,12,.72);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;';
    const box = document.createElement('div');
    box.style.cssText = 'width:min(440px,100%);background:#181924;border:1px solid rgba(148,163,184,.25);border-radius:16px;padding:20px;color:#e5e7eb;box-shadow:0 24px 60px rgba(0,0,0,.55);font-family:inherit;';
    const h = document.createElement('h3');
    h.style.cssText = 'margin:0 0 8px;font-size:16px;font-weight:700;color:#fff;';
    h.textContent = title;
    const p = document.createElement('p');
    p.style.cssText = 'margin:0 0 18px;font-size:13px;line-height:1.5;color:#cbd5e1;white-space:pre-line;';
    p.textContent = body;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;justify-content:flex-end;gap:10px;';
    const btnC = document.createElement('button');
    btnC.type = 'button';
    btnC.textContent = cancelLabel || L('Batal', 'Cancel');
    btnC.style.cssText = 'padding:8px 14px;border-radius:10px;border:1px solid rgba(148,163,184,.3);background:#252736;color:#e5e7eb;font-size:13px;cursor:pointer;';
    const btnO = document.createElement('button');
    btnO.type = 'button';
    btnO.textContent = okLabel || L('Lanjutkan', 'Continue');
    btnO.style.cssText = 'padding:8px 16px;border-radius:10px;border:none;background:#7c3aed;color:#fff;font-size:13px;font-weight:600;cursor:pointer;';
    const done = (v) => { try { ov.remove(); } catch (_) {} resolve(v); };
    btnC.onclick = () => done(false);
    btnO.onclick = () => done(true);
    ov.onclick = (e) => { if (e.target === ov) done(false); };
    row.appendChild(btnC);
    row.appendChild(btnO);
    box.appendChild(h);
    box.appendChild(p);
    box.appendChild(row);
    ov.appendChild(box);
    document.body.appendChild(ov);
    btnO.focus();
  });
}

function L(idTxt, enTxt) {
  return isEnUi() ? enTxt : idTxt;
}
window.addEventListener('smartfg:langchange', () => {
  try {
    if (typeof updateCountsAndTabs === 'function') updateCountsAndTabs();
    if (typeof updateClientQuotaBadge === 'function') updateClientQuotaBadge();
    if (state.results && state.results.length && typeof renderVirtualGrid === 'function') renderVirtualGrid();
    if (typeof checkAiOfflineCacheStatus === 'function') checkAiOfflineCacheStatus();
    if (state.viewMode === 'loupe' && typeof renderLoupeView === 'function') renderLoupeView();
    if (els.zoomModal && !els.zoomModal.classList.contains('hidden')) {
      const it = state.resultMap.get(state.selectedId);
      if (it && typeof updateZoomFocusOverlay === 'function') updateZoomFocusOverlay(it, zState.faceIndex);
    }
  } catch (_) {}
});

function isReducedMotionPreferred() {
  try {
    if (document.documentElement.getAttribute('data-anim') === 'none') return true;
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
}

function setViewMode(mode) {
  const next = mode === 'loupe' ? 'loupe' : 'grid';
  state.viewMode = next;
  if (els.viewModeSwitch) els.viewModeSwitch.setAttribute('data-mode', next);
  if (els.btnViewGrid) {
    els.btnViewGrid.classList.toggle('is-active', next === 'grid');
    els.btnViewGrid.setAttribute('aria-selected', next === 'grid' ? 'true' : 'false');
  }
  if (els.btnViewLoupe) {
    els.btnViewLoupe.classList.toggle('is-active', next === 'loupe');
    els.btnViewLoupe.setAttribute('aria-selected', next === 'loupe' ? 'true' : 'false');
  }
  applyFilter();
}

function updateLoupeFocusOverlay(item) {
  if (!els.loupeFocusBox) return;
  if (!item) {
    els.loupeFocusBox.classList.add('hidden');
    return;
  }
  const { sceneType, targets } = getZoomTargets(item);
  const box = targets && targets.length ? (targets.find((t) => !t.isGroupFit) || targets[0]) : null;
  if (!box) {
    els.loupeFocusBox.classList.add('hidden');
    return;
  }
  els.loupeFocusBox.style.left = `${(box.x * 100).toFixed(3)}%`;
  els.loupeFocusBox.style.top = `${(box.y * 100).toFixed(3)}%`;
  els.loupeFocusBox.style.width = `${(box.w * 100).toFixed(3)}%`;
  els.loupeFocusBox.style.height = `${(box.h * 100).toFixed(3)}%`;
  els.loupeFocusBox.classList.remove('hidden', 'is-sharp', 'is-warn', 'is-alert');

  const faceSharp = box.sharpness != null ? Number(box.sharpness) : Number(item.blurScore || 0);
  const minSharp = Number(state?.sensitivity?.minSharp || 220);
  const isUncertain = Boolean(box.eyeUncertain) && !box.isHotspot && !box.isGroupFit && sceneType !== 'object';
  const isClosed = !isUncertain && Boolean(box.eyesClosed) && !box.isHotspot && sceneType !== 'object';
  const isBlurry = faceSharp < (sceneType === 'group' ? Math.round(minSharp * 0.78) : (sceneType === 'object' ? Math.round(minSharp * 0.80) : minSharp));

  if (isClosed) els.loupeFocusBox.classList.add('is-alert');
  else if (isUncertain || isBlurry) els.loupeFocusBox.classList.add('is-warn');
  else els.loupeFocusBox.classList.add('is-sharp');

  let dotEl = els.loupeFocusBox.querySelector('.eye-center-dot');
  if (!box.isHotspot && !box.isGroupFit && sceneType !== 'object' && Number.isFinite(box.eyeCenterX) && Number.isFinite(box.eyeCenterY) && box.w > 0 && box.h > 0) {
    if (!dotEl) {
      dotEl = document.createElement('span');
      dotEl.className = 'eye-center-dot';
      els.loupeFocusBox.appendChild(dotEl);
    }
    const rx = Math.max(5, Math.min(95, ((box.eyeCenterX - box.x) / box.w) * 100));
    const ry = Math.max(5, Math.min(95, ((box.eyeCenterY - box.y) / box.h) * 100));
    dotEl.style.left = `${rx.toFixed(2)}%`;
    dotEl.style.top = `${ry.toFixed(2)}%`;
    dotEl.classList.remove('hidden');
  } else if (dotEl) {
    dotEl.classList.add('hidden');
  }

  if (els.loupeFocusTag) {
    const lbl = isUncertain
      ? L('Wajah Jauh (Cek Manual)', 'Distant Face (Manual Check)')
      : (isClosed ? L('Merem', 'Eyes Closed') : (isBlurry ? `Blur (${Math.round(faceSharp)})` : L(`Tajam (${Math.round(faceSharp)})`, `Sharp (${Math.round(faceSharp)})`)));
    els.loupeFocusTag.textContent = box.isHotspot ? L(`Titik Tajam (${Math.round(faceSharp)})`, `Sharp Spot (${Math.round(faceSharp)})`) : lbl;
  }
}

function renderLoupeFilmstrip(activeIdx) {
  const strip = els.loupeFilmstrip;
  if (!strip) return;
  const list = state.filtered;
  if (!list.length) {
    strip.innerHTML = '';
    return;
  }

  const WINDOW_RADIUS = 40;
  const startIdx = Math.max(0, activeIdx - WINDOW_RADIUS);
  const endIdx = Math.min(list.length - 1, activeIdx + WINDOW_RADIUS);
  const frag = document.createDocumentFragment();

  for (let i = startIdx; i <= endIdx; i++) {
    const item = list[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'loupe-film-item';
    btn.dataset.id = item.photoId;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', i === activeIdx ? 'true' : 'false');
    btn.title = item.name || L('Foto', 'Photo');

    if (i === activeIdx) btn.classList.add('is-active');
    if (item.userStatus === 'picked') btn.classList.add('st-picked');
    else if (item.userStatus === 'rejected') btn.classList.add('st-rejected');
    else if (!evaluateAiDecision(item).pass) btn.classList.add('st-warn');

    const cached = thumbCache.get(item.photoId);
    if (cached) {
      const img = document.createElement('img');
      img.src = cached;
      img.alt = item.name || 'Thumb';
      img.loading = 'lazy';
      btn.appendChild(img);
    } else {
      const fb = document.createElement('div');
      fb.className = 'loupe-film-fallback';
      fb.textContent = (item.name || '').slice(-8);
      btn.appendChild(fb);
      buildThumbnailUrl(item.photoId).then((url) => {
        if (!url) return;
        const targetBtn = strip.querySelector(`.loupe-film-item[data-id="${CSS.escape(item.photoId)}"]`);
        if (targetBtn && targetBtn.querySelector('.loupe-film-fallback')) {
          const img = document.createElement('img');
          img.src = url;
          img.alt = item.name || 'Thumb';
          targetBtn.querySelector('.loupe-film-fallback').replaceWith(img);
        }
      }).catch(() => {});
    }

    btn.addEventListener('click', () => {
      state.selectedId = item.photoId;
      renderLoupeView();
    });
    frag.appendChild(btn);
  }

  strip.innerHTML = '';
  strip.appendChild(frag);

  const activeEl = strip.querySelector('.loupe-film-item.is-active');
  if (activeEl && typeof activeEl.scrollIntoView === 'function') {
    activeEl.scrollIntoView({
      behavior: isReducedMotionPreferred() ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest'
    });
  }
}

async function renderLoupeView() {
  if (!els.loupeWorkspace) return;
  const list = state.filtered;
  const seq = ++loupeRenderSeq;

  if (!list.length) {
    if (els.loupeFilename) els.loupeFilename.textContent = L('Tidak ada foto pada filter ini', 'No photos match this filter');
    if (els.loupeIndexPill) els.loupeIndexPill.textContent = '0 / 0';
    if (els.loupeAiBadge) {
      els.loupeAiBadge.textContent = '-';
      els.loupeAiBadge.className = 'loupe-status-pill';
    }
    if (els.loupeUserBadge) {
      els.loupeUserBadge.textContent = '-';
      els.loupeUserBadge.className = 'loupe-status-pill';
    }
    if (els.loupeImg) els.loupeImg.removeAttribute('src');
    if (els.loupeFocusBox) els.loupeFocusBox.classList.add('hidden');
    if (els.loupeFilmstrip) els.loupeFilmstrip.innerHTML = '';
    return;
  }

  let idx = list.findIndex((r) => r.photoId === state.selectedId);
  if (idx < 0) {
    idx = 0;
    state.selectedId = list[0].photoId;
  }
  const item = list[idx];
  const decision = evaluateAiDecision(item);

  if (els.loupeFilename) els.loupeFilename.textContent = item.name || '-';
  if (els.loupeIndexPill) els.loupeIndexPill.textContent = `${idx + 1} / ${list.length}`;

  if (els.loupeAiBadge) {
    const scoreTxt = item.blurScore != null ? ` · Tajam ${Math.round(Number(item.blurScore))}` : '';
    const eyeTxt = item.eyesClosed ? ' · Merem' : '';
    els.loupeAiBadge.textContent = `${decision.label}${scoreTxt}${eyeTxt}`;
    els.loupeAiBadge.className = `loupe-status-pill ${decision.pass ? 'is-picked' : 'is-warn'}`;
  }

  if (els.loupeUserBadge) {
    const st = item.userStatus || 'auto';
    els.loupeUserBadge.textContent = st === 'picked' ? L('Terpilih', 'Picked') : (st === 'rejected' ? L('Ditolak', 'Rejected') : 'Auto');
    els.loupeUserBadge.className = `loupe-status-pill ${st === 'picked' ? 'is-picked' : (st === 'rejected' ? 'is-rejected' : '')}`;
  }

  if (els.loupePickBtn) els.loupePickBtn.classList.toggle('is-active', item.userStatus === 'picked');
  if (els.loupeRejectBtn) els.loupeRejectBtn.classList.toggle('is-active', item.userStatus === 'rejected');
  if (els.loupeNeutralBtn) els.loupeNeutralBtn.classList.toggle('is-active', !item.userStatus || item.userStatus === 'auto');

  const atStart = idx <= 0;
  const atEnd = idx >= list.length - 1;
  if (els.loupeNavPrev) els.loupeNavPrev.disabled = atStart;
  if (els.loupePrevBtn) els.loupePrevBtn.disabled = atStart;
  if (els.loupeNavNext) els.loupeNavNext.disabled = atEnd;
  if (els.loupeNextBtn) els.loupeNextBtn.disabled = atEnd;

  // Tampilkan thumbnail cepat segera sambil memuat High-Res LRU
  const quickUrl = thumbCache.get(item.photoId);
  if (els.loupeImg && quickUrl) {
    els.loupeImg.src = quickUrl;
  }
  updateLoupeFocusOverlay(item);
  renderLoupeFilmstrip(idx);

  if (state.entryMap.has(item.photoId)) {
    try {
      const hiRes = await getFullPreviewUrl(item.photoId);
      if (seq !== loupeRenderSeq) return;
      if (els.loupeImg && hiRes) {
        els.loupeImg.src = hiRes;
      }
      updateLoupeFocusOverlay(item);
    } catch (_) {
      // Fallback tetap memakai thumbnail yang ada
    }
  }
}

if (els.btnViewGrid) els.btnViewGrid.addEventListener('click', () => setViewMode('grid'));
if (els.btnViewLoupe) els.btnViewLoupe.addEventListener('click', () => setViewMode('loupe'));
if (els.loupeNavPrev) els.loupeNavPrev.addEventListener('click', () => selectRelative(-1));
if (els.loupePrevBtn) els.loupePrevBtn.addEventListener('click', () => selectRelative(-1));
if (els.loupeNavNext) els.loupeNavNext.addEventListener('click', () => selectRelative(1));
if (els.loupeNextBtn) els.loupeNextBtn.addEventListener('click', () => selectRelative(1));
function hapticPulse(ms = 12) {
  try {
    if (document.documentElement.dataset.anim !== 'none' && navigator.vibrate) navigator.vibrate(ms);
  } catch (_) {}
}
if (els.loupePickBtn) els.loupePickBtn.addEventListener('click', () => {
  hapticPulse(12);
  if (state.selectedId) triggerStatusWithAutoAdvance(state.selectedId, 'picked');
});
if (els.loupeRejectBtn) els.loupeRejectBtn.addEventListener('click', () => {
  hapticPulse(18);
  if (state.selectedId) triggerStatusWithAutoAdvance(state.selectedId, 'rejected');
});
if (els.loupeNeutralBtn) els.loupeNeutralBtn.addEventListener('click', () => {
  if (state.selectedId) setPhotoUserStatus(state.selectedId, 'auto');
});
if (els.loupeZoomBtn) els.loupeZoomBtn.addEventListener('click', () => {
  if (state.selectedId) openFaceZoomModal();
});

// Touch swipe kiri/kanan pada stage Loupe (Mobile & Tablet)
if (els.loupeStage) {
  let touchStartX = 0;
  let touchStartY = 0;
  els.loupeStage.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  els.loupeStage.addEventListener('touchend', (e) => {
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      hapticPulse(8);
      selectRelative(dx < 0 ? 1 : -1);
    } else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const nowTap = Date.now();
      if (nowTap - (els.loupeStage._lastTap || 0) < 280) {
        els.loupeStage._lastTap = 0;
        hapticPulse(10);
        if (state.selectedId) openFaceZoomModal();
      } else {
        els.loupeStage._lastTap = nowTap;
      }
    }
  }, { passive: true });
}

// ============================================================================
// Unduh & Simpan Model AI MediaPipe Permanen ke CacheStorage (Offline 100%)
// ============================================================================
const AI_OFFLINE_CACHE_NAME = 'smartlog-offline-v6.3.9';
const AI_MODEL_PERSIST_CACHE = 'smartlog-ai-models-v1';
const AI_OFFLINE_ASSETS = [
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs', required: true },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm/vision_wasm_internal.js', required: true },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm/vision_wasm_internal.wasm', required: true },
  { url: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', required: true },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm/vision_wasm_nosimd_internal.js', required: false },
  { url: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm/vision_wasm_nosimd_internal.wasm', required: false }
];

async function checkAiOfflineCacheStatus() {
  if (!els.btnCacheAiModel || !('caches' in window)) return false;
  try {
    const taskUrl = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
    const persistCache = await caches.open(AI_MODEL_PERSIST_CACHE);
    let hit = await persistCache.match(taskUrl);
    if (!hit) {
      const legacyCache = await caches.open(AI_OFFLINE_CACHE_NAME);
      hit = await legacyCache.match(taskUrl);
    }
    const ready = Boolean(hit);
    els.btnCacheAiModel.classList.toggle('is-ready', ready);
    if (els.lblCacheAiModel) {
      els.lblCacheAiModel.textContent = ready ? L('AI Offline Siap', 'AI Offline Ready') : L('Siapkan AI Offline', 'Cache AI Offline');
    }
    return ready;
  } catch (_) {
    return false;
  }
}

async function fetchAiAssetWithFallback(url) {
  const attempts = [
    { mode: 'cors', credentials: 'omit' },
    { mode: 'no-cors', credentials: 'omit' }
  ];
  let lastErr = null;
  for (const opts of attempts) {
    const _aiAc = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const _aiTm = _aiAc ? setTimeout(() => { try { _aiAc.abort(); } catch (_) {} }, 45000) : 0;
    try {
      const res = await fetch(url, { ...opts, signal: _aiAc ? _aiAc.signal : undefined });
      if (res && (res.ok || res.type === 'opaque')) return res;
      lastErr = new Error(`HTTP ${res?.status || 'ERR'}`);
    } catch (err) {
      lastErr = err;
    } finally {
      if (_aiTm) clearTimeout(_aiTm);
    }
  }
  throw lastErr || new Error('Failed to fetch');
}

async function cacheAiModelsForOffline() {
  if (!('caches' in window)) {
    showToast(L('Browser ini tidak mendukung CacheStorage untuk model AI offline.', 'This browser does not support CacheStorage for offline AI models.'));
    return;
  }
  if (!els.btnCacheAiModel) return;

  els.btnCacheAiModel.disabled = true;
  els.btnCacheAiModel.classList.add('is-busy');
  let okCount = 0;
  let skippedCount = 0;
  let lastHost = '';
  let optionalFailed = 0;
  try {
    const cache = await caches.open(AI_MODEL_PERSIST_CACHE);
    for (let i = 0; i < AI_OFFLINE_ASSETS.length; i++) {
      const item = AI_OFFLINE_ASSETS[i];
      const url = item.url;
      try { lastHost = new URL(url).hostname; } catch (_) { lastHost = ''; }
      if (els.lblCacheAiModel) {
        els.lblCacheAiModel.textContent = L(`Mengunduh AI ${i + 1}/${AI_OFFLINE_ASSETS.length}...`, `Caching AI ${i + 1}/${AI_OFFLINE_ASSETS.length}...`);
      }
      const existing = await cache.match(url);
      if (existing) {
        okCount++;
        skippedCount++;
        continue;
      }
      try {
        const res = await fetchAiAssetWithFallback(url);
        await cache.put(url, res.clone());
        okCount++;
      } catch (itemErr) {
        if (!item.required) {
          optionalFailed++;
          continue;
        }
        throw itemErr;
      }
    }
    els.btnCacheAiModel.classList.add('is-ready');
    if (els.lblCacheAiModel) els.lblCacheAiModel.textContent = L('AI Offline Siap', 'AI Offline Ready');
    const detailId = optionalFailed > 0 ? ` (${optionalFailed} file opsional dilewati)` : '';
    const detailEn = optionalFailed > 0 ? ` (${optionalFailed} optional file skipped)` : '';
    showToast(L(
      `Model AI MediaPipe (${okCount} file${skippedCount ? ', ' + skippedCount + ' dari cache' : ''}) siap dipakai 100% offline${detailId}.`,
      `MediaPipe AI model (${okCount} files${skippedCount ? ', ' + skippedCount + ' cached' : ''}) ready for 100% offline use${detailEn}.`
    ));
  } catch (err) {
    if (els.lblCacheAiModel) els.lblCacheAiModel.textContent = L('Siapkan AI Offline', 'Cache AI Offline');
    const hostHint = lastHost ? ` dari ${lastHost}` : '';
    const hostHintEn = lastHost ? ` from ${lastHost}` : '';
    showToast(L(
      `Gagal mengunduh model AI offline${hostHint} (${err?.message || 'cek koneksi'}). Coba matikan adblocker/Brave Shields atau ganti jaringan.`,
      `Failed to download offline AI model${hostHintEn} (${err?.message || 'check connection'}). Try disabling adblocker/Brave Shields or switching network.`
    ));
  } finally {
    els.btnCacheAiModel.disabled = false;
    els.btnCacheAiModel.classList.remove('is-busy');
  }
}

if (els.btnCacheAiModel) {
  els.btnCacheAiModel.addEventListener('click', cacheAiModelsForOffline);
  checkAiOfflineCacheStatus();
}

function syncClipGroupBtn() {
  if (!els.btnClipGroup) return;
  const st = getClipStatus();
  els.btnClipGroup.setAttribute('aria-pressed', st.enabled ? 'true' : 'false');
  els.btnClipGroup.classList.toggle('is-ready', st.enabled && st.loaded);
  els.btnClipGroup.classList.toggle('is-busy', st.loading);
  if (els.lblClipGroup) {
    if (st.loading) {
      els.lblClipGroup.textContent = L('Memuat CLIP...', 'Loading CLIP...');
    } else if (st.enabled) {
      els.lblClipGroup.textContent = st.loaded
        ? L('AI Grouping: ON', 'AI Grouping: ON')
        : L('AI Grouping: Siap', 'AI Grouping: On');
    } else {
      els.lblClipGroup.textContent = L('AI Grouping: Off', 'AI Grouping: Off');
    }
  }
}

async function toggleClipGrouping() {
  if (!els.btnClipGroup) return;
  const nextEnabled = !isClipGroupingEnabled();
  setClipGroupingEnabled(nextEnabled);
  syncClipGroupBtn();

  if (!nextEnabled) {
    if (Array.isArray(state.results) && state.results.length > 0) {
      state.results = clusterBurstPhotos(state.results);
      if (typeof render === 'function') render();
    }
    showToast(L('AI Grouping (CLIP) dimatikan — kembali ke pengelompokan cepat dHash.', 'AI Grouping (CLIP) turned off — switched back to fast dHash grouping.'));
    return;
  }

  if (!Array.isArray(state.results) || state.results.length < 2) {
    showToast(L('AI Grouping (CLIP) aktif. Model (~88 MB, 100% gratis lokal) akan dimuat otomatis saat foto dikelompokkan.', 'AI Grouping (CLIP) enabled. Model (~88 MB, 100% free local) will load automatically when photos are grouped.'));
    return;
  }

  els.btnClipGroup.disabled = true;
  els.btnClipGroup.classList.add('is-busy');
  try {
    const out = await groupPhotosWithClip(state.results, {
      fallbackClusterFn: clusterBurstPhotos,
      onProgress: (info) => {
        if (!els.lblClipGroup) return;
        if (info?.status === 'embedding' && info.total) {
          els.lblClipGroup.textContent = `CLIP ${info.current}/${info.total}`;
        } else if (Number.isFinite(info?.progress)) {
          els.lblClipGroup.textContent = `CLIP ${info.progress}%`;
        }
      }
    });
    if (Array.isArray(out?.photos)) {
      state.results = out.photos;
      if (typeof render === 'function') render();
    }
    if (out?.mode === 'clip') {
      showToast(L(`Pengelompokan semantik CLIP selesai (${out.groupedClusters} grup).`, `CLIP semantic grouping finished (${out.groupedClusters} groups).`));
    } else {
      showToast(L('CLIP tidak tersedia/offline — otomatis menggunakan fallback dHash.', 'CLIP unavailable/offline — automatically fell back to dHash.'));
    }
  } catch (_) {
    showToast(L('Gagal menjalankan CLIP — otomatis fallback ke dHash.', 'Failed to run CLIP — automatically fell back to dHash.'));
  } finally {
    els.btnClipGroup.disabled = false;
    els.btnClipGroup.classList.remove('is-busy');
    syncClipGroupBtn();
  }
}

if (els.btnClipGroup) {
  els.btnClipGroup.addEventListener('click', toggleClipGrouping);
  syncClipGroupBtn();
}

// Boot
applySortirTabBranding();
syncSensitivityUiFromState();
renderLucide(document);
updateCountsAndTabs();
resumeLatestSessionIfAny();


function getDetectedCameraModels() {
  const counts = new Map();
  for (const r of state.results) {
    const cam = normalizeCameraModelName(r?.exifMeta);
    if (!cam) continue;
    counts.set(cam, (counts.get(cam) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([model, count]) => ({ model, count }))
    .sort((a, b) => b.count - a.count);
}

function openClockSyncModal() {
  const cams = getDetectedCameraModels();
  if (cams.length <= 1 || !els.clockSyncModal || !els.clockSyncList) return;
  els.clockSyncList.innerHTML = '';
  for (const { model, count } of cams) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid var(--border)';
    const left = document.createElement('div');
    left.style.cssText = 'min-width:0;flex:1';
    const title = document.createElement('div');
    title.style.cssText = 'font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    title.textContent = model;
    const sub = document.createElement('div');
    sub.style.cssText = 'font-size:11.5px;color:var(--muted);margin-top:2px';
    sub.textContent = `${count} foto`;
    left.appendChild(title);
    left.appendChild(sub);

    const right = document.createElement('div');
    right.style.cssText = 'display:flex;align-items:center;gap:6px;flex-shrink:0';
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.step = '1';
    inp.className = 'clock-offset-inp';
    inp.dataset.cam = model;
    inp.value = String(Number(state.cameraOffsets[model]) || 0);
    inp.style.cssText = 'width:84px;padding:6px 8px;border-radius:8px;border:1px solid var(--border);background:var(--bg-soft);color:var(--text);text-align:right;font-weight:700';
    const unit = document.createElement('span');
    unit.style.cssText = 'font-size:12px;color:var(--muted)';
    unit.textContent = 'menit';
    right.appendChild(inp);
    right.appendChild(unit);

    row.appendChild(left);
    row.appendChild(right);
    els.clockSyncList.appendChild(row);
  }
  els.clockSyncModal.classList.remove('hidden');
}

async function applyClockSyncOffsets(resetZero = false) {
  const nextOffsets = {};
  if (els.clockSyncList) {
    const inputs = els.clockSyncList.querySelectorAll('.clock-offset-inp');
    inputs.forEach((inp) => {
      const cam = inp.dataset.cam;
      if (!cam) return;
      const val = resetZero ? 0 : (parseInt(inp.value, 10) || 0);
      if (resetZero) inp.value = '0';
      nextOffsets[cam] = val;
    });
  }
  state.cameraOffsets = nextOffsets;
  applyCameraClockOffsets(state.results, nextOffsets);
  const reclustered = clusterBurstPhotos(state.results);
  reclustered.sort((a, b) => {
    const tDiff = (a.timestamp || 0) - (b.timestamp || 0);
    if (tDiff !== 0) return tDiff;
    return String(a.relativePath || a.photoId).localeCompare(String(b.relativePath || b.photoId), undefined, { numeric: true });
  });
  state.results = reclustered;
  state.resultMap = new Map(reclustered.map((r) => [r.photoId, r]));
  if (state.sessionId) {
    try { await savePhotoResultsBatch(state.sessionId, state.results); } catch (_) {}
  }
  applyFilter();
  if (!resetZero && els.clockSyncModal) {
    els.clockSyncModal.classList.add('hidden');
  }
  showToast(resetZero ? 'Offset jam kamera direset ke 0 menit.' : 'Jam kamera disinkronkan & Pose Mirip dikelompokkan ulang.');
}

if (els.btnClockSync) {
  els.btnClockSync.addEventListener('click', openClockSyncModal);
}
if (els.btnClockSyncClose && els.clockSyncModal) {
  els.btnClockSyncClose.addEventListener('click', () => els.clockSyncModal.classList.add('hidden'));
  els.clockSyncModal.addEventListener('click', (e) => {
    if (e.target === els.clockSyncModal) els.clockSyncModal.classList.add('hidden');
  });
}
if (els.btnClockSyncReset) {
  els.btnClockSyncReset.addEventListener('click', () => applyClockSyncOffsets(true));
}
if (els.btnClockSyncApply) {
  els.btnClockSyncApply.addEventListener('click', () => applyClockSyncOffsets(false));
}

// v5.8.4: Sliding active pill indicator for #filterTabs (matching Carousel <-> Magazine motion)
function syncFilterPill(noAnim = false) {
  const nav = els.filterTabs;
  if (!nav) return;
  const pill = nav.querySelector('#ftPill');
  const activeBtn = nav.querySelector('.tab-btn.active');
  if (!pill || !activeBtn) return;
  const w = activeBtn.offsetWidth;
  const h = activeBtn.offsetHeight;
  const left = activeBtn.offsetLeft;
  const top = activeBtn.offsetTop;
  if (w <= 0 || h <= 0) return;
  if (noAnim || !nav.classList.contains('has-ft-pill')) {
    pill.classList.add('no-anim');
    nav.classList.add('has-ft-pill');
    pill.style.width = `${w}px`;
    pill.style.height = `${h}px`;
    pill.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    void pill.offsetWidth;
    pill.classList.remove('no-anim');
  } else {
    pill.style.width = `${w}px`;
    pill.style.height = `${h}px`;
    pill.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  }
}
window.addEventListener('resize', () => requestAnimationFrame(() => syncFilterPill(true)));
window.addEventListener('orientationchange', () => setTimeout(() => syncFilterPill(true), 120));
requestAnimationFrame(() => syncFilterPill(true));
