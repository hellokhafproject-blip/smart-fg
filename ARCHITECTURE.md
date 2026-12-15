# Smart Log & Studio Suite V2 — Architecture Blueprint

* **App Version**: `4.4.1`

* **Live Hosting**: GitHub Pages (`https://hellokhafproject-blip.github.io/smart-log/`)

* **Backend**: Google Apps Script (`Code.gs.txt` → Web App `/exec`) + Google Sheets RDBMS + Gemini API (`gemini-3.8-flash`)

* **RBAC Model**: 2-Role Architecture (**Owner** & **Client**) — Crew role removed to maximize core stability, bundle efficiency, and cross-device performance.

## 1. File Inventory (Current Production Set)

| File | Role | Size | 
| ----- | ----- | ----- | 
| `index.html` | Core SPA shell: 13 rute UI, 5-Phase SOP, `safeStorageGet/Set`, `BroadcastChannel`, Privacy Mode, PIN 30s Cooldown, Isolasi `?role=client`, Self-Check 6 Lapisan, `domPageSize` pagination, `canvasExportScale`, PWA standalone splash bypass, LWW `conflictsSkipped` + riwayat `S.notifs`, monitor kuota `localStorage` (`>70%`), dynamic `beforeunload`, Quick Overtime & Kasbon Kru, jembatan `goStudioSmooth()` | 6,497 lines (\~913.6 KB) |
| `css/app.css` | Stylesheet utama SPA (5 tema + `--nav-shadow`, Mini-Rail Sidebar, Dedicated Tablet `768–1199px`, Universal Tactile `:active`, Frosted Topbar, 144px 7-Stop Mobile Scrim + Micro-Blur, 4-Style Ambient Navbar Shadow, Push Sidebar Tablet `768–1199px`, Menu `More` 1-Kolom + Blur, Modal & Glassmorphism) | 1,868 lines (\~115.2 KB) |
| `manifest.json` | Static PWA manifest (`#121216`, `display: "standalone"`, `assets/icon-192.png`, `assets/icon-512.png`, 3 app shortcuts) | 42 lines (\~1.0 KB) |
| `assets/icon-192.png` & `assets/icon-512.png` | Physical PNG PWA icons (KHAF studio camera logo with 20% safe padding on `#121216`) | 26.1 KB & 118.4 KB |
| `404.html` | GitHub Pages fallback for unknown subpaths (resolusi path dinamis, auto-theme, SVG plug) | 160 lines (\~9.7 KB) |
| `offline.html` | Service Worker fallback for offline refresh / shortcut launch (`tryReconnect()` + `?offline=1`) | 196 lines (\~11.5 KB) |
| `sw.js` | Network-First navigation, CSS, JS, Font & Sticker subresource SW (`smartlog-offline-v4.4.1` incl. `./css/app.css`, `./js/*.js`, `./sortir/*`, & `./studio/*`; **must remain at root** on GitHub Pages due to SW scope rules) | 224 lines (\~9.9 KB) |
| `js/device-profiler.js` | Global Adaptive Runtime Engine: 4-Tier Device Profiler (`Tier 1–4`), `getProfile()`/`getTier()`, `data-device-tier`, `data-input-mode`, `data-viewport`, & `data-low-spec` | 244 lines (\~7.5 KB) |
| `js/calc-engine.js` | Modular Calculation Engine (`SmartLogCalc`): `calcGearDepr`, `getSetupMetrics`, `computeMandiri`, `computeFreelance`, `computeVolume` | 304 lines (\~11.5 KB) |
| `js/defaults.js` | Kamus `I18N` (ID/EN), `UMK_REGIONS`, `GL_DATA`/`GL_LABELS`, `STD_CATS`, dan `defaultState()` (`SmartLogDefaults`) | 221 lines (\~21.3 KB) |
| `js/canvas-export.js` | Generator Canvas & PDF untuk Pricelist & Invoice (`SmartLogCanvas`) | 232 lines (\~12.2 KB) |
| `js/ai-assistant.js` | Modular AI Telemetry & Offline Composer (`SmartLogAI`): `buildAiLiveContext`, `answerAssistantRichLocal` | 196 lines (\~12.3 KB) |
| `Code.gs.txt` | GAS RDBMS backend (12 tables incl. `Sync_Meta`, `Log_Sortir_Foto` & `Archive_History`), fast `PING`, `public_portal` (incl. 60-day expiry guard), `CacheService` 600s, `LockService` (`15000ms`), `sanitizeCellText_`, LWW per-Record Conflict Guard (`upsertRowByPk_`, `batchSyncSheet_`, `DELTA_PUSH`), `archiveOldRecords()` | 1,598 lines (\~75.1 KB) |
| `sortir/index.html` | **Sortir Foto Cerdas** SPA with inlined 4"–4K + Tablet `768–1199px` CSS, `../js/device-profiler.js`, Tactile `:active`, Loader `%` + ETA + Cancel + `#batterySaverBadge`, `#btnClockSync` + `#clockSyncModal`, Sensitivity Panel, Zoom & Face-Cycling bar (`Wajah 1/N (Tab)`), `#zoomDetectBadge`, `.face-reticle`, `touch-action: manipulation`, Adaptive Portrait/Landscape Compare Grid, `#btnSendToStudio` handoff | 1,543 lines (\~63.6 KB) |
| `sortir/js/file-adapter.js` | Hybrid File Engine (`showDirectoryPicker` + `<input webkitdirectory>`), anti-collision `_2`, non-destructive `.xmp` merge, streaming ZIP, `.bat`/`.command` | 718 lines (\~24.7 KB) |
| `sortir/js/raw-extractor.js` | Pure `DataView` binary EXIF (`DateTimeOriginal`, `Orientation`, `Model`), embedded JPEG preview extractor, `normalizeCameraModelName()`, `applyCameraClockOffsets()`, `applyExifOrientationTransform()`, `getAdaptiveDeviceProfile()`, `getDeviceMaxPreviewDim()` (`1280`–`3200px`), & `buildCappedPreviewBlobUrl()` (fisik `ctx.rotate` EXIF `2–8`) | 703 lines (\~25.1 KB) |
| `sortir/js/lru-cache.js` | Adaptive LRU Cache (`ThumbnailLRUCache` `60`–`250` + `HighResPreviewLRUCache` `3`–`12` slots) with `setMaxEntries()` & `URL.revokeObjectURL()` | 186 lines (\~5.4 KB) |
| `sortir/js/db-session.js` | IndexedDB persistence (`SmartLogSortirDB`) for 1,000–5,000 photo culling sessions (incl. `faceBoxes`, `facesDetected`, `isFallbackHotspot`, `pruneOldSessions(15)`) | 226 lines (\~7.9 KB) |
| `sortir/js/culling-worker.js` | Module Web Worker (adaptive `aiAnalysisDim` `640`–`1280px`, single-truth `imageOrientation: 'from-image'`): Face-ROI brightness, MediaPipe Face Landmarker WASM (`numFaces: 12`, `EAR < 0.18`), `computeSharpnessHotspot4x4` fallback, 64-bit `dHash` | 581 lines (\~17.7 KB) |
| `sortir/js/worker-pool.js` | Adaptive Parallel Web Worker pool (`2`–`8` workers per Tier + `aiAnalysisDim`), `detectBatteryThermalGuard()` (`navigator.getBattery()` <= 20% cap 1–2 workers + `40ms` pause), Transferable `ArrayBuffer` + `clusterBurstPhotos` | 520 lines (\~17.8 KB) |
| `sortir/js/studio-ui.js` | `IntersectionObserver` + 4-concurrent thumb queue, Adaptive Tier Cache (`60`–`250` / `3`–`12`), Instant Thumbnail-First + Cancelable Async Upgrade (`++navRequestId`/`++cmpRequestId`), `150ms` nav throttle, Wrapper-Locked Face Reticle, Adaptive Split-Compare (`2`–`4` slots), Multi-Camera Clock Drift Sync, Battery Saver Badge, Tier 1–2 `>1.500` RAW Folder Guard, WhatsApp Client Matcher, dynamic `beforeunload` (`isScanning`/`isExporting`) | 2,453 lines (\~94.2 KB) |
| `studio/index.html` | **Studio Layout** SPA (`Carousel Sosmed` & `Magazine Cetak`): 3-step Workflow Bar (`#wfBar`), collapsible sidebars, Contextual Quick Bar (`#ctxQuickBar`), Filmstrip + Grid Overview (`G`) drag-reorder, interactive Canvas manipulation (`pointerdown/move/up`, resize handles, Z-order Layer panel), Drag-and-Drop tray/OS files, SVG icon system (`IC`/`ic()`), 300 DPI JPG/ZIP/PDF exporter, ID/EN & `smartlog.v4.unified` theme/favicon sync | 6,820 lines (\~372.2 KB) |
| `studio/js/layout-engine.js` | Modular Studio Render & Auto-Arrange Engine (`SmartLogStudioEngine`): `22` Themes, `15` Textures, `27` Frames, `42` Font Pairings, `53` PNG Stickers, `16` Output Presets (`5` Carousel + `11` Magazine), `50` Carousel Templates, `60` Magazine Spreads, `39` Art-Direction Series Presets, Anti-Monotony `autoArrangePages`, live DPI badge & bleed/spine guides | 3,849 lines (\~224.2 KB) |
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

* **v2.8.2 Custom Brand Identity, Local-First Boot & GAS Latency Optimization**:

  * **Physical PWA Icons**: `assets/icon-192.png` and `assets/icon-512.png` referenced by `manifest.json` (`#121216`, `standalone`) + `<link rel="apple-touch-icon" href="./assets/icon-192.png">` eliminating Android/iOS fallback "SL" boxes and white flash.

  * **Settings -> Appearance (Section 3: Identitas Brand & Launch Screen)**: Live Mini Preview, 8 Studio Preset SVG icons (`BRAND_PRESET_ICONS`), 5 Recording Dot colors (`BRAND_REC_DOTS`), custom logo upload auto-compressed via HTML5 Canvas to `256×256px` (`< 35 KB`), editable `launchTitle`/`launchSub`, `Reset ke Default`, and `Unduh Ikon APK/PWA (512px & 192px)` Canvas PNG exporter — synced across `#app-launch-screen` and sidebar brand logo.

  * **Local-First Boot (`< 20ms`) + `firePreWarmPing()`**: Renders `SmartLog_DB` locally in `< 20ms` while firing a non-blocking `?action=PING` request to pre-warm the GAS container in parallel.

  * **Calibrated `GAS_Latency` Thresholds**: `<= 3500ms` (Optimal Warm), `3501–6500ms` (Normal Cold Start), `> 6500ms` (High Latency).

* **v2.8.3 Crew vs. Freelancer Rate Card, 4-Flow SOP Drive, Log Hardening & Smart Assistant Cognitive Upgrade**:

  * **Mode & Log Integrity**: Added `refreshCustomSelect()` on Mode change (`Mandiri`/`Freelance`/`Volume`), aligned `ohShare` across preview/save/inspect, added `reconcileLogsAndJobs()` + `'logs'` in `mergeStatesById()` to eliminate missing/orphaned logs, fixed `#md_scope` (`includeEdit` vs `includePrint`) & `#md_crew` (`1` option), and added `requestAnimationFrame` scroll/resize tracking for open Desktop custom select popovers.

  * **Crew Pay vs. Freelancer Rate Card + 4-Flow SOP Drive**: Internal Crew (`hasCrew='1'`) auto-calculates pay from `katalogFreelance` + gear compensation (`+0%/+15%/+30%`); External Freelancer (`del_photo`/`del_full`) supports free-form deal fee, `S.freelancerRates` auto-memory, and studio benchmark comparison (`gearOwn` controls studio `ohShare` only). Added 4 SOP Drive flows (`out_client`, `in_then_out` with Fase 0 inbound team link, `in_review_out`, and `skip_sop` default for Freelance mode).

  * **Smart Assistant Cognitive Upgrade (`ASK_ASSISTANT`)**: Injects Live System Telemetry (`globalVersion`, `CloudQueue`, device mode, `currentHour`, last 5 jobs, unpaid drafts, catalogs), 21-Feature Knowledge Graph in `Code.gs.txt`, 10-turn conversation memory + anti-repetition (`temperature: 0.82, topP: 0.92`), Situational Problem-Solving Matrix, 6 Pillars Business Ethics + Time-Aware Guard (`< 07:00 || >= 21:00`), Dynamic Offline Composer, and Interactive Reply Action Bar (`Salin Draf`, `Kembangkan Variasi Baru`, `Padatkan 1 Paragraf`, `Ubah Nada (Lembut / Tegas)`).

  * **Client Portal Mobile UI/UX & Scrim CSS Variable (`v2.8.3` Polish)**: Removed inline JS background on `#mobile-nav-scrim` in favor of pure CSS `linear-gradient(to bottom, transparent 0%, var(--bg-app, var(--bg)) 72%)` at `z-index: 124` (1 level below `.tabbar` `125`), added `box-sizing: border-box; width: 100%; max-width: 100%; overflow-wrap: break-word` to `.cl-hero` & `.cl-glass` for `360px` viewports, tightened `[data-role="client"] .top` & `.cl-nav-bar` vertical spacing, shortened the Drive CTA to `Open Google Drive Gallery` / `Buka Galeri Google Drive`, added `tStatus()` for EN/ID session status localization (`Paid` / `Dibayar`), and isolated the Client `More` drawer (`renderMobDrawer`) strictly to client-accessible routes (`Packages`, `Invoice`, `Schedule`, `Photo Selection`, `Client Guide`, `Contact Studio`).

* **v2.8.4 Mobile Polish, Model Fallback Chain & Contextual Smart Assistant UI**:

  * **`#mobile-nav-scrim` 84px & Pure CSS Var**: Adjusted `#mobile-nav-scrim` height to `calc(84px + env(safe-area-inset-bottom))` at `z-index: 124` (`1` below `.tabbar` `125`) with `var(--bg-app, var(--bg))` so cards above the navbar remain uncovered across all 5 dark/light themes.

  * **Model Fallback Chain & Live Badge**: Added `gemini-2.5-flash-lite` to `modelChain` in `Code.gs.txt` and frontend direct fallback (`primary -> gemini-2.5-flash -> gemini-2.5-flash-lite -> gemini-2.0-flash`), tracking `AI_ACTIVE_MODEL` so the status badge reflects the actual responding model (or `Offline / Local Engine`).

  * **Contextual Action Bar & 360px Horizontal Strip**: `Copy Draft`, `Compact 1-Para`, and `Tone (Soft/Firm)` appear contextually on client/draft replies, `To Invoice` on billing/price replies; `.ai-live-strip` & `.ai-quick-chips` use `padding: 6px 12px` with smooth horizontal scroll, concise `#aiInp` placeholder, and 100% EN/ID localization (`Monthly Rev`, `Packages`).

* **v2.8.5 ASK_ASSISTANT Token Auth, Error Transparency & Strict Contextual Bar**:

  * **Dual Token Compatibility (`appToken` + `token`)**: Added `getAppToken()` (reads `S.cfg.appToken` or `AUTH_KEY`) and sends both `appToken` and `token` in `ASK_ASSISTANT` and `SAVE_AI_CONFIG` payloads; `Code.gs.txt` (`verifyAppToken`) accepts `payload.appToken || payload.token`.

  * **Explicit Error Surfacing (Zero Silent Catch)**: Removed silent swallow on `ASK_ASSISTANT` and `SAVE_AI_CONFIG` failures; server rejections (`UNAUTHORIZED`, `API_KEY_MISSING`, Gemini HTTP errors) surface directly inside the chat bubble (`⚠️ Gemini API Gagal: ...`) and toast notifications.

  * **Strict Contextual Action Bar**: Draft/Invoice refinement buttons (`Salin Draf`, `Padatkan 1 Paragraf`, `Ubah Nada`, `Variasi Baru`, `Ke Invoice`) render strictly when `isDraftOrClientMsg` or `isInvoiceRelevant` is true—completely hidden on greetings, general info, and error bubbles.

  * **`/sortir/` Smart Culling v2.8.5 Upgrades**: Added **Smart RAW+JPEG Pair Linking** (`linkRawJpegPairs` + `expandPairedEntries` in `file-adapter.js` for dual-file export & `.xmp` sidecars), **FNV-1a Binary Duplicate Detection** (`computeBinaryFingerprint`: `size` + first/last 16 KB), **3000ms Corrupt File Quarantine** (`extractPhotoPreviewAndMeta` 0 KB/header check + `DECODE_TIMEOUT_MS` `Promise.race` in `culling-worker.js` + `worker-pool.js` isolation), **Artistic Exposure Guard** (`Low-Key / Strobist` & `High-Key / Studio` protection across worker and 0ms sensitivity slider), **Single-Pass Lighting & Scene Classifier** (`Direct Flash`, `Slow Shutter`, `Natural Light`, `Candid`, `Portrait / Couple`, `Group / Event`, `Scene / Detail`, `Versi Edit` via optical EXIF + MediaPipe yaw), backward-compatible `SmartLogSortirDB` metadata persistence (`db-session.js`), and custom theme-matched `Gaya & Cahaya` dropdown (`sortir/index.html` + `studio-ui.js`).

* **v2.8.6 Mobile `360px` Polish, Multi-Stop Scrim & Accordion Chevron**:

  * **Stacked Brand Buttons (`< 480px`)**: `.mob-btn-2.brand-actions` switches to 1 column (`grid-template-columns: 1fr; width: 100%`) so `Unduh Ikon APK/PWA (512px & 192px)` and `Reset ke Default` never collide.

  * **Anti-White-Midpoint `#mobile-nav-scrim`**: Defined `--bg-app` across `:root` and `[data-theme="dark"]` and rebuilt `#mobile-nav-scrim` (`calc(96px + env(safe-area-inset-bottom))`, `z-index: 124`) using a 5-stop `color-mix(in srgb, var(--bg-app) ...)` easing gradient.

  * **Single Mobile Bottom Scroll Padding**: Removed duplicate `.app` bottom padding (`0`) and standardized `.main` mobile `padding-bottom: calc(104px + env(safe-area-inset-bottom))`.

  * **Accordion `<details class="adv">` & `Catatan` Spacing**: Replaced native browser triangles with a rotating right-aligned SVG chevron on `details.adv summary`, and added `margin: 4px 0 10px` below the `Catat Pekerjaan` status hint.

* **v2.8.7 Brand Identity & Launch Screen Clean Refactor**:

  * **Single Source of Truth (`S.brand`)**: Unified `S.brand = { mode: 'preset'|'upload', presetId: 'cam', dotColor: '#EF4444', customDataUrl: '', title: 'SMART LOG', subtitle: 'by KHAF PROJECT' }` in `smart-log-v2.html` & `js/store.js` with automatic legacy migration (`getBrand()` / `syncBrandMirrors()`). Removed duplicate logo uploaders from `Settings -> Profile` (replaced with a shortcut to `Settings -> Appearance`) while keeping Invoice Kop (`S.vendor.logoImg`) and `applyTabBranding()` automatically synced.

  * **Consistent 1:1 Studio Badge & Recording Dot**: `renderBrandBadgeHtml()` renders an `aspect-ratio: 1/1` `#18181F` container with proportional padding, `object-fit: contain`, and a top-right `dotColor` indicator (hidden when `'none'`) across Sidebar/Topbar, `#app-launch-screen`, and Settings Live Mini Preview.

  * **Anti-Stuck `#app-launch-screen` (`320px`–`4K`, `100dvh`)**: Added responsive `clamp()` sizing, `100dvh` safe-area framing, and an unconditional `1800ms` failsafe timeout (`dismissLaunchScreen(true)`) alongside `?from=sortir` / `sl_skip_launch` instant bypass.

  * **SVG-Safe Compressor & 100% Identical Canvas PNG Exporter (`512px` & `192px`)**: `#uploadBrandPresetLogo` accepts PNG/JPG/WEBP/SVG and auto-compresses to `<= 256×256px` (`< 35 KB` / `~48 KB` base64); `downloadPwaIcons` renders `#121216` background + 20% safe padding + `#18181F` inner studio box + active preset/custom logo + `dotColor` with a `300ms` stagger between `icon-512.png` and `icon-192.png`.

* **v2.8.8 Sortir Foto Cerdas (`/sortir/`) Non-Destructive Timeout & Style Filter Portal Fix**:

  * **Zero False-Positive `isCorrupt` (`15000ms` Timeout + Browser-Truth Validation)**: Raised `DECODE_TIMEOUT_MS` in `sortir/js/culling-worker.js` from `3000ms` to `15000ms` to prevent parallel WASM/RAW cold-load timeouts; timeouts and non-decode errors fall back gracefully to `aiCategory: 'auto'` (`isCorrupt: false`) instead of quarantining healthy photos. Relaxed `sortir/js/raw-extractor.js` so only `0 Byte` files or genuine browser `createImageBitmap` decode failures are marked `isCorrupt: true`, and ensured `Semua Foto` in `sortir/js/studio-ui.js` & `sortir/js/worker-pool.js` displays all non-duplicate photos.

  * **`#styleFilterBtn` Portal & Event Delegation (`sortir/index.html` + `sortir/js/studio-ui.js`)**: Removed `disabled` lock on `#styleFilterBtn`, added `pointer-events: none` to button child icons/labels, switched dropdown binding to `document` event delegation with `stopPropagation()`, and elevated `.c-sel-ov` portal to `z-index: 999` (Desktop `getBoundingClientRect()` floating popover / Mobile `< 768px` bottom sheet).

* **v2.8.9 Gemini Model Migration (`gemini-3.8-flash` / `gemini-4-hydrogen`), SW Cache Bump & DB Session Pruning**:

  * **Gemini Model Chain Upgrade (`Code.gs.txt` + `index.html`)**: Replaced deprecated `gemini-2.0-flash` / `gemini-2.5-flash` defaults with `gemini-3.8-flash` (Fast & Recommended) and `gemini-4-hydrogen` (Deep Reasoning), updated `modelChain` to `[primaryModel, 'gemini-3.8-flash', 'gemini-4-hydrogen', 'gemini-3-flash']`, simplified the Settings dropdown (`gemini-3.8-flash`, `gemini-4-hydrogen`, `Custom Model ID...`), and added automatic boot migration of legacy saved model strings to `gemini-3.8-flash`.

  * **Service Worker & IndexedDB Maintenance**: Bumped `sw.js` cache to `smartlog-offline-v2.8.9` (auto-deleting older cache keys on `activate`) and added `pruneOldSessions(15)` in `sortir/js/db-session.js` to retain only the 15 most recent culling sessions in `SmartLogSortirDB`.

* **v2.8.10 `404.html` & `offline.html` System, Accessibility & UX Hardening**:

  * **System & Routing Resilience**: Replaced hardcoded production URL in `404.html` with dynamic root-relative resolution (`/smart-log/index.html` vs `./index.html`), added safe multi-pass `localStorage` unwrapping (`{}{` / double-stringified JSON), synced `<html lang>`, `document.title`, and `<meta name="theme-color">`, and added dynamic `--pr` glow/shadow (`color-mix`) + auto-contrast button text (`--btn-tx`).

  * **Feedback, Accessibility & Laws of UX**: Added `404` path chip (`location.pathname`) + `Previous Page` secondary action; added live `status-pill` (`Offline Mode` / `Back Online`), `tryReconnect()` fetch ping feedback (`Checking...` / `Still offline`), and `Open Local Workspace` fallback in `offline.html`; added `:focus-visible` rings, `safe-area-inset` padding, and `@media (prefers-reduced-motion: reduce)` across both pages.

* **v2.8.11 Network-First + Offline Shell Bypass (`?offline=1`)**:

  * **`sw.js` (`smartlog-offline-v2.8.11`)**: Pre-caches both `./offline.html` and `./index.html` on `install`, refreshes `./index.html` in `CacheStorage` on successful online navigation, and serves cached `./index.html` when navigated with `?offline=1` while offline.

  * **`offline.html`**: Links **Buka Mode Lokal** to `./index.html?offline=1` and verifies `caches.match('./index.html', { ignoreSearch: true })` on load so the local-mode button only appears when an offline shell is genuinely cached.

* **v2.8.12 Cold-Start Self-Check Resilience, Gemini HTML Error Guard, Formula Sanitization & Annual Archiving**:

  * **Sequential Warm-Up & `18000ms` Timeout (`index.html` → `runDeepSelfCheckClient`)**: Executes `GET ?action=PING` first with an `18000ms` `AbortController` to wake idle Apps Script containers before dispatching `POST deep_self_check` (`18000ms` timeout), preventing premature `AbortError` failures on Cold Start.

  * **Auto-Flush `CloudQueue` After Self-Check (`index.html`)**: Automatically invokes `CloudAdapter.flush()` right after `deep_self_check` succeeds whenever `S.syncQueue.length > 0` and GAS is reachable.

  * **`ASK_ASSISTANT` `modelChain` HTML/404/429 Guard (`Code.gs.txt`)**: Continues iterating through `[primaryModel, 'gemini-3.8-flash', 'gemini-4-hydrogen', 'gemini-3-flash']` when `UrlFetchApp.fetch` returns HTML (`<!DOCTYPE html>`), `404`, or `429`, and strips raw HTML tags before returning diagnostic errors to the frontend.

  * **Spreadsheet Formula Injection Guard (`Code.gs.txt` → `sanitizeCellText_`)**: Prepends `'` to any string cell value starting with `=`, `+`, `-`, or `@` before writing to Google Sheets across `upsertRowByPk_`, `batchSyncSheet_`, `appendChatLog_`, and `simpanLogSortirFoto`.

  * **Annual Archive Utility (`Code.gs.txt` → `archiveOldRecords()`)**: Moves completed `Logs` and `Projects_Archive` records older than `365` days into `Archive_History` (callable manually or via monthly Time-Driven Trigger) to keep the active workbook lightweight.

* **v2.8.13 Sortir Foto Cerdas — High-Res 6-Slot LRU, Non-Destructive XMP, Sync Split-Compare & Session Resume**:

  * **High-Res Preview LRU Cache (`sortir/js/lru-cache.js`)**: Added `HighResPreviewLRUCache` (`highResPreviewCache`, strict max 6 active slots) with automatic `URL.revokeObjectURL()` eviction for Zoom & Compare modes.

  * **Non-Destructive `.XMP` Merge & Collision Guard (`sortir/js/file-adapter.js`)**: `writeXmpSidecarsChromium` uses `mergeXmpContent()` to preserve existing Lightroom `crs:` edit blocks while updating `xmp:Rating` and `xmp:Label`; `copySelectedToFolderChromium`, `exportSelectedAsZip`, and `generateOrganizerScripts` resolve duplicate filenames across subfolders via `_2`, `_3`, ... (including `.xmp` sidecars).

  * **Overhauled `Fokus Wajah` & `Bandingkan` (`sortir/index.html` + `sortir/js/studio-ui.js`)**: Auto-targets first grid photo if none selected, auto-centers zoom on `faceBox` (or `50% 50%`) with `Fokus Wajah (100%)` <-> `Lihat Penuh (Fit)` toggle and thumb-zone review controls; Split-Screen Compare supports 2–4 checked or `clusterId` photos, real-time `Sync Zoom: ON/OFF`, Desktop side-by-side vs. Mobile `1fr 1fr` stacked rows, highest `blurScore` green highlight, eye status, per-pane Pick/Reject, and touch-device `.desktop-kbd` hiding.

  * **Session Resume Re-Link Banner (`sortir/index.html` + `sortir/js/studio-ui.js`)**: Automatically restores the latest `SmartLogSortirDB` session on boot with a `Pilih Ulang Folder Asli untuk Ekspor` banner and disables export actions until live folder handles are re-linked.

* **v2.8.14 Financial Privacy Mode, PIN Brute-Force Cooldown & Isolasi Total Portal Bio (`?role=client`)**:

  * **Endpoint Server-Side Terisolasi `GET ?action=public_portal` (`Code.gs.txt`)**: Berjalan tanpa `appToken`, mengembalikan hanya `packages` (`show_public === true`, tanpa HPP/modal), `bookedDates` (`event_date` & `status` proyek aktif tanpa PII/nominal), dan filter `sessionId` 100% di sisi server (`sessionProject` maksimal 1 baris).

  * **Global Financial Privacy Mode (`js/store.js` + `index.html`)**: Properti `privacyMode: false` tersimpan di `SmartLog_DB` dan tersinkron instan via `BroadcastChannel('smartlog_realtime_bus')`; tombol ikon mata (`Eye` / `EyeOff`, target sentuh `>= 44×44px` mobile) di Top Bar Owner menyensor seluruh nominal melalui `rp(n, isSensitive = true)` (`Rp •••••••`, `0ms`) di seluruh 13 rute, modal, dan grafik `Chart.js` sambil mengecualikan input aktif pada *Price Calculator*, *Catat Pekerjaan*, dan *Editor Invoice*.

  * **PIN Brute-Force Cooldown Guard (`index.html`)**: Mengunci input `#pinCheckInp` dan tombol buka selama **30 detik** dengan hitung mundur (*countdown timer*) real-time (`sessionStorage` persisten) setelah **5 kali** salah memasukkan `ownerPin`.

  * **Isolasi Total Mode Publik Bio Instagram (`?role=client`)**: Menyembunyikan tombol masuk ke Mode Owner dari header publik jika belum ada sesi Owner terautentikasi (`IS_PUBLIC_BIO_MODE`), membatasi sinkronisasi jaringan hanya ke `GET ?action=public_portal` (`pullPublicPortal()`), serta mengarahkan aksi *Booking / Tanya Paket* langsung ke WhatsApp Studio (`getStudioWaUrl()`) dengan pesan terformat otomatis.

* **v2.8.15 Surgical Patch — Global `goSortirSmooth` & Sanitasi HTML Logger `L4 · Gemini AI`**:

  * **Global `window.goSortirSmooth(e)` (`index.html`)**: Didefinisikan eksplisit pada `window` sebelum DOM dirender, menyimpan `sessionStorage.setItem('sl_skip_launch', '1')`, menjaga deteksi sandbox melalui `window.__slSortirSandboxCheck`, dan mengarahkan mulus ke `./sortir/index.html` tanpa `ReferenceError` pada tautan inline `onclick`.

  * **Sanitasi HTML Error `L4 · Gemini AI` (`index.html`)**: Menambahkan `sanitizeDiagText()` pada `logDiag()`, `GAS_AI`, dan `runDeepSelfCheckClient()` sehingga payload error mentah (`<!DOCTYPE` / `<html`) dari HTTP 429/rate-limit otomatis diganti menjadi `"Rate limit / kuota sementara tercapai (HTTP 429) — beralih otomatis ke Local Smart Engine"`.

* **v2.8.16 Sortir Foto Cerdas — Multi-Face Sharpness Ranking, Exact-Coordinate Adaptive Zoom & Face-to-Face Cycling**:

  * **Multi-Face Detection (`numFaces: 12`) & Sharpness Ranking (`sortir/js/culling-worker.js` + `sortir/js/db-session.js`)**: Mendeteksi hingga 12 wajah per frame, menghitung `sharpness` (Laplacian ROI wajah) dan `eyesClosed` (EAR) individual, lalu mengurutkan array `faceBoxes` berdasarkan `sharpness * Math.sqrt(area)` agar **Main Character yang tajam** otomatis menjadi indeks `0` (`primaryFaceBox`) meskipun ada wajah bokeh di depan/belakang; `faceBoxes` dan `facesDetected` tersimpan permanen di `SmartLogSortirDB`.

  * **Exact Rendered Coordinates & Adaptive Zoom (`sortir/js/studio-ui.js` + `sortir/index.html`)**: Menghitung dimensi aktual gambar ter-render (`dispW`, `dispH` dari `naturalWidth`/`naturalHeight` vs `zoomStage` `object-fit: contain`), memusatkan titik tengah wajah tepat di tengah layar, dan menghitung skala zoom adaptif agar kotak wajah mengisi \~**40% tinggi layar** (`35%–45%`, rentang `1.3x–6.5x`).

  * **Face-to-Face Cycling (`Wajah 1/N (Tab)`) & Bingkai Fokus Indikator**: Menampilkan tombol pil `Wajah 1/N (Tab)` + panah prev/next saat `faceBoxes.length > 1` dengan *smooth pan* antar-wajah via tombol atau `Tab`/`Shift+Tab`, serta bingkai indikator fokus tipis (`#zoomFocusBox`) berwarna hijau (tajam & terbuka), kuning (kurang tajam), atau merah (merem).

* **v2.8.17 Pemecahan Modul JS Terarah (`js/calc-engine.js`, `js/ai-assistant.js`) & Offline Cache `sw.js`**:

  * **Ekstraksi Domain Murni (`js/calc-engine.js` & `js/ai-assistant.js`)**: Memisahkan mesin rumus kalkulator 5-tier (`SmartLogCalc`) dan telemetri/Local Smart Engine Asisten (`SmartLogAI`) dari IIFE `index.html` dengan *thin wrapper* berparitas 100% agar zero-regression.

  * **Subresource Offline Caching (`sw.js` → `smartlog-offline-v2.8.17`)**: Mem-pre-cache seluruh modul `js/*.js` saat `install` serta menyajikan *network-first + cache fallback* untuk skrip `./js/*.js` saat mode `?offline=1`.

* **v2.8.18 Ekstraksi CSS & Modul Referensi/Canvas (`css/app.css`, `js/defaults.js`, `js/canvas-export.js`)**:

  * Memisahkan seluruh 1.158 baris CSS ke `css/app.css`, kamus & state awal ke `js/defaults.js` (`SmartLogDefaults`), serta generator Canvas/PDF ke `js/canvas-export.js` (`SmartLogCanvas`), memangkas `smart-log-v2.html` dari `7.190` baris menjadi `5.474` baris dengan `sw.js` (`smartlog-offline-v2.8.18`) meng-cache seluruh aset CSS & JS.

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

  * `settings`: Tab `Data & Cloud` (GAS URL, `appToken`, Gemini Model `gemini-3.8-flash` / `gemini-4-hydrogen`, **Deep Self-Check 6 Lapisan** `18000ms` sequential + auto-flush), `Appearance` (5 tema, 10 aksen, Identitas Brand `S.brand` & Launch Screen + export ikon PNG `512px`/`192px`), dan `Profile`.

* **Sub-Aplikasi `/sortir/`**:

  * Pemindaian paralel lokal (JPG/PNG/WEBP + CR2/CR3/NEF/ARW/RAF/DNG), deteksi duplikat biner, deteksi kedipan/ketajaman/gaya pencahayaan, `0ms` slider sensitivitas, **Fokus Wajah** (100% eye-zoom `faceBox` + 6-slot High-Res LRU), **Bandingkan** (2–4 panel split-screen `Sync Zoom: ON/OFF` + highlight `blurScore` tertinggi), **Daftar Klien** WhatsApp matcher, **Session Resume** re-link banner, dan ekspor `.XMP` non-destruktif / folder / ZIP / `.bat` / `.command`.

* **PWA & Halaman Fallback**:

  * `sw.js` (`smartlog-offline-v2.9.12`), `manifest.json`, `404.html` (resolusi path dinamis + `Previous Page`), dan `offline.html` (cek status live + `tryReconnect()` + bypass `?offline=1`).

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

## 11. Timeline Milestone Versi

* **Periode Pengembangan Aktif (V2 → v2.9.12)**: 3–10 Desember 2026 (\~7 hari iterasi intensif).

* **`v2.5.0` (Fondasi V2)**: Arsitektur SPA 13 rute, Kalkulator 5-tier, 5-Fase SOP, dan integrasi awal Google Sheets + PWA.

* **`v2.8.2` – `v2.8.6` (Desain, Kognitif AI, & Mobile Polish)**: Mini-Rail Sidebar, 5 Tema + YIQ, Identitas Brand `S.brand`, Crew vs. Freelancer Rate Card, 4-Flow SOP Drive, Upgrade `ASK_ASSISTANT`, `/sortir/` RAW+JPG Pair & FNV-1a Duplicate, serta perbaikan scrim & accordion mobile `360px`.

* **`v2.8.7` – `v2.8.11` (Stabilitas Produksi & Offline Hardening)**: Refactor Launch Screen `1800ms`, perbaikan timeout `/sortir/` (`15000ms`) & portal `#styleFilterBtn`, migrasi model `gemini-3.8-flash`, auto-prune `SmartLogSortirDB` (15 sesi), serta hardening `404.html`, `offline.html`, dan `sw.js` (`?offline=1`).

* **`v2.8.12` – `v2.8.18` (Ketahanan Skala Panjang, Kurasi Pro, Privasi Publik, Multi-Face Zoom & Modularisasi)**: Sequential Warm-Up `18000ms` + Auto-Flush `CloudQueue`, sanitasi HTML error Gemini & Formula Injection Guard, `archiveOldRecords()` (`Archive_History`), High-Res 6-slot LRU, non-destructive `.XMP` merge, anti-collision `_2`, **Fokus Wajah** `faceBox` 100%, **Bandingkan** 2–4 panel sync zoom, dan **Session Resume** re-link banner; **v2.8.14** Financial Privacy Mode (`Eye`/`EyeOff`), PIN 30s Cooldown Guard, Isolasi Total `?role=client` via `GET ?action=public_portal`, **v2.8.15** global `window.goSortirSmooth` & sanitasi HTML logger `L4 · Gemini AI`, serta **v2.8.16** Multi-Face `numFaces: 12` sharpness ranking, Adaptive Zoom 40% tinggi layar, Face-to-Face Cycling (`Tab`), serta **v2.8.17** ekstraksi modular `js/calc-engine.js` & `js/ai-assistant.js` dengan cache offline `sw.js`.

* **`v2.8.15` (Global Adaptive Runtime Engine & Deep Tuning `/sortir/` — Final)**:

  * **Langkah 1 (`js/device-profiler.js`, `index.html`, `sw.js`)**: 4-Tier Device Profiler (`Tier 1`: `2w / 640px / 1280px / 60 / 3 / 2 / 30 / 1.5x` s.d. `Tier 4`: `8w / 1280px / 3200px / 250 / 12 / 4 / 150 / 3.0x`), atribut dinamis `data-device-tier` & `data-input-mode` (`touch|hybrid|mouse`), paginasi `domPageSize` (`Muat Lebih Banyak`) di Riwayat Log, penskalaan `canvasExportScale` pada Invoice JPEG/PDF, kontainer `1680px` di layar 2K/4K, penyembunyian `.desktop-kbd` pada mode sentuh murni, dan pre-cache `smartlog-offline-v2.8.15`.

  * **Langkah 2 (`/sortir/` Deep Tuning)**: Integrasi penuh `getAdaptiveDeviceProfile()` di `raw-extractor.js`, `lru-cache.js` (`setMaxEntries`), `worker-pool.js` (`2`–`8` workers + `aiAnalysisDim`), `culling-worker.js` (`from-image` single-truth + `4x4` Sharpness Hotspot fallback), dan `studio-ui.js` (Instant Thumbnail-First `0ms` + `++navRequestId`/`++cmpRequestId`, `150ms` throttle, `touch-action: manipulation`, Wrapper-Locked `.face-reticle`, serta layout Bandingkan adaptif Portrait Vertikal Atas–Bawah vs Landscape Horizontal Kiri–Kanan / `2x2`).

* **`v2.8.16` (Gelombang 1 — Tablet Responsive System, Universal Motion Parity & Mobile Video Fixes)**:

  * **Dedicated Tablet Responsive (`768px–1199px` di `css/app.css` & `sortir/index.html`)**: Tablet Portrait (`768–900px`) otomatis memakai Mini-Rail Sidebar `72px` (`autoTabMini`) dengan *floating overlay* `246px` saat diperluas, grid KPI/analitik `2 kolom`, dan form `2 kolom`; Tablet Landscape (`901–1199px`) memakai grid KPI `3 kolom` (`gap: 16px`) serta modal simetris `max-width: 680px; width: 90vw;`.

  * **Universal Tactile & Motion Parity**: Umpan balik tekan `:active` (`scale(0.975)` dalam `110ms`) diseragamkan pada `.btn`, `.pill`, `.ib`, `.row.clickable`, `.card.clickable`, `.ni`, `.tabbar button`, `.sop-pill`, dan `.photo-card`; animasi (`viewIn`, `cardRise`, `popIn`, `slideUpSheet`, `toastIn`, `.row-removing`) aktif di seluruh ukuran layar dengan guard `prefers-reduced-motion: reduce`, serta `-webkit-overflow-scrolling: touch` pada seluruh strip horizontal.

  * **Perbaikan Rekaman Video Mobile (`smart-log-v2.html` & `sw.js`)**: Bypass `#app-launch-screen` (`0ms`) saat dibuka sebagai PWA Standalone (`display-mode: standalone` / `navigator.standalone`), verifikasi sensor `Laba Bersih` (`rp(totN)`) di Hero saat Privacy Mode aktif (`SUDAH BERES`), placeholder kolom pencarian adaptif `Cari...` / `Search...` pada layar `< 400px`, dan pembaruan cache `sw.js` ke `smartlog-offline-v2.8.16`.

* **`v2.9.0` (Gelombang 2 — LWW Conflict Guard, Anti-Accidental Close & Quick Overtime / Kasbon Kru)**:

  * **Last-Write-Wins (LWW) per-Record Conflict Guard (`Code.gs.txt`, `js/sync-engine.js`, `smart-log-v2.html`)**: `upsertRowByPk_`, `batchSyncSheet_`, dan `DELTA_PUSH` membandingkan `updated_at` data masuk terhadap Google Sheets (`Projects`, `Logs`, `Tasks`, `Packages`, `Users`); record usang (`existing.updated_at > incoming.updated_at`) dilewati tanpa menimpa data yang lebih baru dan dikembalikan dalam `conflictsSkipped`. Frontend otomatis menghapus item usang dari `CloudQueue`, menarik pembaruan terbaru via `INCREMENTAL_PULL`, dan menampilkan toast penyelarasan.

  * **Dynamic `beforeunload` Guard (`smart-log-v2.html` & `sortir/js/studio-ui.js`)**: `window.onbeforeunload` aktif hanya ketika `CloudAdapter.busy && S.syncQueue.length > 0` atau ekspor Invoice/PDF berjalan di SPA utama, serta saat `isScanning` atau `isExporting` (salin folder, XMP, ZIP) berjalan di `/sortir/`, lalu dilepas otomatis saat selesai atau dibatalkan.

  * **Quick Overtime & Kasbon Kru (`smart-log-v2.html`)**: Tombol `+ Tambah Biaya / Overtime` di modal *Inspeksi & Edit Detail Job* (`renderLogView`) membuka panel penyesuaian cepat untuk **Biaya Tambahan / Kasbon Kru** (menambah `#md_cost` + mencatat ke `#md_note`) atau **Overtime / Tambahan Paket Klien** (menambah `#md_inc` + `#md_note`), memperbarui `#md_net_prev` secara real-time, serta menyediakan tombol cepat **`Perbarui Nominal di Invoice`** bila job sudah memiliki draf/arsip Invoice.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.6`.

* **`v2.9.1` (Mobile Navbar Optical Scrim `136px` & Ambient Elevation Shadow)**:

  * **7-Stop Exponential Easing Scrim + Progressive Micro-Blur (`css/app.css`)**: `#mobile-nav-scrim` diperpanjang menjadi `calc(136px + env(safe-area-inset-bottom))` (`z-index: 124`) dengan 7-stop gradien `color-mix(in srgb, var(--bg-app) ...)` plus `backdrop-filter: blur(6px)` bermasker `linear-gradient(to bottom, transparent 0%, black 55%)`.

  * **Ambient Elevation Shadow 4 Gaya Navbar & 5 Tema**: Definisi `--nav-shadow` (`rgba(0,0,0,0.28)` tema gelap; `rgba(15,23,42,0.09)` tema terang) dan `--border-subtle` untuk `box-shadow: 0 -10px 26px -6px var(--nav-shadow)` pada `Classic`/`Active Pill` serta `filter: drop-shadow(0 -6px 18px var(--nav-shadow))` pada `Floating` dan `Center FAB`.

  * **Scroll Bottom Clearance**: `.main` di `@media (max-width: 899px)` memakai `padding-bottom: calc(120px + env(safe-area-inset-bottom))` agar kartu paling bawah dapat digulir bersih melewati zona kabut `136px`, dan cache `sw.js` dinaikkan ke `smartlog-offline-v2.9.6`.

* **`v2.9.2` (Gelombang 3 — Client Session Expiry 60 Hari & Fitur Pro Lapangan `/sortir/`)**:

  * **Client Session Expiry Guard 60 Hari (`Code.gs.txt` & `index.html`)**: Endpoint `GET ?action=public_portal` memeriksa status proyek di `Projects` & `Projects_Archive`; proyek yang tidak ditemukan, dibatalkan, atau sudah lunas/selesai lebih dari `60 hari` tidak membocorkan link Drive/invoice dan mengembalikan `{ sessionExpired: true, clientName, expiredReason }`. Mode `?role=client` merender kartu penutup ramah dengan tombol cepat **Hubungi Studio via WhatsApp** & **Lihat Katalog Paket Publik**.

  * **Multi-Camera Clock Drift Offset (`sortir/index.html`, `sortir/js/raw-extractor.js`, `sortir/js/studio-ui.js`)**: Tombol `Sinkron Jam Kamera` muncul otomatis bila folder berisi `> 1` model kamera EXIF; pengguna dapat mengatur offset `± menit` per model untuk menggeser timestamp secara non-destruktif (`_baseTimestamp`), mengurutkan ulang kronologi secara instan (`0ms`), dan menjalankan ulang `clusterBurstPhotos()` agar pengelompokan **Pose Mirip** lintas kamera akurat 100%.

  * **Battery & Thermal Guard (`sortir/js/worker-pool.js`, `sortir/js/studio-ui.js`, `sortir/index.html`)**: `detectBatteryThermalGuard()` memeriksa `navigator.getBattery()` secara aman (*graceful fallback* di Safari/browser tanpa dukungan); saat baterai tidak sedang diisi daya dan `level <= 20%`, pool otomatis membatasi worker aktif ke `1–2` worker + jeda `40ms` per foto serta menampilkan lencana `⚡ Mode Hemat Baterai Aktif` di splash loader.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.6`.

* **`v2.9.3` (Tablet & Mobile Polish, Instant Launch Bypass & `.ARW` Portrait EXIF Rotation)**:

  * **CSS Tablet & Mobile Fixes (`css/app.css`)**: Sinkronisasi breakpoint `#mobile-nav-scrim` dengan `.tabbar` (`@media(min-width:768px){display:none!important}` + sembunyi saat `body.modal-open`), kenaikan `z-index: 165` pada `.mob-drawer-ov`, `.modal`, dan `.sl-csel-ov` dengan ruang bawah aman, pemindahan `box-shadow` langsung pada kapsul `Floating` dan `filter: drop-shadow` pada `.fab-svg` (`Center FAB`), Sidebar *floating overlay* (`z-index: 155`) dengan backdrop gelap `rgba(0,0,0,0.45)` di Tablet Portrait (`768–900px`) sambil mengunci `.app` di `padding-left: var(--sidebar-collapsed)`, serta jarak tepi kanan & `overflow-x: auto` tabel `Master Data & Templates`.

  * **Instant Launch Bypass, Tablet Topbar & `beforeunload` Hardening (`index.html`)**: Kelas sinkron `html.sl-skip-launch` di `<head>` langsung menyembunyikan `#app-launch-screen` sebelum *first paint* saat `?from=sortir`, `sl_skip_launch === '1'`, atau mode PWA standalone. Topbar Tablet (`768–1024px`) menyembunyikan `#saveBadge` di `<= 960px` dengan `min-width: 0; flex-shrink: 1;` agar seluruh tombol aksi muat utuh. `setExportingGuard()` + *fail-safe* 15 detik memastikan `beforeunload` hanya aktif saat `CloudAdapter.busy === true` (dengan antrean aktif) atau ekspor JPEG/PDF berlangsung.

  * **Orientasi Potret `.ARW` di `/sortir/` (`sortir/js/raw-extractor.js`)**: `buildCappedPreviewBlobUrl()` dan `applyExifOrientationTransform()` mendekode bitmap mentah (`imageOrientation: 'none'` saat `ori >= 2`), menukar `width`/`height` kanvas untuk orientasi `5–8`, dan memutar kanvas secara fisik (`ctx.rotate`) agar foto potret `.ARW` tampil tegak 100% di modal **Fokus Wajah** dan **Bandingkan** selaras dengan koordinat `faceBox`.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.6`.

* **`v2.9.4` (Kalibrasi Viewport Penuh `320px`–`8K UHD`, Foldable & Mobile Landscape)**:

  * **Foldable / Tablet Mini (`560px–767px` di `css/app.css`)**: Grid KPI (`.stats`, `.kpi-stack`, `.gear-kpi`) dikunci `2 kolom` (`repeat(2, minmax(0, 1fr))`), kapsul `.tabbar` (gaya `Classic` & `Floating`) dibatasi `max-width: 540px; margin: 0 auto;` dengan ikon `24px` dan label `12px`.

  * **Mobile Landscape Sentuh (`max-width: 920px` & `max-height: 480px` & `pointer: coarse` di `css/app.css` & `sortir/index.html`)**: Memadatkan tinggi `.top` (`height: 46px`), padding kartu/hero, dan memastikan seluruh `.modal-card`, `.dialog-card`, serta modal Zoom/Bandingkan memakai `max-height: 92dvh; overflow-y: auto;` khusus perangkat sentuh.

  * **Ultrawide 21:9 (`3440px`) & 4K/8K UHD (`1920px–7680px`)**: `.app` tetap menempel ke `.side` (`padding-left: var(--sidew)`), sedangkan `.main` dan `.app-shell` (`/sortir/`) terpusat pada `max-width: 1680px; margin: 0 auto;` pada layar `>= 1920px`.

  * **Hierarki `z-index` Tunggal & Popover `More` 2-Kolom (`css/app.css` & `index.html`)**: `.top` (`100`), `.side` (`110` / `155` overlay tablet), `#mobDrawerOv` (`122`), `#mobile-nav-scrim` (`124`), `.tabbar` (`125`), `#mobDrawer` popover Grid 2-Kolom (`145`), `.modal` (`180`), `.sl-csel-ov` & `.notif-stack` (`200`).

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.6`.

* **`v2.9.5` (Tablet Push Sidebar Parity, Menu `More` 1-Kolom + Blur, GPU 5-Dot Loader & Full-Width `/sortir/`)**:

  * **Hapus Lapisan Blur Pemblokir Tablet & Parity Push Sidebar (`css/app.css` & `index.html`)**: Menghapus selektor `:not([data-collapsed="1"]) .app::before` yang sebelumnya aktif permanen di Tablet, menyatukan `@media (min-width: 768px)` agar Tablet (`768–1199px`) dan Desktop memakai *push layout* yang identik (`.side` `width: var(--sidew)` & `.app` `padding-left: var(--sidew)` dalam `280ms cubic-bezier(0.2, 0, 0, 1)`), serta menambahkan listener `resize` debounced (`120ms`) di `applyThemeTokens()` untuk sinkronisasi `autoTabMini` saat rotasi Tablet.

  * **Menu `More` 1-Kolom Satu-Jari + Blur Backdrop (`css/app.css` & `index.html`)**: Mengembalikan `#mobDrawer` ke kotak vertikal 1 kolom ringkas di kanan bawah (`width: min(88vw, 290px)`, `max-height: 72dvh`, `z-index: 165`), mengaktifkan `backdrop-filter: blur(8px); background: rgba(0, 0, 0, 0.45);` pada `#mobDrawerOv` (`z-index: 122`) dengan menyinkronkan `ov.hidden` di `openMobMenu`, dan menjaga `.modal` di `z-index: 185`.

  * **GPU 5-Dot Loader (`dotM1`–`dotM5`) & Animasi Baris (`css/app.css` & `index.html`)**: Menghapus animasi `box-shadow` dari `@keyframes dotM1`–`dotM5` agar gelombang 5 titik berjalan mulus di compositor GPU tanpa terhenti saat JS memproses data, serta memperluas `animateRemoveRow` ke selektor `tr` agar baris tabel ikut teranimasi saat dihapus.

  * **Lebar Penuh `Sortir Foto Cerdas` di Desktop & TV (`sortir/index.html`)**: Mengatur `.app-shell` pada `@media (min-width: 1920px)` menjadi `max-width: 100%; width: 100%; margin: 0;` agar grid foto memanfaatkan lebar penuh layar besar.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.6`.

* **`v2.9.6` (Edge-to-Edge Foldable Bottom Navbar `560–767px` & Scrim `144px`)**:

  * **Edge-to-Edge `.tabbar` (`560px–767px` di `css/app.css`)**: Menghapus `max-width: 540px` pada container luar `.tabbar` gaya `Classic`, `Active Pill`, dan `Center FAB` (`left: 0; right: 0; width: 100%; max-width: 100%;`) agar tidak menyisakan celah kiri-kanan, sambil memusatkan distribusi ikon di dalam zona `540px` (`padding-left/right: calc((100% - 540px) / 2)`), sedangkan gaya `Floating` tetap memakai kapsul `max-width: 540px; margin: 0 auto;`.

  * **Scrim `144px` Halus (`css/app.css`)**: Memperpanjang `#mobile-nav-scrim` menjadi `calc(144px + env(safe-area-inset-bottom))` dengan 7-stop kurva gradasi `color-mix` dan `mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 35%, black 65%)` agar bebas garis batas di bibir atas navbar.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.6`.

* **`v2.9.7` (Pre-Deploy Hardening: Monitor Kuota, Riwayat Konflik LWW & Guard RAW Mobile)**:

  * **Monitor Kuota `localStorage` & Pengingat Arsip (`smart-log-v2.html`)**: Tab *Pengaturan → Data & Cloud* kini menghitung pemakaian total seluruh key `localStorage` (`X MB / 5 MB (Y%)`) lengkap dengan progress bar visual, dan otomatis menampilkan banner pengingat arsip bila pemakaian melampaui `70%` (`> 3,5 MB`) agar pengguna mencadangkan `.JSON`, mengosongkan `Trash`, atau mengarsipkan log lama ke Google Sheets sebelum menyentuh batas kuota browser.

  * **Riwayat Konflik LWW di Notifikasi (`js/sync-engine.js`, `smart-log-v2.html`)**: `notifySyncToast()` menyertakan daftar `conflictsSkipped` pada payload event `smartlog:sync-toast`; saat ada editan offline yang dilewati karena versi Cloud lebih baru, ringkasan ID item otomatis dicatat secara permanen ke `S.notifs` (maksimal `100` entri) dan disimpan lokal (`save('')`) tanpa memicu loop sinkronisasi.

  * **Guard Folder RAW Besar di Mobile Tier 1–2 (`sortir/js/studio-ui.js`)**: `startCullingSession()` memeriksa profil perangkat dan jumlah file RAW (`e.isRaw`); apabila `tier <= 2` dan jumlah RAW `> 1.500`, sistem menampilkan dialog konfirmasi agar pengguna dapat membatalkan atau membagi folder sebelum memicu beban memori browser berlebih.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.7`.

* **`v2.9.8` (Tablet UI/UX Polish & Diagnostic Auto-Fix Resolution)**:

  * **Sidebar Brand Gap & Hero Tablet Layout (`css/app.css`)**: Menambahkan `display: flex; align-items: center; gap: 10px` pada `.side .logo-brand` di `@media (min-width: 768px)` agar ikon logo dan nama brand tidak saling menempel; menumpuk `.hero-split` menjadi `1fr` pada `@media (min-width: 768px) and (max-width: 960px)` serta menambahkan `min-width: 0; overflow: hidden` pada `.kpi-mini` dan `flex-wrap: wrap` pada `.st-top` agar lencana status tidak terpotong di tepi kartu.

  * **Wrapping Tombol Pengaturan & Diagnostik (`css/app.css`, `smart-log-v2.html`)**: Mengizinkan `.set-panel .btn` dan `.diag-acts .btn` melakukan *text wrap* yang rapi pada lebar kartu Tablet (`Unggah File .JSON`, `Simpan Konfigurasi AI ke Backend`, dan `Menganalisa...`), serta mengubah grid tombol `.JSON` menjadi `repeat(auto-fit, minmax(130px, 1fr))`.

  * **Resolusi Otomatis Log Diagnostik (`smart-log-v2.html`)**: Menambahkan `resolveDiagByFix(fixId)` di `runAutoHeal()` untuk memperbarui entri `S.diagLogs` yang sudah diperbaiki menjadi `OK · Diperbaiki` dan menghapus `fixId`-nya sehingga langsung hilang dari tab filter `Warning`/`Critical`, sekaligus menyelaraskan label progres akhir Self-Check menjadi `${totalSteps}/${totalSteps}`.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.8`.

* **`v2.9.9` (Mobile Topbar Clipping Fix & `/sortir/` Toolbar Single-Line Pills)**:

  * **Anti-Clip Topbar Mobile (`css/app.css`)**: Mengaktifkan `flex-wrap: wrap` pada `.top-ctrl-row` di `@media (max-width: 639px)` dengan ukuran `.ib`/`.lang-btn` `38×38px` dan `.srch-wrap` `flex: 1 1 130px; min-width: 0` agar kolom `Cari cepat...` dan tombol lonceng notifikasi di ujung kanan tidak lagi terpotong di layar `360px–430px`.

  * **Single-Line Filter Pills `/sortir/` (`sortir/index.html`)**: Menambahkan `white-space: nowrap; flex-shrink: 0` pada `.c-sel-btn` dan `.toolbar-right .btn` agar tombol dropdown `Gaya & Cahaya: Semua` dan `Folder: Foto_Terpilih` tetap 1 baris sejajar di dalam strip gulir horizontal.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.9`.

* **`v2.9.10` (Surgical Fix 5-Perangkat: `beforeunload`, Loader 5-Dot, Scrim `148px`, Blur Menu `More` & Search `<=420px`)**:

  * **Guard `beforeunload` Bebas Peringatan Palsu (`smart-log-v2.html`)**: Menambahkan `PREF_ONLY_SYNC_REASONS` & `hasActiveCoreBizQueue()` sehingga preferensi latar (`theme_update`, `lang_change`, `setLang`, `ui_pref`) tidak lagi memicu dialog *"Keluar dari situs?"* saat berpindah ke `/sortir/`.

  * **Bypass Loader `?from=sortir` & Animasi 5-Dot (`smart-log-v2.html`, `css/app.css`)**: Memperluas `html.sl-skip-launch` ke `#globalSplash`/`.splash-ov` (`display: none !important`), serta menempatkan `animation-play-state: running !important` setelah aturan shorthand `.dot-wave span:nth-child(1..5)` agar gelombang 5 titik tidak pernah tertimpa.

  * **Scrim `148px` & Blur Menu `More` (`css/app.css`)**: Memperhalus `#mobile-nav-scrim` (`height: calc(148px + env(safe-area-inset-bottom))`, `backdrop-filter: blur(8px)`, `mask-image: linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 38%, black 68%)`), serta menaikkan `#mobDrawerOv` ke `z-index: 160` (di atas `.tabbar` `125`) agar bottom navbar ikut ter-blur saat menu `More` (`z-index: 165`) terbuka.

  * **Placeholder Pencarian `<= 420px` (`smart-log-v2.html`)**: Menyelaraskan batas `window.innerWidth <= 420` pada `renderTop()` dan listener `resize` agar placeholder tetap `Cari...` / `Search...` di layar sempit.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.10`.

* **`v2.9.11` (Animasi Wave-Mix 5-Dot Penuh & URL Bersih Kembali dari `/sortir/`)**:

  * **Wave-Mix 5-Dot Terlihat Utuh (`css/app.css`, `smart-log-v2.html`)**: Menyatukan `.ls-dots` (`#app-launch-screen`) dan `.dot-wave` (`#globalSplash`) ke `@keyframes dotM1`–`dotM5` (`1.5s`, diselaraskan dengan durasi `1550ms` launch screen / `1500ms` role switch), menghapus panggilan ganda `#globalSplash` yang sebelumnya tertutup di belakang `#app-launch-screen` saat boot, memisahkan `html.sl-skip-launch` agar hanya mem-bypass `#app-launch-screen` (bukan `#globalSplash`), serta mengecualikan `.dot-wave span` dan `.ls-dots span` dari pembekuan `prefers-reduced-motion`.

  * **URL Bersih Kembali dari `/sortir/` (`sortir/index.html`, `smart-log-v2.html`)**: Tautan `← Smart Log` kini mengarah ke `../index.html` dengan penanda `sessionStorage` (`sl_skip_launch`), serta menambahkan pembersih `history.replaceState` di `<head>` bila parameter `?from=sortir` masih tersisa agar URL kembali bersih ke `/smart-log/`.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.11`.

* **`v2.9.12` (Bottom Navbar Tetap Tajam di Atas Blur Menu `More`)**:

  * **Hierarki `z-index` Menu `More` (`css/app.css`)**: Mengembalikan `.mob-drawer-ov` ke `z-index: 122` (di bawah `.tabbar` `125`, sementara `#mobDrawer` tetap di `z-index: 165`) sehingga konten halaman di belakang ikut ter-blur `8px`, namun keempat gaya *bottom navbar* (`Classic`, `Active Pill`, `Floating`, `Center FAB`) tetap tajam, terbaca, dan selaras dengan panah *caret* menu `More` di semua ukuran mobile.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.12`.

* **`v2.9.13` (Kompaksi Header Mobile: Tombol Search → Modal Blur & Dynamic Island Status Pill)**:

  * **Tombol Search → Modal Pencarian Blur (`smart-log-v2.html`, `css/app.css`)**: Pada mobile (`<= 767px`), kotak input `.srch-wrap` di header disembunyikan dan digantikan tombol ikon `.mob-srch-btn` (`[🔍]`) sehingga ke-6 tombol kontrol (`[🔍][↻][👁][ID][☀][🔔]`) duduk rapi dalam **1 baris sejajar**. Mengetuk tombol membuka `#searchModal` berlatar `backdrop-filter: blur(10px)` dengan input fokus otomatis, tombol hapus cepat, shortcut `Ctrl/Cmd+K` & `Esc`, serta hasil langsung melalui helper bersama `buildGlobalSearchResultsHtml()`, sementara Tablet & Desktop (`>= 768px`) tetap memakai kolom pencarian inline tanpa perubahan.

  * **Dynamic Island Status Pill (`smart-log-v2.html`, `css/app.css`)**: Pada mobile (`<= 767px`), `#topStatus` (`#saveBadge` & `#connBadge`) diringkas menjadi pil kapsul ringkas (`28×28px`, titik hijau) di pojok kanan atas sejajar nama studio saat kondisi normal (`online`, tanpa antrean, tidak sedang menyimpan) — memangkas header mobile dari 5 baris menjadi **2 baris ringkas**. Pil otomatis melebar halus saat `saving`, `syncing`, `offline`, ada antrean sinkronisasi, atau saat diketuk (`toggleMobileIsland()`, otomatis meringkas lagi setelah `2.6` detik), sedangkan Tablet & Desktop tetap menampilkan kedua badge penuh.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.13`.

* **`v2.9.14` (Audit Chrome/Brave: Sinkronisasi Cache HTML–CSS, Unified Single-Pill Dynamic Island & Landscape Mobile)**:

  * **Anti-Desync HTML & CSS (`smart-log-v2.html`, `sw.js`)**: Menambahkan query versi `./css/app.css?v=2.9.14` dan mengubah `fetch(event.request, { cache: 'no-cache' })` di `sw.js` agar browser seperti Chrome tidak lagi mencampur `index.html` lama dari cache HTTP dengan `css/app.css` terbaru (yang sempat menyebabkan tombol `[🔍]` hilang dan status bergeser ke kiri).

  * **Unified Single-Pill Dynamic Island (`smart-log-v2.html`, `css/app.css`)**: Memperbaiki `syncMobileIslandState()` agar antrean offline (`qLen > 0`) saat idle tetap ringkas sebagai pil kecil (`● 10`, maks `64px`) alih-alih melebar permanen dan bertabrakan warna amber-hijau. Menghapus border ganda di dalam `#connBadge`/`#saveBadge` pada mobile (`<= 767px`) serta membatasi aturan sembunyi `#saveBadge` hanya pada Tablet `768–960px` sehingga ketukan Dynamic Island menampilkan `#saveBadge` & `#connBadge` dengan mulus, dilengkapi animasi *liquid spring* (`cubic-bezier(0.34, 1.32, 0.64, 1)`), *fade-blur morph* teks (`islandContentIn`), *breathing dot pulse*, *shimmer sweep* saat sinkronisasi, kilasan konfirmasi hijau `950ms` sebelum menyusut, efek tekan `:active`, kepatuhan pada `[data-anim="none"]`, serta guard header *landscape* mobile (`max-height: 480px`).

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.14`.

  * **Mikro-Animasi Kontrol Header (`smart-log-v2.html`, `css/app.css`)**: Menambahkan animasi GPU-only yang patuh `[data-anim="none"]` dan `prefers-reduced-motion` untuk seluruh kontrol header: `#searchModal` muncul *slide-down* (`srchSlideDown`, menggantikan `slideUpSheet` di layar `<= 639px`), `[👁]` memantul pasca-`render()` (`privPop`), `[🔔]` bergoyang halus (`bellRing`), dan `.role-pill` (`Mode Owner`) memiliki efek tekan taktil `:active`.

  * **Header Tablet 2-Baris & Body Adaptif Sidebar (`smart-log-v2.html`, `css/app.css`)**: Pada `768px–1099px`, `#topStatus` diletakkan di kanan Baris 1 dan `.top-ctrl-row` (`Cari cepat...` + 5 tombol) di Baris 2 agar header selalu tepat 2 baris (baik sidebar buka maupun tutup). Ditambahkan *Sidebar-Aware Adaptive Body* (`html:not([data-collapsed="1"])`) yang otomatis mengubah `.set-shell` menjadi tab horizontal pada `768–960px`, menurunkan `.g2`/`.g3`/`.inv-meta`/`.cat-grid` ke `1fr` pada `768–860px`, serta menjaga `.stats` tetap 2 kolom hingga `1024px` saat sidebar dibuka.

  * **60fps Pure GPU Sidebar ala Gemini (`css/app.css`)**: Mengganti animasi layout `width`/`padding-left` (yang memicu *reflow* per-frame dan tampak patah) menjadi transisi GPU murni `transform: translateX()` pada `.side-bg` (`-184px ↔ 0`, `300ms cubic-bezier(0.2, 0, 0, 1)`) dan `.main` (Desktop `>= 1100px`), serta efek *fade-slide* label menu (`opacity` + `translateX(-10px)`). Di Tablet (`768–1099px`), sidebar melayang halus di atas konten berlatar bayangan lembut sehingga area body tetap penuh dan tidak menyempit/bergeser saat sidebar dibuka.

  * **Keselarasan Grid Identitas Bisnis (`smart-log-v2.html`, `css/app.css`)**: Menyelaraskan tombol *Manage Brand Logo* (`.set-inline-btn`, tinggi `44px` dengan label sejajar *Favicon*) dan melebarkan `Alamat Studio` menjadi `grid-column: 1 / -1` agar tidak menyisakan ruang kosong di sebelah kanan.

* **`v2.9.15` (Sinkronisasi Total Push Sidebar `.side` + `.app`, Adaptive GPU Blur Tier 1–4 & Tablet Sidebar-Open Reflow)**:

  * **Sinkronisasi `.side` & `.app` (`css/app.css`)**: Menghapus trik `.side-bg` `translateX(-184px)` dan aturan duplikat `@media (min-width: 900px)` sehingga `.side` (`width: var(--sidew)`, `260px ↔ 72px`) dan `.app` (`padding-left: var(--sidew)`) bergerak serempak dalam `280ms cubic-bezier(0.2, 0, 0, 1)` dengan `will-change: width` / `padding-left` serta transisi label `opacity 180ms ease, transform 220ms cubic-bezier(0.2, 0, 0, 1)`.

  * **Adaptive GPU Blur & 60 FPS Native Scroll (`css/app.css`)**: Menambahkan `-webkit-overflow-scrolling: touch` pada `html, body, .main`, menjaga `backdrop-filter: blur(10px)` pada `.top` dan `blur(8px)` pada `#mobile-nav-scrim` untuk perangkat Tier 2–4, serta menonaktifkan blur berat secara otomatis khusus pada `html[data-device-tier="1"]` (menggunakan gradien 7-stop `color-mix` pekat) sementara `#mobDrawerOv` tetap ter-blur di semua Tier.

  * **Tablet Sidebar-Open Body Reflow (`css/app.css`)**: Mengaktifkan kembali aturan `html:not([data-collapsed="1"])` untuk `768–1024px` agar `.set-shell` beralih ke tab horizontal (`768–960px`) dan grid `.g2`/`.g3`/`.inv-meta` turun ke `1fr` (`768–860px`) saat sidebar mendorong `.app`.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.15`.

* **`v2.9.16` (Strict Zero-Regression: Curtain Slide Sidebar `260px ↔ 68px` Tanpa Penghancuran DOM)**:

  * **Toggle Sidebar Tanpa `render()` (`index.html` & `css/app.css`, `v2.9.27`)**:

    * Handler `[data-a="toggleCollapse"]` memperbarui `S.cfg.collapsed` + menyimpan preferensi per-perangkat ke `localStorage` (`sl_side_collapsed`), menulis atribut `data-collapsed` (`1`/`0`) langsung pada `<html>` tanpa memanggil `render()`, dan menyimpan state dengan `320ms` debounce.

    * `CloudAdapter` (`incJson.prefs.cfg`) melindungi `S.cfg.collapsed` lokal agar sinkronisasi cloud latar belakang tidak membuka kembali sidebar secara tiba-tiba.

    * `.main` di desktop (`>=768px`) mengisi lebar penuh (`flex: 1 1 0%; max-width: none; margin: 0`) sehingga tidak ada celah kosong \~200px saat sidebar ditutup (`[data-role="client"] .main` tetap `max-width: 1140px; margin: 0 auto`).

    * **Dead-Code & Conflict Cleanup (`v2.9.28`)**: Menghapus aturan grid/sidebar lama di `@media(min-width:900px)` (`css/app.css` bekas baris 248–262), variabel `--sidew` yang tidak lagi dipakai, override `@media (min-width: 1920px)` & `html[data-device-tier="4"] .main{max-width:1680px}`, menyatukan tooltip `[data-collapsed="1"] .ni[title]:hover::after` + `.top` ke `@media(min-width:768px)`, dan menghapus properti yatim `S.sideCollapsed` di `index.html`.

  * **Curtain Slide `260px ↔ 68px` (`css/app.css`)**: Menetapkan `--sidebar-expanded: 260px; --sidebar-collapsed: 68px;`, mengunci lebar anak `.side .logo`, `.side .lbl`, dan `.side .ni` pada `236px` (tanpa fade `opacity: 0` yang lambat) agar `overflow-x: hidden` memotong label seperti tirai bergeser (*curtain clip*) selama `260ms cubic-bezier(0.2, 0, 0, 1)` serempak dengan `padding-left: var(--sidew)` pada `.app`.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.16` (dan `./css/app.css?v=2.9.16` di `smart-log-v2.html`).

  * **Adaptive 64×64 Favicon Auto-Fit & Auto-Contrast Global (`smart-log-v2.html` & `sortir/index.html`)**: Saat *Ikon Tab Browser* memakai `Logo Kustom / Invoice`, logo berdimensi bebas (lebar/tinggi/kotak) otomatis di-*contain-fit* ke kanvas `64×64` ber-*padding* `7px` dengan sudut membulat (`radius 14px`), *high-quality resampling*, dan deteksi luminansi piksel otomatis (latar `#18181f` untuk logo terang, `#f8fafc` untuk logo gelap).

* **`v2.9.17` (Audit & Hardening Mode Client — Keamanan Data, UI/UX & Konsistensi Lintas Tema)**:

  * **Invoice Mode Client *Read-Only* (`smart-log-v2.html` `renderInvoice`)**: Mengganti editor tagihan yang dapat diubah Client dengan ringkasan tagihan resmi (*read-only*), rekening pembayaran studio, tombol **Ekspor JPEG/PDF**, serta **Konfirmasi Bayar (WA)** (`contactStudioWa`).

  * **Isolasi Kalender & Hapus Tombol Mati (`smart-log-v2.html` `renderSchedule`)**: Mengunci `S.tasks` dan `S.jobs` (`Draft`) agar tidak tampil di Mode Client (`!isGuest()`), menyamarkan judul/nama klien lain menjadi `Terisi / Booked` saat mode Client umum tanpa `?pid=`, menyembunyikan filter `Tenggat Tugas`, dan menghapus tombol mati `+ Buat Jadwal`.

  * **Kontras `.btn.dark` & Header Mobile 1 Baris (`css/app.css`, `smart-log-v2.html`)**: Menambahkan `[data-theme="dark"] .btn.dark` untuk kontras tombol Katalog di Dark Mode (tetap mempertahankan `.hero-bento .btn.dark`), menghapus duplikasi pil `Portal Client` saat mode preview Owner, merapikan `.cl-nav-bar` mobile 1 baris (`<= 520px`), serta menyelaraskan teks `renderHelp()` dan target `#clientSopCard` pada `scrollClientSop`.

* **`v2.9.18` (Borderless Client Portfolio Showcase & Horizontal Stacked Deck Flow 60 FPS)**:

  * **Desain *Borderless* & Ritme Terbuka (`css/app.css`)**: Menghapus latar kotak, border luar `.cl-gallery-sec`, dan border kartu `.cl-slide`; menambahkan bayangan lantai adaptif `.cl-deck-shadow` serta *edge fade mask* pada `.cl-gal-pills` mobile.

  * **Horizontal Stacked Deck Tanpa `render()` (`smart-log-v2.html`)**: Menambahkan `computeClSlideStyle()` dan `syncClientDeck()` yang memperbarui `translate3d`, `rotateY`, `scale`, `opacity`, dan `filter` langsung di DOM (`440ms cubic-bezier(.22,1,.36,1)`), lengkap dengan *real-time pointer/touch drag scrub*, *hover peek* desktop, *horizontal trackpad wheel*, tombol panah keyboard, titik indikator `.cl-gal-dot`, auto-filter kategori Katalog saat kartu aktif diklik, serta penjaga `[data-anim="none"]` & `prefers-reduced-motion`.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.19` (dan `./css/app.css?v=2.9.18` di `smart-log-v2.html`).

* **`v2.9.19` (Hardening Link Bio Global & Pre-WhatsApp Booking Workflow)**:

  * **Zero-Token & Read-Only Storage pada Link Bio Global (`smart-log-v2.html`)**: Menghapus `&tok=` (`appToken`) dari `copyClientLink` dan menambahkan tombol **Salin Link Bio Global** (`?role=client&gas=...`) di `Pengaturan → Portal Client & Galeri` (lengkap dengan peringatan jika `WhatsApp Studio` kosong). Saat `IS_PUBLIC_BIO_MODE` aktif, `save()` dikunci agar tidak menulis ke `localStorage` (`STORE_KEY`/`AUTH_KEY`), parameter `?tok=` diabaikan, dan `?gas=` hanya disimpan di memori sesi.

  * **Pemisahan Konteks Bio Global (`isBioGlobal()`) vs Magic Link (`?pid=...`)**: Pengunjung Bio Global tanpa `pid` melihat etalase bersih (Portofolio, Katalog, Jadwal Ketersediaan, Konsultasi WA, Bantuan) tanpa dummy Invoice atau `Menunggu Google Drive`, sedangkan Magic Link klien (`?pid=...&key=...`) tetap menampilkan Progres 1–4, SOP Pilih Foto/Drive, dan Invoice *read-only*, serta Owner tetap bebas bolak-balik mode.

  * **Mini-Form Booking Terstruktur Pra-WhatsApp (`openWaBookModal`)**: Klik paket di Katalog atau tanggal di Jadwal membuka modal ringkas opsional (*Nama*, *Paket*, *Tanggal*, *Catatan/Lokasi*) yang langsung menyusun pesan WhatsApp terstruktur ke `WhatsApp Studio` tanpa membuka akses tulis database.

  * **Service Worker (`sw.js`)**: Versi cache offline dinaikkan ke `smartlog-offline-v2.9.19` (dan `./css/app.css?v=2.9.19` di `smart-log-v2.html`).

* **`v2.9.20` (Kelengkapan Kendali Pengaturan Tahap 1–2 & Audit Perbaikan Bug Lintas Layer)**:

  * **Tahap 1 (Frontend-Only)**: Penambahan `invPrefix` & `invQuote` default Invoice dan pengaturan Jam Operasional Smart Assistant (`workStartHour`, `workEndHour`, `timeGuardOn`) di tab *Profil Bisnis*; penambahan editor `heroTitle` Portal Client, edit inline `title`/`caption`, serta geser urutan (`↑`/`↓`) slide portofolio di tab *Portal Client & Galeri*; serta panel kelola memori tarif deal kru eksternal (`S.freelancerRates`) di tab *Master Data → Freelance*.

  * **Tahap 2 (Frontend + `Code.gs.txt`)**: Penambahan input `clientSessionDays` (7–365 hari, default `60`) & `sopKeepDays` (1–365 hari kerja, default `14`) yang tersimpan ke `ScriptProperties` saat `sync_push`; penambahan endpoint `GET_PROMPT` & `UPDATE_PROMPT` + UI editor `AI_System_Prompt`; serta endpoint `ARCHIVE_OLD_RECORDS` + tombol konfirmasi arsip > 1 tahun di tab *Kelola Data & Cloud*.

  * **Perbaikan 5 Bug Audit Mendalam**: Perbaikan pemotongan teks & pil aktif sidebar saat `[data-collapsed="1"]` di `css/app.css`; perbaikan `z-index` `.modal` (`100 → 180`) dan tooltip sidebar (`90 → 140`) agar tidak tertutup `.side` (`110`); penyamaan margin negatif `.top` dengan padding `.main`; penambahan guard `if (!IS_PUBLIC_BIO_MODE)` di seluruh `localStorage.setItem` `CloudAdapter` & `saveCalcSim()`; serta pembaruan cache `?v=2.9.20` & `smartlog-offline-v2.9.28`.

## 12. Matriks Alur Reaksi UI/UX & Rantai Sebab-Akibat Lintas Fitur (`Klik A → Reaksi B → Dampak C`)

Bagian ini memetakan secara menyeluruh bagaimana **setiap aksi pengguna (`A`)** memicu **reaksi sistem/UI (`B`)** dan **dampak berantai pada fitur/penyimpanan/backend lain (`C`)**, sehingga perubahan di satu modul selalu terprediksi dan bebas regresi.

### 12.1 Booting, Autentikasi, Isolasi Role & Siklus URL

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Buka URL tanpa parameter (`index.html`) | Memuat `S` dari `localStorage` (`STORE_KEY`), menjalankan `applyThemeTokens()`, `BootPull` (jika `gasUrl` ada), lalu merender `V = S.cfg.defaultLanding`. | Karena mode default `owner`, seluruh 13 rute sidebar, `CloudAdapter` auto-sync, dan editor penuh aktif. | 
| Buka **Link Bio Global** (`?role=client&gas=...`) | `IS_PUBLIC_BIO_MODE = true`, `isBioGlobal() = true`. Parameter `?tok=` diabaikan; `?gas=` hanya disimpan di memori sesi. | Karena pengunjung publik tidak boleh menimpa data perangkat/mencuri token: `save()`, `CloudAdapter`, dan `saveCalcSim()` **diblokir** menulis ke `localStorage`; UI menyembunyikan tombol ganti mode, Invoice, dan Stepper SOP. | 
| Buka **Magic Link Personal** (`?pid=...&key=...&gas=...`) | Memanggil `public_portal` (`doGet`) di `Code.gs.txt` dengan `sessionId`; memvalidasi `accessKey` dan batas kedaluwarsa `CLIENT_SESSION_DAYS` (default `60` hari). | Jika valid & belum kedaluwarsa → Portal Client menampilkan progres 1–4 proyek tersebut, panel SOP pilih foto/Drive, dan Invoice *read-only*. Jika melewati `CLIENT_SESSION_DAYS` → mengembalikan `sessionExpired: true` (`expired_60d`) dan mengunci unduhan. | 
| Owner klik **Beralih ke Mode Client** | Jika `IS_PUBLIC_BIO_MODE` false → `S.roleMode = 'client'`, `render()`, `data-role="client"` diterapkan pada `<html>`. | Sidebar disembunyikan, padding-left `.app` di-reset ke `0`, dan seluruh data HPP/profit/kasbon tidak dirender ke DOM demi privasi saat perangkat ditunjukkan ke klien. | 
| Client/Owner klik **Kembali ke Mode Owner** | Jika `S.ownerPin` / `S.ownerPinHash` aktif → membuka `#pinModal`. | Salah PIN 3× berturut-turut → memicu **Brute-Force Cooldown 30 detik** (`pinLockUntil`), menonaktifkan input PIN sementara hingga timer habis. | 

### 12.2 Navigasi Global, Sidebar, Topbar, Search & Tema/Motion

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Klik tombol **Collapse Sidebar** (`data-a="toggleCollapse"`) | Mengubah `html[data-collapsed="1"/"0"]` **tanpa memanggil `render()`**; menyimpan state dengan *debounce* `320ms`. | Karena tidak memicu `render()` ulang DOM, transisi CSS *Curtain Slide* (`260ms`) berjalan mulus 60 FPS. Saat `1`, `.lbl`, `.logo-brand`, dan teks `.ni` tersembunyi bersih dan `.ni` menyusut ke `44×44px` agar tidak terpotong. | 
| Ketik di **Quick Search** (`#quickSearch`) | Menampilkan popover `.srch-pop` (`z-index: 120`) dengan hasil lintas `jobs`, `bookings`, `tasks`, dan `katalogLayanan`. | Klik hasil langsung mengubah `V` ke modul terkait dan menyorot item; di HP, tombol kaca pembesar membuka modal pencarian ber-backdrop blur (`Tier 2–4`). | 
| Klik **Privacy Mode** (ikon mata) | Toggle `S.privacyMode`, membungkus angka finansial (`rp()`) dengan blur/masking. | Melindungi omzet/laba bersih dari intipan layar saat studio sedang ramai tanpa mengubah data asli di `S`. | 
| Ubah **Tema / Moodboard / Aksen** (`SET_TAB === 'theme'`) | `applyThemeTokens()` menghitung luminansi YIQ warna aksen (`--pr`) dan menentukan `--on` (`#0F172A` vs `#FFFFFF`) serta `--accent-text-safe`. | Menjaga kontras WCAG AA di seluruh tombol, badge, dan kartu pada 5 tema sekaligus menyinkronkan warna status bar PWA (`<meta name="theme-color">`). | 
| Ubah **Mode Animasi → Off** (`S.cfg.anim = 'none'`) | Menulis `data-anim="none"` pada `<html>`. | Mematikan transisi & animasi pada `.app`, `.side`, `.modal-card`, `.cl-slide`, `.cl-deck-shadow`, dan `.tile` agar perangkat lambat atau pengguna sensitif gerak tetap responsif seketika. | 
| Ubah **Gaya Tab Bar HP** (`classic` / `pill` / `floating` / `fab`) | `getMobTabSlots()` menyusun 4–5 slot tab bawah; pada `isBioGlobal()` slot Invoice otomatis diganti agar tidak ada tab ganda. | Perubahan langsung memengaruhi layout `.tabbar` mobile dan posisi `.notif-stack` agar toast tidak menabrak tombol bawah. | 

### 12.3 Dashboard (`home`) & Audit Bisnis (`notif`)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Filter periode (`Bulan Ini` / `Kuartal` / `Tahun` / `Semua`) | Menghitung ulang KPI (`Omzet`, `Laba/Jam`, `Job Tercatat`, `Di Bawah Target`) dan progress ring `Monthly Goals`. | Nilai target membandingkan `netMo` terhadap `S.cfg.umk` (Living Goal) dan `S.cfg.goalRevenue` / `S.cfg.goalJobs`. | 
| Klik filter di **Studio SOP & Production Queue** | Menyaring antrean proyek berdasarkan fase (`Overdue >30h`, `Editing`, `Confirm/Rev`, `Dormant`, `Ready to Delete`). | Membantu Owner mendeteksi proyek yang melewati SLA hari kerja (`bizDaysBetween_`) sebelum link Drive otomatis kedaluwarsa. | 
| Klik **Tinjau Audit & SOP** / ikon Lonceng | Membuka `V = 'notif'` (atau panel audit) berisi peringatan job rugi/overrun, invoice jatuh tempo, dan log `S.notifs` (termasuk `conflictsSkipped` LWW). | Setiap aksi penyelesaian (lunasi invoice, tutup task, selesaikan SOP) otomatis membersihkan item peringatan terkait pada render berikutnya. | 

### 12.4 Alur Inti Bisnis: Kalkulator (`calc`) → Katalog (`catalog`) → Catat Job (`catat`) → Log (`log`) → Laporan (`sum`)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Ubah input di **Kalkulator (`Mandiri`/`Freelance`/`Volume`)** | `calc-engine.js` menghitung HPP (`upah + overhead/jam + direct cost + kontingensi`), 5 Tier Margin (`Harga ÷ (1 - margin - pajak - feePayment)`), dan `Cek Pasar`. | Hasil tidak mengubah database utama sampai user menekan **Kirim ke Catat Job** (`sendCalcToCatat`) atau **Simpan ke Katalog**. | 
| Klik **Kirim ke Catat Job** (`sendCalcToCatat`) | Mengisi `S.draft` dengan mode, layanan, estimasi jam (`estHours`), estimasi biaya (`estCost`), dan harga deal (`income`), lalu pindah ke `V = 'catat'`. | Memberikan pembanding otomatis **Estimasi vs Aktual** saat job selesai nanti untuk mendeteksi *overrun* jam atau biaya. | 
| Klik **Template Cepat** di `Catat Job` (`useTplCatat`) | Mengisi form `Catat Job` sesuai preset `S.templates` dan menyaring dropdown layanan berdasarkan Mode template. | Mempercepat input job rutin sekaligus menjaga konsistensi pencatatan jam & kategori. | 
| Isi nama kru di **Catat Job** (`#jf_crew_name`) | Mencocokkan nama (case-insensitive) ke `S.freelancerRates`; jika cocok, mengisi otomatis `#jf_crew_fee` (`dataset.autoFilled = '1'`). | Saat job disimpan, `S.freelancerRates[nama]` diperbarui dengan tarif deal terbaru; dapat dikoreksi/dihapus kapan saja di `Pengaturan → Master Data → Freelance`. | 
| Simpan **Catat Job** (`Status: Selesai` atau `Draft`) | Menambah entri ke `S.jobs` + `S.logs` (via `reconcileLogsAndJobs()`), memicu `save('log_job')` & `CloudAdapter.enqueue()`. | Jika status `Draft`/belum lunas → otomatis muncul di daftar tagihan **Buat Invoice** dan peringatan **Audit**. Jika `Lunas/Selesai` → langsung menambah omzet & laba bersih di **Dashboard** dan **Laporan & Analitik**. | 
| Hapus Job / Log (`delJob`) | Memindahkan item ke `S.trash` dan mencatat ID ke `_deletedIds` (maks. 100 terakhir). | Saat `mergeStatesById` atau `DELTA_PUSH` berjalan di multi-perangkat, `_deletedIds` mencegah item yang sudah dihapus muncul kembali (*zombie record*) dari perangkat lain. | 

### 12.5 Jadwal (`sched`) → Task (`tasks`) → SOP 5-Fase → Invoice (`inv`) → Portal Client

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Klik paket di **Katalog** atau tanggal di **Jadwal** pada **Mode Bio Global** | Membuka modal mini-form `#pinModal` (`openWaBookModal`) berisi Nama, Paket, Tanggal, dan Catatan. | Klik **Kirim ke WhatsApp** menyusun pesan terstruktur ke nomor `S.vendor.wa` (jika kosong, muncul peringatan aman tanpa crash). Tidak ada penulisan ke database. | 
| Klik **Simpan Jadwal** (Owner) + opsional **Kirim ke Google Calendar** | Menambah entri ke `S.bookings` (dengan `accessKey` unik), dan bila dipicu mengirim `create_gcal_event` ke `Code.gs.txt`. | Jadwal otomatis tampil di Agenda Dashboard, Kalender Jadwal, dan dropdown **Target Pengaturan** di `Portal Client & Galeri`. | 
| Owner isi **Link Drive Seleksi** & atur **Kuota SOP** di `Portal Client` | Mengatur `waktu_link_diserahkan`, `kuota_min`, `kuota_max`, `kuota_addon_edit`, `tipe_alur`, lalu `sync_push`. | Klien di Magic Link melihat daftar foto yang harus dipilih beserta validasi kuota real-time. | 
| Klien submit pilihan foto / add-on / revisi / setujui final di **Magic Link** | Mengirim `sop_client_action` ke `Code.gs.txt` (`LockService`). Backend memvalidasi `accessKey`, kuota, dan batas 2 hari kerja revisi. | Mengubah `status_sop` (`EDITING` / `REVISION_WORK` / `FINAL_COMPLETED`), memperbarui tabel `Projects` via `upsertRowByPk_()`, dan mengembalikan state SOP tersanitasi. | 
| Owner klik **Status Lunas** (`cc_bk_paid`) atau `lockDownload = 'auto'` | Mengubah `bk.paid = true`; saat `filterStateByRole()` / `public_portal` membaca ulang, `allowUrl` menjadi `true`. | Link unduhan hasil akhir (`dlUrl` / `link_gdrive_utama`) otomatis terbuka di Portal Client, hingga melewati batas `sopKeepDays` (default `14` hari kerja) lalu otomatis disembunyikan/diarsipkan. | 
| Klik **Buat Invoice** dari Job / Booking / Manual → **Ekspor JPEG / PDF** | `canvas-export.js` merender kop studio (`S.vendor.logoImg` atau `logoText`), nomor (`invPrefix + DDMMYY`), item, diskon, DP, rekening, dan `invQuote`. | Nominal Invoice dapat disinkronkan balik ke Job (`inv_sync_amount`); di Mode Client, seluruh input dikunci *read-only* dan hanya menyediakan Ekspor + Konfirmasi Bayar WA. | 
| Klik / Geser **Carousel Portofolio 3D** di Portal Client | `syncClientDeck()` memperbarui `translate3d`, `rotateY`, `scale`, dan `.cl-deck-shadow` secara langsung tanpa `render()`. | Klik kartu paling depan (`offset === 0`) otomatis menyaring **Katalog Paket** ke kategori karya tersebut (`CAT_FILTER`) dan membuka `V = 'catalog'`. | 

### 12.6 Smart Assistant (`ai`) & Sinkronisasi Prompt Backend

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Kirim pertanyaan di **Smart Assistant** (`sendAi`) | `buildAiLiveContext()` merangkum telemetri studio aktual; jika `gasUrl` aktif & online → kirim `ASK_ASSISTANT`/`ai_chat` ke `Code.gs.txt`. | `Code.gs.txt` menggabungkan `System_Instruction` + `Catatan_Tambahan` dari sheet `AI_System_Prompt` dengan aturan ketat `MODE CLIENT` (dilarang bocor HPP/profit) atau `MODE OWNER`. Jika API Key kosong/gagal → otomatis jatuh ke `answerAssistantRichLocal()` (offline FAQ + `timeGuardOn` jam operasional `workStartHour`–`workEndHour`). | 
| Klik **Terapkan ke Catatan Invoice / Daftar Tugas** di balasan AI | Menyalin ringkasan teks AI ke `INV.notes` atau membuat task baru di `S.tasks`. | Mempercepat alur draf penawaran & tindak lanjut tanpa salin-tempel manual. | 

### 12.7 Pengaturan Owner (7 Tab) & Mesin Sinkronisasi Cloud (`CloudAdapter` ↔ `Code.gs.txt`)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Ubah **Profil, Harga, Alat, Overhead, atau Master Data** | `save(reason)` memperbarui `_localUpdatedAt`, `localStorage`, dan memanggil `CloudAdapter.enqueue()`. | Perubahan di tab *Harga* / *Alat* / *Overhead* langsung memengaruhi perhitungan `getSetupMetrics()` di *Kalkulator*, *Katalog* (HPP & Margin live), dan *Target Laba/Jam* di *Dashboard*. | 
| Ubah **Masa Berlaku Link Klien** (`clientSessionDays`) atau **Retensi SOP** (`sopKeepDays`) | Tersimpan di `S.cfg`, lalu saat `sync_push` dikirim ke `Code.gs.txt`, nilai disimpan ke `ScriptProperties` (`CLIENT_SESSION_DAYS`, `SOP_KEEP_DAYS`). | `handlePublicPortal_()` membaca `CLIENT_SESSION_DAYS` secara O(1) dan `sanitizeSopForClient_()`/`archiveExpiredProjects_()` memakai `SOP_KEEP_DAYS` tanpa perlu edit kode manual. | 
| Klik **Muat / Simpan `AI_System_Prompt`** (`loadPromptSheet` / `savePromptSheet`) | Mengirim `GET_PROMPT` / `UPDATE_PROMPT` (`ownerActions` + `LockService`) ke `Code.gs.txt`. | Memperbarui sel `B2:B3` sheet `AI_System_Prompt` sehingga perilaku CS & analis AI langsung berubah untuk Owner maupun Client. | 
| Klik **Arsipkan Data > 1 Tahun** (`runArchiveOldRecords`) | Menampilkan dialog konfirmasi `showConfirm`; jika disetujui → memanggil `ARCHIVE_OLD_RECORDS` (`archiveOldRecords()`). | Memindahkan baris `Logs` dan `Projects_Archive` selesai yang berumur `> 365` hari ke `Riwayat_Arsip` agar Google Sheets tetap ringan di bawah batas sel. | 
| Klik **Jalankan Self-Check** (`runSelfCheck`) | Menguji 7 lapisan (Browser, Storage, Cache, Sync, `deep_self_check` RDBMS/LockService/RBAC/Gemini di `Code.gs.txt`) dan mencatat ke `S.diagLogs`. | Jika ditemukan header sheet rusak atau rate-limit macet, tombol **Auto-Fix** (`auto_heal`) memperbaiki skema `SCHEMA_SPECS` & cache secara otomatis. | 
| Terjadi konflik timestamp saat `sync_push` (`srvMs > baseMs + 3000`) | Server menolak overwrite mentah (`status: 'conflict'`), lalu `CloudAdapter` menarik state server dan menjalankan `mergeStatesById(loc, srv)` (LWW + proteksi `_deletedIds`). | Mencegah data dari perangkat A menimpa perubahan terbaru dari perangkat B secara diam-diam. | 

### 12.8 Modul `/sortir/` (Sortir Foto Cerdas)

| Aksi / Pemicu (`A`) | Reaksi Langsung UI/Sistem (`B`) | Sebab & Dampak Berantai (`C`) | 
| ----- | ----- | ----- | 
| Klik **Pilih Folder** (`file-adapter.js`) | Membaca file JPEG/RAW via `showDirectoryPicker` (atau `webkitdirectory`), mengekstrak EXIF (`DateTimeOriginal`, `Orientation`, `Model`) di `raw-extractor.js`. | Jika jumlah RAW `> 1.500` pada perangkat `Tier 1–2`, muncul peringatan pengamanan memori sebelum analisis dijalankan. | 
| Jalankan **Analisis AI** (`worker-pool.js` + `culling-worker.js`) | Membagi tugas ke `2–8` Web Worker sesuai `Tier` perangkat (`detectBatteryThermalGuard` otomatis menurunkan worker jika baterai `<= 20%`). | Menghitung skor ketajaman wajah (`Batas Tajam Wajah Min`), pencahayaan wajah, kedipan mata MediaPipe (`EAR >= 0.18`), dan pengelompokan burst `dHash`, lalu menyimpan sesi ke IndexedDB (`SmartLogSortirDB`). | 
| Geser **Slider Sensitivitas** (`#rngMinSharp`, `#rngMinBright`, `#rngMaxBright`, `#chkRequireEyes`) | Mengevaluasi ulang status lolos/gagal seluruh foto secara **real-time 0ms** di memori tanpa mengulang inference Web Worker. | Langsung memperbarui badge filter dan tombol **Pilih Semua yang Lolos AI**. | 
| Klik **Bandingkan (2–4 Slot)** / **Sync Jam Kamera** | Menampilkan grid komparasi adaptif + reticle wajah (`Tab` siklus antar wajah); `Clock Sync` menyamakan selisih jam antar bodi kamera berdasarkan EXIF `Model`. | Urutan kronologis multi-kamera menjadi akurat saat burst grouping dan ekspor ke klien. | 
| Klik **Ekspor (ZIP / XMP / Copy Folder / Script `.bat`/`.command`)** + **Kirim Log ke Sheets** | Menulis metadata rating `.xmp` non-destruktif atau menyalin file terpilih dengan proteksi anti-tabrakan nama `_2`; opsional mengirim `simpan_log_sortir_foto` ke `Code.gs.txt`. | Tercatat di tabel `Log_Sortir_Foto` Google Sheets sebagai riwayat produktivitas sortir studio. | 

### 12.9 Aksi Mikro, Utilitas Lintas Modul, Sampah, Backup & Branding (Kelengkapan Penuh)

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

### 12.10 Pembaruan & Pembersihan Kode Mati (`v2.9.31`)

* **6 Perbaikan Pengujian Tahap 1 & 2 (`index.html`, `smart-log-v2.html`, `css/app.css`, `sw.js`)**:
  1. **Esc Tutup Drawer Mobile**: Listener `keydown` (`Escape`) kini menutup `#mobDrawer` + `#mobDrawerOv` dan menyelaraskan state `renderTabbar()`.
  2. **Persistensi Mode Privasi Lintas Navigasi**: `togglePrivacy` menyimpan pengunci lokal `sl_privacy_mode` di `localStorage`; `load()`, `bootPull()`, dan `mergeStatesById()` mempertahankannya agar tidak terbuka sendiri saat kembali dari `/sortir/` atau saat sinkronisasi cloud latar belakang.
  3. **Bebas Palsu `beforeunload` Saat Ganti Bahasa (`ID/EN`)**: Menambahkan reason non-bisnis (`self_check`, `manual_sync`, `privacy_update`, `heal_*`) ke `PREF_ONLY_SYNC_REASONS`, menandai `window.__slNavigatingOut` di `goSortirSmooth()` (direset pada `pageshow`), serta mencegah `updateBeforeUnloadGuard()` memblokir navigasi ke `/sortir/`.
  4. **Anti-Glitch Tema Gelap/Terang**: `switchThemeSmooth()` mencatat `window._slLastThemeSwitchAt`; `mergeStatesById()`, `bootPull()`, dan `INCREMENTAL_PULL` melindungi `S.theme`, `S.lang`, serta `S.cfg.moodboard/acc/lastDarkMoodboard` agar tidak tertimpa balik oleh respons pull server yang lebih tua selama jendela sinkronisasi.
  5. **Sinkronisasi Progress Bar Deep Self-Check (`1/7..7/7`)**: Menambahkan `advStep` eksplisit untuk lapisan Sync (`CloudQueue` & `OfflineSW`) dan menyelaraskan `totalSteps` menjadi `7` langkah (`Semua 7 Lapisan Sehat`).
  6. **Animasi Tombol Sync Header (`quickSync`)**: Menambahkan `QUICK_SYNC_SPIN_UNTIL` (`650ms` minimum spin) yang dipertahankan oleh `updateConnBadge()` dan `renderTop()`, serta pengecualian spinner aktif `.ib.is-syncing svg` / `.spin-ic` pada `@media (prefers-reduced-motion: reduce)` di `css/app.css`.
* **100% Dead-Code Cleanup**: Menghapus 3 berkas yatim yang tidak lagi diimpor/dimuat oleh modul mana pun (`js/store.js`, `js/sync-engine.js`, dan `sortir/style.css` sesuai aturan arsitektur inline CSS `/sortir/`), serta menaikkan cache Service Worker ke `smartlog-offline-v2.9.31`.

### 12.11 Extreme Deep-Audit, Bug `updatePkIndexCache_`, Dead-Code Cleanup & Clean ZIP (`v2.9.32`)
1. **Perbaikan `ReferenceError` Backend (`Code.gs.txt` & `copyGasCode` di `index.html`)**:
   - Menambahkan fungsi `updatePkIndexCache_(sheetName, pkValue, rowIdx)` menggunakan `getRowMapFromCache_` dan `saveRowMapToCache_` agar penyimpanan sesi sortir foto baru (`simpanLogSortirFoto`) di `Log_Sortir_Foto` memperbarui indeks cache baris tanpa melempar `ReferenceError`.
2. **Pembersihan 100% *Dead-Code Zone***:
   - `index.html` & `smart-log-v2.html`: Menghapus fungsi yatim `debounce`, `LAST_PICK`, `pick`, dan `answerSmartAssistant` (~17,5 KB, sudah digantikan penuh oleh `js/ai-assistant.js`).
   - `Code.gs.txt` & `copyGasCode`: Menghapus helper yatim `deleteRowByPk_`.
   - `css/app.css`: Menghapus deklarasi duplikat `@keyframes spin`.
3. **Pembaruan Cache & Paket Distribusi Bersih**:
   - Versi aplikasi & Service Worker dinaikkan ke `v2.9.32` (`smartlog-offline-v2.9.32`).
   - Menghapus `smart-log-blueprint.html` dari direktori dan paket `smart-log-repository.zip` agar arsip distribusi hanya berisi file produksi yang dibutuhkan.

### 12.12 Penguatan Anti-Revert Tema & Bahasa (`v2.9.33`)
- Memperluas jendela kunci anti-revert `_slLastThemeSwitchAt` dari 15 detik menjadi **60 detik** pada `mergeStatesById`, `bootPull`, dan `INCREMENTAL_PULL`.
- Menambahkan pembaruan `_slLastThemeSwitchAt = Date.now()` pada aksi `toggleLang` dan `setLang` agar perubahan bahasa `ID/EN` ikut terlindungi dari *pull* latar belakang.
- Menjaga `LAST_CLOUD_TS = Math.max(...)` setelah `sync_push` sukses agar `pollCloudIfChanged` tidak langsung memicu *pull* ulang.

### 12.13 Konsistensi Header ID/EN pada Desktop Kecil (`1100px–1359px`, `v2.9.34`)
- Menambahkan aturan responsif di `css/app.css` agar pada rentang `1100px–1359px` saat sidebar terbuka (`html:not([data-collapsed="1"])`), header memakai tata letak 2 baris yang seragam untuk **ID** maupun **EN** (Baris 1: Judul + Status Sync; Baris 2: Pencarian fleksibel + 5 tombol aksi), sehingga tinggi header tidak lagi melonjak saat mengganti bahasa.
- Pada sidebar tertutup (`[data-collapsed="1"]`) atau layar `>= 1360px`, header dikunci 1 baris rapi dengan `.srch-wrap` fleksibel (`130px–220px`) dan judul `text-overflow: ellipsis`.

### 12.14 N-Device Causal & Field-Level Merge Engine (`v2.9.35`)
- **Device ID & Server-Anchored Clock (`SL_SRV_OFFSET_MS`, `serverNow()`)**: Menghilangkan bias selisih jam lokal antar perangkat (`clock skew`).
- **3-Way Field-Level Diff (`_fieldTs` & `SL_SYNC_BASE_SNAP`)**: `save()` menandai timestamp hanya pada kolom yang benar-benar berubah, sehingga edit offline pada kolom berbeda di `N` perangkat (`cost` di HP + `paid/status` di Laptop + `note` di PC) tergabung 100% utuh tanpa *Lost Update*.
- **4-Class Semantic Merge (`index.html` & `Code.gs.txt` `mergeRecordFieldDelta_`)**:
  1. Progres monoton (`paid`, `stage`, dan seluruh timestamp `booking.sop`) tidak mundur.
  2. Teks bebas (`note`) digabung aman (`[Sync]:`) bila dua perangkat mengubah catatan secara independen.
  3. Penambahan biaya/overtime (`_deltaEvents`) digabung via *Set Union* oleh `id` agar tidak ada kasbon/lembur yang hilang.
  4. Bentrok nyata pada kolom skalar kritis yang sama masuk ke `S._conflicts` dengan UI 1-klik (**Pakai Versi Saya** / **Pakai Versi Cloud**) di halaman Notifikasi.
- **Tombstone Timestamp Guard & Client SOP Version Bump**: Penghapusan (`_deletedIds`) membandingkan `delTs >= updated_at` untuk mencegah *zombie data*, dan `sop_client_action` kini memanggil `bumpGlobalVersion_(ss)` agar Owner langsung menerima progres Client.

### v2.9.36 – v2.9.38 (UI Motion, Help Center & Consistency Sync)
- **Progressive Disclosure & Morphing Cards (`css/app.css`, `index.html`)**: Smooth `grid-template-rows: 0fr -> 1fr` `.sl-collapse` and `.sl-tog-card` transitions for *Catat Job* (`#jf_crew_box_wrap`), *Pengaturan → Jam Operasional AI* (`timeGuardOn`), and *Master Data* (`toggleMstEdit`) with zero focus-ring clipping, `prefers-reduced-motion` / `[data-anim="none"]` guards, and Tier-1 shadow reduction.
- **Help Center & `(?)` Tooltip Alignment (`js/defaults.js`, `index.html`)**: Fixed missing `timeGuard` key in `GL_DATA`/`GL_LABELS`, added `delegasi`, `magicLink`, `syncConflict`, and `sortirFoto` glossary entries, prevented `<label>`/`<summary>` click propagation on `.hp` buttons, updated `renderHelp()` workflow & sync/offline docs, and bumped `app.css?v=2.9.38` + `sw.js` `v2.9.38`.

### v3.0.0 (Studio Layout Sub-App: Magazine Cetak & Carousel Sosmed)
- **Isolated `/studio/` Module (`studio/index.html`, `studio/js/layout-engine.js`)**: Pure client-side & offline-ready layout builder supporting **Carousel Sosmed** (`4:5` `1080×1350`, `3:4` `1080×1440`, 1–15 slides) and **Magazine Cetak** (`20×30`, `30×30`, `30×40` cm spread @ 300 DPI, 1–40 spreads) with orientation-aware auto-arrange, frame styles, print bleed/gutter guides, pre-flight checks, and pure-JS sequential **JPG**, **ZIP**, and **Multi-Page PDF** export.
- **Zero-Regression Bridge (`index.html`, `sw.js`)**: Added `Studio Layout` navigation alongside `Sortir Foto` (`goStudioSmooth`), inheriting Smart Log's brand title, theme, and language via `SL_STUDIO_BRAND`, and registered offline cache assets in `sw.js` `v3.0.0`.
### v3.1.0 (Studio Layout Overhaul: Editorial Frames, Textures, Typography & Interactive Canvas)
- **Modular Layout Engine (`studio/js/layout-engine.js`)**: Upgraded with 8 color `THEMES`, 5 procedural `TEXTURES` (*solid, velvet, grain, gradient, split_horizon*), 9 procedural `FRAMES` (*clean, rounded, border, polaroid, matte, stamp, torn, arch, oval*), 5 editorial `FONT_PAIRINGS` (*editorial, classic, luxury, romantic, modern*), 5 procedural `STICKERS` (*none, wax_seal, stamp_heart, floral_corner, date_badge*), 12 Carousel templates, 8 Magazine Spread templates with live `renderTemplateSvg()` thumbnails, and 5 one-click `SERIES_PRESETS` with auto B&W alternation (`bwPattern: 'alt'`) and 3-column footer/micro-corner typography.
- **Interactive Studio Canvas (`studio/index.html`)**: 4-tab right inspector (`Layout`, `Gaya`, `Teks`, `Slot`), non-blocking Google Fonts with `document.fonts.ready` redraw, direct canvas `pointerdown`/`pointermove`/`pointerup` drag-to-pan, per-slot photo filter (`color`, `bw`, `warm`), 25-step Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), live filmstrip page thumbnails + reorder controls, and sequential memory-safe JPG/ZIP/PDF export.
### v3.2.0 (Studio Layout Expansion: Scrapbook, 35mm Film, Freeform Typography & Custom PNG Stickers)
- **Expanded Visual Library (`studio/js/layout-engine.js`)**: Expanded to 12 `THEMES` (added *Terracotta Clay, Dusty Blue, Champagne Silk, Newspaper Zine*), 7 `TEXTURES` (added *Canvas Linen, Editorial Vignette*), 11 `FRAMES` (added *35mm Film Strip, Double Gold Rule*), 9 `STICKERS` (added *Washi Tape, Monogram Crest, Editorial Rule, Custom PNG Sticker* with X/Y/Scale positioning), 6 `PHOTO_FILTERS` (*Original, B&W, High-Contrast Noir, Warm Film, Classic Sepia, Matte Fade*), 18 Carousel templates + 12 Magazine Spread templates (including rotated Scrapbook/Polaroid Scatter, 35mm Filmstrip, Magazine Masthead, and Quote/Chapter Divider slides), and 8 one-click `SERIES_PRESETS`.
- **Typography Freedom & Custom Overlays (`studio/index.html`)**: Added multi-line Editorial Quote/Story paragraphs (`inpQuote`), vertical side-edge typography (`inpEdgeText`), title scale/X/Y offset and custom color picker, custom PNG/SVG sticker/logo upload (`#stickerInput`) with X/Y/Scale sliders, and dynamic filter selector.

### v3.3.0 (Curated Graphic Assets, Ornate Baroque Frames, Offline Fonts & 28 Magazine Print Spreads)
- **Clean Print Magazine Mode**: Added 28 print-ready `magazine` spread templates (0–12 photos) with slot-count filter bar and automatic `clean_gallery_print` default when switching to Magazine Cetak.
- **Bundled Transparent Asset Library (`studio/assets/`)**: Integrated 24 curated transparent PNG stickers (*Washi Tape, Torn Papers, Botanicals, Envelopes, Vintage Stamps, Quote Clippings*), 2 ornate baroque oval frames (`oval-gold.png`, `oval-bronze.png`), luminance ribbed velvet texture, and 12 offline `@font-face` editorial & signature font files (including *Brittany Signature, Alex Brush, Cerita Senja, Playfair Display, Cormorant Garamond, Cinzel, Montserrat, Bebas Neue*).

### v3.4.0 (Full-Scale Aesthetic Expansion: 52 Magazine Spreads, 34 Series Presets, 27 Frames, 42 Font Pairings, 49 Stickers)
- **Complete Editorial Library (`studio/js/layout-engine.js`, `studio/index.html`)**: Expanded to 52 clean print `magazine` spread templates (0–12 photos), 34 curated `SERIES_PRESETS`, 27 `FRAMES` (including 11 real baroque/floral/scrapbook PNG frames), 42 `FONT_PAIRINGS` backed by 22 local offline font files across 13 families, 15 `TEXTURES` (including 8 real corduroy/linen/paper photo textures from user packs), and 49+ transparent PNG sticker assets.

### v3.4.1 (Print-Lab Magazine Sizes, Closed/Spread Basis & Bleed Guides)
- **11 Standard Print Sizes (`studio/js/layout-engine.js`, `studio/index.html`)**: Added all 11 print sizes (*15×15, 15×21, 20×25, 20×30, 30×20, 25×30, 30×30, 30×40, 20×50, 20×60, 25×60 cm*) with `resolvePreset(presetId, magBasis, bleedMm)` supporting **1 Halaman Tertutup (×2 Bentang)** vs **Bentang 2 Halaman**, **0/3/5 mm Bleed** expansion, trim/safe/spine preview guides, and sheet/page counter.

### v3.4.2 (Smart Dynamic Auto-Layout — ✨ Susun Otomatis Expert Engine)
- **Active Canvas Aspect Awareness**: `autoArrangePages` now resolves exact trim dimensions via `resolvePreset(presetId, magBasis, bleedMm)` so slot aspect calculations match all 11 magazine sizes (including `15×15`, `20×60`, `25×60`) and carousel ratios.
- **Auto Page-Count & Zero-Leftover Packing**: Automatically scales page/spread count to fit all uploaded photos (up to 15 Carousel slides / 40 Magazine spreads) with zero leftover photos and zero empty slots.
- **Dynamic Template Scoring & Editorial Pacing**: Evaluates templates against a lookahead photo window using log-aspect distortion, orientation-flip penalties, hero-slot priority, anti-repeat cooldowns, and breather spacing after dense spreads.
- **Face-Safe Upper-Third Framing**: Automatically applies `panY = 0.36` when a portrait photo is placed into a wider slot so heads/faces stay framed cleanly.

### v3.5.0 (Fase 4: IndexedDB Auto-Save, Sortir Foto Handoff & 5W+1H Context)
- **5W+1H Editorial Context (`MOMENT_TYPES`)**: Added event category selector (`wedding`, `prewedding`, `family`, `graduation`, `travel`, `product`, `general`) and Venue/Location (`inpLocation`) in `/studio/` so `autoArrangePages` generates context-aware chapter headings, non-repeating editorial quotes, and vertical edge text (`Date • Location`).
- **IndexedDB Project Auto-Save (`studio/js/studio-db.js`)**: Automatically persists active Studio project settings, pages, uploaded photo blobs, and custom PNG stickers into `SmartLogStudioDB`, restoring seamlessly on reload with a `Reset` button.
- **Sortir Foto → Studio Layout Handoff**: Added `Kirim ke Studio Layout` (`#btnSendToStudio`) in `/sortir/` to transfer `Terpilih` photos directly via `SmartLogStudioDB` into `/studio/?from=sortir` and auto-arrange immediately.

### v3.6.0 (Tahap B: Polish Carousel/Magazine, 34 Series Presets & Studio Workspace)
- **72 Bilingual Templates**: Added `nameEn` to all 18 Carousel and 52+ Magazine templates for complete ID/EN synchronization.
- **Diversified 34 Series Presets**: Curated distinct 4-step `magazineSeq` print rhythms across all 34 Series Presets (clean editorial, hairline, matte passpartout, border, 35mm filmstrip) while keeping Magazine Cetak free of tacky ornaments.
- **Studio Workspace & Zoom Polish**: Added Canvas Zoom/Fit (`−`, `Fit`, `+`), 1-click Duplicate Page (`⧉`), wider 348px inspector pane, and complete section header localization.

### v3.6.1 – v3.6.2 (35mm Filmstrip Orientation & 42 Carousel Templates)
- **Orientation-Aware `film35` Frame (`studio/js/layout-engine.js`)**: Rewrote `film35` perforation cutouts to dynamically use `page.bgColor || theme.bg` and adapt sprocket holes horizontally (landscape slots) vs vertically (portrait slots), paired with natural 3:2 proportions on `c_filmstrip_3`.
- **Carousel Expansion (`18 → 42` Templates)**: Added 10 true zero-border edge-to-edge full-bleed templates (*Edge Full*, *Edge Title Bottom* with `bottomScrim` readability gradient, *Top Bleed + Quote*, *Bleed Split V/H*, *Edge PiP*, *Bleed Trio*, *1+2 Bleed*, *Bleed 2×2*, *Bleed 3×2*) plus 14 editorial/asymmetric/arch/mosaic/8–9 photo layouts, all with bilingual ID/EN names and aspect-aware `getAdaptedSlots()` across 5 Carousel ratios (`4:5`, `3:4`, `1:1`, `9:16`, `16:9`).

### v3.6.3 – v3.6.5 (Gallery White Fix, Custom Page Background & HD Sticker Audit)
- **Clean Gallery White (`minimal`) & Custom `bgColor`**: Updated `THEMES.minimal` (`bg: #FFFFFF`, `card: #F1F2F4`) so Magazine spreads render on crisp pure white without yellowish tint against slots, toned down `duotone_wash` on light themes, and added per-page/all-page custom color picker (`#inpBgColor`) in `#rp_style`.
- **Sticker Library Consolidation (`53` PNGs in `studio/assets/stickers/`)**: Moved `floral-peony.png`, `heart-stamp.png`, and `wax-seal.png` into `studio/assets/stickers/`, upgraded 12 `pack-sage-*` and `pack-vintage-*` assets to 1542–2481 px HD PNGs, added `wax-seal-sage.png` and `tag-olive-twine.png`, and purged 5 low-resolution/defective assets (`floral-lavender-sprig`, `pack-sage-6`, `clip-brass-vintage`, `floral-marigold`, `brooch-daisy-gold`).

### v3.7.0 (Tahap C: Z-Order Layering Panel & Direct Canvas Manipulation)
- **Z-Order Layer Engine (`ensurePageLayers` in `studio/js/layout-engine.js`)**: Added per-page `layers`, `extraTexts`, and `extraStickers` rendering pipeline with visibility (`👁`), lock (`🔒`), opacity (`10%–100%`), forward/backward Z-ordering (`↑`/`↓`), and bounding-box hit-testing (`canvas._hitBoxes`, `canvas._resizeHandle`).
- **Layer Tab & Direct Canvas Editing (`studio/index.html`)**: Added 5th inspector tab (`Layer`) with `+ Teks Bebas` and `+ Stiker Baru`, Canva-style selection box + corner resize handle, top-to-bottom click-drag on canvas for text/stickers/slots, double-click text-to-edit shortcut, and keyboard arrow nudging / `Delete` removal.

### v3.7.1 – v3.7.5 (Unified Dark/Light Contrast, SVG Icon Audit & Offline Sync)
- **Unified Soft Charcoal Dark Palette (`#181A20` / `#21242C` / `#2A2E38`)**: Harmonized dark theme surfaces across `index.html` (`studio-default`), `sortir/index.html`, and `studio/index.html`, with `smartlog.v4.unified` live resonance for theme, language, accent color, and brand name.
- **Global Contrast & `<select>` Audit (`css/app.css`, `sortir/index.html`, `studio/index.html`)**: Replaced hardcoded `color: #fff` on accent backgrounds with `color: var(--on)` (YIQ guard), added `color-scheme` and `select option` theming across all 3 apps, and darkened light-mode `--muted` in Sortir Foto.
- **SVG Icon Dictionary Audit (`index.html`, `smart-log-v2.html`)**: Added the 5 missing `IC` SVG definitions (`link`, `msg`, `palette`, `sliders`, `sparkles`) so all 28 `ic(...)` call sites resolve across 36 defined icons.
- **Studio Favicon Sync (`studio/index.html`)**: Menambahkan `<link id="appFavicon">` beserta `syncStudioFavicon()` yang tersinkronisasi dengan `smartlog.v4.unified` (`cfg.tabIcon`, `cfg.acc`, `cfg.brandName`, `cfg.brand`) dan fallback ikon grid Studio Layout agar tab browser tidak lagi menampilkan ikon bola dunia standar.
- **Offline & Cache Synchronization (`sw.js`, `studio/index.html`)**: Updated `studio-db.js?v=3.7.5` and `layout-engine.js?v=3.7.5`, added offline shell caching for `/studio/` and on-demand caching for `/studio/assets/*` in `sw.js` `v3.7.5`.
- **Verified Production Inventory (`v3.7.5`)**: `16` Output Presets (`5` Carousel + `11` Magazine), `42` Carousel Templates, `52` Magazine Spreads, `34` Series Presets, `12` Canvas Themes, `15` Textures, `27` Frames, `42` Font Pairings (`22` font files), `53` PNG Stickers, and `36` SVG UI Icons.

### v3.8.0 (Creative Upgrade, Drag & Drop, Touch Ergonomics & Export Safety)
- **Editorial Themes & Art-Direction (`studio/js/layout-engine.js`)**: Menambahkan 10 tema kurasi bertaraf majalah (`Kinfolk Warm Alabaster`, `Vogue High-Contrast Noir`, `Tuscan Clay & Olive`, `Kyoto Mist`, `Parisian Silk`, `Midnight Velvet Gold`, `Amalfi Sunlit Linen`, `Nordic Slate`, `Cinematic Kodachrome`, `Botanical Archive`) sehingga total menjadi `22` tema dan `39` Series Presets.
- **16 Template Non-Boxy Baru (`studio/js/layout-engine.js`)**: Menambahkan `8` Carousel (`50` total) dan `8` Magazine Spread (`60` total) bertipe *Layered Overlap/Inset*, *Editorial Negative Space (Breather)*, *Cinematic Letterbox 2.39:1*, serta *Contact Strip / Darkroom Sheet* lengkap dengan penomoran frame film dan bayangan inset.
- **Anti-Monotony Rhythm (`autoArrangePages`)**: Memperkuat penalti kepadatan beruntun agar halaman *breather* lega otomatis menyelingi halaman padat.
- **Drag & Drop & Ergonomi Sentuh (`studio/index.html`)**: Mendukung seret-lepas foto dari tray langsung ke slot kanvas maupun file dari desktop, efek redup pada foto terpakai + filter tray (`Semua`/`Belum`/`Dipakai`), tombol 1-klik `↻ Variasi`, `touch-action: manipulation`, serta perluasan area sentuh *resize handle* di perangkat mobile/tablet.
- **Keamanan Memori Ekspor & Offline (`studio/index.html`, `sw.js`)**: Menunggu `document.fonts.ready` sebelum ekspor JPG/ZIP/PDF, menambahkan pengaman `beforeunload` selama ekspor, jeda `35ms + requestAnimationFrame` antar-halaman, perbaikan variabel `--mu` pada `#saveStatus`, dan pembaruan cache `smartlog-offline-v3.8.0`.

### v3.9.0 – v3.9.1 (Structured Workflow Bar, Contextual Quick Bar, Grid Overview & Live DPI Badges)
- **Guided 3-Step Workflow & Collapsible Panels (`studio/index.html`)**: Menambahkan *Workflow Bar* (`1. Foto` → `2. Tata Letak & Gaya` → `3. Siap Ekspor` dengan status *Pre-Flight* langsung terlihat) serta tombol lipat panel kiri/kanan (`◧ Foto`, `Desain ◨`) untuk memaksimalkan ruang kanvas.
- **Contextual Quick Bar (`#ctxQuickBar`)**: Toolbar mini kontekstual di atas kanvas untuk aksi cepat 1-klik sesuai seleksi (`Zoom −/+`, `B&W`, `★ Utama`, `Kosongkan` untuk slot; `Edit Properti`, `Hapus` untuk teks/stiker).
- **Drag-Reorder Filmstrip & Grid Overview (`G`)**: Mendukung seret-lepas urutan halaman langsung di strip bawah serta modal **`⊞ Semua Halaman`** (shortcut `G`) untuk meninjau, melompat, menduplikat, atau menghapus halaman dalam satu tampilan grid.
- **Live Low-Res DPI Badge (`studio/js/layout-engine.js`)**: Menampilkan lencana peringatan resolusi (`⚠ XXX dpi` / `⚠ Low-Res`) di sudut slot saat pratinjau jika kualitas foto di bawah ambang cetak (`< 180 dpi`), tanpa ikut terekspor.
- **Bugfix & Cache (`studio/index.html`, `sw.js`)**: Mengekstrak `addPhotoFiles()` agar *drag-and-drop* file dari desktop berjalan mulus tanpa error runtime, dan memperbarui cache ke `smartlog-offline-v4.0.0`.
- **Responsivitas Tablet & Mobile (`v3.9.1`)**: Menyembunyikan tombol lipat desktop di `< 1024px`, mencegah `.hide-left`/`.hide-right` mengunci tab mobile, menjadikan `.wf-bar` dan `.ctx-bar` horizontal-scroll di layar sempit, serta menyesuaikan Grid Overview ke 2 kolom di ponsel.

### v3.9.2 — Studio Layout Deep Audit, Bug Fixes & Unified Inline SVG System
- **System & Runtime Bug Fixes**:
  - Removed duplicate low-res DPI warning overlay block in `studio/js/layout-engine.js` (`drawSlotAt`) and replaced canvas emoji prefix with clean `! ` indicator.
  - Fixed `ReferenceError: renderThumbnails is not defined` on custom page background color input (`#inpBgColor`) by calling `renderStrip()`.
  - Fixed undefined CSS custom property `var(--border)` -> `var(--bd)` in custom background color section.
  - Fixed `applyLanguage()` overwriting `<h4>` #10 (`Posisi & Ukuran Judul`) and `#lblSlotIdx` span, and preserving inline `<svg>` icons on buttons across ID/EN switches.
  - Upgraded `#btnNextTpl` to use `E.changePageTemplate()` (preserving slot filters, zoom, and pan) and added full drag-to-reorder support on `#gridModalBody` cards (`G` Grid Overview).
- **100% Emoji Removal & Inline SVG Icons**: Replaced all UI emojis and unicode pictographs in `studio/index.html` with a unified `IC` / `ic()` 24x24 `stroke="currentColor"` SVG icon system.

### v3.9.3 — Asset Optimization (WebP + WOFF2) & Repository Cleanup
- **Sticker & Frame WebP Conversion (`studio/assets/stickers/`, `studio/assets/frames/`)**: Resized `53` stickers (max `800px`) and `11` ornate frames (max `1400px`) and converted from raw PNG (`36.80 MB` combined) to lossless-alpha **WebP RGBA** (`3.68 MB` combined), updating all references in `studio/js/layout-engine.js` and `sw.js`.
- **Font WOFF2 Compression (`studio/assets/fonts/`)**: Converted all `22` TTF/OTF bundled fonts (`4.71 MB`) to **WOFF2** (`1.24 MB`) and updated `@font-face` declarations in `studio/index.html` and `sw.js`.
- **Single Root Shell Cleanup**: Removed redundant `smart-log-v2.html` (updating `404.html`, `offline.html`, and `sw.js` to point exclusively to `index.html`), reducing total repository ZIP footprint from `40.54 MB` down to `~6 MB` with full GitHub Pages compatibility.

### v3.9.4 — HiDPI / 4K–8K Adaptive Preview & High-Quality Canvas Smoothing
- **HiDPI / 8K Adaptive Preview (`studio/index.html`)**: Upgraded `drawPreview()` from fixed `960px` to device-pixel-ratio and zoom-aware scaling (`1280px` cap on mobile `< 768px`, up to `1920px` on HiDPI/4K/8K desktop displays) and re-renders crisp pixels on `#btnZoomIn`.
- **High-Quality Canvas Resampling (`studio/js/layout-engine.js`)**: Enforced `ctx.imageSmoothingEnabled = true` and `ctx.imageSmoothingQuality = 'high'` inside `renderPageToCanvas()` for artifact-free scaling across all preview and 300 DPI export targets.

### v3.9.5 — Tablet/Mobile Touch Ergonomics & Canvas Interaction Polish
- **Touch Target Hardening (`@media(pointer:coarse)` in `studio/index.html`)**: Expanded touch hit targets across `.lbtn` (`34×34px`), `.btn.sm` (`38px`), `.tray-filter .btn` (`36px`), `.seg button` (`36px`), `.rtab`, `.wf-step`, `.sw-btn`/`.tpl-btn` (`40px`), and `input[type="range"]` (`28px`), plus `env(safe-area-inset-bottom)` padding on mobile strips/panes and 3–4 column grids on `600px–1023px` tablets.
- **Mobile Stage Space & UX Sync**: Added `.stage-tools` horizontal scroll strip on `<= 767px`, `renderCtxQuickBar()` sync on direct canvas `pointerdown`, `pointercancel` drag cleanup, and automatic return to Canvas tab on `< 1024px` once page slots are filled from the photo tray.

### v3.9.6 — Visual Asset/Font Galleries & Full-Spectrum Layer Inspector
- **Visual Pickers (`#texGrid`, `#frameGrid`, `#stickerGrid`, `#fontGrid` in `studio/index.html`)**: Replaced text-only `<select>` discovery with scrollable visual thumbnail galleries showing live `.jpg` textures, `.webp` Baroque frames & stickers, CSS procedural frame/texture previews, and live-rendered `Aa Bb` typography previews for all `42` font pairings.
- **Full-Spectrum Layer Inspector (`renderLayerPanel` & `#layerPropBox`)**: Added complete in-place property controls for every layer type (`slot:i` filter/zoom/pick/clear, `text` title/subtitle/quote/edge/scale/color, `sticker` scale/style jump, `xtext`/`xsticker` duplicate), a touch-friendly Precision Nudge D-Pad (`← ↑ ↓ →`) for tablet/mobile, `dblclick` slot-to-photo flow, and fixed `nameEl.innerHTML` SVG preservation on free-text rename.

### v3.9.7 — Anti-Squash Typography, Proportional Frames & Sticker Hit-Box Fix
- **Zero-Squash Typography (`drawFittedText` in `studio/js/layout-engine.js`)**: Replaced all `ctx.fillText(..., maxW)` calls (which horizontally compressed glyphs on long titles/subtitles/footers) with proportional font-size fitting so typography always keeps its true editorial proportions.
- **Proportional Baroque Frames & Ornaments**: Fitted `pngFrameMeta` oval/round frames proportionally inside slot bounds (`fBox`) and aligned photo clip masks directly to `fBox` so Baroque frames never stretch or squash in square/landscape slots; enforced `naturalHeight/naturalWidth` aspect ratio on `wax_seal` and `stamp_heart`.
- **Interactive Ornament Hit-Boxes (`drawStickerOverlay`)**: Returned accurate normalized `hitRect` coordinates for `custom_png` and `png:*` overlays so main page stickers are directly selectable, draggable, and resizable on canvas.

### v3.9.8 — Full Studio Audit Fixes (Layer API, Bilingual Templates & Offline WOFF2/Sticker Precache)
- **Layer Inspector API Fixes (`studio/index.html`)**: Fixed `E.FILTERS` -> `E.PHOTO_FILTERS` (prevented `TypeError` when selecting photo slot layers) and replaced `E.createEmptySlot(null)` with explicit default slot object `{ photoId: null, zoom: 1, panX: 0, panY: 0, filter: 'color' }`.
- **100% Bilingual Template Coverage (`studio/js/layout-engine.js`)**: Added `nameEn` labels to `m_10_mosaic`, `m_10_hero2_8mini`, and `m_12_story_grid` (all `110` templates verified bilingual).
- **Complete Offline Asset Cache (`sw.js`)**: Added `woff2` to the `/studio/assets/` cache-first regex and precached all `50` remaining `.webp` stickers in `CORE_ASSETS` (`95/95` Studio assets verified).

### v3.9.9 — Full Smart Log ↔ Studio Layout Theme, Moodboard, Brand & Favicon Synchronization
- **Moodboard & Accent Token Sync (`index.html`, `studio/index.html`)**: Added `syncStudioBrandCache()` in `index.html` (invoked in `applyThemeTokens()`, `applyTabBranding()`, and `goStudioSmooth()`) and embedded Smart Log's 5 calibrated moodboards (`studio-default`, `midnight-peach`, `cobalt-cyber`, `velvet-obsidian`, `nordic-alabaster`) in `studio/index.html`. `applySmartLogTheme()` now syncs `--bg`, `--pn`, `--pn2`, `--bd`, `--tx`, `--mu`, `--pr`, `--pr2`, `--on` (contrast foreground), and `<meta id="appThemeColor">` instead of only toggling `data-theme="dark"`.
- **Uploaded Brand Logo & Tab Title Parity (`studio/index.html`)**: Fixed `readSmartLogPrefs()` to read top-level `d.brand` (plus `d.cfg.brand`/`d.cfg.brandLogo` fallback), `d.cfg.tabTitle`, `d.cfg.moodboard`, and `d.cfg.lastDarkMoodboard`. `syncStudioFavicon()` now mirrors `index.html` adaptive rounded-rect favicon rendering for uploaded logos (`logo`), camera (`cam`), initials (`initials`), or blank (`none`), while `applyLanguage()` and the cross-tab `storage` listener keep `<title>` (`<tabTitle> — Studio`) and live theme updates synchronized without reload.

### v4.0.0 — Full Canvas/Layer Editability (>90%), Pointer Drag Layers, True Font/Texture/Frame/Sticker Previews & 100% ID/EN
- **Full Element & Slot Editability (`studio/js/layout-engine.js`, `studio/index.html`)**: Split monolithic `text:main` into independent `text:main` (title/subtitle + custom font & alignment), `quote:main` (story/quote + align/color/scale/offset), and `footer:main` (editable `footerLeft`/`footerCenter`/`footerRight` + vertical `edgeText`, scale/color/offset). Added `pg.slotBoxes` & per-slot `frameId` override with `Geser Foto / Geser Bingkai` (`slotDragMode`) and corner resize handles on every `slot:*`, `quote:main`, `footer:main`, `sticker:main`, `xtext:*`, and `xsticker:*` layer across all 110 templates & 39 Series Presets.
- **Cross-Device Pointer Drag-to-Reorder Layers (`#layerList` in `studio/index.html`)**: Added `.layer-grip` drag handles with `touch-action: none` and unified Pointer Events (`pointerdown`/`pointermove`/`pointerup`/`pointercancel`) so layers can be dragged up/down smoothly with mouse, tablet touch/stylus, or mobile touch.
- **True Font, Texture, Frame & Sticker Visual Previews (`studio/index.html`, `studio/js/layout-engine.js`)**: Declared all `22` bundled `.woff2` font weights (`300`/`400`/`500`/`600`/`700`/`900`), added Google Fonts (`Bodoni Moda`, `Libre Baskerville`, `EB Garamond`) for Windows/cross-OS serif accuracy, and rendered dual-font pairing samples in `#fontGrid`. Fixed `png:` sticker prefix bug (all `50` `.webp` stickers now render their real artwork + custom SVG previews for vector ornaments), eliminated `.vpick-grid` horizontal overflow (`minmax(0, 1fr)`), and rebuilt distinct procedural previews for `#texGrid` and `#frameGrid`.
- **100% ID / EN Studio Localization (`studio/index.html`)**: Replaced fragile positional `h4Map` with explicit `data-i18n-id` / `data-i18n-en` attributes across all Studio headings, field labels, and buttons so every panel switches completely between Indonesian and English.

### v4.1.0 — Priority #1 Studio Export Speed (150/300 DPI + Split Spread), FaceBoxes Auto-Framing & Tray Sort/Batch Insert
- **Adaptive Export Quality (`150 DPI` vs `300 DPI`) & Magazine Split Pages (`studio/index.html`)**: Loaded `../js/device-profiler.js` in Studio Layout so `Tier 1–2` low-RAM mobile/tablet devices auto-default to `150 DPI (Draft WA)` (`0.5×` scale) while Desktop defaults to `300 DPI (Cetak Lab)` (`1×` scale), preventing OOM on large spreads. Added `#chkSplitSpread` in Magazine mode to export Left & Right single pages sequentially (`renderPageToSplitJpegBytes`, releasing each half-canvas immediately with `width = 0; height = 0`) into JPG downloads or ZIP (`page-01-L.jpg`, `page-01-R.jpg`).
- **`faceBoxes` Inheritance & Auto-Framing (`sortir/js/studio-ui.js`, `studio/js/layout-engine.js`, `studio/index.html`)**: `handleSendToStudio()` now forwards compact normalized `faceBoxes`, `primaryFaceBox`, and `exifTs` via `SmartLogStudioDB.saveSortirHandoff()`. Added `computeFaceAutoPan()` in `layout-engine.js` (used by both `autoArrangePages()` and manual/batch slot placement) to center single faces or multi-face groups safely without forehead/chin cropping, keeping the `panY = 0.36` fallback when no face metadata is present.
- **Photo Tray Sorting & Multi-Select Batch Insert (`studio/index.html`)**: Added `#selTraySort` (`Urutan Upload`, `Kronologis EXIF`, `Nama File A–Z`) backed by a lightweight 64 KB `DataView` `DateTimeOriginal` parser (`readExifTimestamp()`), plus `#btnTrayMulti` & `#trayBatchBar` (`Masukkan ke Halaman Ini`) for multi-photo selection and one-tap batch slot filling across Desktop, Tablet, and Mobile.
- **Dead-Code Cleanup & Cache Sync**: Removed unused `persistBrandPrefs()` in `studio/index.html` and bumped `sw.js` cache to `smartlog-offline-v4.1.0`.

### v4.2.0 — FLIP Live Layer Reorder, Magnetic Snap Guides, Copy Page Style, 8-Draft Manager & Close-Up UI/UX Polish
- **FLIP Live Layer Reorder (`#layerList` in `studio/index.html`)**: Replaced static drop-border previews with real-time DOM displacement and `FLIP` (`transition: transform 200ms cubic-bezier(0.2, 0, 0, 1)`) during `pointermove`, paired with elevated `.layer-row.dragging` (`scale(1.02)`) and `#layerDropLine` for smooth mouse and touch reordering.
- **Magnetic Snap Guides (`studio/index.html`, `studio/js/layout-engine.js`)**: Added `±1.5%` magnetic snapping (`SNAP_THR = 0.015`) to canvas horizontal/vertical centers (`50%`) and Magazine spine during box/element dragging, rendering live `1px dashed` cyan (`#06b6d4`) snap guides via `opts.snapGuides` in `renderPageToCanvas()`.
- **Copy Page Style & 8-Draft Project Manager (`studio/index.html`, `studio/js/studio-db.js`)**: Added `#btnCopyStyleNext` and `#btnCopyStyleAll` in `#rp_style` to duplicate `bgColor`, texture, frame, font, and typography scales/colors across slides in one click. Extended `SmartLogStudioDB` (`DB_VERSION = 1`) with `listDrafts()`, `saveDraftSnapshot()`, `loadDraftToActive()`, and `deleteDraft()` supporting up to 8 isolated projects (`draftId`-scoped `STORE_MEDIA` so `Reset` never wipes saved drafts and inactive draft blobs stay out of mobile RAM).
- **Close-Up Desktop, Tablet & Mobile UI/UX Fixes (`studio/index.html`)**: Locked Desktop sidebars (`>= 1024px`) to `100dvh` full-height stretch; consolidated `Download JPG` / `Export ZIP` / `Export PDF` into an `Export ▾` popover on `< 1024px`; made empty slot hint adaptive (`>= 1024px` left panel vs `< 1024px` top `Foto` tab); completed `data-i18n-id`/`data-i18n-en` coverage (`2. Layout & Style`, `All/Unused/Used`, `Size Scale`, `Offset X/Y`); aligned `#inpTitleColor` height to `38px`; and replaced native `#selTraySort` with a custom theme-matched rounded dropdown (`#traySortWrap`).
- **Offline Cache Sync**: Bumped `sw.js` cache to `smartlog-offline-v4.3.2` (`0` dead functions in `studio/index.html`).

### v4.3.0 — True Auto-Fit Canvas, Universal Custom Dropdowns, Unified Export Modal & Art Director `autoArrangePages`
- **True Auto-Fit Canvas, Pinch-Zoom & Spacebar Pan (`studio/index.html`)**: Added `fitCanvasToViewport()` driven by `ResizeObserver` on `#canvasBox` so Carousel & Magazine spreads always auto-scale proportionally across `320px–8K` screens without cropping; unlocked smooth `25%–300%` zoom (`setCanvasZoom`, `Ctrl/Cmd + Wheel`, two-finger pinch-to-zoom) and `Spacebar + Drag` viewport panning.
- **Universal Custom Dropdowns, Live Font Loading & Inspector Micro-Cards (`studio/index.html`)**: Added `syncCustomSelectUI()` / `syncAllCustomSelects()` upgrading all Studio `<select>` controls to theme-matched `.c-sel` popovers (`10px` radius, `padding: 7px 36px 7px 12px`, SVG chevron at `right: 12px`, `backdrop-filter: blur(12px)`). Added `document.fonts.load()` live loading status & auto re-render on `#fontGrid`, styled `.rpanel .grp` as micro-cards (`12px` radius, `36px+` touch targets), and completed 100% ID/EN localization (`data-i18n-id`/`data-i18n-en`, `#stageInfo`, `renderStrip()`, tooltips).
- **Unified Export & Print Settings Modal (`#exportSettingsModal` in `studio/index.html`)**: Consolidated `150 DPI`, `300 DPI`, `Custom DPI (72–600)`, `JPG`/`ZIP`/`PDF` format, Magazine Split Left/Right (`#chkSplitSpread`), Print Guides toggle, and live `#exportProgress` bar into a single clean modal.
- **Art Director `autoArrangePages` Upgrade (`studio/js/layout-engine.js`)**: Added `MOMENT_ART_DIRECTIONS`, `getPageFaceRectsNorm()`, `getStickerBoundsNorm()`, and `pickFaceSafeSticker()` so `autoArrangePages()` contextually pairs editorial frames, textures, harmonious color/B&W/film grading, and transparent stickers placed in **face-safe corners** without overlapping `faceBoxes`, while steering face-heavy photos to Hero slots (`area >= 0.30`) and preserving a Cover → Middle Contrast → Closing Quote storytelling arc.
- **Offline Cache Sync (`sw.js`, `studio/index.html`)**: Bumped script cache-busting query strings to `?v=4.3.0` and `sw.js` `OFFLINE_CACHE` to `smartlog-offline-v4.3.2`.

### v4.3.1 — 60 FPS GPU Animations, Fullscreen Presentation Mode, Interactive Pre-Flight Jump & IndexedDB Media Deduplication
- **60 FPS GPU Animations & Tactile Choreography (`studio/index.html`)**: Added `triggerCanvasAnim()` targeting static `#canvasBox` with explicit `void box.offsetWidth` reflows (`pgSlideNext`/`pgSlidePrev` `240ms`, `canvasDropSpring` `250ms` on slot drop, staggered filmstrip `stripRiseIn` after `btnAutoArrange`, tactile `:active` `scale(0.97)` feedback, desktop `modalPopIn`, and mobile bottom-sheet `modalSheetUp` on `#exportSettingsModal`), fully respecting `[data-anim="none"]` and `@media (prefers-reduced-motion: reduce)`.
- **Fullscreen Presentation / Client Proofing Mode (`studio/index.html`)**: Added `#btnPresentation` and clean `#presentModal` overlay (`showGuides: false`, `1 / N` counter, keyboard `ArrowLeft`/`ArrowRight`/`Esc`, and touch swipe navigation).
- **Interactive Pre-Flight Jump (`studio/js/layout-engine.js`, `studio/index.html`)**: Extended `runPreFlight()` with per-slot `{ pageIdx, slotIdx, type, dpi }` `items` and rendered clickable `.pf-jump-chip` badges inside `#exportSettingsModal` (`#exportPreFlightBox`) that close the modal and jump straight to the affected page, slot, and `Slot` inspector tab.
- **Cross-Draft IndexedDB Media Deduplication (`studio/js/studio-db.js`)**: Added `computeMediaFingerprint()` and `blob::` canonical blob records with `draftRefs` reference counting in `STORE_MEDIA`, eliminating duplicate photo blobs across up to 8 saved drafts and garbage-collecting orphaned blobs on draft deletion or project reset.
- **Offline Cache Sync (`sw.js`, `studio/index.html`)**: Bumped script query strings to `?v=4.3.1` and `sw.js` `OFFLINE_CACHE` to `smartlog-offline-v4.3.2`.

### v4.3.2 — Smart Color-Harmony Auto-Theme, Typography Pro Controls, Slot-to-Slot Drag Swap & Cross-Device Project JSON/Re-Link
- **Smart Color-Harmony Auto-Theme (`studio/js/layout-engine.js`, `studio/index.html`)**: Added `analyzePhotoPalette(photos)` (`32×32px` pixel sampling for luminance, warmth, and green dominance) paired with `#btnAutoTheme` (**Tema Serasi Foto**) and `#chkAutoTheme` (**Auto-Theme saat Susun**) to automatically pick harmonious `THEMES` (`botanical`/`sage`, `kinfolk`/`champagne`/`tuscan`, `velvet_gold`/`vogue_noir`, `kyoto`/`dusty_blue`, `ivory`).
- **Typography Pro Controls & Fill Empty Slots (`studio/index.html`, `studio/js/layout-engine.js`)**: Added `#rngLineHeight` (`1.0–2.0`) and `#rngLetterSpacing` (`-0.02em–+0.30em`) in `Text` tab rendered via `measureTrackedWidth()` + `drawFittedText()` across titles, subtitles, and quotes (also copied by `copyActivePageStyle()`), plus `#btnFillEmptySlots` (**Isi Slot Kosong Saja**) in `Layout` tab to populate empty slots using unused photos and `computeFaceAutoPan()` without disturbing existing pages.
- **Drag-and-Drop Slot-to-Slot Swap & Desktop Shortcuts (`studio/index.html`, `studio/js/layout-engine.js`)**: Enabled `Shift + Drag` (and swap-target cyan dashed highlight via `opts.swapTargetIdx`) to swap two slots including `zoom`, `panX/Y`, and `filter` with `canvas-drop-spring` feedback, alongside Desktop shortcuts (`ArrowLeft`/`ArrowRight` page switch, `0` Fit Canvas, `[` / `]` layer Z-order nudge).
- **Cross-Device `.json` Project Export/Import & Auto Re-Link (`studio/index.html`)**: Added `#btnExportProjectJson`, `#btnImportProjectJson`, and `#btnRelinkPhotos` (`webkitdirectory` filename matching) in `#draftModal` so mobile/tablet layouts can be transferred to Desktop for 300 DPI print export.
- **Offline Cache Sync (`sw.js`, `studio/index.html`)**: Bumped script query strings to `?v=4.3.2` and `sw.js` `OFFLINE_CACHE` to `smartlog-offline-v4.3.2`.
- **Deep Audit 110 Templates, 39 Series Presets, Sticker Hit-Boxes & Layered `.psd` Export (`studio/js/layout-engine.js`, `studio/index.html`)**:
  - **Template & Series Audit (`100%` Match)**: Verified all `39` `SERIES_PRESETS` (`carouselSeq` & `magazineSeq`) reference valid `TEMPLATES` (`50` Carousel + `60` Magazine), `FRAMES`, `TEXTURES`, and `STICKERS` with zero typos. Fixed slot/text vertical & horizontal clearance on `c_overlap_2`, `c_vstrip_3`, `c_overlap_inset_1`, `m_scrapbook_4`, `m_filmstrip_6`, and added `titleRight: true` layout support on `m_portrait_left_1` so titles and quotes sit cleanly in the right column without overlapping the left portrait.
  - **Studio UI/UX & Interaction Polish (`studio/index.html`)**: Replaced native OS `<input type="color">` pickers with theme-derived **Palette Swatch Bars** (`#bgSwatchBar`, `#titleSwatchBar`, `+ Kustom`, Hex readout); fixed `.canvas-box` flex overflow clipping at `150%–300%` zoom (`margin: auto` + empty-area pan); fixed `#fontGrid` true font previews for single-weight `400` scripts/display fonts; expanded sticker offsets to `-0.55..+0.55` and scale to `0.25..2.50`; added subtle `.stage` studio dot-grid, centered `.stage-tools`, polished `#draftModal` header (`×` top-right), and added `doSplit` support to PDF export.
  - **Sticker Hit-Box & Edge Safety (`studio/js/layout-engine.js`)**: Fixed `top_edge` (`Rangkaian Perangko Atas`) vertical anchor (`Math.max(drawH * 0.52, H * 0.06)`), added `primaryRect` fallbacks for 0-slot templates, and returned accurate `hitRect` bounds across `wax_seal`, `washi_tape`, `monogram_crest`, `editorial_rule`, `floral_corner`, `stamp_heart`, and `date_badge`.
  - **Pure-JS Layered `.psd` Export (`buildPsdBlob` in `studio/js/layout-engine.js`, `#btnExportPsdQuick` in `studio/index.html`)**: Added `captureLayers` mode to `renderPageToCanvas()` and `buildPsdBlob()` (`8BPS` 8-bit RGB with per-layer tight bounding boxes, planar RGBA channels, layer opacity, and flattened composite preview) for exporting active pages as Photoshop- and Affinity-editable `.psd` files.

### v4.3.3 — Extreme Deep-Audit Hardening (Streaming PSD RAM, Lazy-Asset Export Sync, ObjectURL Cleanup & Offline Sortir Pre-Cache)
- **Streaming `.psd` Layer Extraction & Pixel Cap (`studio/js/layout-engine.js`, `studio/index.html`)**: Added `extractPsdLayerData()` inside `renderPageToCanvas()` (`captureLayers` mode) to extract tight bounding boxes and planar RGBA channels per layer immediately and release temporary `<canvas>` backing stores on every iteration, paired with an adaptive pixel ceiling (`12 MP` for Tier 1–2 devices, `28 MP` for Desktop) in `renderPageToPsdBlob()` to prevent OOM crashes on large Magazine spreads.
- **Lazy-Asset Export Barrier (`studio/js/layout-engine.js`, `studio/index.html`)**: Added `ensureAssetsForPages()` (with 3-second offline-safe timeout) awaited in `#btnRunUnifiedExport` before rendering JPG, ZIP, PDF, or `.PSD` so recently selected textures, Baroque frames, and stickers are guaranteed to be decoded prior to export.
- **ObjectURL Lifecycle & `.json` Import Validation (`studio/index.html`)**: Added `revokePhotoUrls()` on draft loads, project resets, `.json` imports, and photo re-linking to eliminate `blob:` memory leaks, and hardened `#importJsonInput` with `presetId`/`themeId`/`fontId` validation plus full mode/select/theme UI synchronization.
- **Full Offline Pre-Cache (`sw.js`, `studio/index.html`)**: Added all 7 `/sortir/js/*.js` modules (`culling-worker.js`, `db-session.js`, `file-adapter.js`, `lru-cache.js`, `raw-extractor.js`, `studio-ui.js`, `worker-pool.js`) to `CORE_ASSETS`, bumped `OFFLINE_CACHE` to `smartlog-offline-v4.3.3`, and updated Studio script query strings to `?v=4.3.3`.

### Update Log `v4.3.5` (Studio Layout Flexibility & Editable Preset Library)
* **Editable & Persistent Preset Library (`studio/index.html`, `studio/js/layout-engine.js`)**: Seluruh `TEMPLATES` (*Tata Letak Halaman Ini*) dan `SERIES_PRESETS` (*Series Preset 1-Klik*) kini dikelola via penyimpanan persisten (`localStorage` key `smartlog_studio_preset_library_v1` + `SmartLogStudioDB` key `preset_library`), mendukung aksi **Buat Baru** (`+ Simpan Gaya Ini sebagai Series Preset`, `+ Simpan Halaman Ini sebagai Layout`), **Timpa (`Overwrite`)**, **Ubah Nama (`Rename`)**, **Hapus (`Delete`)** untuk preset bawaan maupun kustom, serta **Pulihkan Preset Bawaan** (`restoreDefaultPresets()`).
* **Print Magazine Clean Default (`studio/js/layout-engine.js`)**: Seluruh template dan `magazineSeq` pada mode **Print Magazine (`magazine`)** kini menggunakan `frameId: 'clean'` dan `stickerId: 'none'` secara default (tanpa injeksi bingkai/stiker otomatis di `autoArrangePages` maupun `createPage`), kecuali dipasang manual oleh pengguna di tab *Style*.
* **Tahap 1 Studio Flexibility (`studio/index.html`, `studio/js/studio-db.js`)**: Universal Custom Font Importer (`.TTF/.OTF/.WOFF/.WOFF2` + `window.queryLocalFonts()` via `SmartLogStudioDB` `DB_VERSION = 2` store `fonts`), perbaikan preview `#fontGrid` (`22px` & normalisasi tanda kutip ganda + 4 `@font-face` lokal), manajemen multi-ornamen independen, Target Scope granular (halaman & bingkai), kanvas awal bersih + Smart Reset modal, shortcut keyboard penuh, perbaikan `.c-sel-menu` saat scroll/resize, serta tombol cepat di tab `Slot` dan *auto-scroll* `#pageStrip`.

### Update Log `v4.3.6` (Custom Font Boot Sync, SlotBoxes Preset Capture & Accessibility Polish)
* **Custom Font Boot & Export Sync (`studio/index.html`)**: `bootStudio()` memuat seluruh custom font dari `SmartLogStudioDB.loadCustomFonts()`, mendaftarkannya ke `document.fonts` dan `SmartLogStudioEngine.FONT_PAIRINGS[id]` (tanpa penulisan ulang DB berlebih via `skipDbSave`), menunggu `document.fonts.ready`, lalu menyegarkan `#fontGrid` dan kanvas agar font tetap aktif setelah `F5`/reload dan ikut terekspor ke JPG/PDF/PSD.
* **Preservasi Koordinat `page.slotBoxes` (`studio/js/layout-engine.js`)**: `extractTemplateFromPage()` kini membaca `page.slotBoxes` aktual (jika tersedia) sehingga posisi & ukuran kotak foto yang sudah digeser atau diubah ukurannya di kanvas tersimpan utuh saat menyimpan atau menimpa layout preset.
* **Aksesibilitas Native `<select>` & Sinkronisasi Versi (`studio/index.html`, `studio/js/layout-engine.js`, `sw.js`)**: `syncCustomSelectUI()` menambahkan `aria-hidden="true"` dan `tabIndex = -1` pada native `<select>` yang dibungkus `.c-sel`, header `layout-engine.js` diperbarui ke `v4.3.6`, dan cache `sw.js` dinaikkan ke `smartlog-offline-v4.3.6`.

### Update Log `v4.3.7` (Non-Destructive Storage Monitor & Orphan Media Pruner)
* **Monitor Penyimpanan Lokal & Pembersih Media Yatim (`studio/js/studio-db.js`, `studio/index.html`)**: Ditambahkan `getStorageStats()` (*read-only* menghitung total ukuran byte foto, font, stiker, dan proyek di `SmartLogStudioDB`) serta `pruneOrphanMedia()` (membersihkan hanya record pointer & `blob::` yatim yang tidak lagi direferensikan oleh `active` maupun `draft:*` mana pun, tanpa mengompresi atau menyentuh media aktif). Ditampilkan di `#draftModal` melalui lencana `Penyimpanan Lokal: X.X MB` (`#draftStorageBadge`) dan tombol `Bersihkan Sisa Media` (`#btnPruneOrphanMedia`).
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.7` (seluruh aset gambar/ikon dipertahankan 100% asli tanpa kompresi).

### Update Log `v4.3.8` (Studio Layout Runtime Audit & Critical ReferenceError Fixes)
* **Perbaikan Runtime Crash `escHtml`, `getSortedPhotos`, & `addPhotos` (`studio/index.html`)**: Menambahkan definisi helper `escHtml()` yang sebelumnya hilang sehingga sempat menghentikan eksekusi `renderSeriesList()`, `renderTemplates()`, `renderVisualPickers()`, dan `refreshAll()` saat startup; memperbaiki pemanggilan `getSortedPhotos()` pada `#btnFillEmptySlots` menjadi `getSortedFilteredPhotos().list`; serta memperbaiki pemanggilan `addPhotos([f], idx)` pada `#btnSlotPickPhoto` menjadi `addPhotoFiles([f], idx)` dengan dukungan penempatan langsung ke slot terpilih.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.7`.

### Update Log `v4.3.9` (Right Sidebar Design UI/UX Overhaul)
* **Hierarki Navigasi & Sticky Tab Bar (`studio/index.html`)**: Tab bar `.rtabs` ditingkatkan menjadi `position: sticky; top: 0; z-index: 15` berlatar *frosted glass*, tinggi sentuh ergonomis (`min-height: 40px`), dan gulir horizontal mulus di layar sempit `320px`.
* **Restrukturisasi 5 Panel Right Sidebar (`#rp_layout`, `#rp_style`, `#rp_text`, `#rp_slot`, `#rp_layer`)**:
  * **Tab `Layout`**: Disusun ulang menjadi 4 tahap alur kerja (*1. Ukuran & Mode Kanvas* dengan cermin switcher mode + grid 2-kolom Print Basis/Bleed → *2. Aksi Cepat Otomasi* `✨ Susun Otomatis`, `Isi Slot Kosong`, `Tema Serasi Foto` → *3. Tata Letak Halaman Ini* dengan sticky filter bar `.sticky-subbar` → *4. Series Preset*).
  * **Tab `Style`**: Target Cakupan Gaya terkunci *sticky* (`.sticky-scope-grp`) tepat di bawah tab bar, serta galeri Tekstur, Bingkai (lengkap dengan catatan standar cetak bersih `#magCleanFrameNote` di mode *Print Magazine*), dan Ornamen dibungkus accordion `<details class="r-acc">` anti-scroll panjang.
  * **Tab `Text`**: Dikelompokkan menjadi 4 kartu terstruktur (*Judul & Subjudul + Perataan Kiri/Tengah/Kanan & Warna* → *Paket Font Estetik* → *Tipografi & Posisi 2-kolom* → *Accordion Kutipan, Momen & Teks Pinggir*).
  * **Tab `Slot`**: Dilengkapi kartu status `#slotStatusCard` (thumbnail mini, dimensi px, `Ganti Foto`, `Kosongkan Slot`), kontrol *Zoom/Pan* 2-kolom, tombol `Pusatkan Wajah` (`#btnSlotCenterFace`), `Override Bingkai Slot` (`#selSlotFrameOverride`), dan `Tukar Posisi Slot` (`#selSlotSwap`).
  * **Tab `Layers`**: Peningkatan target sentuh `.lbtn` (`26px`) dan pembatasan overflow horizontal `#layerPropBox`.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.9`.

### Update Log `v4.3.10` (True 100% Full-Monitor Presentation Mode)
* **Fullscreen API & Edge-to-Edge Stage (`studio/index.html`)**: `openPresentationMode()` kini memicu `requestFullscreen({ navigationUI: 'hide' })` (dengan fallback `webkitRequestFullscreen`) pada `#presentModal` agar presentasi langsung mengisi 100% satu monitor penuh tanpa address bar, tab browser, atau taskbar OS.
* **Floating Overlay Header & Kanvas Penuh**: `.present-top` diubah menjadi *floating overlay* di atas `.present-stage` (`padding: 0`) dan `#presentCanvas` dirender dinamis hingga dimensi layar aktual (`vw × vh × dpr`, maks `3840px`) dengan `object-fit: contain` tanpa ruang kosong berlebih.
* **Sinkronisasi `Esc`, `resize`, & Tombol Layar Penuh**: Listener `fullscreenchange` / `webkitfullscreenchange` otomatis menutup modal saat keluar dari fullscreen browser melalui `Esc`, `closePresentationMode()` otomatis keluar dari fullscreen bila aktif, serta ditambahkan tombol `#btnTogglePresentFs` dan auto re-render saat `resize`.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.10`.

### Update Log `v4.3.11` (All-Screen & All-Device-Spec Adaptive Optimization)
* **Perbaikan API & Deteksi Hardware/Jaringan (`js/device-profiler.js`)**: Menambahkan alias `getProfile()` dan `getTier()` agar sinkron dengan `studio/index.html` (memperbaiki bug lama di mana `getTier` jatuh ke `4`); menambahkan deteksi `navigator.connection` (`saveData`, `effectiveType`), `cores <= 2`, `prefers-reduced-motion`, serta atribut `<html data-viewport="xs|sm|md|lg|xl|4k" data-low-spec="1|0">`.
* **Optimasi Semua Ukuran Layar `320px–4K` (`studio/index.html`, `css/app.css`)**:
  * **Ultra-Mini (`<= 380px`)**: Penyesuaian grid `.vpick-grid` (2 kolom), `.font-grid` (1 kolom), `.row2` (1 kolom), `.tray-grid` (2 kolom), serta guard anti-overflow horizontal.
  * **Laptop Ringkas (`1024px–1279px`)**: Lebar sidebar studio disesuaikan menjadi `216px / 304px` agar ruang kanvas tengah tetap lega.
  * **Layar Besar & `4K` (`>= 1680px`)**: Lebar sidebar studio `276px / 384px`, area stage `max-width: 1120px`, dan resolusi preview kanvas hingga `2560px` (`3840px` di mode Presentasi).
* **Optimasi Semua Spesifikasi Perangkat (`Tier 1–4`)**: Pada perangkat `data-device-tier="1"` atau `data-low-spec="1"`, `backdrop-filter: blur(...)` berat dinonaktifkan secara otomatis, DPR preview dibatasi ke `1.25x`, dan batas dimensi kanvas disesuaikan (`960–1080px` preview, `1600px` Presentasi) agar tetap mulus tanpa lag atau OOM.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.11`.

### Update Log `v4.3.12` (Right Sidebar Deep Audit & Bug Fixes)
* **Perbaikan Fatal Crash `syncSelectOptions()` (`studio/index.html`)**: Menambahkan deklarasi `const pg = state.pages[state.activePageIdx]` dan clamping `state.activeSlotIdx` sehingga `syncSelectOptions()` tidak lagi melempar `ReferenceError: pg is not defined` saat startup maupun saat berpindah halaman.
* **Perbaikan Dropdown & Sinkronisasi Real-Time (`studio/index.html`)**:
  * Memperbaiki `#selSlotFrameOverride` yang sebelumnya menampilkan `"undefined"` (mengubah `f.name`/`f.nameEn` ke `f.labelId`/`f.labelEn`).
  * Menambahkan `syncDynamicRightControls()` di dalam `syncInputs()` serta memindahkan `syncAllCustomSelects()` ke akhir `syncInputs()` sehingga kartu status slot (`#slotStatusCard`), tombol mode, perataan judul, opsi tukar slot, dan seluruh custom dropdown `.c-sel` selalu sinkron setiap `refreshAll()`.
* **Perbaikan Tab, Sticky Header, Ikon, & Reset (`studio/index.html`)**:
  * `.pane.right` pada desktop kini memakai flex-column dengan `.rbody` scrollable terpisah agar `.sticky-scope-grp` & `.sticky-subbar` tidak pernah menabrak `.rtabs` pada mode sentuh (`pointer: coarse`), dan non-sticky di mobile.
  * `openRightTab()` mereset posisi scroll ke atas; `pointermove` tidak lagi menghancurkan DOM `renderLayerPanel()` di setiap frame drag; `#btnSlotCenterFace` membaca `pg.slotBoxes` aktual; `#btnResetTextPos` mereset `titleLineHeight`, `titleLetterSpacing`, & `titleAlign`; `updateCrop()` memanggil `scheduleAutoSave()`; dan urutan `applyLanguage()` menjaga ikon SVG tombol `#btnAddSticker`.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.12`.

### Update Log `v4.3.13` (Auto-Reveal Right Sidebar & Full Inventory Sync)
* **Auto-Reveal Panel Kanan di Mobile/Tablet & Desktop (`studio/index.html`)**: `openRightTab()` kini otomatis membuka `#paneRight` baik saat tersembunyi di mode mobile/tablet (`< 1024px`) maupun saat collapsed di desktop (`hide-right`), sehingga aksi dari kanvas atau quick bar (`Edit Properti`, `Urutan Layer`, double-click elemen) selalu langsung menampilkan tab terkait.
* **Sinkronisasi Penuh `ARCHITECTURE.md` & `sw.js`**: Menyelaraskan seluruh metrik baris dan ukuran KB pada tabel *File Inventory* (termasuk `404.html`, `offline.html`, dan `studio/index.html`) serta menaikkan cache `sw.js` ke `smartlog-offline-v4.3.13`.

### Update Log `v4.3.14` (Right Sidebar Deduplication Cleanup)
* **Penghapusan Kontrol Duplikat di Tab `Layout` (`studio/index.html`)**: Menghapus tombol pengalih mode (`#rpModeCarousel`, `#rpModeMagazine`) yang sudah ada di Topbar serta kartu *Quick Automation* (`#rpBtnAutoArrange` yang sudah ada di Topbar dan `#rpBtnAutoTheme` yang sudah ada di Tab `Style`), menyatukan `#btnFillEmptySlots` langsung di bagian *1. Ukuran Output & Cetak* sehingga Right Sidebar lebih ringkas, bebas duplikasi fungsi, dan efisien secara ruang.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.14`.

### Update Log `v4.3.15` (Unique Non-Duplicate Layout Productivity Tools)
* **3 Fitur Fungsional Unik di Tab `Layout` (`studio/index.html`)**:
  * **Kunci Halaman (`#btnTogglePageLock` / `pg.locked`)**: Melindungi halaman final (mis. Cover) agar tidak ikut teracak ulang saat menjalankan *Susun Otomatis* (`#btnAutoArrange`), lengkap dengan indikator `🔒` di Filmstrip bawah.
  * **Putar Komposisi Foto (`#btnRotatePagePhotos`)**: Merotasi posisi foto antar-slot di halaman aktif dalam 1 klik tanpa memengaruhi halaman lain atau mengganti layout.
  * **Terapkan Tata Letak ke Semua Halaman (`#btnApplyLayoutAll`)**: Menyalin struktur tata letak (`tplId` dan `slotBoxes`) dari halaman aktif ke seluruh halaman lain yang tidak dikunci sambil tetap menjaga foto-foto yang sudah terpasang.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.15`.

### Update Log `v4.3.16` (Selected Layer Dropdown & Event Fixes)
* **Perbaikan Event Dropdown `change` di `#layerPropBox` (`studio/index.html`)**: Memasang handler `handleLayerPropUpdate()` pada event `input` **dan** `change` (karena custom select `.c-sel` memicu event `change`), sehingga seluruh 7 dropdown di **Selected Layer** (`#lpSlotFilter`, `#lpSlotFrame`, `#lpTitleFont`, `#lpTitleAlign`, `#lpQuoteAlign`, `#xtStyle`, `#xsSticker`) kembali responsif penuh beserta dukungan Undo/Redo (`pushHistory()`), serta menghapus `sl.frameId` dengan bersih saat memilih `"Ikuti Halaman"`.
* **Perbaikan Posisi & Clipping Menu Dropdown `.c-sel-menu` (`studio/index.html`)**: Mengubah `#layerPropBox` menjadi `overflow: visible` agar menu dropdown tidak terpotong di dalam kartu, serta menyempurnakan perhitungan ruang atas/bawah di `syncCustomSelectUI()` (ambang `230px` + `maxHeight` dinamis) agar menu otomatis membuka ke atas dan tidak pernah terpotong tepi bawah layar.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.16`.

### Update Log `v4.3.17` (Universal Layer Delete, Freeform Photo Slot, Decoupled Slot Shapes & Editing Exploration)
* **Tombol Hapus Universal & Layer Stack Bersih (`studio/index.html`, `studio/js/layout-engine.js`)**:
  * Seluruh layer non-background di `#layerList` (`slot:*`, `text:main`, `quote:main`, `footer:main`, `sticker:main`, `xtext:*`, `xsticker:*`) kini memiliki tombol hapus (`data-lact="del"`). Menghapus `slot:*` melakukan splice aman pada `pg.slots`, menggeser indeks `pg.slotBoxes` dan `pg.layers` secara otomatis, serta memperbarui `pg.slotCount`; menghapus `text:main`, `quote:main`, atau `footer:main` menyembunyikan elemen dengan bersih (`hideMainText`/`hideQuote`/`hideFooter`) dan otomatis aktif kembali saat pengguna mengetik ulang di tab Teks.
  * `ensurePageLayers()` kini tidak lagi menampilkan layer `sticker:main` (`✨ None`) apabila `pg.stickerId === 'none'`.
* **Tambah `+ Slot Foto` Bebas ke Kanvas (`studio/index.html`, `studio/js/layout-engine.js`)**: Menambahkan tombol `#btnAddExtraSlot` di panel **Layers** (grid 3 tombol bersama `+ Teks Bebas` dan `+ Stiker Baru`) untuk menambah slot foto baru langsung di tengah kanvas beserta `pg.slotBoxes` bebas yang dapat digeser, diubah ukurannya, dan diisi foto.
* **Dekopel Bentuk Slot (`SLOT_SHAPES`) dari Bingkai (`FRAMES`) (`studio/js/layout-engine.js`, `studio/index.html`)**:
  * Menambahkan 10 variasi bentuk slot (`auto`, `rect`, `rounded`, `pill`, `circle`, `oval`, `arch`, `diamond`, `hexagon`, `torn`) via `applySlotShapePath()` yang bekerja baik **tanpa bingkai** (`clean`) maupun **dengan bingkai** (bingkai prosedural seperti Polaroid/Matte/Stamp/Film35 hingga bingkai PNG Baroque).
* **Ekplorasi Editing Slot di *Selected Layer* (`studio/index.html`, `studio/js/layout-engine.js`)**: Menambahkan kontrol `#lpSlotShape` (Bentuk Slot), `#lpSlotRot` (`-180°`–`180°` + tombol `Reset 0°`), `Flip Horizontal` (`sl.flipX`), `#lpSlotShadow` (`none` / `soft` / `editorial`), serta garis tepi kustom (`#lpSlotBorderW` `0–16px` & `#lpSlotBorderC`) yang mengikuti bentuk slot aktif.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.17`.

### Update Log `v4.3.18` (Slot Metadata Preservation, 2-Way Slot Tab Sync, Rotated Hit-Box & 0-Slot Pre-Flight)
* **Preservasi `slotMeta` pada Custom Layout & `applyLayoutAll` (`studio/js/layout-engine.js`, `studio/index.html`)**:
  * `extractTemplateFromPage()` kini menyimpan `slotMeta` (`shape`, `rot`, `shadow`, `flipX`, `borderWidth`, `borderColor`, `frameId`) dan menghormati `pg.slotCount` serta `pg.slotBoxes` berbasis objek/array.
  * `createPage()`, `changePageTemplate()`, dan `#btnApplyLayoutAll` otomatis memulihkan `slotMeta` dan `slotCount` tersebut saat memilih atau menyalin layout kustom.
* **Sinkronisasi Penuh Tab `Slot` (`#rp_slot`), Rasio Cepat, & `Duplikat Slot` (`studio/index.html`)**:
  * Menambahkan `#slSlotShape`, `#rngSlotRot` + `#btnSlotResetRot`, `#btnSlotFlipX`, `#selSlotShadow`, `#rngSlotBorderW` + `#inpSlotBorderC`, tombol rasio cepat (`1:1`, `4:5`, `3:2`, `16:9` via `applySlotAspectRatio()` yang menjaga titik tengah & batas kanvas), dan `#btnDupSlot` (`duplicateSlotAt()`) di Tab `Slot` maupun `#layerPropBox`, dengan sinkronisasi 2 arah penuh di `syncDynamicRightControls()` dan `syncSelectOptions()`.
* **Akurasi Hit-Box, Selection Outline, & Resize Handle pada Slot yang Diputar (`studio/js/layout-engine.js`, `studio/index.html`)**:
  * `drawSlotAt()` mengembalikan `totalRotDeg`; `renderPageToCanvas()` menggambar bingkai seleksi biru & *resize handle* mengikuti sudut rotasi dengan koordinat dunia tertransformasi (`canvas._resizeHandle`); `hitTestPoint()` dan `drag.mode === 'resize'` melakukan inversi transformasi rotasi (`ar = canvas.width / canvas.height`) sehingga klik, geser, dan *resize* slot miring tetap presisi.
* **Validasi `runPreFlight()` pada Halaman 0-Slot (`studio/js/layout-engine.js`)**: `runPreFlight()` kini menghormati `pg.slotCount` dan membaca `pg.slotBoxes[sIdx]` agar halaman kosong (`0 slot`) tidak memicu peringatan palsu.
* **Sinkronisasi Cache (`sw.js`)**: Versi cache dinaikkan ke `smartlog-offline-v4.3.18`.

### Update Log `v4.3.19` (8-Scenario Stress-Test Audit & Surgical Fixes)
* **Kanvas 0-Slot & Quick Bar (`studio/index.html`)**: `syncDynamicRightControls()` kini menonaktifkan `#btnSlotPickPhoto` saat `slotCount === 0`, dan `renderCtxQuickBar()` menampilkan status *"Kanvas Kosong"* yang mengarahkan ke tab **Layers** alih-alih menampilkan `Slot 1` saat seluruh slot dihapus.
* **Proteksi Halaman Terkunci pada `Isi Slot Kosong Saja` (`studio/index.html`)**: `#btnFillEmptySlots` kini melewati halaman dengan `pg.locked === true` agar halaman terkunci tetap utuh 100%.
* **Sinkronisasi Target Scope `Pilih Halaman` untuk Warna Latar (`studio/index.html`)**: `#bgSwatchBar`, `#inpBgColor`, dan `#btnResetBgColor` kini menggunakan `getStyleTargetPageIndices()` sehingga perubahan warna latar kustom hanya mengenai halaman yang dipilih.
* **Guard Ekspor Ganda pada `#btnExportPsdQuick` & `#btnRunUnifiedExport` (`studio/index.html`)**: `setBusy(busy)` kini turut menonaktifkan `#btnExportPsdQuick` selama proses ekspor berlangsung, dan `#btnRunUnifiedExport` menambahkan guard awal `if (isExporting) return;`.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.19`.

### Update Log `v4.3.20` (Wave-2 Extreme Stress-Test & GitHub Pages Pre-Flight Audit)
* **Reset `selectedLayerUid` saat Pindah Mode (`studio/index.html`)**: `setMode()` kini mereset `state.selectedLayerUid = 'slot:0'` agar perpindahan *Carousel ↔ Print Magazine* tidak menyisakan UID layer lama (`xtext:*` / `slot:N`).
* **Perbaikan Sinkronisasi Opasitas & Quick Bar `sticker:main` (`studio/index.html`)**: Menyelaraskan lookup UID layer stiker utama menjadi `l.uid === 'sticker:main' || l.uid === 'sticker'` pada `syncInputs()`, `#rngStOp`, dan `#ctxQuickBar` (`editLayer`) sehingga opasitas stiker utama dan aksi edit properti selalu sinkron dengan Z-Order Layer Stack.
* **Ketahanan Unggah File Bermasalah di `addPhotoFiles()` (`studio/index.html`)**: Menambahkan guard `file.size === 0`, filter MIME non-gambar, `try/catch` per file, serta validasi `img.naturalWidth > 0 && img.naturalHeight > 0` (dengan `URL.revokeObjectURL(url)` otomatis jika gagal decode) dan notifikasi jumlah file yang dilewati di `#saveStatus`.
* **Pembersihan Parameter `?from=sortir` & Persistensi Handoff (`studio/index.html`)**: `bootStudio()` kini membersihkan parameter `?from=sortir` via `window.history.replaceState()` setelah `consumeSortirHandoff()` selesai dan memicu `scheduleAutoSave()` segera setelah `isHydrating = false`.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.20` (100% siap deploy ke GitHub Pages `/smart-log/`).
### Update Log `v4.3.21` (Wave-3 Final Extreme Stress-Test & GitHub Pages Release Sign-Off)
* **Sanitasi Impor Proyek `.JSON` & Anti-XSS Textarea (`studio/index.html`)**: Handler impor `.json` kini melakukan sanitasi penuh pada `tplId` (fallback otomatis ke template valid), `slotCount`, dan `slotBoxes` (clamping `[0..1]` serta pemulihan nilai non-numerik/negatif), sementara `renderLayerPanel()` kini meng-escape `pg.quote` dan `xt.text` via `escHtml()` di dalam `<textarea>` agar tidak rentan injeksi HTML.
* **Ketahanan Konflik Multi-Tab IndexedDB (`studio/js/studio-db.js`)**: `openDB()` kini menangani `db.onversionchange` (menutup koneksi lama secara aman dan mereset `dbPromise`) serta `req.onblocked` dan `tx.onabort` agar tidak terjadi `InvalidStateError` / `AbortError` saat 2 tab browser terbuka bersamaan.
* **Penanganan `QuotaExceededError` Saat Auto-Save & Preset (`studio/index.html`)**: `persistPresetLibrary()` dan `scheduleAutoSave()` kini menangkap `QuotaExceededError` (`code === 22`) secara anggun dengan pesan status informatif di `#saveStatus` tanpa mengganggu proses editing kanvas yang sedang berjalan.
* **Keamanan Hapus Halaman & Unikisasi ID Duplikasi Halaman (`studio/index.html`)**: `#btnDelPage` kini otomatis berstatus `disabled` saat hanya tersisa 1 halaman (`state.pages.length <= 1`), mereset `state.selectedLayerUid` ke `'slot:0'` setelah penghapusan halaman, dan `#btnDupPage` kini menghasilkan ID baru yang unik (`xt_*` / `xs_*`) beserta remapping `layers` agar edit/hapus di halaman duplikat tidak bertabrakan.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.21` (`116/116` aset `CORE_ASSETS` terverifikasi ada di disk, 0 path absolut, 100% siap deploy ke GitHub Pages `/smart-log/`).
### Update Log `v4.3.22` (Live Testing Bug-Fix Release — Photo Frames, Ornaments/Stickers & Page Layout)
* **Kalibrasi Presisi 11 Bingkai PNG Baroque/Scrapbook & Bingkai Prosedural (`studio/js/layout-engine.js`)**:
  * Seluruh koordinat `box: [bx, by, bw, bh]` pada 11 bingkai `.webp` (`oval_gold`, `oval_gold_2`, `oval_crest`, `oval_bronze`, `oval_silver`, `oval_champagne`, `oval_rosegold`, `oval_ivory`, `oval_floral_blue`, `oval_floral_cream`, `round_scrapbook`) dikalibrasi ulang terhadap lubang transparan aktual file `.webp` dengan *bleed overlap* tipis (~0.7%) agar foto masuk rapat tanpa celah maupun bocor keluar ukiran.
  * Menambahkan cabang `matte` (*Matte Passepartout* `#FBF9F5`) yang sebelumnya terlewat di `drawSlotAt()`, serta memindahkan penggambaran stroke `hairline`, `corner_brackets`, dan `double_rule` ke **setelah** foto di-clip agar tepi foto tidak pernah menimpa garis bingkai.
* **Unifikasi Siklus Hidup Ornamen & Stiker (`studio/js/layout-engine.js`, `studio/index.html`)**:
  * `drawStickerBySpec()` kini menangani seluruh jenis stiker (`custom_png`, `png:*`, serta seluruh stiker vektor prosedural `wax_seal`, `washi_tape`, `date_badge`, `monogram_crest`, `editorial_rule`, `floral_corner`, `stamp_heart`) dan merotasi setiap stiker pada titik pusatnya sendiri (`cx, cy`), sementara `drawStickerOverlay()` mendelegasikan penuh ke `drawStickerBySpec()`.
  * Memperbaiki klik kanvas `sticker:main` (`state.activeOrnamentUid`), menyinkronkan `selectedLayerUid` (`'sticker:main'`) pada `#btnAddOrnamentItem` & `#ornamentChips`, menyalin `customStickerId` & opasitas pada `#btnDupOrnament`, serta mendukung `custom_png` & sinkronisasi silang di `#layerPropBox` (`#xsSticker`, `#xsCustomSticker`) dan `#selCustomSticker`.
* **Perbaikan Bug Tersembunyi Page Layout (`studio/js/layout-engine.js`, `studio/index.html`)**:
  * Memperbaiki bug rotasi ganda (`2× sl.rot`) pada `extractTemplateFromPage()` saat menyimpan atau menimpa layout kustom dengan `slotMeta`.
  * `changePageTemplate()` kini langsung memanggil `ensurePageLayers(page, tpl)` untuk menyinkronkan Z-order layer; `#btnApplyLayoutAll` menjaga foto yang sudah terpasang tetap aman meski slot sebelumnya kosong dan memanggil `E.ensurePageLayers(pg, tpl)`; penghapusan template di `#tplGrid` kini menjaga minimal 1 template tersisa dan me-remap `pg.tplId` yang terhapus.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.22`.
### Update Log `v4.3.23` (Tahap 1 — Magazine Spine-Safe Grids & Proteksi Properti Eksplorasi Slot)
* **Penyempurnaan 11 Template `Print Magazine` Aman Lipatan `Spine` (`studio/js/layout-engine.js`)**:
  * Menata ulang pembagian kolom kiri (`0.04–0.47`) dan kanan (`0.53–0.96`) pada `m_cols_3`, `m_cols_5`, `m_grid_3x2`, `m_filmstrip_6`, `m_5_top2_bot3`, `m_8_asym_mix`, `m_9_hero_8grid`, `m_9_grid_3x3_wide`, `m_10_mosaic`, dan `m_contact_sheet_6` agar foto multi-kolom tidak lagi terbelah garis lipatan `x = 0.50`, serta merapikan `m_scrapbook_4` hingga `0` tumpang tindih.
* **Proteksi Properti Eksplorasi Slot (`studio/index.html`, `studio/js/layout-engine.js`)**:
  * `assignPhotoToSlotWithFraming()`, tombol `clearSlot` di `#layerPropBox`, dan `changePageTemplate()` kini mempertahankan `shape`, `rot`, `shadow`, `flipX`, `borderWidth`, `borderColor`, dan `frameId` saat mengganti foto, menghapus foto dari slot, maupun berganti template.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.23`.
### Update Log `v4.3.24` (Tahap 2 — Keamanan Perpindahan Mode Social Carousel ↔ Print Magazine)
* **Migrasi Halaman Aman di `setMode()` (`studio/index.html`)**:
  * Saat pengguna sudah memiliki foto terpasang, kutipan, teks bebas (`extraTexts`), stiker (`extraStickers`), atau halaman terkunci (`pg.locked`), perpindahan mode *Social Carousel ↔ Print Magazine* kini mengadaptasi tiap halaman ke template terdekat di mode tujuan melalui `E.changePageTemplate()` sambil mempertahankan seluruh foto, teks, ornamen, dan status kunci halaman (tidak lagi menimpa seluruh proyek dengan `autoArrangePages()`).
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.24`.
### Update Log `v4.3.25` (Tahap 3 — Peringatan Real-Time DPI & Low-Res saat Zoom)
* **Indikator Real-Time `Low-Res` & `DPI` saat Zoom (`studio/index.html`, `studio/js/layout-engine.js`)**:
  * `drawSlotAt()` kini tetap menampilkan lencana peringatan `! dpi` / `! Low-Res` pada slot aktif saat di-zoom (`zoom > 1.05`) meskipun `Guides` dimatikan (sementara ekspor tetap bersih karena `selectedSlotIdx === -1`).
  * `#lblSlotPhotoDim` di tab **Slot** kini menghitung dan memperbarui status ketajaman (`DPI` / `! Low-Res`) secara langsung setiap kali slider `#rngZoom` digeser.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.25`.
### Update Log `v4.3.26` (Cross-Device Drag & Drop + Layer Stack Hardening)
* **Presisi `Drop` Kanvas pada Slot Terputar & Face Auto-Pan (`studio/index.html`)**:
  * Handler `canvas.drop` (baik untuk file OS maupun foto dari `#photoTray`) kini menggunakan `hitTestPoint()` yang memperhitungkan rotasi slot (`rotDeg`) serta memanggil `assignPhotoToSlotWithFraming()` sehingga properti eksplorasi slot (`shape`, `rot`, `shadow`, `border`) tetap utuh dan *Face Auto-Pan* langsung aktif.
* **Proteksi Multi-Touch Pinch-Zoom (`studio/index.html`)**:
  * Saat 2 jari terdeteksi pada `#canvasBox` untuk *pinch-zoom*, `drag` satu jari dan `activeSnapGuides` langsung dibatalkan agar tidak menggeser atau meng-crop foto secara tidak sengaja di tablet/mobile.
* **Proteksi Batas Bawah FLIP Drag Layer Stack (`studio/index.html`)**:
  * `#layerList` `pointermove` kini memfilter `.layer-row[data-luid]` agar layer tidak dapat diseret secara visual ke bawah baris `Background (Locked)`.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.26`.
### Update Log `v4.3.27` (Tahap A & Tahap B — Rotasi/Shadow Teks Bebas, Sinkronisasi movePage, & Multi-Select + Align Toolbar)
* **Tahap A — Rotasi & Bayangan Teks Bebas + Sinkronisasi `movePage` (`studio/js/layout-engine.js`, `studio/index.html`)**:
  * `drawExtraTextItem()` kini memutar teks bebas (`extraTexts`) di sekitar titik pusat `(cx, cy)` sesuai `xt.rot` (`-180°..180°`), merender efek bayangan proporsional (`xt.shadow`: `none` / `soft` / `editorial`) di dalam `ctx.save()/restore()`, dan mengembalikan hitbox `[bx/W, (cy - bh/2)/H, bw/W, bh/H, rotDeg]`.
  * Panel properti `#layerPropBox` untuk `xtext` kini dilengkapi slider `#xtRot` + tombol reset `0°` (`resetXtRot`) serta pemilih `#xtShadow`.
  * `movePage(dir)` kini memetakan ulang indeks `state.styleSelectedPages` saat halaman ditukar dan menyinkronkan status `disabled` pada `#btnMovePrev` / `#btnMoveNext`.
* **Tahap B — Multi-Select Layer & Align Toolbar (`studio/index.html`, `studio/js/layout-engine.js`)**:
  * Menambahkan `state.multiSelectUids` (`Set`) dan `state.multiSelectMode` serta tombol `#btnToggleMultiLayer` di tab **Layers** (`#rp_layer`). Mendukung `Ctrl/Cmd + Klik` pada desktop maupun toggle **Mode Multi-Pilih Layer** di perangkat sentuh (tanpa bentrok dengan `Shift + Drag` Quick Swap Slot).
  * `renderPageToCanvas()` menyorot layer multi-pilihan dengan garis putus-putus `#0EA5E9` pada kanvas dan menyembunyikan handle resize tunggal saat `>= 2` layer terpilih; `#layerList` menyorot baris dengan kelas `.layer-row.msel`.
  * `#layerPropBox` menampilkan **Multi-Select & Align Toolbar** (`Kiri`, `Tengah-H`, `Kanan`, `Atas`, `Tengah-V`, `Bawah`, `Geser Grup Presisi`, dan `Batal Multi-Pilih`) serta mendukung seret grup langsung di kanvas (`drag.mode === 'groupMove'`) dengan penjepitan batas bersama (*common clamping*) dan melewati layer terkunci (`locked === true`).
  * `state.multiSelectUids` otomatis dibersihkan saat klik tunggal tanpa modifier, pindah/tambah/hapus halaman, `setMode()`, dan `applyHistory()` (Undo/Redo).
  * **Audit Penggunaan Riil (`v4.3.27`)**: Mengekspor `createEmptySlot` pada `SmartLogStudioEngine` (mencegah crash `TypeError` saat klik `+ Slot Foto` atau `Terapkan ke Semua`), membersihkan `multiSelectUids` + `multiSelectMode` saat tombol `Escape`, serta menyelaraskan `#ctxQuickBar` untuk status multi-pilih dan routing UID `text:main` / `quote:main`.
* **Validasi & Sinkronisasi Versi (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**:
  * Validasi `node --check` pada seluruh file JS & blok skrip inline `studio/index.html` (`0` error) serta `check_web_app.py` (`0 JS_SYNTAX`, `0` warning).
  * Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.27`.
### Update Log `v4.3.28` (Mitigasi Bug UI/UX & Fitur Runtime Studio Layout)
* **Perbaikan `canvas.drop` via `hitTestSingleBox()` (`studio/index.html`)**:
  * Memisahkan `hitTestSingleBox(nx, ny, b)` dari `hitTestPoint(nx, ny, isTouch)` agar `canvas.drop` menguji koordinat slot target secara akurat (termasuk slot berotasi maupun saat bertumpuk dengan teks/stiker).
* **Mode Presentasi Tombol `Normal / Windowed` (`studio/index.html`)**:
  * Menambahkan penanda `exitingPresentToWindow` pada `#btnTogglePresentFs` dan `handlePresentFullscreenChange()` agar keluar dari layar penuh tetap mempertahankan overlay presentasi dalam mode jendela, bukan menutup presentasi.
* **Pemulihan State Undo/Redo, Auto-Arrange, & Fallback Tanpa Slot (`studio/index.html`)**:
  * `applyHistory(step)` kini menjepit ulang `activePageIdx` dan `activeSlotIdx` ke rentang valid serta memvalidasi `selectedLayerUid` terhadap layer halaman hasil pulihan.
  * `#btnAutoArrange`, `Escape`, dan `#ctxQuickBar` `delLayer` kini menggunakan fallback aman `(pg.slots && pg.slots.length) ? 'slot:0' : ''` saat halaman tidak memiliki slot.
* **Proteksi Halaman Terkunci & Status Tombol UI (`studio/index.html`)**:
  * `#themeSwatches` kini melewati halaman terkunci (`p.locked`) saat mereset `bgColor`, dan `#btnCopyStyleNext` otomatis dinonaktifkan saat berada di halaman terakhir.
* **Sinkronisasi Versi & Cache (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**:
  * Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.3.28` beserta pembaruan metrik inventaris file.
### Update Log `v4.4.0` (5 Perbaikan Krusial UI/UX & Fitur Studio Layout 320px–8K)
* **1. Perbaikan Scroll & Tumpang Tindih Right Sidebar (`studio/index.html`)**:
  * Menghapus aturan `position: sticky` pada `.sticky-scope-grp` dan `.sticky-subbar` (hanya bar tab `.rtabs` yang tetap sticky di puncak panel) serta membersihkan kelas CSS yatim `.sticky-scope-grp`/`.sticky-subbar` dari seluruh media query dan profil perangkat low-spec.
  * Menghapus batas tinggi dan scrollbar ganda (*nested scroll trap*) pada `.vpick-grid` di dalam accordion `<details class="r-acc">`, dan menambahkan `-webkit-overflow-scrolling: touch` pada `.rbody` agar gulir 1 arah berjalan mulus di semua ukuran layar.
* **2. Optimasi `fitCanvasToViewport()` pada Tablet & Mobile `< 1024px` (`studio/index.html`)**:
  * Menghapus pembatas `#previewCanvas{max-height:48dvh}` dan mengganti `.canvas-box` mobile dari `min-height:200px` menjadi `min-height:clamp(280px,56dvh,720px);padding:6px`.
  * Memperbarui `fitCanvasToViewport()` pada layar `< 1024px` agar menghitung ruang panggung dari `window.innerWidth` (90%) dan sisa tinggi viewport dikurangi `#pageStrip` dan bar atas, sehingga kanvas tampil besar (82%–90% ruang stage) dan mudah disentuh.
* **3. Perapian `.stage-tools` & `.ctx-bar` pada Layar Sempit `320px–640px` (`studio/index.html`)**:
  * Mengatur `justify-content: flex-start; overflow-x: auto; width: 100%; padding: 6px 12px; scrollbar-width: none; -webkit-overflow-scrolling: touch;` serta menyembunyikan `::-webkit-scrollbar` pada `@media(max-width:767px)` agar tombol paling kiri (`Guides`) hingga paling kanan (`Delete`) tidak terpotong.
* **4. Tombol Cepat `Hapus Slot` (`#btnCtxDelSlot`) & Audit 100% Shortcut Keyboard (`studio/index.html`)**:
  * Mengekstrak helper bersama `deleteSlotAt(delIdx)` yang digunakan oleh panel `#layerList`, tombol baru `#btnCtxDelSlot` (`data-ctx="delSlot"`) di `#ctxQuickBar`, serta tombol `Delete`/`Backspace` pada slot aktif yang tidak terkunci.
  * Memastikan tombol `[data-ctx]` melakukan `blur()` setelah diklik agar fokus tidak memblokir shortcut keyboard; memperluas `Arrow*` (`Shift+Arrow`) untuk menggeser `multiSelectUids`, `slot` pada mode `box`, `quote`, dan `footer`; memperbaiki tombol `0` agar memanggil `setCanvasZoom(1, false)`; dan menghapus blok duplikat mati `[`/`]` pada handler `keydown`.
* **5. Sinkronisasi Terjemahan Mobile Tab `Foto (0)` → `Photos (0)` (`studio/index.html`)**:
  * Menambahkan `id="mobTabPhotos"` pada `[data-mpane="left"]` dan memperbarui `applyLanguage()` agar jumlah foto `#mobPhCnt` ikut diterjemahkan dinamis antara `Foto (N)` dan `Photos (N)`.
* **Validasi & Sinkronisasi Versi (`sw.js`, `studio/js/layout-engine.js`, `studio/index.html`, `ARCHITECTURE.md`)**:
  * Validasi `node --check` pada seluruh file JS & blok skrip inline `studio/index.html` (`0` error) serta `check_web_app.py` (`0 JS_SYNTAX`, `0` warning).
  * Versi aplikasi dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.4.0`.
### Update Log `v4.4.1` (Tahap 1 & Tahap 2 — Template SVG, Stiker Editorial, FlipY, Responsive Resize, Universal Transform & Align, Standar Kontrol 36px/42px)
* **Tahap 1 — Engine Render, SVG Template, Stiker Editorial & `flipY` (`studio/js/layout-engine.js`)**:
  * **Perbesaran & Kejelasan `renderTemplateSvg()`**: Dimensi SVG diperbesar menjadi `52×64px` (Carousel) dan `76×48px` (Magazine) dengan kontras slot lebih tajam, indikator posisi judul/kutipan proporsional, serta garis lipatan *spine* tengah yang tegas pada Magazine; seluruh `TEMPLATES` (`50` Carousel, `60` Magazine) & `SERIES_PRESETS` (`39`) teraudit tanpa anomali.
  * **Redesain Stiker Editorial & Deduplikasi**: Mendekopel pratinjau `Monogram Crest` dari `Watercolor Peony`, meredesain `Date Stack Card` (`date_badge`) dengan *hairline double border* dan tanggal serif elegan, serta `Editorial Rule` (`editorial_rule`) dengan ornamen garis meruncing dan berlian tengah.
  * **Dukungan Penuh `flipY` & Helper `alignCanvasElement()`**: Menambahkan transformasi `flipY` pada seluruh elemen kanvas (`drawSlotAt`, `drawStickerOverlay`, `drawStickerBySpec`, `drawMainTextLayer`, `drawQuoteLayer`, `drawExtraTextItem`) dan mengekspor `alignCanvasElement()` untuk perataan 1-klik (`left`/`center`/`right`/`top`/`middle`/`bottom`) terhadap kanvas.
* **Tahap 2 — Perbaikan Resize Layar, Universal Transform & Align, Sinkronisasi Galeri, & Standar Tombol (`studio/index.html`, `sw.js`, `ARCHITECTURE.md`)**:
  * **Pemulihan Layar Kanvas saat Resize (`#7`)**: Mengganti manipulasi inline `style.display = 'none'` pada `setMobilePane(target)` dengan kelas CSS (`.hide-mob` / `.hide-mob-stage`) serta menambahkan `syncResponsiveWorkspace()` pada `window.resize` (`requestAnimationFrame`) sehingga pengembalian jendela dari ukuran Mobile ke Desktop (`>= 1024px`) langsung memulihkan 3 kolom beserta `fitCanvasToViewport()` + `drawPreview()` tanpa perlu refresh.
  * **Kartu Universal Transformasi & Perataan (`#layerPropBox`)**: Menyatukan kontrol `X`, `Y`, `W/H` (slot), `Flip Horizontal` (`flipObjX`), `Flip Vertical` (`flipObjY`), serta 6 tombol **Align to Canvas** (`Left` | `Center` | `Right` dan `Top` | `Middle` | `Bottom` via `[data-calign]`) untuk seluruh jenis objek kanvas (`slot`, `text`, `quote`, `footer`, `sticker`, `xtext`, `xsticker`), sekaligus membersihkan tombol duplikat `flipSlotX` yang yatim.
  * **Sinkronisasi Galeri Stiker & Preview `Series Presets`**: Menyelaraskan 100% thumbnail SVG di `#stickerGrid` (`floral_corner`, `monogram_crest`, `editorial_rule`, `date_badge`) dengan hasil render kanvas aktual, serta menambahkan pratinjau diagram `E.renderTemplateSvg()` pada setiap kartu di `#seriesList`.
  * **Standarisasi Tinggi & Proporsi Kontrol (`36px` / `42px` Sentuh)**: Menyeragamkan tinggi input, select, tombol, dan swatch pada panel kanan menjadi `36px` di desktop dan `42px` pada `@media(pointer:coarse)` dengan jarak konsisten `8px`.
* **Validasi & Sinkronisasi Cache (`sw.js`, `ARCHITECTURE.md`)**:
  * Validasi `node --check` pada `sw.js`, `studio/js/layout-engine.js`, `studio/js/studio-db.js`, `js/device-profiler.js`, dan blok skrip inline `studio/index.html` (`0` error), serta `check_web_app.py studio/index.html` (`0 JS_SYNTAX`, `0` warning).
  * Versi cache `sw.js` diperbarui ke `smartlog-offline-v4.4.1` dan `smart-log-repository.zip` dibangun ulang.
