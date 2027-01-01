## v6.3.9 — 2027-01-01
- **Sortir Foto P1 (Akurasi Culler 0 KB Tambahan)**: Fusi blendshape `eyeBlinkLeft`/`eyeBlinkRight` dengan EAR di `sortir/js/culling-worker.js`, kalibrasi EAR persentil ke-75 (`burstEarP75`) + `eyeBlinkScore` & rescue frame terbaik burst di `sortir/js/worker-pool.js`, serta penyeimbangan ulang bobot `computeSmartFaceRankScore` (`size 0.30`, `sharp 0.30`, `center 0.18`, `frontal 0.10`, `expression 0.12`).
- **Sortir Foto P2 (AI Smart Grouping — CLIP Opsional)**: Modul baru `sortir/js/clip-grouping.js` (dynamic ESM CDN `@huggingface/transformers@3.4.0`, model `Xenova/clip-vit-base-patch32` lokal ~88 MB, 100% gratis tanpa API key, fallback otomatis ke `dHash`), toggle opt-in `#btnClipGroup` di `sortir/index.html` & `sortir/js/studio-ui.js`, dan izin CSP minimal jsDelivr/Hugging Face khusus di `sortir/index.html`.
- **Dashboard Batch 1 (Visual & Mikro)**: Kunci judul `Business Audit` + ikon `(?)` sejajar (`nowrap`), sembunyikan panah `< >` `STUDIO STATUS` saat `1/1`, badge netral `Belum Ada Data` / `No Data` pada `Avg Net / Hour` saat `0 Jobs`, scrim gelap halus sudut kanan bawah Hero Card, dan 3 indikator sehat di `Business Audit` saat `0 Alerts`.
- **Dashboard Batch 2 (Grid & Breakpoint Sidebar)**: Penyelarasan breakpoint mobile nav ke `900px` (`≤899px` drawer konsisten), auto slim icon-rail `72px` untuk `900px–1279px` tanpa menimpa preferensi `sl_side_collapsed` PC, dan baris penuh `.dash-wide` (`grid-column: 1 / -1`) untuk `Studio SOP & Production Queue` serta `Recent Jobs Summary`.
- **Modal Hubungkan Perangkat Baru (Copy Device-Agnostic & Polish)**: Hapus seluruh sisa kata `"PC"` (ID & EN) di `showDeviceSetupModal`, ringkas catatan keamanan footer dengan `align-items: flex-start`, dan kunci ring ungu `.pin-eye` hanya pada `:focus-visible`.
- **Version Sync**: Sinkronisasi 12 file wajib versi ke `v6.3.9` (`smartlog-offline-v6.3.9`, `sw.js` termasuk `./sortir/js/clip-grouping.js`). Backend `Code.gs.txt` tetap di `v6.2.6`.

## v6.3.8 — 2027-01-01
- **Security CSP & CSS Cleanup (`404.html`, `offline.html`, `css/app.css`)**: Menambahkan `<meta name="referrer" content="no-referrer">` dan `<meta http-equiv="Content-Security-Policy">` ketat pada `404.html` dan `offline.html` (kini 5/5 HTML terlindungi CSP). Membersihkan blok duplikat lama `.side` & `[data-collapsed="1"] .side` di `css/app.css` menjadi satu blok otoritatif Opsi B.
- **Refaktor Pemisahan Kartu Settings vs Client Portal (`js/app-views-tools.js`)**: Memindahkan 4 kartu pengaturan umum Owner keluar dari `renderClientPortal()` ke tab `Settings` yang sesuai (`Keamanan & Privasi Sesi Owner` → `profile`, `Standar Revisi, Pembayaran & Retensi Trash` → `pricing`, `Default Studio Layout & Sortir Foto` → `theme`, `Sinkronisasi, Backup, Format & Asisten AI` → `data`).
- **CI/CD Backend Parity (`Code.gs.txt`)**: Mengekstrak kembali `Code.gs.txt` (`1.934` baris, `BACKEND_VERSION = '6.2.6'`) secara byte-exact dari `copyGasCode` ke root repo untuk audit & verifikasi parity otomatis.
- **Version Sync**: Sinkronisasi 13 file wajib versi ke `v6.3.8` (`smartlog-offline-v6.3.8`). Backend `Code.gs.txt` tetap di `v6.2.6`.

## v6.3.7 — 2027-01-01
- **Fix P0 Client Portal & Gallery (`js/app-views-tools.js`, `css/app.css`)**: Memperbaiki `ReferenceError: v is not defined` di `renderClientPortal()` (deklarasi `v = S.vendor || {}`, guard `ctx.S`/`S.cfg`/`S.bookings`), serta menambahkan spacing layout `.portal-shell` (`gap: 14px`).
- **Sidebar Compact Adaptive & Centered Collapse (`js/app-views-core.js`, `css/app.css`)**: Memisahkan area scroll `.side-scroll` dari header `.logo` & footer `.side-foot` (Opsi B), tinggi & lebar adaptif `clamp()` untuk `1280×720–8K`, scrollbar tipis `4px` auto-hide, perbaikan ikon/pill ungu aktif simetris saat `data-collapsed="1"` (`72px`), garis kategori tengah `.lbl::after`, serta polesan animasi collapse 60fps (`will-change: width` selama `html.side-animating`, `translateX` + `opacity`, `prefers-reduced-motion`).
- **Polish Modal Hubungkan Perangkat Baru (`js/app-views-tools.js`, `js/app-events.js`, `css/app.css`)**: Mengganti ikon header `sync` → `link`, merapikan alignment tombol tutup `×` bulat, meningkatkan kontras badge `Opsional` & placeholder, menurunkan bobot CTA sekunder (`Pakai Mode Lokal Saja`), menambahkan tombol satu-tap `Tempel`/`Paste`, deteksi error spesifik `/dev` & `https://`, panduan `<details>` 3 langkah (ID/EN), serta footer keamanan.
- **Version Sync**: Sinkronisasi 13 file wajib versi ke `v6.3.7` (`smartlog-offline-v6.3.7`). Backend `Code.gs.txt` tetap di `v6.2.6`.

## v6.3.6 — 2027-01-01 (Setup Modal Flagship: State Machine If/Else, UI/UX 320px–8K, Motion & Security)

### Arsitektur State, UI/UX & Keamanan
- **Pengkondisian Lengkap (`index.html`, `js/app-events.js`, `js/app-views-tools.js`)**: Guard online pada *auto-trigger* boot, *single active modal guard* (otomatis menutup `#confirmModal`/`#searchModal` sebelum `#pinModal`), tombol tutup `×`, `Escape` menyimpan `sl_setup_dismissed = '1'`, cleanup eksplisit `window.__slSetupVvhCleanup?.()`, pembedaan error spesifik (URL `/exec`, PIN `<4` digit, offline, `UNAUTHORIZED`, PIN salah, `AbortError` timeout 12 detik), dan hindari *double-fetch* bila `p.state` tersedia.
- **UI/UX, Tema Adaptif, `320px–8K` & Motion (`css/app.css`, `js/app-views-tools.js`)**: Helper `/exec`, badge *Opsional/Optional*, slot error inline (`#setupUrlErr`, `#setupPinErr`), variabel warna penuh light/dark & 5 tema, `font-size: 16px` mobile (anti auto-zoom Safari iOS), skala kartu `320px–8K`, `@keyframes setupShake`, `:active` scale, `:focus-visible` ring, serta dukungan `prefers-reduced-motion`. Tetap mengunci `.modal[hidden] { display: none !important; }`.
- Tidak ada perubahan skema `localStorage`, `IndexedDB`, maupun backend `Code.gs.txt` (`v6.2.6`).

## v6.3.5 — 2027-01-01 (HOTFIX P0: Modal [hidden] Tertimpa Backdrop Overlay)

### Perbaikan Darurat (P0)
- **Fix `.modal[hidden]` (`css/app.css`)**: Pada `v6.3.3–v6.3.4`, aturan `.modal { display: flex !important; }` menimpa atribut HTML `[hidden]` sehingga `#confirmModal` dan `#searchModal` ikut dirender di atas `#pinModal` serta seluruh halaman (memicu layar gelap blur & tidak bisa diklik). Diperbaiki menjadi `.modal[hidden] { display: none !important; }` dan `.modal:not([hidden]) { display: flex !important; }`.
- Tidak ada perubahan JS, skema `localStorage`, `IndexedDB`, maupun backend `Code.gs.txt` (`v6.2.6`).

## v6.3.4 — 2027-01-01 (Audit v5.1 P1–P2: Teardown VisualViewport, Sync 14 Rute & Cleanup CSS)

### Stabilitas, Sinkronisasi & Kebersihan Kode
- **Teardown `window.visualViewport` (`js/app-views-tools.js`)**: Menambahkan `window.__slSetupVvhCleanup` di `showDeviceSetupModal()` untuk mencegah penumpukan listener `resize`/`scroll` saat modal dibuka-tutup berulang kali.
- **Sinkronisasi Knowledge Graph (`js/ai-assistant.js`)**: Memperbarui informasi **`13 Rute`** → **`14 Rute`** agar mencakup rute mandiri **Portal Client & Galeri (`portal`)**.
- **Perapihan CSS & Arsip (`css/app.css`, `ARCHITECTURE.md`)**: Menghapus override duplikat `v6.1.1` yang sudah tertimpa blok responsif `320px–8K` (`2.847 → 2.841` baris) dan mengembalikan string histori `smartlog-offline-v6.0.13` pada bagian arsip `ARCHITECTURE.md`.
- Tidak ada perubahan skema `localStorage`, `IndexedDB`, maupun backend `Code.gs.txt` (`v6.2.6`).

## v6.3.3 — 2027-01-01 (Fix Modal Setup Jump, Scroll-Lock & Keyboard Android VisualViewport)

### Bugfix & Mobile UX
- **Modal Scroll-Lock & Safe Centering (`css/app.css`)**: Mengunci scroll latar belakang saat modal aktif (`body:has(.modal:not([hidden]))`, `html:has(.modal:not([hidden]))`), mengubah `.modal` menjadi `flex` dengan tinggi dinamis `var(--sl-vvh, 100dvh)` dan `justify-content: safe center`, serta memastikan `.modal-card` memakai `touch-action: pan-y` agar guliran terkunci rapi di dalam kartu.
- **Perbaikan `showDeviceSetupModal()` (`js/app-views-tools.js`)**: Menghapus `inp.scrollIntoView()` yang ikut menggulir halaman belakang di Chrome Android, menggantinya dengan scroll internal `.modal-card`, menambahkan sinkronisasi `window.visualViewport` (`resize`/`scroll`) ke `--sl-vvh`, dan menahan *auto-focus* pada layar sentuh (`(pointer: coarse)`).
- Tidak ada perubahan skema `localStorage`, `IndexedDB`, maupun backend `Code.gs.txt` (`v6.2.6`).

## v6.3.2 — 2026-12-31 (Smart Assistant Responsif 320px–8K & Fix Sidebar Flex-Shrink)

### UI/UX & Responsivitas
- **Smart Assistant Opsi A (`css/app.css`)**: Perluasan area kerja khusus Smart Assistant menggunakan `.main:has(.ai-shell)` dari mobile `320px` (1 kolom starter), tablet/laptop (2 kolom + rail `280px`), desktop `≥1280px` (`min(1720px, 100%)`, 3×2 starter grid di `≥1440px`, sticky rail), hingga FHD/2K/4K/8K (`min(2200px, 96%)` – `min(2640px, 94%)`) sambil menjaga panjang baca gelembung pesan (`max-width: 820px`).
- **Sidebar Kiri (`css/app.css`)**: Menambahkan `flex-shrink: 0` pada `.side .logo`, `.side .lbl`, dan `.side .ni` agar label grup (`OVERVIEW`, dll.) tidak pernah terpotong vertikal pada layar pendek.
- Tidak ada perubahan JS, skema `localStorage`, `IndexedDB`, maupun backend `Code.gs.txt` (`v6.2.6`).

## v6.3.1 — 2026-12-31 (Sidebar 5-Grup & Promosi Portal Client & Galeri ke Menu Mandiri)

### Navigasi & Arsitektur UI
- **Sidebar 5 Grup (`js/app-views-core.js`, `js/defaults.js`)**: Mengelompokkan ulang navigasi desktop menjadi **Utama**, **Harga & Penjualan**, **Proyek & Klien**, **Studio & AI**, dan **Sistem** (lengkap dengan simetri label ID/EN).
- **Portal Client & Galeri Naik Kelas (`js/app-views-tools.js`, `js/app-views-core.js`, `js/app-events.js`)**: Mengekstrak blok `SET_TAB === 'client'` menjadi fungsi mandiri `renderClientPortal()` pada rute baru `portal`, menambahkan `portal` ke map `views`, `renderTop()` titles, mobile drawer (khusus Owner), dan whitelist `close404Home`.
- **Visibilitas Menu & Kompatibilitas Lama**: Menambahkan flag `showPortal` (default `true`) di `cfg`, panel **Visibilitas Menu & Fitur**, dan `showAllMenus`, serta *redirect* aman bila bookmark/pemanggil lama membuka `setTab` `'client'`. Tidak ada perubahan skema `localStorage`, `IndexedDB`, maupun backend `Code.gs.txt` (`v6.2.6`).

## v6.3.0 — 2026-12-31 (Glass Modal, Setup Perangkat Baru, Paginasi Diagnostik & a11y Rollover)
- **Modal Glass-Blur & Aksesibilitas (`css/app.css`, `index.html`, `js/app-events.js`):** Standar `.modal` *center* adaptif dengan `-webkit-backdrop-filter: blur(14px)`, *safe-area padding*, animasi `modalGlassIn`/`modalGlassOut`, `.modal.has-kbd`, `role="dialog" aria-modal="true"` pada `#pinModal` & `#confirmModal`, serta shortcut keyboard `Escape`.
- **Hubungkan Perangkat Baru (`index.html`, `js/app-views-tools.js`, `js/app-events.js`):** Modal `showDeviceSetupModal()` otomatis saat perangkat baru (URL GAS + App Token anti-autofill + PIN Owner, *skippable*, Enter-submit, dan tombol **Hubungkan Cepat** di **Konektor Cloud**). Perbaikan `.pin-wrap input` penuh `100%` dan grid simetris `Salin Code.gs`.
- **Verifikasi PIN & Perangkat Aktif (`js/app-sync.js`, `js/app-events.js`, `js/app-views-tools.js`):** Fix `ctx.showPinModal('cloud')`, verifikasi PIN server (`sync_pull_owner` + `AbortController` 12d), reset error stale saat PIN berubah, dan redesain kartu **Perangkat Aktif** (tombol **Keluar dari Perangkat Lain** hanya tampil bila ada `> 1` perangkat aktif).
- **Keluar & Hapus Aplikasi (`js/app-views-tools.js`, `js/app-events.js`):** Aksi 1-ketuk `wipeDeviceApp` menghapus `localStorage`, `sessionStorage`, 3 IndexedDB nyata (`SmartLog_Snapshots`, `SmartLogSortirDB`, `SmartLogStudioDB`), `Cache API`, dan unregister `Service Worker` tanpa menyentuh Google Sheets.
- **Guard `SW_UPDATED` (`index.html`):** Menunda reload otomatis Service Worker selama user sedang mengetik atau modal terbuka agar modal setup tidak tertutup sendiri.
- **Paginasi Log Diagnostik (`js/app-views-tools.js`, `js/app-events.js`, `css/app.css`, `index.html`):** `10` item/halaman per kategori (`Semua`, `Critical`, `Warning`, `OK`), tab angka `1 2 3 ...` muncul hanya bila jumlah item `> 10`, dan binding bersama `DIAG_PAGE` lintas `ctx`.
- **Backend `Code.gs.txt`:** Tetap **`v6.2.6`** (tidak ada perubahan skema backend).

## v6.2.20 — 2026-12-31 (Auto-Prompt Verifikasi PIN Owner Saat CloudPull Ditolak)
- **Auto-Recovery PIN Owner (`js/app-sync.js`):** Saat `CloudPull` ditolak dengan `UNAUTHORIZED` / `Akses ditolak` di Mode Owner, aplikasi otomatis menampilkan toast panduan (ID/EN) dan membuka `showPinModal()` (dengan *cooldown* anti-spam `60 detik`) tanpa memasang *login wall* di halaman awal.
- **Backend:** Tetap **`Code.gs v6.2.6`** (`REQUIRED_BACKEND_VERSION = '6.2.6'`).

## v6.2.19 — 2026-12-31 (Fix 2 `ReferenceError` Scope `ctx.` di `js/app-events.js`)
- **Audit Scope `init(ctx)` (`js/app-events.js`):** Memperbaiki `isPrivacyActive()` tanpa `ctx.` (baris `314`, saat ekspor analitik) dan `AI_ACTIVE_MODEL = ''` tanpa `ctx.` (baris `934`, *strict-mode crash* saat menyimpan konfigurasi AI ke Cloud).
- **Backend:** Tetap **`Code.gs v6.2.6`** (`REQUIRED_BACKEND_VERSION = '6.2.6'`).

## v6.2.18 — 2026-12-31 (Fix P0 `toast is not defined` & Restorasi Animasi Dynamic Island Mobile)
- **Fix P0 `ReferenceError: toast is not defined`:** Menambahkan shim lokal `toast()` yang meneruskan ke `pushStack()` di dalam `init(ctx)` pada `js/app-events.js` (memperbaiki 16 panggilan termasuk `refreshSessions`, `revokeSession`, `revokeOtherSessions`, `resetClientAccess`) dan `js/app-sync.js` (1 panggilan peringatan penyimpanan penuh).
- **Restorasi Animasi Dynamic Island Mobile (`css/app.css`):** Mengembalikan `#topStatus.top-status.is-active/.is-offline/.is-expanded` ke `position: absolute; top: 10px; right: 16px; max-width: calc(100vw - 32px)` agar transisi *liquid-spring* `max-width`/`padding` kembali mulus tanpa loncatan header (*zero-CLS*), tetap dengan latar *frosted* pekat agar teks selalu terbaca.
- **Backend:** Tetap **`Code.gs v6.2.6`** (`REQUIRED_BACKEND_VERSION = '6.2.6'`).

## v6.2.17 — 2026-12-31 (Tooltip Kontekstual Active Devices & Sinkron AppKnowledge)
- **Tooltip Kontekstual `(?)`:** Menambahkan entri dwibahasa `activeDevices` (ID/EN) di `js/defaults.js` dan memasang `hp('activeDevices')` pada header kartu **Perangkat Aktif (Sesi Owner)** di `js/app-views-tools.js`.
- **Smart Assistant `AppKnowledge`:** Menambahkan catatan *smart polling* `Active Devices` (`8s → 30s`, Mode Owner + `gasUrl`) dan awal perangkat baru bersih (`gearOwned` kosong tanpa job contoh) di `js/ai-assistant.js`.
- **Backend:** Tetap **`Code.gs v6.2.6`** (`REQUIRED_BACKEND_VERSION = '6.2.6'`).

## v6.2.16 — 2026-12-31 (Smart Polling Active Devices 8 Detik + Auto-Backoff 30 Detik)
- **Smart Polling (`js/app-sync.js`):** Memisahkan polling `Active Devices` ke helper `pollActiveSessionsIfOpen()` dengan interval **`8 detik`** selama `3 menit` pertama saat `Settings → Data` terbuka (`Mode Owner`, online, tab aktif), lalu otomatis melambat ke **`30 detik`** untuk menghemat kuota Google Apps Script. Dilengkapi guard anti-tumpuk (`!__slActiveSessionsLoading`) dan refresh instan saat kembali ke tab (`visibilitychange`).
- **Backend:** Tetap **`Code.gs v6.2.6`** (`REQUIRED_BACKEND_VERSION = '6.2.6'`, tidak perlu ubah ulang backend jika sudah deploy `v6.2.6`).

## v6.2.15 — 2026-12-31 (Perangkat Baru Bersih, Active Devices Real-Time & Hapus Duplikat Font)
- **Pembersihan Seed & Default Alat:** Menghapus job contoh `Contoh: Foto Lamaran` (`Rp 1.500.000`) & notifikasi `Siap Digunakan` dari `seedInitialData()` di `index.html`, serta mengosongkan `gearOwned: []` default di `js/defaults.js` agar perangkat baru benar-benar bersih tanpa memicu `2 Alat Habis Umur Ekonomis`.
- **Active Devices Real-Time (`Code.gs v6.2.6`):** Menambahkan `'LIST_SESSIONS'` ke pemicu `touchActiveSession_()` di `Code.gs`, mengirim `deviceId` & `deviceLabel` pada seluruh panggilan `LIST_SESSIONS` (`js/app-sync.js`, `js/app-events.js`, `js/app-views-tools.js`), serta auto-refresh daftar `Active Devices` tiap `>= 20 detik` di `pollCloudIfChanged` saat `Settings → Data` aktif.
- **Hapus Duplikat Aset:** Menghapus folder yatim duplikat `studio/fonts/` (`92` file, `3,07 MB`, identik byte-for-byte dengan `studio/assets/fonts/`).
- **Backend:** Naik ke **`Code.gs v6.2.6`** (`REQUIRED_BACKEND_VERSION = '6.2.6'`), wajib redeploy di Google Apps Script.

## v6.2.14 — 2026-12-31 (P2 GPU Progress Bar, Passive Scroll & VRAM Hygiene)
- **GPU-Composited Progress Bar:** Mengubah `.prog>i` di `css/app.css` & `js/app-views-tools.js` dari `transition: width` ke `transform: scaleX(...)` dengan `transform-origin: left center` memakai token `--dur-slow` dan `--ease-out`.
- **Passive Scroll Listener:** Menambahkan `{ passive: true }` pada `els.workspace.addEventListener('scroll', ...)` di `sortir/js/studio-ui.js` (seluruh listener `touchmove`/`scroll` non-`preventDefault` lainnya sudah terverifikasi pasif).
- **VRAM Hygiene:** Menghapus `10` deklarasi `will-change` statis/permanen pada elemen SVG & indikator dot di `css/app.css` (`.anim-plug-l/r`, `.anim-spark`, `.anim-cloud`, `.anim-bolt`, `.anim-w1/2/3`, `.dot-wave span`, `.ai-typing span`); `will-change` tetap dipertahankan pada interaksi aktif seperti `.pf-card.is-dragging`.
- **Backend:** Tetap kompatibel dengan `Code.gs` `v6.2.5` (`REQUIRED_BACKEND_VERSION = '6.2.5'`).

## v6.2.13 — 2026-12-31 (P1 Motion Tokens, Touch Hover Guard & 100dvh Fallback)
- **Motion Tokens (`:root`):** Menambahkan token gerak terpusat `--dur-fast` (`140ms`), `--dur-base` (`220ms`), `--dur-slow` (`320ms`), `--ease-out`, dan `--ease-in` di `css/app.css` dan `studio/css/studio.css`.
- **Touch Hover Guard:** Membungkus aturan `:hover` tombol/kartu interaktif standalone ke dalam `@media(hover:hover)` (`19` di `css/app.css`, `20` di `studio/css/studio.css`) untuk menghilangkan *sticky hover* di layar sentuh iOS/Android.
- **Viewport Safari iOS (`100dvh`):** Menambahkan pasangan `100dvh` setelah `100vh` pada 4 rule di `css/app.css` (`.set-nav` & panel sticky) dan 1 rule di `studio/css/studio.css` (`.present-ov:fullscreen`).
- **Backend:** Tetap kompatibel dengan `Code.gs` `v6.2.5` (`REQUIRED_BACKEND_VERSION = '6.2.5'`).

## v6.2.12 — 2026-12-31 (P2 Automation, Robots & Changelog Archive)
- **CI Automation:** Menambahkan `.github/workflows/ci.yml` yang menjalankan `python3 check_web_app.py` serta `node --check` (classic & ESM) otomatis pada setiap `push`/`pull_request` ke `main`.
- **Crawler Hygiene:** Menambahkan `robots.txt` di root repo untuk GitHub Pages.
- **Changelog Archiving:** Memindahkan riwayat rilis `v6.1.20` ke bawah ke `CHANGELOG_ARCHIVE.md` sehingga `CHANGELOG.md` utama tetap ringkas hanya berisi rilis aktif `v6.2.x`.
- **Backend:** Tetap kompatibel dengan `Code.gs` `v6.2.5` (`REQUIRED_BACKEND_VERSION = '6.2.5'`).

## v6.2.11 — 2026-12-31 (P1 Compatibility, Core Web Vitals & Metadata Polish)
- **Safari/iOS CSS Parity:** Menambahkan `-webkit-backdrop-filter` pada 7 rule CSS yang sebelumnya hanya memiliki `backdrop-filter` di `css/app.css` (`.cl-hero-eyebrow`, `.cl-glass`, `.cl-slide-cat`, `.pf-ov-btn`) dan `studio/css/studio.css` (`.grid-ov`, `.present-nav`, `.rc-backdrop`).
- **Render-Blocking Script:** Menambahkan atribut `defer` pada `<script src="./vendor/chart.umd.min.js?v=6.2.11">` di `index.html`.
- **CLS Prevention:** Menambahkan atribut `width`/`height` eksplisit pada 2 elemen `<img>` dinamis logo brand di `index.html` (`renderBrandBadgeHtml` dan `#lsLogoBox`).
- **SEO & Link Preview:** Menambahkan `<meta name="description">`, `og:type`, `og:title`, dan `og:description` di `index.html`.
- **Backend:** Tetap kompatibel dengan `Code.gs` `v6.2.5` (`REQUIRED_BACKEND_VERSION = '6.2.5'`).

## v6.2.10 — Buku Pembayaran: Uang Masuk, Uang Muka Diterima & Omzet Selesai (2026-12-31)
- **Buku Pembayaran `S.payments[]` (`js/defaults.js`, `js/calc-engine.js`, `js/app-events.js`, `js/app-views-tools.js`)**:
  - Menambahkan `S.payments[]` opsional (`dp` / `installment` / `final` / `refund` × `Transfer` / `QRIS` / `Tunai`) serta fungsi murni `summarizeCashVsRevenue()` di `window.SmartLogCalc`.
  - Memisahkan secara akuntansi **Uang Masuk (Kas)**, **Uang Muka Diterima** (pembayaran untuk sesi belum selesai), **Omzet Diakui** (sesi berstatus `Selesai`), dan **Piutang Sesi Selesai** — mencegah *double-counting*.
  - Menambahkan kartu **Uang Masuk, Uang Muka & Omzet** lengkap dengan form catat pembayaran, daftar 5 transaksi terbaru, dan tombol `(?)` dwibahasa `accrualCashSplit` di halaman **Laporan (`sum`)**.
- **Sinkronisasi 5 Pilar (`js/ai-assistant.js`)**: Memperbarui `AppKnowledge` Smart Assistant dengan buku pembayaran akrual sederhana.

## v6.2.9 — Tooltip Kontekstual (?) Fitur Baru & Dead-Code Cleanup (2026-12-31)
- **Bantuan Kontekstual `(?)` Dwibahasa ID/EN (`js/defaults.js`, `js/app-views-core.js`, `js/app-views-tools.js`)**:
  - Menambahkan 3 tooltip kontekstual lengkap ID/EN (`simMarkupMargin`, `gearDeprMode`, `teamPayables`) pada kartu **Simulasi Markup vs. Margin**, form **Mode Susut Alat**, dan panel **Master Tim & Honor Terutang**.
- **Pembersihan Kode Mati (`js/app-views-tools.js:35`)**:
  - Menghapus panggilan duplikat `evList.sort(...)` yang langsung ditimpa baris `evList.sort(...)` berikutnya di `renderSchedule()`.

## v6.2.8 — Audit Final v4: Fix Antrian Sync, Sinkronisasi Versi Backend, Validate.gasUrl & Modal showConfirm (2026-12-31)
- **Fix Bug Antrian Sync (`js/app-sync.js:658`)**: Menghapus baris `S.syncQueue = [];` liar tepat setelah `.filter(...)` yang membuang item gagal/dilewati saat `conflictsSkipped` non-kosong.
- **Fix Mismatch Versi Backend (`js/app-sync.js:878`)**: Menyelaraskan `REQUIRED_BACKEND_VERSION = '6.2.5'` agar cocok persis dengan `BACKEND_VERSION = '6.2.5'` di `copyGasCode` / `Code.gs.txt` (menghilangkan false-positive banner kuning redeploy).
- **Keamanan Validasi URL Backend (`js/app-diag.js:87, 204`, `js/app-views-core.js:782`)**: Mengganti 3 panggilan `Validate.url(gasUrl)` menjadi `Validate.gasUrl(gasUrl)`.
- **Konsistensi UI Modal (`js/app-events.js:873, 1327`)**: Mengganti 2 dialog bawaan `window.confirm()` (`restoreSnap` & `sopClientSubmitPicker`) ke modal kustom `showConfirm()`.
- **Sinkronisasi 5 Pilar Smart Assistant (`js/ai-assistant.js:476`)**: Menambahkan *Penyusutan Alat Per Sesi*, *Simulasi Markup vs. Margin*, *Master Tim & Honor Terutang*, serta *Deteksi Bentrok Jadwal Multi-Kru* ke `AppKnowledge`.

## v6.2.7 — Deteksi Bentrok Multi-Kru, Master Tim & Honor Terutang (2026-12-31)
- **Deteksi `Bentrok` Jadwal Multi-Kru Terpadu (`js/calc-engine.js`, `index.html`, `js/app-events.js`, `js/app-views-tools.js`)**:
  - Menambahkan helper murni `getEffectiveCrew()`, `findScheduleConflicts()`, dan `summarizeCrewPayables()` di `window.SmartLogCalc` (kompatibel penuh dengan data `crewName`/`crewFee` lama).
  - Mengganti deteksi bentrok statis `< 120` menit khusus Owner (yang berhenti di 1 pasangan) menjadi pengecekan rentang jam nyata `[startMin, endMin)` untuk **semua pasangan** lintas **Owner + hingga 3 kru per sesi**.
  - Mengisi banner `conflictHtml` dan badge `Bentrok: <Nama>` langsung pada agenda **Jadwal & Booking (`sched`)**.
- **Master Tim & Saldo `Honor Terutang` (`js/defaults.js`, `js/app-events.js`, `js/app-views-tools.js`)**:
  - Menambahkan `S.team[]` opsional dengan skema tarif **Rp/Sesi** (`session`) atau **Persen** (`pct`), panel **Master Tim & Honor Terutang** di **Master Data → Peran Kru**, serta tombol aksi **`Lunasi` (`toggleCrewPaid`)** untuk menandai status pembayaran honor tiap sesi.

## v6.2.6 — Penyusutan Alat Per Sesi & Simulasi Markup vs. Margin (2026-12-30)
- **Penyusutan Alat Per Sesi Anti *Double-Counting* (`js/calc-engine.js`, `js/app-events.js`, `js/app-views-tools.js`, `js/app-views-core.js`)**:
  - Menambahkan field opsional `deprMode` (`'month'` default / `'session'`), `lifeSessions`, dan `sessionsUsed` pada `S.gearOwned[]` (100% backward-compatible).
  - Alat bermode `'session'` dikeluarkan dari `gearInfo.total` bulanan (`totalOverhead`) dan hanya masuk ke `dcHpp` saat dipilih di Kalkulator V2 (`gearIds`), mencegah *double-counting*.
  - UI **Settings → Alat & Overhead** menampilkan dropdown `Mode Susut` (`Bulanan` / `Per Sesi`), label `Rp X/sesi`, dan modal edit dengan field `Umur (Sesi)` & `Terpakai (Sesi)`.
- **Simulasi *Markup vs. Margin* di Kalkulator V2 (`js/calc-engine.js`, `js/app-views-core.js`, `js/app-events.js`)**:
  - Menambahkan helper `SmartLogCalc.compareMarkupMargin(hpp, targetPct, cutPct)` dan kartu **Simulasi Markup vs. Margin** dengan input `%` live untuk membandingkan **Harga Markup** vs. **Harga Margin Bersih** beserta selisih rupiah dan profit riil.

## v6.2.5 — Perbaikan Rute Mati, Overlap Mobile Status Pill & Guard Backend `sop_client_action` (2026-12-29)
- **Perbaikan Rute Navigasi Mati (`js/app-views-tools.js`)**:
  - Mengganti rute `data-v="schedule"` → `data-v="sched"` dan `data-v="summary"` → `data-v="sum"` pada tombol shortcut AI & ringkasan status.
- **Perbaikan Overlap Mobile `#topStatus` (`css/app.css`)**:
  - Di layar mobile (`<= 767px`), saat `#topStatus` berstatus `.is-active`, `.is-offline`, atau `.is-expanded`, pill berpindah ke baris sendiri (`order: 2`) tepat di bawah `.ttl` dengan latar opaque sesuai tema sehingga tidak lagi menutupi badge `.role-pill` (**Mode Owner**). Layout desktop dan header 3-phase frosted glass tidak berubah.
- **Hardening & Bugfix Backend `Code.gs` (`js/app-events.js`, `js/app-views-core.js`)**:
  - Menambahkan verifikasi `requireWa4` dan `Project_Access_Guards` (`TBL_ACCESS_GUARDS`) di `sop_client_action` (`doPost`) selaras dengan `handlePublicPortal_()` (`doGet`). Frontend `sopClientAction()` ikut mengirim `wa4` (`sessionStorage`) dan `deviceId` (`localStorage`).
  - Mengurutkan `LIST_SESSIONS` descending berdasarkan `lastSeenAt` (terbaru di atas).
  - Memanggil `invalidateIndexCache_(TBL_SESSIONS)` di `REVOKE_SESSION` dan `REVOKE_OTHER_SESSIONS` agar daftar sesi langsung segar.
  - Menaikkan `BACKEND_VERSION = '6.2.5'` (`verifyOwner()` dan `verifyAppToken()` tetap fail-open).
- **Peringatan Mismatch Versi Backend (`js/app-views-tools.js`)**:
  - Banner kuning saat `bv.outdated` di **Settings → Data & Cloud** kini mencantumkan langkah redeploy jelas: `Salin Code.gs → Deploy → Manage deployments → Edit → New version.`

## v6.2.4 — Perangkat Baru 100% Kosong, Audit Ikon/Tombol & Penyempurnaan Active Devices (2026-12-29)
- **Hapus Auto-Seed Perangkat Baru & Reset (`index.html`, `js/app-events.js`)**:
  - Mematikan pemanggilan otomatis `seedInitialData()` saat boot (diganti `S.seeded = true;`) agar perangkat baru selalu mulai 100% kosong (`Rp 0`, `0 Job`, `0 tugas`), baik dengan maupun tanpa `?gas=`.
  - Menghapus `seedInitialData()` dari aksi `resetAll` (`js/app-events.js`) sambil tetap mempertahankan definisi fungsi `seedInitialData()` untuk kebutuhan demo manual.
- **Audit Button, Ikon SVG & Rute (`index.html`, `js/app-views-core.js`, `js/app-views-tools.js`)**:
  - Menambahkan 5 ikon SVG yang hilang ke `const IC` (`sync`, `send`, `img`, `doc`, `chk`) dengan stroke/viewBox `24×24` konsisten.
  - Mengganti `ic('spark'` → `ic('sparkles'` pada tombol promo low season (`js/app-views-tools.js`) dan memperbaiki rute tombol jump Invoice `data-v="invoice"` → `data-v="inv"`.
  - Menambahkan `aria-label` dan `title` (`L()`) pada tombol icon-only `toggleTheme`, `delInvItem`, dan `delInvArchive`.
  - Meringkas 8 label tombol panjang agar rapi 1 baris di layar HP 360px (`sopConfirmEdit`, `sopClientSubmitPicker`, `openClientDrive`, `bookPackageWa`/`useCatalogInInv`, `askLowSeasonPromo`, `downloadPwaIcons`, `saveAiConfig`, `switchRole`).
- **Pelacakan & Auto-Refresh Active Devices (`js/app-sync.js`, `js/app-views-tools.js`, `js/app-events.js`)**:
  - Menambahkan `deviceId: getDeviceId(), deviceLabel: getDeviceLabel()` pada body `INCREMENTAL_PULL`, `sync_pull_owner`, dan `sync_push` retry agar setiap perangkat terpair langsung tercatat di `Active_Sessions`.
  - Menambahkan auto-refresh senyap daftar sesi saat `visibilitychange` (tab kembali fokus) ketika berada di **Settings → Data & Cloud** (online & `gasUrl` terisi, cooldown min. 20 detik).
  - Menambahkan catatan 1 baris di bawah daftar sesi: *"Hanya perangkat yang sudah terhubung Cloud (pair URL/Token) yang tercatat di sini."*

## v6.2.3 — Perbaikan Bug Active Devices, Redesign Visibilitas Menu & Audit Help Center (2026-12-29)
- **Fix Fatal `Active Devices` Backend & Frontend (`copyGasCode` / `Code.gs`, `index.html`, `js/app-events.js`, `js/app-views-tools.js`)**:
  - Memindahkan blok `touchActiveSession_` + pengecekan `SESSION_REVOKED` dari `handlePublicPortal_()` ke dalam `doPost()` tepat setelah validasi `ownerActions` / `verifyOwner()` untuk aksi `['sync_pull_owner', 'sync_push', 'DELTA_PUSH', 'INCREMENTAL_PULL']`, sehingga `handlePublicPortal_()` bebas dari variabel `action`/`payload`/`role`.
  - Mengekspos `getDeviceId` lewat `ctx` ke `app-views-tools.js` dan mengganti `syncApi.getDeviceId()` di `app-views-tools.js` & `revokeOtherSessions` (`js/app-events.js`) agar badge `Perangkat Ini` tampil akurat dan perangkat sendiri tidak dapat mencabut dirinya sendiri.
  - Menambahkan loading state `setBtnBusy()` dan konfirmasi `showConfirm()` pada `refreshSessions`, `revokeSession`, dan `revokeOtherSessions`.
  - Menambahkan auto-fetch sesi 1x saat membuka **Settings → Data & Cloud** jika `window.__slActiveSessions` belum pernah dimuat (tetap menyediakan tombol **Muat / Segarkan** manual, tanpa polling berkala).
- **Redesign Feature & Menu Visibility (Owner Only) (`js/app-views-tools.js`, `css/app.css`)**:
  - Mempertahankan seluruh 11 flag `show*` agar kompatibel dengan state tersimpan.
  - Mengelompokkan ke 3 grup rapi (**Bisnis Inti**, **Operasional & Jadwal**, **Analitik, AI & Sistem**) lengkap dengan ikon kecil, deskripsi 1 baris, badge counter `X/11 Aktif`, serta kartu toggle responsif (1 kolom HP, 2 kolom tablet/desktop tanpa item yatim janggal).
- **Audit & Perbaikan Help Center (`js/app-views-tools.js`, `css/app.css`)**:
  - Memperbaiki checkbox raksasa pada **Checklist Onboarding Studio Baru** dengan class khusus `.help-onboard-chk` (`18×18px`, `flex: 0 0 18px`, `accent-color: var(--ac)`) dan `align-items: center` agar teks rata kiri rapi.
  - Memperbaiki rute tombol **Buka** langkah #3 (`log` → `catat`) dan langkah #4 (`invoice` → `inv`).
  - Menambahkan progress bar tipis (`.help-onboard-progress`) di bawah header checklist dan merapikan padding/wrapping tombol di layar HP 360px maupun desktop.

## v6.2.2 — Prioritas 2: Manajemen Sesi Perangkat Owner (`Active_Sessions` + Remote Kick) (2026-12-29)
- **Tabel `Active_Sessions` & Pencabutan Sesi Server-Side (`Code.gs.txt`)**: Mencatat `device_id`, `device_label`, waktu aktif terakhir, dan status (`ACTIVE` / `REVOKED`) setiap kali perangkat Owner melakukan sinkronisasi. Menambahkan endpoint `LIST_SESSIONS`, `REVOKE_SESSION`, dan `REVOKE_OTHER_SESSIONS`.
- **UI Perangkat Aktif (`js/app-views-tools.js`, `js/app-events.js`)**: Menambahkan kartu **Perangkat Aktif (Sesi Owner)** di **Settings → Data & Cloud** dengan badge `Perangkat Ini`, tombol **Muat / Segarkan**, **Cabut** per perangkat, dan **Keluar dari Perangkat Lain** (tanpa polling tambahan).
- **Penanganan `SESSION_REVOKED` (`js/app-sync.js`)**: Perangkat yang sesinya dicabut otomatis memutus tautan lokal (`gasUrl` & `appToken` dibersihkan tanpa menghapus data di Google Sheets).

## v6.2.1 — Prioritas 1: Anti-Link-Forwarding & Seat Cap Portal Klien (2026-12-29)
- **Verifikasi `accessKey` di `public_portal` (`Code.gs.txt`)**: Endpoint `doGet?action=public_portal` kini wajib memeriksa `accessKey` proyek sebelum mengembalikan detail sesi & link Google Drive.
- **Batas Perangkat (`Project_Access_Guards`) & Verifikasi 4 Digit No. WA (`Code.gs.txt`, `js/app-sync.js`, `js/app-views-core.js`)**: Setiap Magic Link privat kini dibatasi maksimal `2` perangkat secara default (dapat diatur `1 / 2 / 3 / Tanpa Batas`) dan mendukung tantangan 4 digit terakhir nomor WhatsApp pemesan (aman dengan *fallback* otomatis jika nomor WA belum tercatat).
- **Kontrol Owner & Reset Akses (`js/defaults.js`, `js/app-views-tools.js`, `js/app-events.js`)**: Menambahkan sakelar `requireWa4`, dropdown `cc_max_dev`, dan tombol **Reset Akses Perangkat** (`RESET_PROJECT_GUARDS`) di **Settings → Portal Klien**.

## v6.2.0 — Audit Sinkronisasi Perangkat Baru, Status Cloud Akurat & Default Ramah SaaS (2026-12-29)
- **Anti-Polusi Pairing (`index.html`, `js/app-sync.js`)**: Job contoh awal diberi flag `_isSeededSample: true`, dilewati saat perangkat melakukan pairing via `?gas=`, serta diabaikan oleh `mergeStatesById()` dan `hasLocalData` pada `bootPull()`.
- **`pair_url` Pull-Only (`js/app-sync.js`)**: Menambahkan `'pair_url'` ke `PREF_ONLY_SYNC_REASONS` dan mencegah `enqueue('pair_url')` memicu `sync_push` sebelum data Cloud ditarik.
- **Indikator Status Cloud Akurat (`js/app-sync.js`, `css/app.css`)**: Menambahkan state `unlinked` (titik abu-abu `#94a3b8` + label `Mode Lokal (Belum Terhubung Cloud)`) saat `gasUrl` kosong sehingga tidak lagi menampilkan titik hijau palsu.
- **Default Ramah SaaS (`js/defaults.js`)**: Identitas vendor bawaan diubah ke netral (`Studio Foto Anda`, field kontak/bank kosong) dan default `dc` pada katalog layanan direset ke `0`.

---

Riwayat rilis `v6.1.20` dan sebelumnya diarsipkan di [`CHANGELOG_ARCHIVE.md`](./CHANGELOG_ARCHIVE.md).
