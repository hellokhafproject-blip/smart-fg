# Smart Log & Studio Suite V2 — Architecture Blueprint

* **App Version**: `6.3.9`

* **Live Hosting**: GitHub Pages (`https://hellokhafproject-blip.github.io/smart-fg/`)

* **Backend**: Google Apps Script (`Code.gs.txt` → Web App `/exec`) + Google Sheets RDBMS + Gemini API (live model discovery via AI Studio `/v1beta/models` / `LIST_MODELS`; default `gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-3.5-flash-lite`, `gemini-4-neon` + persona `auto` adaptif)

* **RBAC Model**: 2-Role Architecture (**Owner** & **Client**) — Crew role removed to maximize core stability, bundle efficiency, and cross-device performance.

* **Overview & Panduan Singkat**: Lihat [`README.md`](./README.md) untuk ringkasan fitur, aset, dan panduan setup.

* **Release History & Changelogs**: Lihat [`CHANGELOG.md`](./CHANGELOG.md) untuk log perubahan lengkap dari `v2.5.0` hingga `v6.3.9`.

## 1. File Inventory (Current Production Set)

| File | Role | Size | 
| ----- | ----- | ----- | 
| `index.html` | Core SPA shell: 13 rute UI, 5-Phase SOP, `safeStorageGet/Set`, `BroadcastChannel`, Privacy Mode, PIN 30s Cooldown, Isolasi `?role=client`, Self-Check 6 Lapisan, `domPageSize` pagination, `canvasExportScale`, PWA standalone splash bypass, LWW `conflictsSkipped` + riwayat `S.notifs`, monitor kuota `localStorage` (`>70%`), dynamic `beforeunload`, Quick Overtime & Kasbon Kru, jembatan `goStudioSmooth()` | 1,796 lines (~384.2 KB) |
| `css/app.css` | Stylesheet utama SPA (5 tema + `--nav-shadow`, Mini-Rail Sidebar, Dedicated Tablet `768–1199px`, Universal Tactile `:active`, Frosted Topbar, 144px 7-Stop Mobile Scrim + Micro-Blur, 4-Style Ambient Navbar Shadow, Push Sidebar Tablet `768–1199px`, Menu `More` 1-Kolom + Blur, Modal & Glassmorphism) | 1,868 lines (\~115.2 KB) |
| `manifest.json` | Static PWA manifest (`#121216`, `display: "standalone"`, `assets/icon-192.png`, `assets/icon-512.png`, 3 app shortcuts) | 42 lines (\~1.0 KB) |
| `assets/icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png` | Physical PNG PWA icons (`KHAF PROJECT` logo on `#121216`; terpisah `any` 78% & `maskable` 62% safe-zone) | 8.3 KB, 25.5 KB, 6.5 KB, 20.6 KB |
| `404.html` | GitHub Pages fallback for unknown subpaths (resolusi path dinamis, auto-theme, SVG plug) | 160 lines (\~9.7 KB) |
| `offline.html` | Service Worker fallback for offline refresh / shortcut launch (`tryReconnect()` + `?offline=1`) | 196 lines (\~11.5 KB) |
| `sw.js` | Network-First navigation, CSS, JS, Font & Sticker subresource SW (`smartlog-offline-v6.3.9` incl. `./css/app.css`, `./js/*.js`, `./sortir/*`, `./studio/*`, & maskable KHAF icons; **must remain at root** on GitHub Pages due to SW scope rules) | 167 lines |
| `js/storage-meter.js` | Monitor kuota `localStorage` & `IndexedDB` (`SmartLogStorageMeter`) dengan peringatan kapasitas & pembersihan cache aman | 549 lines (~19.8 KB) |
| `js/device-profiler.js` | Global Adaptive Runtime Engine: 4-Tier Device Profiler (`Tier 1–4`), `getProfile()`/`getTier()`, `data-device-tier`, `data-input-mode`, `data-viewport`, & `data-low-spec` | 244 lines (\~7.5 KB) |
| `js/calc-engine.js` | Modular Calculation Engine (`SmartLogCalc`): `calcGearDepr`, `getSetupMetrics`, `computeMandiri`, `computeFreelance`, `computeVolume` | 304 lines (\~11.5 KB) |
| `js/defaults.js` | Kamus `I18N` (ID/EN), `UMK_REGIONS`, `GL_DATA`/`GL_LABELS`, `STD_CATS`, dan `defaultState()` (`SmartLogDefaults`) | 221 lines (\~21.3 KB) |
| `js/canvas-export.js` | Generator Canvas & PDF untuk Pricelist & Invoice (`SmartLogCanvas`) | 232 lines (\~12.2 KB) |
| `js/ai-assistant.js` | Modular AI Telemetry & Offline Composer (`SmartLogAI`): `buildAiLiveContext`, `answerAssistantRichLocal` | 196 lines (\~12.3 KB) |
| `js/app-sync.js` | Modul Sinkronisasi, Antrean Offline & Penyimpanan Aman SPA (`SmartLogAppSync.init(ctx)`): `CloudAdapter`, `mergeStatesById`, `pullPublicPortal`, `bootPull`, `flush`, `pollCloudIfChanged`, `BroadcastChannel`, `safeStorageGet/Set`, `updateConnBadge`, & `updateBeforeUnloadGuard` | 868 lines (\~43.8 KB) |
| `js/app-views-core.js` | Modul Shell Navigasi, Mesin SOP 5-Fase & Rute Utama SPA (`SmartLogAppViewsCore.init(ctx)`): `renderSide`, `renderMobDrawer`, `renderTabbar`, `renderTop`, `openSearchModal`, `renderClientCarousel`, `renderSopAdminPanel`, `renderHome`, `renderCatalog`, `renderCalc`, `renderCatat`, & `renderLogView` | 1,520 lines (\~163.7 KB) |
| `js/app-views-tools.js` | Modul Rute Operasional, Asisten AI, Ringkasan, Pengaturan & Modal SPA (`SmartLogAppViewsTools.init(ctx)`): `renderSchedule`, `renderTasks`, `renderInvoice`, `renderAssistant`, `renderSummary`, `initCharts`, `renderNotif`, `renderHelp`, `renderSettings`, `openCustomSelect`, & `render()` | 1,802 lines (~230.0 KB) |
| `js/app-events.js` | Modul Event Delegation Global & Upload Media SPA (`SmartLogAppEvents.init(ctx)`): listener `click`, `input`, `change`, `submit`, aksi `[data-a]` lintas 13 rute & modal, serta `handleImageUpload()` | 1,327 lines (~188.7 KB) |
| `js/app-diag.js` | Modul Diagnostik, Deep Self-Check & Auto-Heal SPA (`SmartLogAppDiag.init(ctx)`): `setDiagProgress`, `runDeepSelfCheckClient`, `resolveDiagByFix`, `runAutoHeal`, `forceClearCacheReload`, & `copyDiagReport` | 326 lines (\~22.2 KB) |
| `Code.gs.txt` | GAS RDBMS backend (12 tables incl. `Sync_Meta`, `Log_Sortir_Foto` & `Archive_History`), fast `PING`, `public_portal` (incl. 60-day expiry guard), `CacheService` 600s, `LockService` (`15000ms`), `sanitizeCellText_`, LWW per-Record Conflict Guard (`upsertRowByPk_`, `batchSyncSheet_`, `DELTA_PUSH`), `archiveOldRecords()` | 1,598 lines (~75.1 KB) |
| `sortir/index.html` | **Sortir Foto Cerdas** SPA with inlined 4"–4K + Tablet `768–1199px` CSS, `../js/device-profiler.js`, Tactile `:active`, Loader `%` + ETA + Cancel + `#batterySaverBadge`, `#btnClockSync` + `#clockSyncModal`, Sensitivity Panel, Zoom & Face-Cycling bar (`Wajah 1/N (Tab)`), `#zoomDetectBadge`, `.face-reticle`, `touch-action: manipulation`, Adaptive Portrait/Landscape Compare Grid, `#btnSendToStudio` handoff | 2,345 lines |
| `sortir/js/file-adapter.js` | Hybrid File Engine (`showDirectoryPicker` + `<input webkitdirectory>`), anti-collision `_2`, non-destructive `.xmp` merge, streaming ZIP, `.bat`/`.command` | 718 lines (\~24.7 KB) |
| `sortir/js/raw-extractor.js` | Pure `DataView` binary EXIF (`DateTimeOriginal`, `Orientation`, `Model`), embedded JPEG preview extractor, `normalizeCameraModelName()`, `applyCameraClockOffsets()`, `applyExifOrientationTransform()`, `getAdaptiveDeviceProfile()`, `getDeviceMaxPreviewDim()` (`1280`–`3200px`), & `buildCappedPreviewBlobUrl()` (fisik `ctx.rotate` EXIF `2–8`) | 703 lines (\~25.1 KB) |
| `sortir/js/lru-cache.js` | Adaptive LRU Cache (`ThumbnailLRUCache` `60`–`250` + `HighResPreviewLRUCache` `3`–`12` slots) with `setMaxEntries()` & `URL.revokeObjectURL()` | 186 lines (\~5.4 KB) |
| `sortir/js/db-session.js` | IndexedDB persistence (`SmartLogSortirDB`) for 1,000–5,000 photo culling sessions (incl. `faceBoxes`, `facesDetected`, `isFallbackHotspot`, `pruneOldSessions(15)`) | 226 lines (\~7.9 KB) |
| `sortir/js/culling-worker.js` | Module Web Worker (adaptive `aiAnalysisDim` `640`–`1280px`, single-truth `imageOrientation: 'from-image'`): Face-ROI brightness, MediaPipe Face Landmarker WASM (`numFaces: 12`, `EAR < 0.18`), `computeSharpnessHotspot4x4` fallback, 64-bit `dHash` | 581 lines (\~17.7 KB) |
| `sortir/js/worker-pool.js` | Adaptive Parallel Web Worker pool (`2`–`8` workers per Tier + `aiAnalysisDim`), `detectBatteryThermalGuard()` (`navigator.getBattery()` <= 20% cap 1–2 workers + `40ms` pause), Transferable `ArrayBuffer` + `clusterBurstPhotos` | 520 lines (\~17.8 KB) |
| `sortir/js/studio-ui.js` | `IntersectionObserver` + 4-concurrent thumb queue, Adaptive Tier Cache (`60`–`250` / `3`–`12`), Instant Thumbnail-First + Cancelable Async Upgrade (`++navRequestId`/`++cmpRequestId`), `150ms` nav throttle, Wrapper-Locked Face Reticle, Adaptive Split-Compare (`2`–`4` slots), Multi-Camera Clock Drift Sync, Battery Saver Badge, Tier 1–2 `>1.500` RAW Folder Guard, WhatsApp Client Matcher, dynamic `beforeunload` (`isScanning`/`isExporting`) | 2,891 lines (~111.2 KB) |
| `studio/index.html` | **Studio Layout** SPA (`Carousel Sosmed` & `Magazine Cetak`): 3-step Workflow Bar (`#wfBar`), collapsible sidebars, Contextual Quick Bar (`#ctxQuickBar`), Filmstrip + Grid Overview (`G`) drag-reorder, interactive Canvas manipulation (`pointerdown/move/up`, resize handles, Z-order Layer panel), Drag-and-Drop tray/OS files, SVG icon system (`IC`/`ic()`), 300 DPI JPG/ZIP/PDF exporter, ID/EN & `smartlog.v4.unified` theme/favicon sync | 1,125 lines |
| `studio/css/studio.css` | Stylesheet eksternal **Studio Layout** (tema, layout 3-kolom responsif `320px–8K`, `#pasteboardOverlay`, kontrol `36px/42px` sentuh) | 702 lines (~48.6 KB) |
| `studio/js/reference-cloner.js` | **AI Reference-to-Layout Cloner** (`window.SmartLogReferenceCloner`): 10 pilar vision lokal (zero-OOM `180×225`, Color/Mood DNA, Sobel + Seam-Line Splitter, Overlapping Z-Order, Shape Classifier, Font Lockup Matcher, Ornament Fingerprint, Cross-Slide Harmonizer, Semantic Photo-to-Slot & Confidence Score) | 1 file (client-side) |
| `studio/js/layout-templates.js` | Definisi **70** template Carousel (`Semua/1/2/3/4–6/7–12`), **60** template Magazine (**130** total), dan **50** `SERIES_PRESETS` (badge `eventCat`: Wedding/Wisuda/Event/Editorial) | 11,013 lines |
| `studio/js/bg-remover.js` | Modul Hapus Latar AI on-demand (`SmartLogBgRemover`): tier model `fast`/`balanced`/`detail`, komposit resolusi penuh non-destructive, *Edge Feather* (`0–4 px`) & *Edge Choke* (`refineAlphaData`), plus impor PNG/WebP offline | 215 lines (~7.2 KB) |
| `studio/js/motion-engine.js` | Mesin animasi slide Carousel (`SmartLogMotion`: 7 gaya gerak) & ekspor video WebM offline (`captureStream` + `MediaRecorder`) dengan cleanup aman | 195 lines (~6.7 KB) |
| `studio/js/qr-mini.js` | Generator QR Code SVG mini offline untuk kebutuhan *watermark* / link portofolio di Studio Layout | 417 lines (~13.3 KB) |
| `studio/js/studio-app.js` | Orkestrator utama **Studio Layout**: state, Undo/Redo aman, shortcut keyboard (`Tab/Shift+Tab`, `Shift+Arrow 5%`, `Space` pan + `blur` reset), Brand Kit, Preset Seri, dan integrasi Hapus Latar AI / Motion | 5,925+ lines |
| `studio/js/studio-io.js` | Modul I/O & Ekspor **Studio Layout** (`SmartLogStudioIO.init(ctx)`): ekspor 300 DPI JPG/ZIP/PDF/PSD, `scheduleAutoSave`, `openExportModal`, impor/ekspor `.json`, & re-link foto | 559 lines (\~25.5 KB) |
| `studio/js/studio-canvas.js` | Modul Interaksi Kanvas **Studio Layout** (`SmartLogStudioCanvas.init(ctx)`): `hitTestPoint`, `#pasteboardOverlay`, *magnetic snap*, *eyedropper*, *multi-select/distribute/scale*, `applyPanoramaSplit()`, `Alt+Drag` kloning, & *drag-and-drop* kanvas | 1,114 lines (~53.9 KB) |
| `studio/js/studio-ui.js` | Modul Renderer UI **Studio Layout** (`SmartLogStudioUI.init(ctx)`): `refreshAll`, `drawPreview`, `renderLayerPanel`, `renderCtxQuickBar`, `renderVisualPickers`, `renderThemes`, `renderTemplates`, `renderTray`, `renderStrip`, & `syncAllCustomSelects` | 1,304 lines (~85.5 KB) |
| `studio/js/layout-engine.js` | Modular Studio Render & Auto-Arrange Engine (`SmartLogStudioEngine`): `22` Themes, `15` Textures, `27` Frames (`11` Baroque PNG terkalibrasi `asp` & inner-hole *bleed*), `73` Font Pairings + `FONT_MIX_CATALOG` (Racik 3-Slot & Lockup `Stack/Top Accent/Overlap`), `92` Font lokal `.woff2`, `75` Stiker `.webp` terkurasi, `16` Output Presets (`5` Carousel + `11` Magazine), `70` Carousel Templates, `60` Magazine Spreads (`isPanoramic: true` tagged), `50` Art-Direction Series Presets (masing-masing 10 slide unik `carouselSeq` & 10 spread `magazineSeq`), `getSpreadMetrics()` + `bleedMm` auto-inset, geometri `Arch`/`Stamp`/`Torn` presisi | 3,697 lines |
| `studio/js/studio-db.js` | IndexedDB persistence (`SmartLogStudioDB`) for Studio project auto-save, photo/custom-sticker blobs, and `/sortir/` → `/studio/` photo handoff | 595 lines (\~21.6 KB) |

## 2. State, Storage & Multi-Device Sync Contract

* **LocalStorage, Session & IndexedDB Keys**:

  * `smartlog.v4.unified` (`STORE_KEY`): Main state object `S` (read/written via `safeStorageGet`/`safeStorageSet` — prevents double-stringify & auto-recovers corrupted JSON on boot)

  * `smartlog.v4.auth` (`AUTH_KEY`): Local `ownerPin` & `appToken`

  * `smartlog.v4.cache50` (`SL_CACHE50_KEY`): Fast 50-job cache

  * `smartlog.v4.calcsim` (`CALC_SIM_KEY`): Saved calculator simulation inputs

  * `smartlog.v4.outbox` / `smartlog.v4.syncmeta`: Outbox `CloudQueue` & `globalVersion` / `lastSyncTs` metadata (used by modular `sync-engine.js`)

  * `sl_side_collapsed` (`localStorage`): Mengunci status buka/tutup sidebar per perangkat (`'1'`/`'0'`) agar sinkronisasi cloud latar belakang (`incJson.prefs.cfg`) tidak membuka kembali sidebar secara otomatis.

  * `sl_privacy_mode` (`localStorage`): Mengunci status Mode Privasi per perangkat (`'1'`/`'0'`) agar `bootPull()`, `mergeStatesById()`, dan perpindahan dari `/sortir/` tidak menonaktifkan sensor nominal secara otomatis.

  * `sl_last_view` (`sessionStorage`): Persists active route (`V`) and Settings tab (`SET_TAB`) across F5 / mobile pull-to-refresh

  * `SmartLogSortirDB` (`IndexedDB`): Stores local culling sessions (`sessions`) and per-photo AI/user status (`results`)

* **Same-Device & Cross-Device Sync**:

  * **Same-Device Multi-Tab**: `BroadcastChannel('smartlog_realtime_bus')` syncs `save()` updates across open tabs in `0ms`.

  * **Preference Debounce**: `lang_change` & `theme_update` (including Custom Brand Logo & Launch Screen metadata) are debounced (`800ms`) before pushing to GAS.

  * **Anti-Corrupt JSON & LockService**: `Code.gs.txt` wraps writes in `LockService.getScriptLock().tryLock(15000)`, validates & unwraps JSON via `safeParseJson_()` / `safeStringifyJson_()`, clears old `SmartLog_DB` rows before chunking (`45,000` chars/cell), and increments `global_version` in `Sync_Meta` while refreshing `CacheService`.

## 3. Navigation & Global UX Standards (`index.html` + `/sortir/`)

* **6+1 Global UX Standards**:

  1. **Conditional Navigation**: Routine saves (`jobForm` in `catat`, `saveActual`, `Settings`, `Invoice`) stay on page; cross-module transitions (`jobToInv`, `openLogInspect` from `Home` Recent Logs, onboarding finish) auto-navigate with context.

  2. **100% Create vs. Inspect/Edit Parity**: `Inspeksi & Edit Detail Job` in `renderLogView` exposes all fields (`md_title`, `md_client`, `md_date`, `md_time`, `md_status`, `md_mode`, `md_svc`, `md_crew`, `md_gear`, `md_scope`, `md_esth`, `md_hr`, `md_estc`, `md_cost`, `md_inc`, `md_note`) plus live `#md_net_prev` calculation.

  3. **Single Source of Truth & Anti Ghost-Data**: `delJob` archives/removes matching `S.logs`, `S.tasks`, and `S.bookings`; `purgeTrash` / `emptyTrash` record `markDeletedId` and purge orphan `S.logs` / `S.jobs`.

  4. **Global Confirmation Modal**: `showConfirm` guards `delJob`, `purgeTrash`, `emptyTrash`, and `delInvArchive` with explicit item names and `Hapus Permanen`.

  5. **Interactive Preview Cards**: `Home` Recent Logs, `Log History`, and `Arsip Invoice` rows are clickable (`clickable` + hover/tap feedback).

  6. **Centralized Number Sanitization**: `parseRp()` safely handles Indonesian dot thousands (`250.000`), comma thousands (`1,500,000`), and trailing decimals (`.00` / `,00`).

  7. **Smooth Delete & Collapse**: `.row-removing` + `animateRemoveRow()` runs a `260ms–280ms` fade/slide/collapse before DOM removal.

## 4. Google Sheets RDBMS & Backend (`Code.gs.txt`)

* **12 Normalized Tables (`SCHEMA_SPECS`)**: `SmartLog_DB`, `AI_System_Prompt`, `Users`, `Packages`, `Projects`, `Projects_Archive`, `Logs`, `Tasks`, `ChatHistory`, `Log_Sortir_Foto`, `Sync_Meta`, and `Archive_History`.

* **Fast Ping & CacheService (600s TTL)**: `doGet` / `doPost` short-circuit `action=PING` before touching `SpreadsheetApp`; `getGlobalVersion_()` and `CHECK_VERSION` serve `sl_global_ver` / `sl_srv_ms` from `CacheService.getScriptCache()` (600s TTL) and update/invalidate on `bumpGlobalVersion_()`, `sync_push`, and `DELTA_PUSH`.

* **Diagnostics & Auto-Heal**: `runDeepSelfCheck` validates all headers; `autoHealSystem('heal_db_json')` repairs corrupted `SmartLog_DB` JSON, bumps `global_version`, and pairs with client-side `CloudQueue` cleanup.

## 5. Hard-Won Rules & Regression Guards (Do Not Break)

1. **Zero secrets or `/exec` URL in public `index.html`**: Keep `gasUrl: ''` in `defaultState()`.

2. **Keep `sw.js` at repository root**: Moving `sw.js` into `js/` breaks PWA offline scope on GitHub Pages (which disallows `Service-Worker-Allowed` headers).

3. **Zero `style.css` in `sortir/`**: CSS is inlined inside `sortir/index.html` to prevent external CSS cache drift across updates.

4. **Always validate before deploy**: Run `check_web_app.py` (`OK: no issues found.`), run `node --check` on ES Modules (`js/*.js`, `sortir/js/*.js`), run `setupDatabase()` once after RDBMS updates, and redeploy GAS via **Manage deployments → Edit → New version**.

## 6. Navigation Choreography, 5 Themes, Custom Brand & Latency (v2.8.2)

* **Gemini-Style Mini-Rail Sidebar**: `--sidebar-expanded: 260px` <-> `--sidebar-collapsed: 72px` animated via `width` + `.app` `padding-left` (`280ms cubic-bezier(0.2, 0, 0, 1)`), anchored left icons (`20px` + `14px` horizontal padding), staggered `140ms` label fade (`translateX(-6px)`), and floating hover tooltips when collapsed.

* **Frosted Glass Topbar & 104px Mobile Bottom Scrim**: Sticky `.top` with `backdrop-filter: blur(16px) saturate(160%)` + `html.is-scrolled` elevation, and `#mobile-nav-scrim` (`z-index: 39`, solid-to-transparent `getComputedStyle(document.body).backgroundColor`) + `115px` mobile scroll padding.

* **5 Calibrated Themes + Auto-Contrast YIQ Guard**: `studio-default`, `midnight-peach`, `cobalt-cyber`, `velvet-obsidian`, `nordic-alabaster`, 10 curated accents & hero gradients with directional left-to-right scrim, and automatic `--accent-fg` / `--accent-text-safe` WCAG AA contrast guard.

* **Smart Assistant (`ASK_ASSISTANT`) & Diagnostics `rAF` Bar**: Gemini API Key/Model/Persona moved to `Settings -> Data & Cloud`, automatic model fallback chain in `Code.gs.txt`, 6 live studio shortcuts, actionable output buttons, and `requestAnimationFrame` GPU `scaleX` progress bar with `L7 · UI/UX` viewport/overflow detector.

* **Custom Theme-Matched Forms (`enhanceCustomSelects`)**: Progressive replacement of native `<select>` popups with Mobile Bottom Sheet (`< 768px`, drag handle + checkmark) & Desktop Floating Popover (`>= 768px`, 160ms), standardized `40px` right-padded Calendar/Clock SVG icons (`right: 14px`) on `date`/`time` inputs, and `.pills.tpl-scroll` horizontal scrolling for Quick Templates.

* **Mobile Ergonomics (5 Principles)**: Enforces `44px × 44px` touch targets & `>= 8px` spacing on `<= 767px`, touch swipe-down dismissal on Bottom Sheet `<select>` menus & mobile `.modal-card` dialogs, and Progressive Disclosure (`<details class="adv">` collapsed by default on mobile `< 768px`) for `Catat Pekerjaan` & `Editor Invoice`.

## 7. Filosofi Arsitektur & Kerangka Logika (Akar → Batang)

* **5 Prinsip Akar**:

  1. **Local-First Boot (`< 20ms`)**: Render UI langsung dari `SmartLog_DB` di `localStorage` tanpa menunggu jaringan, sambil mengirim `GET ?action=PING` non-blocking (`firePreWarmPing()`) untuk membangunkan container Google Apps Script.

  2. **Offline-First & Zero-Data-Loss**: Seluruh mutasi di `index.html` masuk ke `CloudQueue` (`S.syncQueue`) untuk dikirim saat online; di `/sortir/`, hasil kurasi disimpan per batch ke `SmartLogSortirDB` (`IndexedDB`) dan file asli tidak pernah dipindah atau diubah.

  3. **2-Role RBAC (`Owner` & `Client`)**: Akses Owner dilindungi `ownerPin` + `appToken`, sedangkan Client hanya melihat katalog publik, jadwal, invoice, dan galeri Drive miliknya.

  4. **Zero-Secret di Frontend**: `index.html` tidak pernah menyimpan URL `/exec` hardcoded atau `GEMINI_API_KEY` secara default; kunci sensitif dikelola melalui `Script Properties` di GAS.

  5. **Defensive Security & Anti-Corruption**: `safeStorageGet/Set` mencegah *double-stringify*, `LockService` (`15000ms`) mencegah tabrakan tulis GAS, dan `sanitizeCellText_` menambahkan `'` pada string berawalan `=`, `+`, `-`, `@` sebelum masuk ke sel Sheets.

* **Alur Logika Bisnis Utama**:

  * **Pricing & Margin V2 (`calc`)**: Menghitung `HPP`, `ohShare` (berdasarkan `gearOwn`), kompensasi kru (`katalogFreelance` + `+0%/+15%/+30%` alat), fee freelancer eksternal, hingga 5 tier margin harga jual.

  * **SOP 5 Fase & 4 Alur Drive**: `out_client` (langsung ke klien), `in_then_out` (Fase 0 upload tim → kurasi → kirim klien), `in_review_out` (review + revisi), dan `skip_sop` (default mode Freelance), dengan pengingat otomatis batas 30 jam upload raw.

  * **Pipeline Sortir Foto Cerdas (`/sortir/`)**: `File Engine` (`openFolderChromium` / `webkitdirectory`) → `linkRawJpegPairs` + `annotateBinaryDuplicates` (FNV-1a) → `worker-pool.js` (`<= 6` worker) → `culling-worker.js` (`raw-extractor` EXIF/preview + MediaPipe Face Landmarker EAR/Yaw + Laplacian ketajaman) → `0ms` Live Sensitivity Re-Filter → Ekspor non-destruktif (`Foto_Terpilih` + anti-collision `_2` + merge `.XMP` `crs:` + ZIP/script fallback).

## 8. Pohon Fitur Lengkap (Daun Sistem)

* **13 Rute Utama SPA (`index.html`)**:

  * `home`: Ringkasan KPI studio, antrean SOP aktif, Recent Logs klik-untuk-inspeksi, dan Client Portal carousel.

  * `calc`: Kalkulator Harga & Margin V2 (5 tier), simulator kompensasi kru/freelancer, dan simpan simulasi (`CALC_SIM_KEY`).

  * `catalog`: Katalog Layanan (`katalogLayanan`), Volume (`katalogVolume`), Kru/Freelance (`katalogFreelance`), dan Modifiers.

  * `catat`: Form pencatatan pekerjaan + Quick Templates + status hint + `<details class="adv">` progressive disclosure.

  * `log`: Riwayat Log Pekerjaan, pencarian global, filter, modal **Inspeksi & Edit Detail Job** (100% paritas dengan create), dan Tempat Sampah (`purgeTrash`).

  * `sum`: Ringkasan & grafik analitik performa finansial studio.

  * `sched`: Jadwal sesi & integrasi pembuatan acara Google Calendar (`create_gcal_event`).

  * `tasks`: Manajemen tugas operasional studio terkait proyek.

  * `inv`: Editor & Arsip Invoice dengan generator Canvas → PNG/PDF download dan sinkronisasi kop vendor (`S.vendor.logoImg`).

  * `ai`: Smart Assistant (`ASK_ASSISTANT`) berbasis telemetri real-time, 21-feature Knowledge Graph, 10-turn memory, dan contextual action bar.

  * `notif`: Pusat notifikasi sistem & peringatan batas waktu SOP.

  * `help`: Panduan pengguna & dokumentasi ringkas (termasuk panduan mode Client).

  * `settings`: Tab `Data & Cloud` (GAS URL, `appToken`, Gemini Model dinamis (**Sync Live** dari AI Studio `LIST_MODELS` + `gemini-3.8-flash` / `gemini-4-hydrogen` / `gemini-3.5-flash-lite` / `gemini-4-neon`), Persona **`auto` (Adaptif)** / Tactical / Strategist / Buddy, **Deep Self-Check 6 Lapisan** `18000ms` sequential + auto-flush), `Appearance` (5 tema, 10 aksen, Identitas Brand `S.brand` & Launch Screen + export ikon PNG `512px`/`192px`), dan `Profile`.

* **Sub-Aplikasi `/sortir/`**:

  * Pemindaian paralel lokal (JPG/PNG/WEBP + CR2/CR3/NEF/ARW/RAF/DNG), deteksi duplikat biner, deteksi kedipan/ketajaman/gaya pencahayaan, `0ms` slider sensitivitas, **Fokus Wajah** (100% eye-zoom `faceBox` + 6-slot High-Res LRU), **Bandingkan** (2–4 panel split-screen `Sync Zoom: ON/OFF` + highlight `blurScore` tertinggi), **Daftar Klien** WhatsApp matcher, **Session Resume** re-link banner, dan ekspor `.XMP` non-destruktif / folder / ZIP / `.bat` / `.command`.

* **PWA & Halaman Fallback**:

  * `sw.js` (`smartlog-offline-v6.3.9`), `manifest.json`, `404.html` (resolusi path dinamis + `Previous Page`), dan `offline.html` (cek status live + `tryReconnect()` + bypass `?offline=1`).

## 9. Design System, UI/UX & Motion Spec

* **Tema & Kontras**: 5 tema terkalibrasi (`studio-default`, `midnight-peach`, `cobalt-cyber`, `velvet-obsidian`, `nordic-alabaster`), 10 aksen gradien, variabel `--bg-app`, serta guard kontras WCAG AA berbasis luminance YIQ (`--accent-fg` / `--accent-text-safe`).

* **Katalog Animasi (`@keyframes`)**:

  * **Transisi Halaman & Kartu (`index.html`)**: `viewIn` (`6px` slide + fade), `cardRise`, `subTabIn`, `accReveal`, `popIn`, `popDown`, `toastIn`, `drawerSlide`, `slideUpSheet` (mobile bottom sheet), `themePop`, `langPop`, `mobPopIn`, dan `.row-removing` (`260–280ms` collapse).

  * **Loader & Status (`index.html` + `/sortir/`)**: 5-dot launch/loading wave (`dotM1`–`dotM5` di `index.html`, `waveMerge` + `250ms` `.closing` scale-fade di `/sortir/`), `aiDot` (typing indicator), `diagFlow` / `diagPulse` + `rAF` GPU `scaleX` bar pada Self-Check, serta `cardReveal` stagger (`20ms`–`220ms`) pada grid `/sortir/`.

  * **Interaksi SVG Fallback (`404.html` & `offline.html`)**: `plugL`/`plugR`/`sparkPulse` (`404.html`) dan `cloudFloat`/`boltFlash`/`wifiPing`/`ringSpin` (`offline.html`) lengkap dengan *pointer-parallax* dan *tap-spark/pulse*.

* **Aksesibilitas & Ergonomi Sentuh**: Target sentuh minimum `44×44px` pada `<= 767px`, `.desktop-kbd` tersembunyi pada `@media (hover: none), (pointer: coarse)`, `:focus-visible` ring, `env(safe-area-inset-*)`, dan dukungan `@media (prefers-reduced-motion: reduce)`.

## 10. Kamus Skema RDBMS (12 Tabel) & Kontrak Endpoint `Code.gs.txt`

* **12 Tabel Google Sheets (`SCHEMA_SPECS`)**:

   1. `SmartLog_DB`: `state_json`, `updated_at`, `version` (state JSON utama terpecah chunk `45.000` char/sel).

   2. `AI_System_Prompt`: `parameter`, `content` (override instruksi sistem Asisten AI).

   3. `Users`: `user_id`, `role`, `name`, `email`, `phone`, `created_at`, `updated_at`, `updated_by`.

   4. `Packages`: `package_id`, `category`, `name`, `mode`, `public_price`, `kuota_min`, `kuota_max`, `tipe_alur`, `show_public`, `created_at`, `updated_at`, `updated_by`.

   5. `Projects`: 24 kolom (`project_id`, `client_id`, `package_id`, `title`, `event_date`, `event_time`, `status`, `paid`, `stage`, `link_gdrive_utama`, `sop_status`, `label_antrean`, kuota/revisi, 4 timestamp fase SOP, `created_at`, `updated_at`, `updated_by`).

   6. `Projects_Archive`: 24 kolom identik dengan `Projects` (proyek selesai > 14 hari dari `archiveExpiredProjects_`).

   7. `Logs`: 15 kolom (`log_id`, `project_id`, `client_id`, `package_id`, `event_date`, `title`, `mode`, `hours_actual`, `direct_cost`, `income`, `net_profit`, `status`, `created_at`, `updated_at`, `updated_by`).

   8. `Tasks`: `task_id`, `project_id`, `title`, `due_date`, `priority`, `done`, `created_at`, `updated_at`, `updated_by`.

   9. `ChatHistory`: `chat_id`, `role`, `client_id`, `question`, `reply`, `created_at`, `updated_at`, `updated_by`.

  10. `Log_Sortir_Foto`: `session_id`, `project_name`, `session_date`, `total_photos`, `passed_photos`, `rejected_photos`, `best_shots`, `created_at`, `updated_at`, `updated_by`.

  11. `Sync_Meta`: `key`, `value`, `updated_at` (`global_version` untuk `CHECK_VERSION`).

  12. `Archive_History`: `record_type`, `record_id`, `project_id`, `status`, `record_date`, `title_or_client`, `amount_or_info`, `archived_at`, `raw_payload_json` (arsip tahunan > 365 hari via `archiveOldRecords()`).

* **Endpoint `doGet` / `doPost` (`Code.gs.txt`)**:

  * `PING` (`GET`/`POST` cepat tanpa `SpreadsheetApp`), `GET ?action=public_portal` (portal bio publik terisolasi tanpa `appToken`), `CHECK_VERSION` (`CacheService` 600s), `sync_pull` / `sync_pull_owner`, `sync_push`, `DELTA_PUSH`, `INCREMENTAL_PULL`, `ASK_ASSISTANT`, `SAVE_AI_CONFIG`, `deep_self_check`, `auto_heal` (`heal_db_json`), `create_gcal_event`, dan `simpan_log_sortir_foto`.

## 11. Matriks Alur Reaksi UI/UX & Rantai Sebab-Akibat Lintas Fitur (`Klik A → Reaksi B → Dampak C`)

Bagian ini memetakan secara menyeluruh bagaimana **setiap aksi pengguna (`A`)** memicu **reaksi sistem/UI (`B`)** dan **dampak berantai pada fitur/penyimpanan/backend lain (`C`)**, sehingga perubahan di satu modul selalu terprediksi dan bebas regresi.

### 11.1 Booting, Autentikasi, Isolasi Role & Siklus URL

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Buka URL tanpa parameter (`index.html`) | Memuat `S` dari `localStorage` (`STORE_KEY`), menjalankan `applyThemeTokens()`, `BootPull` (jika `gasUrl` ada), lalu merender `V = S.cfg.defaultLanding`. | Karena mode default `owner`, seluruh 13 rute sidebar, `CloudAdapter` auto-sync, dan editor penuh aktif. | 
| Buka **Link Bio Global** (`?role=client&gas=...`) | `IS_PUBLIC_BIO_MODE = true`, `isBioGlobal() = true`. Parameter `?tok=` diabaikan; `?gas=` hanya disimpan di memori sesi. | Karena pengunjung publik tidak boleh menimpa data perangkat/mencuri token: `save()`, `CloudAdapter`, dan `saveCalcSim()` **diblokir** menulis ke `localStorage`; UI menyembunyikan tombol ganti mode, Invoice, dan Stepper SOP. | 
| Buka **Magic Link Personal** (`?pid=...&key=...&gas=...`) | Memanggil `public_portal` (`doGet`) di `Code.gs.txt` dengan `sessionId`; memvalidasi `accessKey` dan batas kedaluwarsa `CLIENT_SESSION_DAYS` (default `60` hari). | Jika valid & belum kedaluwarsa → Portal Client menampilkan progres 1–4 proyek tersebut, panel SOP pilih foto/Drive, dan Invoice *read-only*. Jika melewati `CLIENT_SESSION_DAYS` → mengembalikan `sessionExpired: true` (`expired_60d`) dan mengunci unduhan. | 
| Owner klik **Beralih ke Mode Client** | Jika `IS_PUBLIC_BIO_MODE` false → `S.roleMode = 'client'`, `render()`, `data-role="client"` diterapkan pada `<html>`. | Sidebar disembunyikan, padding-left `.app` di-reset ke `0`, dan seluruh data HPP/profit/kasbon tidak dirender ke DOM demi privasi saat perangkat ditunjukkan ke klien. | 
| Client/Owner klik **Kembali ke Mode Owner** | Jika `S.ownerPin` / `S.ownerPinHash` aktif → membuka `#pinModal`. | Salah PIN 3× berturut-turut → memicu **Brute-Force Cooldown 30 detik** (`pinLockUntil`), menonaktifkan input PIN sementara hingga timer habis. | 

### 11.2 Navigasi Global, Sidebar, Topbar, Search & Tema/Motion

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Klik tombol **Collapse Sidebar** (`data-a="toggleCollapse"`) | Mengubah `html[data-collapsed="1"/"0"]` **tanpa memanggil `render()`**; menyimpan state dengan *debounce* `320ms`. | Karena tidak memicu `render()` ulang DOM, transisi CSS *Curtain Slide* (`260ms`) berjalan mulus 60 FPS. Saat `1`, `.lbl`, `.logo-brand`, dan teks `.ni` tersembunyi bersih dan `.ni` menyusut ke `44×44px` agar tidak terpotong. | 
| Ketik di **Quick Search** (`#quickSearch`) | Menampilkan popover `.srch-pop` (`z-index: 120`) dengan hasil lintas `jobs`, `bookings`, `tasks`, dan `katalogLayanan`. | Klik hasil langsung mengubah `V` ke modul terkait dan menyorot item; di HP, tombol kaca pembesar membuka modal pencarian ber-backdrop blur (`Tier 2–4`). | 
| Klik **Privacy Mode** (ikon mata) | Toggle `S.privacyMode`, membungkus angka finansial (`rp()`) dengan blur/masking. | Melindungi omzet/laba bersih dari intipan layar saat studio sedang ramai tanpa mengubah data asli di `S`. | 
| Ubah **Tema / Moodboard / Aksen** (`SET_TAB === 'theme'`) | `applyThemeTokens()` menghitung luminansi YIQ warna aksen (`--pr`) dan menentukan `--on` (`#0F172A` vs `#FFFFFF`) serta `--accent-text-safe`. | Menjaga kontras WCAG AA di seluruh tombol, badge, dan kartu pada 5 tema sekaligus menyinkronkan warna status bar PWA (`<meta name="theme-color">`). | 
| Ubah **Mode Animasi → Off** (`S.cfg.anim = 'none'`) | Menulis `data-anim="none"` pada `<html>`. | Mematikan transisi & animasi pada `.app`, `.side`, `.modal-card`, `.cl-slide`, `.cl-deck-shadow`, dan `.tile` agar perangkat lambat atau pengguna sensitif gerak tetap responsif seketika. | 
| Ubah **Gaya Tab Bar HP** (`classic` / `pill` / `floating` / `fab`) | `getMobTabSlots()` menyusun 4–5 slot tab bawah; pada `isBioGlobal()` slot Invoice otomatis diganti agar tidak ada tab ganda. | Perubahan langsung memengaruhi layout `.tabbar` mobile dan posisi `.notif-stack` agar toast tidak menabrak tombol bawah. | 

### 11.3 Dashboard (`home`) & Audit Bisnis (`notif`)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Filter periode (`Bulan Ini` / `Kuartal` / `Tahun` / `Semua`) | Menghitung ulang KPI (`Omzet`, `Laba/Jam`, `Job Tercatat`, `Di Bawah Target`) dan progress ring `Monthly Goals`. | Nilai target membandingkan `netMo` terhadap `S.cfg.umk` (Living Goal) dan `S.cfg.goalRevenue` / `S.cfg.goalJobs`. | 
| Klik filter di **Studio SOP & Production Queue** | Menyaring antrean proyek berdasarkan fase (`Overdue >30h`, `Editing`, `Confirm/Rev`, `Dormant`, `Ready to Delete`). | Membantu Owner mendeteksi proyek yang melewati SLA hari kerja (`bizDaysBetween_`) sebelum link Drive otomatis kedaluwarsa. | 
| Klik **Tinjau Audit & SOP** / ikon Lonceng | Membuka `V = 'notif'` (atau panel audit) berisi peringatan job rugi/overrun, invoice jatuh tempo, dan log `S.notifs` (termasuk `conflictsSkipped` LWW). | Setiap aksi penyelesaian (lunasi invoice, tutup task, selesaikan SOP) otomatis membersihkan item peringatan terkait pada render berikutnya. | 

### 11.4 Alur Inti Bisnis: Kalkulator (`calc`) → Katalog (`catalog`) → Catat Job (`catat`) → Log (`log`) → Laporan (`sum`)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Ubah input di **Kalkulator (`Mandiri`/`Freelance`/`Volume`)** | `calc-engine.js` menghitung HPP (`upah + overhead/jam + direct cost + kontingensi`), 5 Tier Margin (`Harga ÷ (1 - margin - pajak - feePayment)`), dan `Cek Pasar`. | Hasil tidak mengubah database utama sampai user menekan **Kirim ke Catat Job** (`sendCalcToCatat`) atau **Simpan ke Katalog**. | 
| Klik **Kirim ke Catat Job** (`sendCalcToCatat`) | Mengisi `S.draft` dengan mode, layanan, estimasi jam (`estHours`), estimasi biaya (`estCost`), dan harga deal (`income`), lalu pindah ke `V = 'catat'`. | Memberikan pembanding otomatis **Estimasi vs Aktual** saat job selesai nanti untuk mendeteksi *overrun* jam atau biaya. | 
| Klik **Template Cepat** di `Catat Job` (`useTplCatat`) | Mengisi form `Catat Job` sesuai preset `S.templates` dan menyaring dropdown layanan berdasarkan Mode template. | Mempercepat input job rutin sekaligus menjaga konsistensi pencatatan jam & kategori. | 
| Isi nama kru di **Catat Job** (`#jf_crew_name`) | Mencocokkan nama (case-insensitive) ke `S.freelancerRates`; jika cocok, mengisi otomatis `#jf_crew_fee` (`dataset.autoFilled = '1'`). | Saat job disimpan, `S.freelancerRates[nama]` diperbarui dengan tarif deal terbaru; dapat dikoreksi/dihapus kapan saja di `Pengaturan → Master Data → Freelance`. | 
| Simpan **Catat Job** (`Status: Selesai` atau `Draft`) | Menambah entri ke `S.jobs` + `S.logs` (via `reconcileLogsAndJobs()`), memicu `save('log_job')` & `CloudAdapter.enqueue()`. | Jika status `Draft`/belum lunas → otomatis muncul di daftar tagihan **Buat Invoice** dan peringatan **Audit**. Jika `Lunas/Selesai` → langsung menambah omzet & laba bersih di **Dashboard** dan **Laporan & Analitik**. | 
| Hapus Job / Log (`delJob`) | Memindahkan item ke `S.trash` dan mencatat ID ke `_deletedIds` (maks. 100 terakhir). | Saat `mergeStatesById` atau `DELTA_PUSH` berjalan di multi-perangkat, `_deletedIds` mencegah item yang sudah dihapus muncul kembali (*zombie record*) dari perangkat lain. | 

### 11.5 Jadwal (`sched`) → Task (`tasks`) → SOP 5-Fase → Invoice (`inv`) → Portal Client

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Klik paket di **Katalog** atau tanggal di **Jadwal** pada **Mode Bio Global** | Membuka modal mini-form `#pinModal` (`openWaBookModal`) berisi Nama, Paket, Tanggal, dan Catatan. | Klik **Kirim ke WhatsApp** menyusun pesan terstruktur ke nomor `S.vendor.wa` (jika kosong, muncul peringatan aman tanpa crash). Tidak ada penulisan ke database. | 
| Klik **Simpan Jadwal** (Owner) + opsional **Kirim ke Google Calendar** | Menambah entri ke `S.bookings` (dengan `accessKey` unik), dan bila dipicu mengirim `create_gcal_event` ke `Code.gs.txt`. | Jadwal otomatis tampil di Agenda Dashboard, Kalender Jadwal, dan dropdown **Target Pengaturan** di `Portal Client & Galeri`. | 
| Owner isi **Link Drive Seleksi** & atur **Kuota SOP** di `Portal Client` | Mengatur `waktu_link_diserahkan`, `kuota_min`, `kuota_max`, `kuota_addon_edit`, `tipe_alur`, lalu `sync_push`. | Klien di Magic Link melihat daftar foto yang harus dipilih beserta validasi kuota real-time. | 
| Klien submit pilihan foto / add-on / revisi / setujui final di **Magic Link** | Mengirim `sop_client_action` ke `Code.gs.txt` (`LockService`). Backend memvalidasi `accessKey`, kuota, dan batas 2 hari kerja revisi. | Mengubah `status_sop` (`EDITING` / `REVISION_WORK` / `FINAL_COMPLETED`), memperbarui tabel `Projects` via `upsertRowByPk_()`, dan mengembalikan state SOP tersanitasi. | 
| Owner klik **Status Lunas** (`cc_bk_paid`) atau `lockDownload = 'auto'` | Mengubah `bk.paid = true`; saat `filterStateByRole()` / `public_portal` membaca ulang, `allowUrl` menjadi `true`. | Link unduhan hasil akhir (`dlUrl` / `link_gdrive_utama`) otomatis terbuka di Portal Client, hingga melewati batas `sopKeepDays` (default `14` hari kerja) lalu otomatis disembunyikan/diarsipkan. | 
| Klik **Buat Invoice** dari Job / Booking / Manual → **Ekspor JPEG / PDF** | `canvas-export.js` merender kop studio (`S.vendor.logoImg` atau `logoText`), nomor (`invPrefix + DDMMYY`), item, diskon, DP, rekening, dan `invQuote`. | Nominal Invoice dapat disinkronkan balik ke Job (`inv_sync_amount`); di Mode Client, seluruh input dikunci *read-only* dan hanya menyediakan Ekspor + Konfirmasi Bayar WA. | 
| Klik / Geser **Carousel Portofolio 3D** di Portal Client | `syncClientDeck()` memperbarui `translate3d`, `rotateY`, `scale`, dan `.cl-deck-shadow` secara langsung tanpa `render()`. | Klik kartu paling depan (`offset === 0`) otomatis menyaring **Katalog Paket** ke kategori karya tersebut (`CAT_FILTER`) dan membuka `V = 'catalog'`. | 

### 11.6 Smart Assistant (`ai`) & Sinkronisasi Prompt Backend

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Kirim pertanyaan di **Smart Assistant** (`sendAi`) | `buildAiLiveContext()` merangkum telemetri studio aktual; jika `gasUrl` aktif & online → kirim `ASK_ASSISTANT`/`ai_chat` ke `Code.gs.txt`. | `Code.gs.txt` menggabungkan `System_Instruction` + `Catatan_Tambahan` dari sheet `AI_System_Prompt` dengan aturan ketat `MODE CLIENT` (dilarang bocor HPP/profit) atau `MODE OWNER`. Jika API Key kosong/gagal → otomatis jatuh ke `answerAssistantRichLocal()` (offline FAQ + `timeGuardOn` jam operasional `workStartHour`–`workEndHour`). | 
| Klik **Terapkan ke Catatan Invoice / Daftar Tugas** di balasan AI | Menyalin ringkasan teks AI ke `INV.notes` atau membuat task baru di `S.tasks`. | Mempercepat alur draf penawaran & tindak lanjut tanpa salin-tempel manual. | 

### 11.7 Pengaturan Owner (7 Tab) & Mesin Sinkronisasi Cloud (`CloudAdapter` ↔ `Code.gs.txt`)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Ubah **Profil, Harga, Alat, Overhead, atau Master Data** | `save(reason)` memperbarui `_localUpdatedAt`, `localStorage`, dan memanggil `CloudAdapter.enqueue()`. | Perubahan di tab *Harga* / *Alat* / *Overhead* langsung memengaruhi perhitungan `getSetupMetrics()` di *Kalkulator*, *Katalog* (HPP & Margin live), dan *Target Laba/Jam* di *Dashboard*. | 
| Ubah **Masa Berlaku Link Klien** (`clientSessionDays`) atau **Retensi SOP** (`sopKeepDays`) | Tersimpan di `S.cfg`, lalu saat `sync_push` dikirim ke `Code.gs.txt`, nilai disimpan ke `ScriptProperties` (`CLIENT_SESSION_DAYS`, `SOP_KEEP_DAYS`). | `handlePublicPortal_()` membaca `CLIENT_SESSION_DAYS` secara O(1) dan `sanitizeSopForClient_()`/`archiveExpiredProjects_()` memakai `SOP_KEEP_DAYS` tanpa perlu edit kode manual. | 
| Klik **Muat / Simpan `AI_System_Prompt`** (`loadPromptSheet` / `savePromptSheet`) | Mengirim `GET_PROMPT` / `UPDATE_PROMPT` (`ownerActions` + `LockService`) ke `Code.gs.txt`. | Memperbarui sel `B2:B3` sheet `AI_System_Prompt` sehingga perilaku CS & analis AI langsung berubah untuk Owner maupun Client. | 
| Klik **Arsipkan Data > 1 Tahun** (`runArchiveOldRecords`) | Menampilkan dialog konfirmasi `showConfirm`; jika disetujui → memanggil `ARCHIVE_OLD_RECORDS` (`archiveOldRecords()`). | Memindahkan baris `Logs` dan `Projects_Archive` selesai yang berumur `> 365` hari ke `Riwayat_Arsip` agar Google Sheets tetap ringan di bawah batas sel. | 
| Klik **Jalankan Self-Check** (`runSelfCheck`) | Menguji 7 lapisan (Browser, Storage, Cache, Sync, `deep_self_check` RDBMS/LockService/RBAC/Gemini di `Code.gs.txt`) dan mencatat ke `S.diagLogs`. | Jika ditemukan header sheet rusak atau rate-limit macet, tombol **Auto-Fix** (`auto_heal`) memperbaiki skema `SCHEMA_SPECS` & cache secara otomatis. | 
| Terjadi konflik timestamp saat `sync_push` (`srvMs > baseMs + 3000`) | Server menolak overwrite mentah (`status: 'conflict'`), lalu `CloudAdapter` menarik state server dan menjalankan `mergeStatesById(loc, srv)` (LWW + proteksi `_deletedIds`). | Mencegah data dari perangkat A menimpa perubahan terbaru dari perangkat B secara diam-diam. | 

### 11.8 Modul `/sortir/` (Sortir Foto Cerdas)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Klik **Pilih Folder** (`file-adapter.js`) | Membaca file JPEG/RAW via `showDirectoryPicker` (atau `webkitdirectory`), mengekstrak EXIF (`DateTimeOriginal`, `Orientation`, `Model`) di `raw-extractor.js`. | Jika jumlah RAW `> 1.500` pada perangkat `Tier 1–2`, muncul peringatan pengamanan memori sebelum analisis dijalankan. | 
| Jalankan **Analisis AI** (`worker-pool.js` + `culling-worker.js`) | Membagi tugas ke `2–8` Web Worker sesuai `Tier` perangkat (`detectBatteryThermalGuard` otomatis menurunkan worker jika baterai `<= 20%`). | Menghitung skor ketajaman wajah (`Batas Tajam Wajah Min`), pencahayaan wajah, kedipan mata MediaPipe (`EAR >= 0.18`), dan pengelompokan burst `dHash`, lalu menyimpan sesi ke IndexedDB (`SmartLogSortirDB`). | 
| Geser **Slider Sensitivitas** (`#rngMinSharp`, `#rngMinBright`, `#rngMaxBright`, `#chkRequireEyes`) | Mengevaluasi ulang status lolos/gagal seluruh foto secara **real-time 0ms** di memori tanpa mengulang inference Web Worker. | Langsung memperbarui badge filter dan tombol **Pilih Semua yang Lolos AI**. | 
| Klik **Bandingkan (2–4 Slot)** / **Sync Jam Kamera** | Menampilkan grid komparasi adaptif + reticle wajah (`Tab` siklus antar wajah); `Clock Sync` menyamakan selisih jam antar bodi kamera berdasarkan EXIF `Model`. | Urutan kronologis multi-kamera menjadi akurat saat burst grouping dan ekspor ke klien. | 
| Klik **Ekspor (ZIP / XMP / Copy Folder / Script `.bat`/`.command`)** + **Kirim Log ke Sheets** | Menulis metadata rating `.xmp` non-destruktif atau menyalin file terpilih dengan proteksi anti-tabrakan nama `_2`; opsional mengirim `simpan_log_sortir_foto` ke `Code.gs.txt`. | Tercatat di tabel `Log_Sortir_Foto` Google Sheets sebagai riwayat produktivitas sortir studio. | 

### 11.9 Aksi Mikro, Utilitas Lintas Modul, Sampah, Backup & Branding (Kelengkapan Penuh)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Klik **Overtime / Kasbon Kru** (`toggleQuickAdjust` → `applyQuickAdjust`) | Membuka input cepat di baris Job (`Riwayat Log`) untuk menambah jam lembur atau kasbon kru. | Menghitung ulang `hours`, `cost`, dan `net` job terkait secara langsung, memperbarui KPI Laba/Jam di Dashboard & Laporan, lalu memicu `save('quick_adjust')`. | 
| Klik panah **Spotlight Dashboard** (`spotPrev` / `spotNext`) | Menggeser indeks kartu status prioritas (*Belum Lunas*, *Task Jatuh Tempo*, atau *All Caught Up!*) tanpa memuat ulang halaman. | Memudahkan Owner meninjau item mendesak satu per satu tanpa memenuhi layar Dashboard. | 
| Klik **Inspeksi / Paginasi Log** (`selLog`, `openLogInspect`, `saveActual`, `logPage`, `logLoadMore`) | Menampilkan rincian Estimasi vs Aktual dan membatasi render DOM sesuai `domPageSize` (`S.cfg.domPageSize`). | Mencegah DOM membengkak pada riwayat ratusan job (`Tier 1–2`); `saveActual` memperbarui angka aktual & memicu audit *overrun* baru. | 
| Klik aksi **Katalog Paket** (`useCatalogInCalc`, `useCatalogInCatat`, `useCatalogInInv`, `cloneCatPkg`, `toggleCatPub`, `toggleCatFeat`, `exportCatalogJpg/Pdf`) | Menyalin parameter paket ke *Kalkulator*, *Catat Job*, atau *Invoice*, menduplikasi paket, mengubah visibilitas publik (`showPublic`), menyematkan unggulan (`featuredMode`), atau merender brosur katalog via `canvas-export.js`. | `showPublic = false` langsung menyembunyikan paket dari Mode Client & tabel `Packages` publik; `useCatalogIn*` menjaga konsistensi harga deal tanpa ketik ulang. | 
| Klik **Jadwal & Kalender** (`schedView`, `shiftSched`, `pickSchedDate`, `dlIcs`, `editBooking`, `cancelEditBooking`, `delBooking`) | Mengganti tampilan Daftar/Kalender, menggeser bulan, memilih tanggal, atau mengunduh berkas `.ics` (*iCalendar*). | Berkas `.ics` dapat langsung diimpor ke Apple/Google/Outlook Calendar lokal; `delBooking` membersihkan slot tanggal pada kalender & Portal Client. | 
| Klik **Task Manager** (`fillTaskTpl`, `quickDoneTask`, `clearDoneTasks`, `taskFilter`, `editTask`, `cancelEditTask`, `delTask`) | Mengisi cepat dari template SOP, mencentang tugas selesai, atau membersihkan tugas selesai massal. | Tugas terbuka berstatus jatuh tempo otomatis muncul di **Agenda Dashboard** & **Business Audit**; saat dicentang selesai, badge notifikasi di sidebar & tabbar langsung berkurang. | 
| Klik **Arsip & Sinkronisasi Invoice** (`jobToInv`, `syncJobToInvoice`, `saveInvArchive`, `loadInvArchive`, `delInvArchive`, `newInv`, `addInvItem`, `delInvItem`) | Mengonversi job menjadi draf Invoice (`INV`), menyimpan/memuat arsip `S.invoices`, atau menyinkronkan balik nominal akhir Invoice ke Job asal. | Menjamin omzet tercatat di `S.jobs` dan `S.logs` selalu sama persis dengan total tagihan yang dikirim ke klien. | 
| Klik **SOP Admin Cepat** (`sopConfirmLink`, `sopConfirmTeamLink`, `sopConfirmEdit`, `sopConfirmFinal`, `sopReactivate`, `sopCopyPhotos`, `sopFilter`) | Mencatat stempel waktu SOP (`waktu_link_diserahkan`, `waktu_edit_diunggah`, `waktu_final_selesai`), mengaktifkan kembali proyek arsip, atau menyalin daftar nama foto pilihan klien. | Daftar nama foto (`sopCopyPhotos`) bisa langsung ditempel ke kotak pencarian `/sortir/` atau Finder/Explorer untuk seleksi cepat. | 
| Klik **Sampah, Backup & Reset** (`restoreTrash`, `emptyTrash`, `purgeTrash`, `downloadJsonFile`, `exportCsvLog`, `exportExcel`, `exportData`, `importJson`, `clearSamples`, `resetAll`, `forceClearCache`) | Mengembalikan/menghapus permanen item di `S.trash`, mengunduh cadangan `.JSON`/`.CSV`/`.XLS`, mengimpor JSON tervalidasi `Validate.schema()`, atau menghapus cache Service Worker & `localStorage`. | `emptyTrash`/`purgeTrash` menurunkan pemakaian kuota `localStorage` (`>70%`); `resetAll` menjaga `gasUrl`, `appToken`, dan `ownerPin` tetap utuh agar koneksi cloud tidak putus. | 
| Klik **Branding, Favicon, Alat & Bantuan** (`downloadPwaIcons`, `setBrandPreset`, `setBrandDot`, `clearBrandCustomLogo`, `resetAppearance`, `resetBrandIdentity`, `enableGearFund`, `bumpUmk`, `confirmDelGear`, `confirmDelOverhead`, `toggleIsland`, `tip`, `retryConnCheck`, `copyPairUrl`, `copyGasCode`, `installPwaApp`) | Mengekspor ikon PNG `512px` & `192px`, memperbarui favicon adaptif `64×64`, mengaktifkan cadangan dana alat di overhead, menguji koneksi cloud, menyalin Link Pairing/Code.gs, memicu prompt instalasi PWA, atau membuka popover Glosarium (`tip`) & Dynamic Island (`toggleIsland`). | Menjaga seluruh identitas visual, aset PWA, metrik HPP, dan dokumentasi glosarium tetap sinkron lintas perangkat tanpa edit kode manual. |


## 12. Riwayat Versi & Pembaruan

Seluruh catatan rilis kronologis (`v2.5.0` – `v4.6.1`) telah dipisahkan ke [`CHANGELOG.md`](./CHANGELOG.md) agar dokumen arsitektur ini tetap ringkas dan optimal dibaca secara utuh.


## Arsip Historis Fitur (Catatan Rilis Sebelumnya)
> Bagian di bawah ini mendokumentasikan arsitektur saat fitur pertama kali dirilis (`v5.7.10–v6.0.14`). Versi aktif berjalan selalu mengacu pada header dokumen (`v6.3.9`).

### Sinkronisasi ID/EN Lintas Modul (`v5.7.10`)
- **`js/app-events.js`**: `toggleLang` kini ikut menyinkronkan `SL_STUDIO_BRAND.lang` di `localStorage`; baik `toggleLang` maupun `setLang` memperbarui `document.documentElement.lang` serta memancarkan event kustom `smartfg:langchange`.
- **`studio/index.html` & `studio/js/studio-app.js`**: `applyLanguage()` kini memproses `data-i18n-title-id/en`, `data-i18n-ph-id/en`, dan `data-i18n-aria-id/en`; 27 elemen statis/modal Studio Layout (termasuk tooltip Guides/Safe Zone/Trim/Ref Cloner, opsi kualitas AI Cutout, Lock Page, modal Strip Preview, dan modal Koreksi Kuas Cutout AI) kini tersinkron penuh ID/EN. Toast error `'Gagal impor PNG.'` dibungkus `L(...)`.
- **`js/ai-assistant.js`**: Seluruh cabang **Owner Mode** (`compact1p`, `tone_toggle`, `profit_target`, `pricing_discount`, `audit_time_cost`, `billing_schedule`, `client_comm`, `sop_status`, `promo_sales`, `sync_storage`, `studio_export`, `client_packages`, `app_overview`, dan respons default) serta baris kuota Client Mode kini bilingual penuh mengikuti `S.lang`.
- **`js/app-views-tools.js`**: 6 string FAQ (`hours`, `account_app`, `offline_backup`, `troubleshoot`, `privacy_sec`) kini dibungkus `L(id, en)`.


## Peningkatan Sortir Foto v5.7.11 (RAW 12 MB, Filter Belum Diputuskan, Estimasi GB & Auto-Advance P/X)
- **`sortir/js/raw-extractor.js`**: `FALLBACK_SCAN_SLICE` diperluas ke `12 MB` (`12582912` byte) dengan `LARGE_PREVIEW_BYTES = 204800` (`200 KB`). `scanLargestEmbeddedJpeg()` menggunakan `isValidJpegStartMarker()` dan `soiStack` untuk melacak blok `0xFFD8 ... 0xFFD9` bersarang agar thumbnail EXIF di dalam `APP1` tidak memutus preview resolusi penuh pada `.CR3`/`.ARW`/`.NEF`/`.CR2`/`.RAF`.
- **`sortir/index.html` & `sortir/js/studio-ui.js`**:
  - Ditambahkan tab filter **`Belum Diputuskan`** (`data-filter="undecided"`, `#cnt-undecided`, terjemahan ID/EN `Belum Diputuskan` / `Undecided`).
  - Ditambahkan helper `formatPickedSizeEstimate()` dan `computePickedTotalBytes()` yang menjumlahkan ukuran byte foto `picked` beserta pasangan `pairedRawFile`/`rawFile`/`rawEntry` untuk ditampilkan langsung pada `#btnExportLabel` dan `#batchInfoText`.
  - Ditambahkan sakelar kompak **`Auto-Lanjut (P/X)`** (`#loupeAutoAdvanceBtn` & `#zoomAutoAdvanceBtn`, `localStorage` `SL_SORTIR_AUTO_ADVANCE`, default aktif) dengan umpan balik visual `120ms`, proteksi klik ganda, dan berhenti rapi di foto terakhir.


## Client Photo Picker & Album Proofing Interaktif (`v5.8.0`)
- **Repositori Resmi**: `https://hellokhafproject-blip.github.io/smart-fg/` (App Version: `5.8.0`, Service Worker: `smartlog-offline-v5.8.0`).
- **Isolasi RBAC Ketat**: Interactive Photo Picker Card (`#cpkRoot`) **HANYA** dirender pada Magic Link Personal (`!isBioGlobal() && !!ACTIVE_PID && !SESSION_EXPIRED`) dan tersembunyi 100% pada Link Client Global (`?role=client`).
- **Anti-Bloat Google Sheets (`45.000` char/sel)**: Tidak menyimpan base64 gambar di sheet; hanya nama/nomor file ringkas (`sop.daftar_kandidat_foto`, dukungan rentang `ANG0001..ANG0385` / `0001-0385`, maks `1.500` entri), `sop.harga_addon_foto` (default `25000`), `sop.pilihan_foto`, `sop.pilihan_addon_foto`, dan `sop.catatan_foto` (maks `120` char/catatan, maks `200` kunci).
- **Panel Admin Owner (`renderSopAdminPanel`)**: Input `daftar_kandidat_foto` dengan counter live, input `harga_addon_foto`, pratinjau `catatan_foto`, tombol **`Buka Kunci Pilihan Klien`** (`sopUnlockSelection`), dan tombol **`Impor Pilihan ke Sortir`** (`goSortirWithClientPicks`).
- **Jembatan 1-Klik ke `/sortir/`**: `goSortirWithClientPicks` menyimpan gabungan `pilihan_foto + pilihan_addon_foto` ke `sessionStorage` (`sl_sortir_client_picks`), membuka `./sortir/`, dan `sortir/js/studio-ui.js` otomatis mengisi & membuka modal **Daftar Klien WhatsApp** (terhubung dengan filter `Belum Diputuskan` & estimasi `~X.XX GB`).
- **Backend `Code.gs.txt` & `copyGasCode`**: `sop_client_action` (`submit_selection`) dan `sanitizeSopForClient_` diperbarui untuk memvalidasi kuota paket + add-on secara atomik di dalam `LockService`. `appKnowledgeGraph` diperbarui ke `v5.8.0`.

## Auto-Storyboarding Prompt-to-Carousel (`v5.8.1`)
- **Repositori Resmi**: `https://hellokhafproject-blip.github.io/smart-fg/` (App Version: `5.8.1`, Service Worker: `smartlog-offline-v5.8.1`).
- **Panel Brief di Tab Text (`studio/index.html`)**: Kartu lipat `#storyboardAiBox` di dalam `#rp_text` berisi input topik/klien (`#inpSbTopic`), jumlah slide (`#selSbCount`: `5`/`7`/`10`), gaya narasi (`#selSbStyle`: `poetic`/`tips`/`promo`), tombol `#btnGenerateStoryboard`, dan status `#sbStatusTxt` lengkap dengan lokalisasi `data-i18n-id/en`, `data-i18n-ph-id/en`, dan `data-i18n-title-id/en`.
- **Hybrid Storyboard Engine (`studio/js/studio-app.js`)**: Menggabungkan panggilan online `ASK_ASSISTANT` (`mode: 'storyboard'`) melalui `gasUrl` (parsing JSON ketat termasuk stripping *markdown fence*) dengan **Offline Storyboard Composer** (`buildOfflineStoryboard`) bilingual `ID/EN`. Naskah disuntikkan ke `state.pages` **tanpa menghapus foto yang sudah terpasang**, lalu memanggil `ensurePageLayers()`, `pushHistory()`, `refreshAll(true)`, dan `scheduleAutoSave()`. API uji diekspos melalui `window.SmartLogStoryboard`.
- **Backend `Code.gs.txt` & `copyGasCode`**: Endpoint `ASK_ASSISTANT` kini mendukung `payload.mode === 'storyboard'` dengan instruksi `storyboardRule` agar mengembalikan array JSON murni `[{"title","subtitle","quote","footer"}]` dari Slide 1 (*Hook Cover*) hingga Slide N (*CTA Penutup*). `appKnowledgeGraph` diperbarui ke `v5.8.1`.

## Kalkulator Paket Bundling & Proyeksi Cashflow 12 Bulan / BEP (`v5.8.2`)
- **Repositori Resmi**: `https://hellokhafproject-blip.github.io/smart-fg/` (App Version: `5.8.2`, Service Worker: `smartlog-offline-v5.8.2`).
- **Mesin Bundling (`js/calc-engine.js` — `SmartLogCalc.computeBundling`)**: Menggabungkan `2–4` paket dari `S.katalogLayanan`, menghitung total harga normal, penghematan efisiensi overhead/admin/trip (`ohSavePct`) serta transport/biaya langsung gabungan (`transportSaveRp`), HPP gabungan, **Batas Diskon Bundling Maksimal (%)** agar margin tetap di atas **`Tier 1 (Aman)`**, serta menyediakan `combinedServiceObj` siap simpan ke katalog.
- **UI Sub-Tab `Bundling` (`js/app-views-core.js`, `js/app-events.js`, `index.html`)**: State `C_BND` disimpan di `saveCalcSim()`. Dilengkapi tombol **`Simpan sebagai Paket Bundling di Katalog`** (`saveBundleToCatalog`), **`Catat sebagai Job`**, dan **`Buat Invoice`**.
- **Proyeksi Cashflow 12 Bulan & BEP (`js/app-views-tools.js` — `renderSummary`)**: Menghitung **`BEP = Overhead Tetap Bulanan + Penyusutan Alat Bulanan`**, memetakan omzet terrealisasi (`S.jobs`) + proyeksi DP/pelunasan mendatang (`S.bookings`, tanpa double-count `jobId` & mengecualikan `Batal`) untuk 12 bulan berjalan, menandai bulan di bawah BEP sebagai **`Low Season Alert`**, dan menambahkan tombol cepat **`Buat Promo Low Season di Smart Assistant`** (`askLowSeasonPromo`) dengan dukungan **Privacy Mode (`rp(..., true)`)** dan lokalisasi **ID/EN**.

## All-in-One Delivery Kit & Extreme Static Auditor (`v5.8.3`)
- **Repositori Resmi**: `https://hellokhafproject-blip.github.io/smart-fg/` (App Version: `5.8.3`, Service Worker: `smartlog-offline-v5.8.3`).
- **Tab `Paket Lengkap (1-Klik)` (`studio/index.html` & `studio/js/studio-io.js`)**: Antrean sekuensial ramah memori (jeda `60ms` antar-langkah/halaman + pembersihan `canvas.width = 0; canvas.height = 0` di blok `finally`) yang mengemas `01_Feed_Master.zip`, `02_Story_9x16.zip` (khusus mode Carousel, `1080×1920` vertikal *Magic Resize* + *Safe-Zone* non-destruktif), `03_Proofing_Klien_WA.pdf` (ringan ber-watermark anti-crop), dan `04_Caption_dan_Hashtag.txt` (UTF-8 caption, urutan slide, hashtag, dan *Alt-Text* Instagram) dengan progres langsung pada `#exportProgress`.
- **Perbaikan Bug Laten**: Memperbaiki `ReferenceError: opts is not defined` pada `transparentBg` di `renderPageToProofJpegBytes()` (`proofOpts.transparentBg`).
- **Auditor Otomatis `check_web_app.py`**: Skrip audit statis lintas-lapisan di root workspace (sintaks klasik/ESM/`Code.gs.txt`, inline `<script>`, duplicate IDs, kontrak `data-a` & `data-i18n`, referensi lokal `href`/`src`/`url()`, `manifest.json`, `sw.js` `CORE_ASSETS`, konsistensi versi `?v=`/`APP_VERSION`/cache, dan pemeriksaan keamanan dasar `innerHTML` / `Code.gs.txt` token).

## Tablet Ergonomics & Sliding Active Pill Parity (`v5.8.4`)
- **Repositori Resmi**: `https://hellokhafproject-blip.github.io/smart-fg/` (App Version: `5.8.4`, Service Worker: `smartlog-offline-v5.8.4`).
- **Studio Layout (`studio/css/studio.css`, `studio/js/studio-ui.js`, `studio/js/studio-io.js`)**: Penyelarasan toolbar tablet `768–1023px` (`justify-content: flex-start`, tinggi seragam `36px`, `.mob-tabs` pill-track terpusat `max-width: 520px`, modal scrollable `max-height: 88dvh`), ruang kanvas lebih lega di `1024–1199px` (`192px | 1fr | 268px`), serta animasi **sliding active pill** pada tab modal ekspor `.exp-mode-tabs`.
- **Photo Culling (`sortir/index.html`, `sortir/js/studio-ui.js`)**: Penambahan indikator **sliding active pill** `#ftPill` pada `#filterTabs` (selaras dengan animasi `Carousel ↔ Magazine` & `Grid ↔ Loupe`, menghormati `prefers-reduced-motion: reduce`), serta penyelarasan breakpoint tablet `768–1023px` & `1024–1199px` (`.topbar`, `.toolbar`, tinggi seragam `36px`, `.loupe-film-item` `64×48px`, `.compare-grid` 2 kolom, dan dialog `max-height: 86dvh`).

## Sinkronisasi Menyeluruh & Audit Versi (`v6.0.13`)
- **Repositori Resmi**: `https://hellokhafproject-blip.github.io/smart-fg/` (App Version: `6.0.13`, Backend: `BACKEND_VERSION = '6.0.13'`, Service Worker: `smartlog-offline-v6.0.13`).
- **Backend `Code.gs.txt` & `copyGasCode`**: `BACKEND_VERSION`, `appKnowledgeGraph`, dan `ethicsAndMatrix` diperbarui dari `v6.0.1`/`v6.0.9` ke `v6.0.13` (identik byte-per-byte di `js/app-events.js`), mencakup dukungan live model discovery AI Studio (`LIST_MODELS`) dan mode persona `auto` adaptif.
- **UI & Diagnostics**: Prompt pintasan Smart Assistant (`js/app-views-tools.js:803`) disinkronkan ke `v6.0.13`, badge error runtime (`js/app-views-tools.js:1157`) diubah menjadi dinamis `v${APP_VERSION}`, serta komentar versi internal pada `sortir/index.html` diselaraskan ke `v6.0.13`.

## Sinkronisasi Fungsional, Asset & Runtime (`v6.3.9`)
- **Repositori Resmi**: `https://hellokhafproject-blip.github.io/smart-fg/` (App Version: `6.3.9`, Backend: `BACKEND_VERSION = '6.2.6'`, `REQUIRED_BACKEND_VERSION = '6.2.6'`, Service Worker: `smartlog-offline-v6.3.9`).
- **Perbaikan Migrasi Model Gemini**: Menghapus `'gemini-3.5-flash-lite'` dari daftar migrasi legacy di `index.html:583` agar tidak tertimpa ke `gemini-3.8-flash` saat reload.
- **Knowledge Graph Offline (`js/ai-assistant.js`)**: `DEFAULT_APP_VER`, `KNOWLEDGE_GRAPH.version`, dan metrik Studio disinkronkan ke `v6.3.9` (**130 Template**, **50 Series Presets**, **92 Font `.woff2`**, **78 Stiker `.webp`**, **12 Bingkai `.webp`** sesuai jumlah aktual file di disk).
- **Versi Modul & Backend**: `studio/js/reference-cloner.js`, `studio/js/studio-io.js`, `Code.gs.txt` (beserta `copyGasCode` di `js/app-events.js`) berada di `6.2.6`, frontend & aset di `6.3.9`.


### Pembaruan Modal Glass-Blur, Setup Perangkat Baru, Paginasi Diagnostik & a11y (`v6.3.9`)
- **Onboarding & Wipe**: `showDeviceSetupModal()` (URL GAS + App Token + PIN Owner, anti-autofill, keyboard-safe, *skippable*) & `wipeDeviceApp` (hapus `localStorage`, `sessionStorage`, 3 IndexedDB nyata `SmartLog_Snapshots`/`SmartLogSortirDB`/`SmartLogStudioDB`, `Cache API`, unregister `Service Worker`).
- **Modal & a11y**: `.modal` center adaptif dengan `-webkit-backdrop-filter: blur(14px)`, exit animation `modalGlassOut`, `role="dialog" aria-modal="true"` pada `#pinModal` & `#confirmModal`, serta handler `Escape` global.
- **SW Reload Guard**: `SW_UPDATED` menunda `location.reload()` (`window.__slPendingSwReload`) selama modal terbuka atau fokus berada di input.
- **Log Diagnostik & Perangkat Aktif**: Paginasi `diagPage` (`10/halaman` per kategori dengan tab angka tampil hanya bila `> 10` item, tersambung ke `ctx` bersama di `index.html`), redesain kartu **Perangkat Aktif**, tombol `Hubungkan Cepat`, dan grid simetris `Salin Code.gs`.
