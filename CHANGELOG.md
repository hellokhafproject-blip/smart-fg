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

## v6.1.20 — Direct Cost 2-Mode (Anti Dobel Hitung)
- Mengganti checkbox `Use Catalog Standard Direct Cost` dengan saklar 2 mode tegas (`Estimasi Cepat` vs `Rincian Detail`) di Langkah 3 Kalkulator Harga (`js/app-views-core.js`).
- Memisahkan perhitungan di `js/calc-engine.js`: mode `Estimasi Cepat` hanya menjumlahkan cadangan biaya katalog + sewa alat (pos rincian disembunyikan agar tidak dobel hitung); mode `Rincian Detail` mengabaikan angka katalog (Rp 0) dan hanya menghitung pos manual.
- Menambahkan aksi `calcDcMode` di `js/app-events.js`.

## v6.1.20 — Perbaikan Master Data & Templates (`MASTER_OPEN`)
- Menambahkan `get/set MASTER_OPEN` ke objek `ctx` milik `app-events.js` di `index.html`.
- Mengubah handler `toggleMstEdit` di `js/app-events.js` agar menggunakan `ctx.MASTER_OPEN` secara aman sehingga tidak lagi melempar `ReferenceError: MASTER_OPEN is not defined`.
- Terverifikasi lewat uji klik Node.js pada seluruh 5 tab (`Regular`, `Volume`, `Freelance`, `Modifier`, `Template`): `Edit`, `Test in Calculator`/`Use`, dan `Delete` + `confirm` lulus semua.

## v6.1.20 — Penyeragaman UI Kalkulator Harga (Freelance, Volume & Bundling)
- Menambahkan quick-pick chips di tab `Freelance` (peran), `Volume` (layanan), dan `Bundling` (preset kombinasi 2 paket).
- Menambahkan hero angka/status yang konsisten, empty state yang lebih informatif, serta pill vonis instan untuk `Vendor Offer` (saat tawaran > 0) dan `Planned Price / Person` (Volume).
- Mengaktifkan `#calcMobBar` sticky mobile serta tombol `Bagikan`, `Salin Ringkasan`, dan `Reset` di seluruh 4 tab Kalkulator Harga.

## v6.1.20 — Perbaikan Bug Kalkulator Harga (Self-Managed)
- Memperbaiki tombol 5 Tier Harga (`calcPickTier`) dengan mendeklarasikan `CALC_TIER_IDX` dan menghubungkan getter/setter ke seluruh objek `ctx` di `index.html`.
- Menghapus duplikasi chip layanan `What type of job?` dengan deduplikasi nama layanan di `mergeArr()` (`js/app-sync.js`) dan filter unik `uniqSvcs` di `renderCalc()` (`js/app-views-core.js`).

## v6.1.20 (2026-12-29)
### Mobile UX Suite (6 Peningkatan Bertahap)
- **Step 1 — Kalkulator & Photo Culling Touch:**
  - `js/app-views-core.js` + `css/app.css`: Menambahkan **Sticky Mobile Summary Bar (`#calcMobBar`)** di atas `.tabbar` (layar `<= 900px`) yang menampilkan harga tier aktif + tombol `Rincian ↑` (`scrollCalcSummary`).
  - `sortir/js/studio-ui.js`: Menambahkan gestur **double-tap pada Loupe** untuk langsung membuka **Face Focus 100%**, serta **haptic feedback halus (`hapticPulse`)** pada swipe, Pick (`12ms`), dan Reject (`18ms`) yang otomatis nonaktif jika `Motion: Off`.
- **Step 2 — Native Share & Ergonomi Keyboard:**
  - `js/app-events.js` + `js/app-views-core.js`: Menambahkan tombol **`Bagikan` / `Share` (`shareCalcSummary`)** berbasis **Web Share API (`navigator.share`)** dengan fallback otomatis ke clipboard.
  - `index.html`: Menambahkan auto-`inputmode="numeric"/"decimal"` untuk semua input angka + auto-scroll `focusin` agar tombol tidak tertutup keyboard virtual mobile.
- **Step 3 — Offline Queue Pill & Micro-Polish:**
  - `index.html` + `css/app.css`: Menambahkan **`#netQueuePill`** otomatis (`Offline · Mode Lokal` saat terputus, `Online · Ketuk untuk Sync` saat tersambung kembali).
  - Menambahkan helper global `window.smartHaptic()` serta penyempurnaan target sentuh mobile (`< 480px`).

## v6.1.15 (2026-12-29)
### Photo Culling — Perbaikan `Siapkan AI Offline` & Persistent Model Cache
- **`sw.js`**: Menambahkan cache persisten **`smartlog-ai-models-v1`** (tidak terhapus saat app update) serta handler **Cache-First** untuk file CDN MediaPipe (`cdn.jsdelivr.net/@mediapipe/tasks-vision` & `storage.googleapis.com/mediapipe-models/face_landmarker/`) agar model benar-benar bisa dipakai 100% offline.
- **`sortir/js/studio-ui.js`**:
  - Menyimpan model ke cache persisten `smartlog-ai-models-v1` (tetap kompatibel dengan `AI_OFFLINE_CACHE_NAME`).
  - Menambahkan `fetchAiAssetWithFallback()` (`cors` → fallback `no-cors`, timeout `45s`) dan **resume otomatis** (melewati file yang sudah ada di cache).
  - Menjadikan file `nosimd` opsional agar tidak menggagalkan seluruh proses unduhan.
  - Menampilkan pesan error ID/EN spesifik berisi nama host (`cdn.jsdelivr.net` / `storage.googleapis.com`) beserta saran cek adblocker/Brave Shields/jaringan.

## v6.1.14 (2026-12-29)
### Photo Culling — Perbaikan Penuh Lokalisasi EN pada `sortir/`
- **`sortir/index.html`**:
  - Memperbaiki selektor i18n yang sebelumnya tidak cocok (`.title-wrap h1 span`, `.title-wrap p`, `.trust-pill span`, dan `.spec-card` 1–3 dengan ikon `<i data-lucide>` tetap utuh).
  - Menambahkan terjemahan EN untuk `#btnFaceZoom` (`Face Focus (Space)`), `#btnCompare` (`Compare (C)`), `#sensAutoHint`, seluruh 4 langkah `.workflow-strip`, bar pintasan keyboard bawah (`.shortcut-bar .kbd-list`), dan `#sessionMetaText` (`Waiting for photo folder...`).
- **`sortir/js/studio-ui.js`**:
  - Memperbaiki label default dropdown `refreshStyleFilterDropdown()` menjadi `L('Gaya & Cahaya: Semua', 'Style & Light: All')`.
  - Melokalkan nama folder tampilan pada tombol ekspor utama (`Selected_Photos`, `Ready_To_Edit`, `Ready_To_Upload`) saat mode EN tanpa mengubah nama folder teknis ekspor.

## v6.1.13 (2026-12-27)
### Photo Culling — Per-Burst Personal EAR Baseline & Filter Gaya Optik
- **`sortir/js/worker-pool.js`**: Menambahkan **Per-Burst Personal Eye Baseline (`burstEarMedian` & `relativeEar`)** di dalam pengelompokan burst. Jika median bukaan mata subjek dalam satu burst memang sipit alami (`< 0.19`) dan frame saat ini masih `>= 78%` dari mediannya, status salah vonis `eyes_closed` otomatis diselamatkan (`eyeNaturalNarrow: true`).
- **`sortir/js/studio-ui.js`**:
  - `evaluateAiDecision()` menghormati `eyeNaturalNarrow` dan `burstEarMedian` saat filter dijalankan ulang real-time.
  - `refreshStyleFilterDropdown()` & `applyFilter()` kini ikut menampilkan dan menyaring tag **`Bokeh / Shallow DOF`** serta **`Panning / Motion`** bersama seluruh tag pencahayaan v3 lainnya (`Strobist`, `Silhouette`, `High-Key`, `Chiaroscuro`, `Neon`, `Backlight`, `Moody`, `Direct Flash`).

## v6.1.12 (2026-12-27)
### Photo Culling — 1-Klik Auto-Adjust Sesi & Panduan Alur Kerja 4-Langkah
- **`sortir/index.html` & `sortir/js/studio-ui.js`**:
  - Menambahkan tombol **`Auto-Adjust Sesi` (`#btnAutoCalibrate`)** di panel sensitivitas AI: otomatis menyesuaikan `minSharp`, `minBright`, dan `maxBright` berdasarkan distribusi persentil foto sesi saat ini (`p32` ketajaman, `p12–p94` cahaya wajah non-*protected*) **dan** memadukannya dengan pilihan manual Pick/Reject (`>= 3` pilihan).
  - Menambahkan **Workflow Strip 4-Langkah** (`1. Impor Folder` → `2. Auto-Adjust` → `3. Kurasi Cepat` → `4. Ekspor Hasil`) di `#emptyState` agar alur pemakaian Photo Culling langsung jelas tanpa membaca dokumentasi.
  - Menambahkan catatan ringkas di panel sensitivitas dan memperjelas tooltip tombol `Kalibrasi` JSON sebagai laporan teknis opsional.
  - Menyelaraskan nilai `PRESETS` (`loose: 150`, `standard: 360`, `strict: 680`).

## v6.1.11 (2026-12-27)
### Photo Culling v3 — Penalaran Fotografi Tingkat Lanjut & 10 Style Guards
- **`sortir/js/culling-worker.js` (`ANALYSIS_VERSION = 3`)**:
  - Menambahkan `estimateNoiseFloor()` + `computeSharpnessMetrics()` (Laplacian tahan-noise + Tenengrad + anisotropi arah `horizontal_motion`/`vertical_motion`) agar *grain* ISO tinggi tidak menipu skor ketajaman dan *panning/motion blur* artistik bisa dibedakan dari *camera shake*.
  - Menambahkan `parseExifContext()` (`iso`, `exposureTime`, `fNumber`, `focalLength`, `flashFired`, `software`) untuk penalaran berbasis optik nyata.
  - Menambahkan `getSkinCoreBox()` + `computeRegionPercentileStats()` (`p10`, `p50`, `p75`, `p90`, `dynamicRange`, `channelDominance`) agar hijab/rambut gelap dan bayangan dagu tidak mengacaukan penilaian *exposure* wajah.
  - Menambahkan `computeBackgroundStats()` (`bgBrightness`, `bgSharpness`, `subjectBgSharpRatio`) untuk perlindungan **Bokeh / Shallow DOF**.
  - Mengganti `rankScore` wajah utama dengan `computeSmartFaceRankScore()` (bobot seimbang ukuran relatif, posisi tengah, sudut frontal, dan ketajaman terbatas) sehingga tamu latar tidak lagi mencuri fokus subjek utama.
  - Memperluas detektor gaya fotografi menjadi 10 pola nyata: **Low-Key / Strobist**, **Silhouette**, **High-Key / Studio**, **Chiaroscuro / Side Light**, **Neon / Stage Light**, **Rim Light / Backlight**, **Direct Flash**, **Moody / Matte**, **Bokeh / Shallow DOF**, dan **Panning / Motion**.
- **`sortir/js/worker-pool.js`**: Menyelaraskan `rankScore` fallback main-thread dan menghormati flag `exposureProtected`, `bokehProtected`, serta `intentionalMotion`.
- **`sortir/js/studio-ui.js`**: Memperbarui `evaluateAiDecision()` agar seluruh 10 style guards & metrik `skinP75`/`skinP50` aktif real-time beserta label badge kontekstual (`Lolos · Strobist`, `Lolos · Silhouette`, `Lolos · Bokeh`, `Lolos · Motion`, dll).
- **Verifikasi**: 10/10 skenario fotografi nyata + pengujian buffer piksel (ISO-6400 noise floor, sharp edge, horizontal panning) lulus 100%.

## v6.1.10 (2026-12-27)
- **Settings Appearance > 3. Typography, Layout & Motion — Feature Upgrades (`index.html`, `js/app-views-tools.js`, `js/app-events.js`, `css/app.css`)**:
  - **Preset 1-Klik (`applyLayoutPreset`)**: `Default`, `Compact Pro`, dan `Airy` langsung mengatur kombinasi `fz`, `rad`, `shadow`, `anim`, `dense`, `tdense`, `contentWidth`, dan `tabularNums`.
  - **Content Width (`data-width`)**: Pilihan `Standard` atau `Wide` (`max-width: 1580px`) untuk monitor lebar.
  - **Motion 3-Tingkat (`data-anim`)**: `Full (on)`, `Reduced (reduced)` (tanpa animasi geser/bounce berat, transisi `140ms`), dan `Off (none)`.
  - **Tabular Numbers (`data-tabular="1"`)**: Toggle global `font-variant-numeric: tabular-nums` agar kolom angka Rupiah, margin, dan jam kerja sejajar lurus.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.10`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.10`.

## v6.1.9 (2026-12-27)
- **Settings Appearance > 3. Typography, Layout & Motion Polish (`js/app-views-tools.js`, `css/app.css`)**: Mengubah 3 toggle (`Compact View`, `Compact Tables`, `Compact Sidebar`) menjadi mini-card terbungkus rapi lengkap dengan subteks 1 baris; menambahkan strip **Live Preview** yang langsung mengikuti perubahan `Font Size`, `Card Radius`, `Shadow`, dan `Compact View`; memperluas opsi **Card Radius** (`0px`, `8px`, `12px`, `16px`, `20px`) dan **Landing Page** (`+ Tasks`, `SOP & Antrean`, `Smart Assistant`); serta merapikan footer kartu dengan pembatas halus, catatan auto-save lokal, dan tombol `Reset Default Appearance`.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.9`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.9`.

## v6.1.8 (2026-12-25)
- **Settings Data & Cloud Minor Spacing Fix (`css/app.css`)**: Menghapus `margin-top: auto` yang kolaps menjadi `0px` pada `.set-backup-card > .sl-archive-row` dan menggantinya dengan `margin-top: 14px` tegas sehingga blok `Archive to Google Sheets` memiliki jarak napas bersih di bawah tombol `Import JSON / Start Fresh / Reset`. Menambahkan `margin-bottom: 14px` pengaman di atas garis pembatas `App Installation (Mobile & Tablet)` pada kartu kanan (`Cloud Connectors`).
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.8`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.8`.

## v6.1.7 (2026-12-25)
- **Client Portfolio Gallery — 2D Free Drag-and-Drop + FLIP (`js/app-views-tools.js`, `js/app-events.js`, `css/app.css`)**: Menambahkan pengurutan kartu portofolio bebas ke segala arah (**kiri, kanan, atas, bawah, diagonal**) di dalam batas `.pf-grid` menggunakan **Pointer Events** (`pointerdown`/`pointermove`/`pointerup` — mulus di mouse & sentuhan HP/tablet) dan **animasi FLIP GPU `translate3d`** (`260ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Drag Handle Ergonomis & Keamanan Input**: Menggunakan ikon grip `⋮⋮` (`.pf-drag-handle`, `touch-action: none`) agar mengetik judul/caption, mengunggah cover, atau *scroll* halaman tidak pernah bentrok; kartu `New Slide` tetap terkunci di slot terakhir; perubahan urutan langsung tersimpan dan tersinkron ke *carousel* Portal Klien. Tombol `‹` / `›` tetap tersedia sebagai opsi cepat.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.7`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.7`.

## v6.1.6 (2026-12-25)
- **Settings Data & Cloud Balanced 2+1 Card Audit (`js/app-views-tools.js`, `css/app.css`)**: Menghilangkan area kosong besar pada `#dataBox` (`Storage & Backups`) dengan mengembalikannya ke tinggi proporsional `112px` (tetap bisa di-resize vertikal). Memisahkan `Konfigurasi Gemini AI` menjadi kartu penuh yang lega di bawah baris `Storage & Backups` + `Cloud Connectors`, menempatkan `Instalasi Aplikasi` sejajar di dasar kartu kanan (`margin-top: auto`), serta meratakan tinggi baris label `Gemini Model` (`Sync Live`) dan `AI Persona` (`min-height: 28px`) agar dropdown sejajar lurus.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.6`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.6`.

## v6.1.5 (2026-12-25)
- **Price Calculator 2-Column Sticky Redesign (`js/app-views-core.js`, `js/calc-engine.js`, `js/app-events.js`, `css/app.css`)**: Mengadaptasi alur UX ramah pengguna ke dalam tema asli Smart FG (tanpa landing page & tanpa kartu putih terang): layout 2 kolom `.calc-shell` dengan kartu langkah bernomor di kiri, chip layanan cepat, tombol stepper `− / +` jam kerja, subtotal bar per langkah, dan **panel ringkasan sticky di kanan** (`position: sticky; top: 84px`).
- **Sticky Tier Mini-Cards & Stacked Breakdown**: Menampilkan 5 kartu mini tier yang bisa diklik langsung untuk pratinjau harga besar, **stacked horizontal breakdown bar + legenda** (`Upah kerja`, `Biaya langsung/DC`, `Overhead & cadangan`, `Untung bersih`) berbasis output asli `computeMandiri()`, pemeriksa harga sendiri (`#cj_plan`) bebas kehilangan fokus, serta tombol `Catat sebagai Job`, `Buat Invoice`, `Salin Ringkasan`, dan `Reset`.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.5`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.5`.

## v6.1.4 (2026-12-25)
- **8 Kategori Spesifik Client Portfolio Gallery (`js/defaults.js` & `index.html`)**: Memperluas portofolio default dari 4 kategori gabungan menjadi **8 kategori terpisah & spesifik**: `Wedding`, `Lamaran`, `Prewedding`, `Wisuda`, `Keluarga`, `Produk`, `Event`, dan `Potret` (dengan palet latar netral editorial). Data lama 4-item yang belum disentuh otomatis ditingkatkan tanpa menimpa foto/editan kustom pengguna.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.4`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.4`.

## v6.1.3 (2026-12-25)
- **Editorial Redesign — Client Portfolio Gallery**: Merombak total tampilan manager galeri portofolio dari kartu bertumpuk penuh kotak/gradien ungu menjadi **grid 2-kolom editorial yang bersih & tenang**: cover `16:10` netral (tanpa gradien mencolok/badge penuh), klik langsung untuk ganti foto dengan *hover scrim* halus (`Replace` / `Remove`), input judul/kategori/caption *inline* tanpa border berat, serta footer URL & tombol urut/hapus minimalis yang seragam dengan kartu **Tambah Slide Baru**.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.3`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.3`.

## v6.1.2 (2026-12-25)
- **Smart Assistant Right Rail Repurpose (`Studio Pulse & Quick Jump`)**: Mengganti kartu duplikat **Quick Analysis Shortcuts** di panel kanan dengan kartu **Sinyal Prioritas & Navigasi** yang menampilkan progres **Omzet Bulan Ini vs Target**, status **Draft / Belum Lunas**, jumlah **Booking Aktif & Tugas Terbuka**, serta grid **Lompat Cepat 2×2** (`Invoice`, `Schedule`, `Tasks`, `Reports`). Enam kartu starter interaktif tetap berada di area Hero tengah tanpa duplikasi.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.2`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.2`.

## v6.1.1 (2026-12-25)
- **Smart Assistant Blank-Space Cleanup (`css/app.css`)**: Pada desktop (`>=1024px`), `.ai-shell` kini memakai `align-items: stretch` dan `.ai-chat-card` memakai `height: 100%` sehingga tinggi panel chat sejajar penuh dengan panel kanan (**Live Knowledge Context** → **Quick Analysis Shortcuts**). Menyembunyikan `.ai-live-strip` duplikat di desktop (tetap tampil di mobile/tablet) serta memperluas `.ai-hero-grid` (`780px`) dan padding kartu starter agar area tengah terasa penuh dan seimbang.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.1`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.1`.

## v6.1.0 (2026-12-25)
- **3-Phase Scroll-Aware Frosted Header (`css/app.css`)**: Rollover versi `v6.0.20 → v6.1.0`. Memperjelas perilaku header `.top` pada kondisi *pra / proses / pasca scroll* sambil mempertahankan konsep transparan frosted favorit:
  - **Pra-scroll (`scrollY <= 4px`)**: `background: transparent`, `backdrop-filter: none`, `border-bottom-color: transparent`, dan jarak napas ekstra (`14px` desktop / `10px` mobile) di bawah judul sehingga menyatu mulus dengan body tanpa garis batas nanggung di atas kartu pertama.
  - **Proses & Pasca-scroll (`html.is-scrolled .top`)**: Bertransisi halus (`240ms cubic-bezier(0.22, 1, 0.36, 1)`) ke efek *frosted transparent glass* (`color-mix(in srgb, var(--bg) 78%, transparent)`, `blur(14px) saturate(145%)`, border bawah halus, dan `box-shadow` lembut).
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.1.0`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.1.0`.

## v6.0.20 (2026-12-25)
- **Zero Empty Gap in Storage & Backups (`css/app.css`)**: Pada desktop (`>=960px`), `#dataBox` (`Paste JSON backup here...`) kini menggunakan `flex: 1 1 140px; height: auto !important; min-height: 120px; max-height: 480px;` sehingga mengisi ruang kosong vertikal secara alami dan membuat tombol **Import JSON / Start Fresh / Reset** serta **Archive to Google Sheets** sejajar rapi dengan bagian bawah kartu **Cloud Connectors**.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.0.20`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.0.20`.

## v6.0.19 (2026-12-25)
- **Sliding Pill Animation Parity (`Carousel ↔ Magazine` Physics)**: Menyelaraskan ulang `syncSlidingPill()` (`studio/js/studio-ui.js`) dan `.sl-pill` (`studio/css/studio.css`) agar memakai koordinat eksak **`offsetLeft`, `offsetTop`, `offsetWidth`, dan `offsetHeight`** dengan `translate3d(x, y, 0)` + transisi `260ms cubic-bezier(0.22, 1, 0.36, 1)` + *forced reflow* `void pill.offsetWidth` saat mount awal (mencegah animasi melompat dari `0px` atau memanjang melintasi 2 baris).
- **Single Source of Truth**: Menghapus duplikasi logika inline `#trayFilterBar` di `studio/js/studio-canvas.js` (didelegasikan ke `syncSlidingPill`), menambahkan listener `resize` debounced untuk semua pill aktif, serta mengaktifkan GPU `translate3d(100%, 0, 0)` pada `.set-lang-pill` (`css/app.css`).
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.0.19`), `Code.gs.txt`, `copyGasCode`, `README.md`, dan `ARCHITECTURE.md` disinkronkan ke `6.0.19`.

## v6.0.18 (2026-12-25)
- **Root-to-Leaf Final Sync**: Menambahkan [`README.md`](./README.md) resmi di root repositori (sebelumnya belum ada) yang mencakup ringkasan arsitektur, jumlah aset terverifikasi (`130` Template, `50` Series, `92` Font `.woff2`, `78` Stiker `.webp`, `12` Bingkai `.webp`), panduan setup `Code.gs.txt`, dan konfigurasi Script Properties.
- **Knowledge Graph & Docs Cleanup**: Menghapus 2 sisa tag lama (`v5.2.7` & `v5.2.5`) pada `js/ai-assistant.js:234–235` serta menambahkan penanda **Arsip Historis Fitur** di `ARCHITECTURE.md` dan tautan ke `README.md`.
- **Full Version Alignment**: `APP_VERSION`, `BACKEND_VERSION`, `REQUIRED_BACKEND_VERSION`, `Code.gs.txt` (+ `copyGasCode` identik byte-per-byte), `sw.js` (`smartlog-offline-v6.0.18`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, `sortir/index.html`, `studio/index.html`, `js/app-views-tools.js`, `studio/js/reference-cloner.js`, `studio/js/studio-io.js`, dan `ARCHITECTURE.md` seluruhnya sinkron di `6.0.18`.

## v6.0.17 (2026-12-25)
- **Balanced Settings > Data & Cloud Grid**: Memindahkan kartu **Kuota Browser & IndexedDB** (`#idbQuotaBox`) keluar dari kolom kiri menjadi kartu *full-width* 4-kolom di bawah grid **Storage & Backups** / **Cloud Connectors** (`align-items: stretch`), menghilangkan area kosong di bawah `App Installation`.
- **Symmetrical AI & Sync Preferences**: Menata ulang form `Auto-Sync`, `Backup Reminder`, `Time Format`, `AI Response Length`, `AI Timeout`, dan `Clear Asset Cache Only` menjadi grid 2-kolom simetris dengan tinggi tombol sejajar (`40px`) serta kartu toggle **Izinkan Asisten AI membaca ringkasan finansial** yang rapi.
- **Client Portfolio Gallery Upgrade**: Mendesain ulang manajemen slide menjadi kartu thumbnail `4:3` interaktif dengan preview langsung, badge sumber (`URL` / `Upload` / `Kosong`), input **URL foto HTTPS**, tombol **Upload** dengan kompresi otomatis (`handleImageUpload` max `960px`), hapus foto per slide, validasi URL aman, dan form **Tambah Slide Baru** ber-preview langsung.
- **Cache Bump**: Seluruh versi aktif, `sw.js` (`smartlog-offline-v6.0.17`), `Code.gs.txt`, `copyGasCode`, dan dokumentasi disinkronkan ke `6.0.17`.

## v6.0.16 (2026-12-25)
- **CloudSync Log Severity & Timeout Diagnostics (`js/app-sync.js`)**: Menurunkan level log `Sync deferred offline` dari `'er'` (**CRITICAL**) menjadi `'warn'` (**WARN**) karena data tetap aman di antrean offline lokal. Menambahkan pesan alasan timeout eksplisit pada `AbortController.abort(new Error(...))` di `L222` (`Timeout (Xd)`) dan `L853` (`Timeout (6.5d)`) agar tidak lagi menampilkan `signal is aborted without reason`.
- **Cache Bump**: `APP_VERSION`, `BACKEND_VERSION`, `REQUIRED_BACKEND_VERSION`, `?v=` aset, `sw.js` (`smartlog-offline-v6.0.16`), `AI_OFFLINE_CACHE_NAME`, `ARCHITECTURE.md`, dan seluruh referensi aktif disinkronkan ke `6.0.16`.

## v6.0.15 (2026-12-25)
- **AI Default Persona (`auto`)**: Menyelaraskan fallback default `AI_PERSONA` di `Code.gs.txt` (`L1408` & `L1426`, beserta `copyGasCode` di `js/app-events.js`) dari `'tactical_copilot'` menjadi `'auto'` agar seragam dengan frontend.
- **Gemini Model Priority (`hydrogen` → `helium`)**: Memperbarui default `GEMINI_MODEL` di `Code.gs.txt`, `getActiveAiModel()`, dan rantai fallback `modelChain`/`tryChain` agar memprioritaskan `'gemini-4-hydrogen'` lalu `'gemini-helium'` sebelum `'gemini-3.8-flash'` & `'gemini-3.5-flash-lite'`. Menambahkan `gemini-helium` ke `DEFAULT_AI_MODELS`.
- **Cache Bump**: `APP_VERSION`, `BACKEND_VERSION`, `REQUIRED_BACKEND_VERSION`, `?v=` aset, `sw.js` (`smartlog-offline-v6.0.15`), `AI_OFFLINE_CACHE_NAME`, dan `ARCHITECTURE.md` disinkronkan ke `6.0.15`.

## v6.0.14 (2026-12-25)
- **Fix Gemini 3.5 Flash-Lite Migration Bug (`index.html:583`)**: Menghapus `'gemini-3.5-flash-lite'` dari daftar migrasi model lama sehingga pilihan model tersebut tidak lagi otomatis tertimpa ke `'gemini-3.8-flash'` saat halaman dimuat ulang.
- **Sync Offline AI Knowledge Graph (`js/ai-assistant.js`)**: Memperbarui `DEFAULT_APP_VER`, `KNOWLEDGE_GRAPH.version`, dan keyword `app_overview` dari `v5.2.7`/`v5.2.8` ke `v6.0.14`, serta menyinkronkan angka aktual **130 Template**, **50 Series Presets**, **92 Font `.woff2`**, **78 Stiker `.webp`**, dan **12 Bingkai `.webp`**.
- **Runtime Version Alignment**: Memperbarui `REQUIRED_BACKEND_VERSION` (`js/app-sync.js:817`), `SmartLogReferenceCloner.version` (`studio/js/reference-cloner.js`), payload ekspor proyek (`studio/js/studio-io.js`), sisa tag `v5.8.1`/`v5.5.8` di `Code.gs.txt` (+ sync `copyGasCode`), dan dokumentasi Gemini live model/persona `auto` di `ARCHITECTURE.md` (`L7` & `L188`).
- **Cache Bump**: `APP_VERSION`, `?v=` aset, `sw.js` (`smartlog-offline-v6.0.14`), `AI_OFFLINE_CACHE_NAME`, `sortir/index.html`, dan `studio/index.html` disinkronkan ke `6.0.14`.

## v6.0.13 (2026-12-25)
- **Full Cross-Repo Version & Docs Sync**: Menyelaraskan seluruh referensi versi lama di `Code.gs.txt` (`BACKEND_VERSION`, `appKnowledgeGraph`, `ethicsAndMatrix` dari `v6.0.1`/`v6.0.9` ke `v6.0.13`), serta menyinkronkan ulang `copyGasCode` di `js/app-events.js` secara identik byte-per-byte.
- **Dynamic Diagnostics Version Badge & Prompt Sync**: Mengubah label versi statis `v5.8.12` pada panel runtime diagnostics (`js/app-views-tools.js:1157`) menjadi dinamis `v${APP_VERSION}` dan memperbarui prompt pintasan Smart Assistant (`L803`) ke `Studio Layout v6.0.13`.
- **Docs & Comment Parity**: Memperbarui `ARCHITECTURE.md` (header, `sw.js`, bagian sinkronisasi `v6.0.13`) dan 3 komentar kode internal lama di `sortir/index.html` ke `v6.0.13`.
- **Cache Bump**: `APP_VERSION`, `?v=` aset, `sw.js` (`smartlog-offline-v6.0.13`), dan `AI_OFFLINE_CACHE_NAME` disinkronkan ke `6.0.13`.

## v6.0.12 (2026-12-25)
- **Smart Assistant Hero Empty State**: Mengganti ruang kosong besar di area chat dengan tampilan pembuka modern di tengah (orb ikon bot gradien, judul & subjudul dwibahasa, serta grid 2×3 kartu starter interaktif berikon warna) dan menyembunyikan baris chip duplikat hingga percakapan dimulai.
- **Right Rail Engine & KPI Upgrade**: Memperbarui panel kanan Smart Assistant dengan grid 3×2 KPI lebih rapi, kartu baru **Mesin & Persona Aktif** beserta tombol cepat **Atur Model & Persona** ke `Settings > Data & Cloud`.
- **Bilingual Welcome Fix**: Memastikan pesan sambutan awal mengikuti bahasa aktif (`ID` / `EN`) bukan teks Indonesia statis saat mode Inggris aktif.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.12`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.12`.

## v6.0.11 (2026-12-25)
- **Settings Left Menu True Fixed Lock (`syncPinnedSetNav`)**: Mengunci `.set-nav` pada desktop (`>=900px`) menggunakan `position: fixed !important` (`.set-nav.is-pinned`) yang posisi `top`, `left`, `width`, dan `maxHeight`-nya dihitung otomatis tepat di bawah `#top` dan mengikuti lebar/posisi `.set-shell` (termasuk saat sidebar utama di-collapse/expand), sehingga submenu kiri Pengaturan tidak pernah ikut ter-scroll pada browser mana pun.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.11`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.11`.

## v6.0.10 (2026-12-25)
- **Tighter Live Gemini Model Filter**: Memperketat filter `refreshAiModelsFromApi()` di `js/app-views-tools.js` agar mengecualikan model non-chat/khusus (`nano-banana`, `computer-use`, `customtools`, `omni`, `decision`, `cyber`) dan merapikan label dropdown menjadi nama ringkas tanpa duplikasi ID panjang.
- **Viewport-Aware Dropdown (`.sl-csel-menu`)**: Memperbaiki `syncMenuPos()` di `js/app-views-tools.js` agar menghitung ruang atas & bawah layar (`spaceAbove` / `spaceBelow`), memilih arah terluas, dan menetapkan `maxHeight` dinamis + `overflowY: 'auto'` sehingga dropdown dengan banyak item tidak lagi terpotong di tepi atas atau bawah layar.
- **Aligned AI Config Layout**: Memindahkan tombol **Sync Live** ke baris label **Model Gemini** sehingga kedua dropdown (**Model Gemini** & **AI Persona**) serta kotak keterangan di bawahnya sejajar simetris.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.10`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.10`.

## v6.0.9 (2026-12-25)
- **Fix Animasi Loading Chat Smart Assistant**: Menambahkan `display: block`, `transform: translate3d(0,0,0)`, `will-change: transform, opacity`, dan `animation-play-state: running !important` pada `.ai-typing span` di `css/app.css` agar 3 titik loading bergerak mulus di semua browser disertai label status `Menyusun jawaban...`.
- **Smart Assistant UI Adaptive Upgrade**: Merancang ulang layout chat agar adaptif dari monitor lebar (`>=1280px`), laptop, tablet/iPad, hingga mobile (`clamp()` + `dvh`), menambahkan avatar bot, rendering markdown aman (`**bold**`, bullet list, inline `` `code` ``), badge model & persona aktif, composer bar modern, ikon SVG **Perluas**, menghapus tombol `Ke Invoice` palsu pada pesan sambutan (`isWelcome: true`), dan memperbarui pintasan panduan Studio dari `v5.2.7` ke `v6.0.9`.
- **Live Adaptive Gemini Model Sync (Google AI Studio API)**: Mengganti daftar model statis dengan sinkronisasi langsung dari `GET https://generativelanguage.googleapis.com/v1beta/models` (baik langsung dari browser maupun lewat aksi `LIST_MODELS` di `Code.gs.txt`), tombol **Muat Model Live**, cache lokal `geminiModelsCache`, opsi **Otomatis (Terbaik & Aktif)**, menghapus fallback tidak valid `'gemini-3-flash'` → `'gemini-3.5-flash-lite'`, menaikkan timeout default `25s` → `35s`, serta memperbaiki bug `finally` rusak dan ping `/v1beta/models` di `js/app-diag.js`.
- **Deepened AI Personas & Mode `auto` (Otomatis / Adaptif)**: Menambahkan mode persona **`auto`** yang otomatis mendeteksi maksud chat (`strategist` untuk profit/HPP/diskon, `buddy` untuk stres/komplain klien, `tactical_copilot` untuk draf WA/jadwal/teknis), memperdalam instruksi sistem untuk ketiga persona di frontend & `Code.gs.txt`, serta menampilkan deskripsi persona langsung di bawah dropdown Pengaturan.
- **Backend Sync & Cache Bump**: `Code.gs.txt` (`BACKEND_VERSION = '6.0.9'`) disinkronkan verbatim ke `copyGasCode` di `js/app-events.js`; `sw.js` (`smartlog-offline-v6.0.9`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.9`.

## v6.0.8 (2026-12-25)
- **Settings Sticky Offset Fix (`.set-nav`)**: Mengubah `top: 20px` pada 3 breakpoint desktop `.set-nav` di `css/app.css` menjadi `top: 86px; max-height: calc(100vh - 104px); overflow-y: auto` agar submenu kiri Pengaturan tidak lagi masuk dan terpotong di belakang header sticky `.top` saat halaman di-scroll.
- **Settings Tab Scroll Reset**: Menambahkan `if (window.scrollY > 40) window.scrollTo(0, 0);` pada handler `setTab` di `js/app-events.js` agar perpindahan sub-tab Pengaturan selalu dimulai dari atas halaman tanpa memotong judul kartu.
- **Header Transparency Preserved**: Efek frosted transparan `.top` (`color-mix(in srgb, var(--bg) 78%, transparent)`) dipertahankan sesuai preferensi pengguna.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.8`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.8`.

## v6.0.7 (2026-12-25)
- **Adaptive Backup Layout (Settings > Kelola Data & Cloud)**: Mengubah `.set-data-grid` ke `align-items: start`, `.set-backup-card` ke `height: auto`, dan `#dataBox` (`Tempel teks cadangan JSON di sini...`) dari `flex: 1 1 auto; min-height: 290px` menjadi tinggi ringkas adaptif (`height: 108px; min-height: 92px; max-height: 300px; resize: vertical`) sehingga tidak lagi memicu ruang kosong di bawah **Instalasi Aplikasi (Mobile & Tablet)**.
- **Kuota Browser & IndexedDB Card Upgrade**: Redesign menyeluruh kartu `#idbQuotaBox` di `js/storage-meter.js`, `js/app-views-tools.js`, dan `css/app.css` dengan ikon database, badge status dinamis (`Sehat` / `Perlu Cek` / `Tinggi`), ringkasan angka besar (`XX.XX MB dari X.XX GB`), progress bar dengan `min-width: 6px` agar penggunaan kecil (`0.2%`) tetap terlihat, 4 tile metrik berwarna dengan ikon (`Cache Aset (SW)`, `localStorage`, `Sortir Foto`, `Studio Layout`) tanpa wrapping canggung, serta tombol pembersihan lengkap dengan keterangan aman (`Sisakan 3 sesi terbaru` / `Sisakan 2 draf terbaru`).
- **Arsipkan ke Google Sheets Row**: Mengubah tombol `Arsipkan Data Selesai > 1 Tahun ke Sheets` menjadi panel ringkas dengan ikon arsip, penjelasan singkat, dan tombol aksi yang rapi di atas kartu Kuota Browser.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.7`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.7`.

## v6.0.6 (2026-12-25)
- **Penyeragaman Animasi Sliding Active Pill (Paritas Video 1 → Video 2–7)**:
  - `studio/js/studio-ui.js` (`syncSlidingPill` & `syncAllSlidingPills`):
    - Mengubah `document.querySelector('.scope-seg')` menjadi `querySelectorAll('.scope-seg')` sehingga **kedua** segmen (**PAGE SCOPE** & **PHOTO FRAME SCOPE**, Video 3) sama-sama meluncur halus.
    - Menambahkan `.fm-tabs` (**1-Click Presets | 3-Slot Mixer**, Video 5) ke `syncAllSlidingPills()`.
    - Mengganti kalkulasi posisi menjadi `getBoundingClientRect()` relatif + `translate3d(x, 0, 0)` + double-`requestAnimationFrame` agar transisi di `#tplFilterBar` (Video 2), `#txtAlignSeg` (Video 4), dan `#trayFilterBar` (Video 6) mulus tanpa flicker border/background maupun pemotongan animasi.
  - `studio/css/studio.css`: Menyelaraskan `.fm-tabs` ke warna/pill ungu `var(--pr2)` + `border-radius: 10px` serta mencegah flash border/background pada tombol non-aktif di dalam `.sl-pill-host.has-sl-pill`.
  - `css/app.css` & `js/app-events.js` (Video 7 — **Indonesia | English**): Menyamakan kurva `.set-lang-pill` ke `260ms cubic-bezier(0.22,1,0.36,1)` (identik dengan `.seg-pill` Video 1) dan menaikkan jeda re-render `setLang` dari `210ms` → **`280ms`** agar animasi meluncur selesai 100% sebelum tampilan dirender ulang.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.6`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.6`.

## v6.0.5 (2026-12-25)
- **Desain Tipografi Berbasis Sebab-Akibat & Perbaikan Overlap Slot (`studio/js/layout-templates.js`, `layout-engine.js`, `studio-app.js`)**:
  - **Fix 3 layout `bottomTitle` terlalu mepet/menimpa judul bawah**: `c_top1_3mini_4`, `c_diptych_uneven_2`, dan `c_pillar_triptych_3` disesuaikan sehingga seluruh `maxBot = 0.76` (ruang napas bersih di bawah foto untuk judul script).
  - **50/50 Series Presets kini memiliki `lockup` kontekstual** (`overlap`: `13` preset script/romantis/jurnal, `top_accent`: `17` preset editorial/fashion/display/zine, `stack`: `20` preset klasik/galeri/minimalis) — tidak ada lagi `MISSING`.
  - `layout-engine.js` (`resolveFontPair`) & `studio-app.js` (`applySeriesPreset`) kini meneruskan `sp.lockup` agar setiap Series Preset benar-benar menghasilkan hierarki susunan judul yang berbeda di kanvas.
  - `layout-engine.js` (`applyTemplateToPage`): mengganti teks placeholder tunggal (`TITLE HERE` / `Every frame holds...`) dengan copy kontekstual per jenis template (tidak menimpa teks yang sudah diketik user).
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.5`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.5`.

## v6.0.4 (2026-12-25)
- **Perbaikan Ikon Kontekstual & Bug Hover Panel Kanan Studio**:
  - `studio/index.html` (`#btnApplyLayoutAll`): Mengganti ikon *duplicate squares* menjadi ikon **halaman bertumpuk dengan centang** (*Apply to All Pages*).
  - `studio/js/studio-app.js` (`L5198–5200`): Menghapus overwrite `setBtnIco(..., 'plus', ...)` yang menimpa ikon SVG kontekstual `#btnAddExtraSlot` (Foto +), `#btnAddExtraText` (Teks `T`), dan `#btnAddExtraSticker` (Stiker/Sparkle +), diganti pembaruan `title`/`aria-label` dwibahasa ID/EN.
  - `studio/index.html` (`#btnOpenQrModal` & `#btnAddOrnamentItem`): Mengubah dua tombol teks yang terpotong 2 baris menjadi tombol ikon kontekstual ringkas (`36px`: ikon QR Code & ikon Ornamen +) dengan tooltip dwibahasa.
  - `studio/js/studio-ui.js` (`L1448–1459`): Memperbaiki bug hover/fokus pada 6 tombol `Align` dengan mengganti pembungkus `<label class="fld">` menjadi `<div class="fld">`, serta mengganti ikon tombol *Bring to Center (X & Y)* (`data-calign="both:center"`) menjadi ikon crosshair/target agar berbeda jelas dari *Align Center* horizontal.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.4`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.4`.

## v6.0.3 (2026-12-25)
- **Fix `Full Bleed (Zero Border)` / Template `cleanZero` Masih Menampilkan Kutipan (`studio/js/layout-engine.js`)**:
  - `L698` (`resolveEffectiveTpl`): menambahkan guard `!page.hideQuote` sebelum mengaktifkan `out.hasQuote = true`.
  - `L923` (`ensurePageLayers`): memperbaiki kondisi `hasQuote || (!page.hideQuote && ...)` menjadi `!page.hideQuote && (hasQuote || ...)` agar sisa teks `page.quote` (*"Every frame holds a timeless story."*) tidak lagi dipaksa tampil pada template tanpa teks seperti **Full Bleed (Zero Border)** (`c_edge_full`) dan seluruh template `cleanZero`.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.3`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.3`.

## v6.0.2 (2026-12-25)
- **Polish Launch Screen & Wave Loading (`css/app.css`)**:
  - `.ls-logo-box`: Menghapus `border`, latar kartu `#18181F`, dan `box-shadow` di sekitar logo pada splash/launch screen sehingga logo tampil bersih mengambang langsung di atas kanvas gelap `#121216` (`clamp(92px,22vw,124px)`).
  - `.dot-wave` / `@keyframes dotWave`: Mengganti animasi `dotM1`–`dotM5` (yang sebelumnya bergerak horizontal bertabrakan & menghilang ke `opacity: 0`) menjadi gelombang sinusoidal vertikal tunggal yang mulus dengan jeda seragam `0.12s` antar titik (`translate3d` + `scale` + `opacity`).
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.2`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.2`.

## v6.0.1 (2026-12-25)
- **Audit v3.1 — Tahap 3 (`[RINGAN]`)**:
  - `js/app-diag.js:L257`: Membungkus pesan detail `GAS_URL` (*Local Mode*) dalam `L(...)` agar tidak lagi campur ID/EN.
  - `index.html:L950` (`seedInitialData()`): Membungkus judul & pesan notifikasi awal (`Siap Digunakan` / `Ready to Use`) dalam `L(...)`.
  - `js/app-views-tools.js:L908`: Mengganti locale statis `'id-ID'` pada timestamp *Runtime Error Log* menjadi dinamis (`S.lang === 'en' ? 'en-US' : 'id-ID'`).
  - `Code.gs.txt` & `js/app-events.js` (`copyGasCode`): Menyamakan `BACKEND_VERSION` dan `appKnowledgeGraph` ke **`6.0.1`** (termasuk pembaruan hitungan `78 stiker .webp` & `12 Bingkai Baroque/Oval/PRESS`, serta mengganti sisa `v5.7.0` di `L1435`), lalu menyinkronkan `copyGasCode` secara *verbatim*.
  - `ARCHITECTURE.md:L196`: Membersihkan referensi basi `smartlog-offline-v5.7.9` → `smartlog-offline-v6.0.1`.
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.1`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.1`.

## v6.0.0 (2026-12-25)
- **Rollover Versi Kustom (`5.9.20` → `6.0.0`)**: Sesuai aturan `X.Y.Z` (`Z` 0–20, `Y` 0–9 rollover di 10 → `X+1`).
- **Audit v3.1 — Tahap 2 (`[MENENGAH]`)**:
  - `css/app.css`: Menambahkan aturan `.side .ni .dot` saat sidebar desktop *expanded* (`position: static; top: auto; right: auto; margin-left: auto; margin-right: 10px; flex-shrink: 0;`) dan `margin: 0` pada `[data-collapsed="1"] .side .ni .dot`, memperbaiki badge notifikasi oranye (*Task Manager* & *Audit & Peringatan*) yang sebelumnya terpotong `overflow: hidden`.
  - `js/defaults.js`, `index.html`, `sortir/index.html`: Mengubah default `tabIcon` dari `'none'` (1×1 transparent GIF / `data:,`) ke `'cam'` dan mengisi fallback ikon statis `<link rel="icon">` dengan `./assets/icon-192.png` / `../assets/icon-192.png` agar perangkat baru langsung menampilkan favicon tajam (opsi *Text Only / No Icon* tetap tersedia di Settings).
- **Cache Bump**: `sw.js` (`smartlog-offline-v6.0.0`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `6.0.0`.

## v5.9.20 (2026-12-25)
- **Audit v3.1 — Tahap 1 (`[KRITIS]`)**:
  - `index.html`: Menutup *unhandled Promise rejection* pada `reg.update()` Service Worker (`L1886` & `L1888`) dengan `.catch(() => {})`, mencegah error `PromiseErr` palsu saat fetch `sw.js` gagal sementara yang menurunkan skor Diagnostics ke `92% CRITICAL`.
  - `js/app-events.js`: Menyinkronkan string `copyGasCode` (`L156`) secara *verbatim* dengan `Code.gs.txt` (`83,487` karakter, naik dari `BACKEND_VERSION = '5.8.11'` → `'5.9.15'`) sehingga tombol *Salin Kode Apps Script* di Settings selalu menyertakan seluruh patch keamanan Audit v3 (`verifyOwner()` `pinHash`, penutupan eskalasi `sync_pull`/`ASK_ASSISTANT`, dan guard `conflictsSkipped` LWW).
- **Cache Bump**: `sw.js` (`smartlog-offline-v5.9.20`), `AI_OFFLINE_CACHE_NAME`, `?v=` aset, dan `ARCHITECTURE.md` disinkronkan ke `5.9.20`.

## v5.9.19 (2026-12-24)
- **3 Aset Visual Studio Layout Baru (WebP Transparan)**:
  - Stiker `'png:gold-stamp-seal'` (`studio/assets/stickers/gold-stamp-seal.webp`, `490×640`, `36,612 B`) — dari `gold stamp seal.jpg`.
  - Stiker `'png:press-newspaper-page'` (`studio/assets/stickers/press-newspaper-page.webp`, `520×701`, `76,986 B`) — dari `image-from-rawpixel-id-29473927-png.jpg`.
  - Frame `'press_newspaper'` (`studio/assets/frames/press-newspaper-frame.webp`, `665×900`, `124,148 B`, `asp=0.7389`, `box=[0.089, 0.248, 0.817, 0.677]`) — dari `Photo Frame Newspaper.jpg`; dilakukan pembersihan kantong hitam sisa di celah huruf `E`–`S` pada masthead `PRESS` (`1,261 px`) serta penghapusan `51` bintik debu terisolasi (`<75 px`) di area lubang transparan tengah.
- **Registrasi Engine & Cache Bump**: Didaftarkan di `studio/js/layout-engine.js` (picker UI `studio/js/studio-ui.js` membaca otomatis dari metadata engine); cache Service Worker dan `?v=` aset dinaikkan ke `5.9.19`.

## v5.9.18 (2026-12-24)
- **Magazine Page Layouts Polish (`studio/js/layout-templates.js`)**:
  - Mengubah **`m_filmstrip_6`** (*Galeri Film 6*) dari `forceFrame: "clean"` → **`forceFrame: "film35"`** agar selaras dengan indikator *sprocket* film 35mm di pratinjau SVG dan kanvas.
  - Menghapus properti metadata yatim **`gutterSafe: true`** pada 5 template Magazine (`m_asym_2_wv`, `m_wide_2stack_3`, `m_2_vert_horiz`, `m_3_left2_right1`, `m_4_left1_stack3`) karena tidak dibaca modul Studio mana pun.
  - Menambahkan **`cleanZero: true`** eksplisit pada seluruh **48 template Magazine foto-murni** agar 100% simetris dengan konvensi Carousel `v5.9.5`–`v5.9.8`.

## v5.9.17 (2026-12-24)
- **Complete ID/EN Sweep — Photo Culling (`/sortir/js/studio-ui.js`)**:
  - Membungkus **14 string dinamis terakhir** yang masih *hardcoded* Bahasa Indonesia dengan `L(id, en)`: `document.title`, `zoomDetectBadge`, `zoomToggleScale`, `zoomTitle` (`Tajam`/`Sharp`, `Cahaya`/`Light`), `compareHeaderTitle`, `loupeFilename` empty state, serta seluruh toast ekspor ZIP, relink folder, sesi kedaluwarsa, file tidak ditemukan, dan kirim ke Studio Layout.

## v5.9.16 (2026-12-24)
- **Full ID/EN Localization Parity — Photo Culling (`/sortir/`)**:
  - Melengkapi `applySortirLangAndTheme()` di `sortir/index.html` untuk seluruh label/tombol/modal/tooltip/`aria-label`/opsi retensi yang sebelumnya masih berbahasa Indonesia saat mode `EN` (`btnExportLabel`, `btnCompare`, `relinkBanner`, `resumeTtlSelect`, 3 fitur `emptyState`, `btnPrepareAiOffline`, `compareModal`, `comparePickerModal`, `fallbackExportModal`, `loadingText`/`loadingEta`, serta seluruh kontrol Loupe & Zoom).
  - Membungkus seluruh string dinamis tersisa di `sortir/js/studio-ui.js` dengan `L(id, en)`: badge kartu (`Terpilih`/`Picked`, `Ditolak`/`Rejected`, `Lolos AI · Terbaik`/`AI Pass · Best`), overlay fokus wajah & titik tajam (`Merem`/`Eyes Closed`, `Kurang Tajam`/`Soft`, `Tajam`/`Sharp`, `Titik Tajam`/`Sharp Spot`, `Wajah`/`Face`), progres pemindaian, serta seluruh pesan toast.
  - Menambahkan re-render grid saat event `smartfg:langchange` agar perubahan bahasa langsung memperbarui badge kartu tanpa reload.

## v5.9.15 (2026-12-24)
- **Step 3 Audit v3 — Cleanup, Aksesibilitas Fallback & Sinkronisasi Dokumentasi**:
  - **`Code.gs.txt` (`BACKEND_VERSION = '5.9.15'`)**: menghapus entri tak tercapai `'CHECK_VERSION'` dari `ownerActions`, menambahkan peringatan **Fail-Open** (`sec_failopen`) pada `runDeepSelfCheck()` saat `APP_TOKEN`/`OWNER_PIN` kosong, serta memperbarui versi `appKnowledgeGraph` ke `v5.9.15`.
  - **`offline.html` & `404.html`**: menambahkan `@media (prefers-reduced-transparency: reduce)` agar sejajar aksesibilitas dengan Core SPA, Studio Layout, dan Sortir Foto.
  - **`ARCHITECTURE.md`**: menyinkronkan versi `sw.js`, daftar 4 ikon PWA `KHAF PROJECT` (`any` + `maskable`), serta jumlah baris file aktual.

## v5.9.14 (2026-12-24)
- **Step 2 Audit v3 — Dark In-App Dialog Parity di Studio Layout (`studio/js/studio-app.js`, `studio/js/studio-io.js`)**:
  - Menambahkan helper modal gelap in-app dwibahasa **`studioConfirm()`** & **`studioPrompt()`** (mendukung `Enter`/`Escape`, backdrop dismiss, `textContent` anti-XSS, dan tombol bahaya `#dc2626`) serta meneruskannya melalui `ctx` ke `studio-io.js`.
  - Mengganti seluruh **12 dialog bawaan browser** (`10` di `studio-app.js` untuk kelola/pulihkan preset seri & layout, serta `2` di `studio-io.js` untuk simpan draf proyek) sehingga tidak memblokir main-thread di WebAPK Android dan seragam dengan Core SPA & `/sortir/`.

## v5.9.13 (2026-12-24)
- **Step 1 Audit v3 — Security Hardening & Kontrak Backend–SubApp (`Code.gs.txt`, `studio/js/studio-app.js`)**:
  - Menutup celah eskalasi hak akses pada **`sync_pull`** (`role: 'owner'` wajib lolos `verifyOwner()`) dan **`ASK_ASSISTANT` / `ai_chat`** (menegakkan `aiRole` terverifikasi untuk `roleRule` & `payload.apiKey`).
  - Menambahkan dukungan verifikasi **`payload.pinHash`** (64-char hex, *timing-safe* SHA-256) di **`verifyOwner()`** agar pengiriman log sesi dari `/sortir/` (`simpan_log_sortir_foto`) dan Storyboard AI dari `/studio/` berfungsi aman tanpa menyimpan PIN mentah.
  - Memperbaiki bug LWW pada **`DELTA_PUSH`**: cabang delta lama (`itemTs < prevTs`) kini langsung dicatat ke `conflictsSkipped` tanpa memanggil ulang `mergeRecordFieldDelta_()`.
  - Menambahkan guard **`window.__SL_ACCESS_DENIED`** di baris awal `studio/js/studio-app.js`, serta whitelist URL GAS (`^https://script.google.com/macros/s/[A-Za-z0-9_-]+/exec$`) dan pengiriman `pinHash` pada fitur Auto-Storyboarding.
  - `BACKEND_VERSION` dinaikkan ke **`5.9.13`** (**wajib redeploy `Code.gs.txt`**).

## v5.9.12 (2026-12-24)
- **Brand PWA Icon — KHAF Project (`assets/`, `manifest.json`, `sw.js`)**:
  - Mengganti ikon kamera putih lama dengan logo resmi **`KHAF PROJECT`** (`WM - Khaf Project.png`) di atas latar `#121216`.
  - Memisahkan aset **`purpose: "any"`** (`icon-192.png` & `icon-512.png`, skala `78%`) dan **`purpose: "maskable"`** (`icon-maskable-192.png` & `icon-maskable-512.png`, *safe-zone* `62%`) agar tidak terpotong di launcher Android (lingkaran/squircle/persegi membulat).
  - Menambahkan `icon-maskable-192.png` dan `icon-maskable-512.png` ke `CORE_ASSETS` di `sw.js` agar ikut ter-precache untuk dukungan offline penuh.

## v5.9.11 (2026-12-24)
- **Wave D — Photo Culling Accuracy, ID/EN Parity & UX (`sortir/`)**:
  - Mengkalibrasi ulang batas tajam Laplacian default `#rngMinSharp` dari `1500` → **`220`** (`min="50" max="2000" step="10"`, preset `loose: 100 / standard: 220 / strict: 400`) agar preview file RAW/ARW tajam tidak lagi salah ditandai `Blur / Kurang Tajam`.
  - Mengganti kedua dialog `window.confirm()` (peringatan 300 foto & memori mobile RAW) menjadi modal konfirmasi gelap in-app **`showSortirConfirm()`** dwibahasa ID/EN.
  - Melengkapi terjemahan ID/EN pada header `Sortir Foto Cerdas`, badge privasi, kartu empty-state, serta badge evaluasi dinamis (`Mata Terpejam`, `Blur / Kurang Tajam`, `Kalah Tajam`, `Cahaya Ekstrem`, `Lolos AI`, `Tajam:`).
  - Memasang scrollbar tipis `5px` tanpa panah OS di `sortir/index.html` (termasuk filmstrip Loupe) dan membedakan kotak fokus objek (`is-hotspot`) dengan garis **cyan dashed** agar tidak dikira deteksi wajah.

## v5.9.10 (2026-12-24)
- **Launch Screen Zero-Flash & Fast Boot (`index.html`)**:
  - Menambahkan *synchronous pre-paint script* tepat di bawah `#app-launch-screen` untuk langsung merender logo kustom, indikator dot, judul, dan subjudul dari `localStorage` (`smartlog.v4.unified`) sebelum frame pertama digambar.
  - Menormalkan label default lama `SMART LOG` → `SMART FG` di pre-paint script dan `getBrand()` agar tidak muncul flash perubahan nama saat boot.
  - Menghapus pemanggilan ulang `syncLaunchScreenVisuals()` di dalam `dismissLaunchScreen()` agar tidak terjadi pergantian logo/judul saat animasi fade-out.
  - Memangkas timer launch screen dari `1550ms`/`1800ms` menjadi `420ms`/`720ms` agar pembukaan dan reload terasa jauh lebih instan.

## v5.9.9 (2026-12-24)
- **Restore Gold Wax Seal (`wax-seal.webp`)**:
  - Mengonversi aset `gold wax seal.jpg` menjadi stiker transparan `studio/assets/stickers/wax-seal.webp` (`636×610` RGBA, `89,920` bytes) dengan flood-fill tepi hitam dan feathering halus agar bayangan emas bagian dalam tetap pekat.
  - Mengembalikan referensi `wax_seal` di `studio/js/layout-engine.js` dan thumbnail di `studio/js/studio-ui.js` dari fallback `wax-cream-gold.webp` ke `wax-seal.webp` (kini `wax_seal`, `png:wax-seal`, dan `png:wax-cream-gold` tampil terpisah sesuai aslinya).

## v5.9.8 (2026-12-24)
- **Carousel 4–12 Slot Sync & Redesign (22 layout — 70/70 Carousel selesai)**:
  - Menambahkan `cleanZero: true` pada seluruh 18 layout clean tersisa (4–12 slot) sehingga bebas teks/footer bocor.
  - Memperbaiki `c_grid_8_monogram` (`middleTitle: true` khusus monogram) agar judul tepat di tengah sel kosong 3×3 (`x=0.353..0.646, y=0.37..0.63`).
  - Menambahkan flag `checkerCells: true` pada `c_grid_7_checker` agar `title` mengisi sel kosong kiri atas dan `quote` mengisi sel kosong kanan tengah (identik di canvas & sidebar).
  - Menyelaraskan `bottomAlign: 'center'` pada `c_grid_6` dan `c_top1_3mini_4` (ruang bawah diperlebar).

## v5.9.7 (2026-12-24)
- **Carousel 3-Slot Sync & Redesign (14 layout)**:
  - Menambahkan `cleanZero: true` pada 8 layout clean (`c_bleed_trio`, `c_bleed_top1_bot2`, `c_hero_inset_3`, `c_cols_3_clean`, `c_asym_3_air`, `c_trio_3`, `c_vstrip_center_3`, `c_asym_inset_3`).
  - Menambahkan sprocket lubang film 35mm pada preview SVG sidebar untuk `c_filmstrip_3` (`forceFrame: 'film35'`) dan tick marker atas pada `contactStrip` (`c_contact_strip_3`).
  - Menyelaraskan `bottomAlign: 'center'` dan ruang bawah pada `c_contact_strip_3` & `c_pillar_triptych_3`.

## v5.9.6 (2026-12-24)
- **Carousel 2-Slot Sync & Redesign (17 layout)**:
  - Menambahkan `cleanZero: true` pada 9 layout clean (`c_bleed_split_v`, `c_bleed_split_h`, `c_edge_pip`, `c_split_2v`, `c_asym_2_tall`, `c_diag_duo_clean`, `c_overlap_duo_top`, `c_letterbox_duo`, `c_horizon_duo_bleed`) agar teks/footer lama otomatis tersembunyi sesuai preview sidebar.
  - Memperbaiki `c_stamp_pair_2` dengan flag baru `middleTitle: true` sehingga judul duduk rapi di celah tengah (`y=0.505`) antara dua foto prangko (sebelumnya menimpa foto atas).
  - Menambahkan rendering visual `microCorners` (`c_overlap_2`), frame dagu bawah Polaroid (`c_polaroid_2`), dan pita `letterbox` pada seluruh slot (`c_letterbox_duo`) di preview SVG sidebar.
  - Menyelaraskan `bottomAlign` & proporsi slot pada `c_book_card_2` (`center`), `c_overlap_inset_1` (`left`), dan `c_diptych_uneven_2` (`right`, margin bawah diperlebar agar teks tidak menimpa foto).

## v5.9.5 (2026-12-24)
- **Carousel 1-Slot Sync & Redesign (17 layout)**:
  - Menambahkan flag `cleanZero` pada `c_edge_full` & `c_full_1` sehingga otomatis menyembunyikan teks utama, quote, dan footer default agar 100% clean sesuai preview sidebar.
  - Menambahkan dukungan `bottomAlign` (`left` / `center` / `right`) dan `bottomScrim` gradasi gelap pada SVG sidebar sehingga `c_edge_title_bot`, `c_asym_float_1`, `c_breather_portrait`, dan `c_cinema_pan_window_1` selaras penuh antara sidebar & canvas.
  - Membedakan visual sidebar & canvas untuk `c_cover_stamp` (`editorialStamp` inner frame + `footer3`), `c_magazine_cover` (blok masthead penuh + `footer3`), `c_hero_1` (lockup solid atas), dan `c_matte_1` (outer hairline passpartout border).
  - Menyamakan radius kubah `c_arch_hero` (`0.50`) dan memberi ruang atas ekstra (`y=0.20`).
  - Memperbaiki `c_swiss_offset_1` dengan `titleLeft: true` kolom kiri sempit (`x=0.05..0.31`) + garis aksen Swiss grid.
  - Memosisikan teks `quoteBottom` dinamis berdasarkan batas bawah slot (`c_top_bleed_quote`, `c_story_split`, `c_breather_landscape`, `c_letterbox_239`) serta menambah garis pembatas `quoteHero` (`c_quote_slide`) dan pita sinematik `letterbox` pada sidebar SVG.

## v5.9.4 (2026-12-24) — Auto-Seed Template Text & Canvas Double-Click Edit
- **Studio Layout (`studio/js/layout-engine.js`)**: `changePageTemplate()` now auto-seeds starter placeholder text (`TITLE HERE`, `Subtitle • <year>`, or quote) whenever switching to a `hasTitle` / `hasQuote` layout whose text field is currently empty, so text immediately appears on canvas, matches sidebar previews, and becomes selectable/draggable/rotatable.
- **Studio Layout (`studio/js/studio-canvas.js`)**: Added a `dblclick` handler on `#previewCanvas` so double-clicking any title, quote, or extra text element immediately opens the **Text** tab and focuses/selects its input field for fast editing.

## v5.9.3 (2026-12-24) — Minimalist Icon-Only Action Bars in Studio Layout
- **Studio Layout (`studio/index.html`, `studio/js/studio-ui.js`, `studio/css/studio.css`)**: Converted text-heavy action rows into minimalist, balanced icon-only buttons with crisp `title`/`aria-label` tooltips:
  - **Page Layout**: Save Layout, Restore, Apply All (equal 3-column icon row).
  - **Layer Stack**: Add Photo Slot, Add Free Text, Add Sticker (equal 3-column icon row).
  - **Selected Layer**: Flip Horizontal, Flip Vertical, Bring to Center (3-column row) + Align Left/Center/Right/Top/Middle/Bottom (compact 6-column icon strip).

## v5.9.2 (2026-12-24) — Mobile Header Order, Full-Width Tabs & Step 1 EN Label
- **Studio Layout (`studio/css/studio.css`)**: Removed `order: -2` on `#btnUndo`/`#btnRedo` so the header order stays consistent across mobile, tablet, and desktop (`Back | Mode | Undo | Redo | History`). Switched `.mob-tabs` (`Canvas | Photos | Design`) to a symmetric full-width 3-column grid (`grid-template-columns: repeat(3, minmax(0, 1fr))`).
- **Studio Layout (`studio/index.html`)**: Wrapped `1. Foto` inside `#wfStep1` with `data-i18n-id="1. Foto" data-i18n-en="1. Photos"` so it follows the EN toggle cleanly while keeping `#wfPhotoCnt` live.

## v5.9.1 (2026-12-24) — Sync Sidebar Page Layout SVG Preview with Canvas
- **Studio Layout (`studio/js/layout-engine.js`)**: Replaced the rounded-rectangle pill approximation in `renderTemplateSvg()` with a true SVG dome **arch `<path>`** (curved top, flat bottom) matching the actual canvas for `Editorial Arch` and `forceFrame: 'arch'` templates. Added explicit handling for `oval`/`circle` vs `rounded` frames and softened optional top title placeholder bars to dashed translucent lines (`stroke-dasharray="3 2.5" stroke-opacity="0.42"`) so users don't mistake empty optional text slots for missing canvas elements.

## v5.9.0 (2026-12-24) — Sleek 5px Scrollbars (No Native Arrows)
- **Studio Layout (`studio/css/studio.css`)**: Moved `scrollbar-width: thin` inside `@supports not selector(::-webkit-scrollbar)` (Firefox-only fallback) so Chrome/Edge 121+ no longer overrides `::-webkit-scrollbar` with chunky OS arrow scrollbars. Applied global `5px` transparent-track scrollbars with hidden arrow buttons (`::-webkit-scrollbar-button { display: none }`) across `.strip`, `.canvas-box`, `.stage`, `.pane`, `.rbody`, and `.hist-list`.

## v5.8.22 (2026-12-24) — History Anchor & Tray Filter Pill Fix
- **History Popover Anchor (`studio/js/studio-app.js`, `studio/css/studio.css`)**: Anchored `#historyPopover` directly beneath `#btnHistory` via `getBoundingClientRect()` (clamped cleanly inside the viewport on desktop/tablet) instead of pinning far right across the screen. Kept the bottom sheet on mobile (`<= 767px`) and added `padding: 2px` on `.bar-l`/`.bar-r` so button borders never clip.
- **Project Photos Filter Pill (`studio/js/studio-canvas.js`, `studio/js/studio-ui.js`, `studio/css/studio.css`)**: Fixed missing purple sliding pill on `#trayFilterBar` (`All / Unused / Used`) by moving the `.sl-pill` calculation directly inside the click handler (previously guarded by out-of-scope `typeof syncSlidingPill`), plus delayed post-layout sync and CSS fallback rule.

## v5.8.21 (2026-12-24) — Hotfix Page Layout Thumbnail Stretch Regression
- **Studio Layout (`studio/css/studio.css`)**: Scoped `.tpl-btn-main span { width: 100% }` strictly to `.tpl-btn-main .tpl-lbl` and centered `.tpl-btn-main .tpl-svg-wrap` (`width: auto; display: inline-flex; margin: 0 auto`). Fixes the stretched maroon empty space beside every Page Layout SVG preview introduced in `v5.8.18`.

## v5.8.20 (2026-12-24) — Wave C Photo Culling Audit & Handoff Fixes
- **Auto-Advance Fallback (`sortir/js/studio-ui.js`)**: Fixed `triggerStatusWithAutoAdvance()` stalling when picking/rejecting a photo that immediately leaves the active filter (e.g., `Undecided` tab). Now cleanly jumps to the next remaining item in both `Loupe` and `Face Focus (Space)`.
- **ID/EN Localization Sweep (`sortir/index.html`)**: Added missing bilingual translations for **Face Focus (Space)** modal (`#zoomTitle`, `#zoomCloseBtn`, `#zoomPrevBtn`, `#zoomPickBtn`, `#zoomRejectBtn`, `#zoomToggleScale`, face-nav tooltips), scan progress overlay (`#btnCancelScan`, `#loadingSub`, `#batterySaverBadge`), and **Sync Camera Clock** modal title & description.
- **Send to Studio Layout Orientation Metadata (`sortir/js/studio-ui.js`)**: Enriched `saveSortirHandoff()` photo items with `width`, `height`, and `orientation` (`portrait` / `landscape` / `square`) for downstream orientation-aware layout selection.
- **Fast Dark Boot & GPU Wave Dots (`sortir/index.html`)**: Added inline dark background (`#0f1117`) to eliminate the blank white flash when entering/exiting Photo Culling, and moved `.dots-stage .dot` animation onto GPU compositor hints (`will-change: transform, opacity; transform: translateZ(0)`).

## v5.8.19 (2026-12-24) — Wave B Studio Layout Deep Upgrades
- **Direct On-Canvas Rotation Handle (`studio/js/studio-canvas.js`, `studio/css/studio.css`)**: Added a top-center rotation stem & circular handle (`pb-rot`) above selected unlocked layers (`slot`, `sticker`, `xtext`, `xsticker`). Drag directly on canvas to rotate smoothly (hold `Shift` to snap every `15°`), with live slider/label sync.
- **Bidirectional Layer Stack ↔ Canvas Sync (`studio/js/studio-canvas.js`, `studio/js/studio-ui.js`)**: Normalized `sticker:main` ↔ `sticker` UID matching in `renderLayerPanel()` and auto-scrolled the matching `.layer-row` into view whenever an element is selected on canvas.
- **Dynamic Date Stack Card (`studio/js/layout-engine.js`, `studio/js/studio-ui.js`)**: Replaced hardcoded `15 DEC 2026` fallback on both canvas rendering and sidebar thumbnail with today's live date (while still parsing dates written in `page.subtitle`).
- **Tablet Selected Layer & Active Slot UI (`studio/css/studio.css`)**: Added responsive `max-width: 100%` containment, compact action button spacing at `768–1199px`, and auto-reflow of 3-column action grids into 2 columns inside `#layerPropBox`.
- **Fast Dark Boot & Zero White Flash (`index.html`, `studio/index.html`)**: Added inline dark background (`#121216`) before external CSS loads and switched Studio Google Fonts stylesheet to non-blocking `media="print" onload="this.media='all'"`.

## v5.8.18 (2026-12-24) — Wave A QA Bug Fixes (Studio Layout & Photo Culling)
- **Studio Layout (`studio/js/layout-engine.js`)**: Reset `page.frameId = tpl.forceFrame || (mode === 'magazine' ? 'clean' : null)` in `changePageTemplate()` so switching away from `Editorial Arch` / oval templates no longer leaks the arch frame onto rectangular layouts.
- **Studio Layout (`studio/js/studio-ui.js`)**: Fixed broken sticker thumbnail paths for **Gold Wax Seal** (`wax-seal.webp` → `wax-cream-gold.webp`) and **Heart Stamp** (`heart-stamp.webp` → `heart-var-1.webp`), eliminating empty checkerboard thumbnails.
- **Studio Layout (`studio/js/studio-ui.js`, `studio/js/studio-canvas.js`)**: Fixed `#trayFilterBar` sliding pill typo (`[data-tf]` → `[data-trf]`) and wired `syncSlidingPill(...)` on click for **All / Unused / Used**.
- **Studio Layout (`studio/css/studio.css`)**: Stacked `.tpl-btn-main` vertically on all viewports (PC, Tablet, Mobile) to eliminate crushed vertical card titles (`1 Hero + 3 Right Strips`, `1 Hero + 5 Gallery (6)`). Added sleek `6px` thin scrollbars for canvas/panes, fixed `.stage-tools .btn.icon-only` symmetry, and locked `.hist-pop` anchor (top-right on desktop/tablet, bottom sheet on mobile).
- **Photo Culling (`sortir/index.html`, `sortir/js/studio-ui.js`)**: Replaced Lucide `<i>` placeholders with crisp inline `<svg>` icons on `#btnClockSync` and `#btnCancelScan`, and clarified exact Settings path (`Settings → Data & Cloud → Batas Peringatan File Sortir`) in the 300-photo bulk warning dialog and toast.

## v5.8.17 — 2026-12-24 (Ganti Seluruh `alert()` Bawaan Browser di Studio Layout ke Toast Elegan)
- **Studio Layout (`studio/js/studio-app.js` & `studio/js/studio-io.js`):** Mengganti seluruh **12 panggilan `alert()` bawaan browser** di `studio-app.js` dan **1 panggilan `alert()`** di `studio-io.js` menjadi notifikasi *in-app* `showToast(...)` / `#saveStatus` yang selaras dengan tema gelap/terang aplikasi tanpa memblokir klik pengguna.
- **Catatan Keamanan Browser:** Popup *"Izinkan situs ini mengedit file?"* (`showDirectoryPicker({ mode: 'readwrite' })` di `sortir/js/file-adapter.js:373`) adalah dialog keamanan resmi Chrome/Chromium yang tidak dapat diubah gaya/warnanya oleh situs web mana pun.
- **Status `Code.gs.txt`:** Tidak berubah (terakhir diperbarui pada **`v5.8.11`**).

## v5.8.16 — 2026-12-24 (Perbaikan UI Tablet `STUDIO LAYOUT` Panel Kanan Page Layout)
- **Panel Kanan Tablet (`studio/css/studio.css` — `1024–1199px` & `<= 1023px`):**
  - Melebarkan panel kanan di tablet lanskap (`268px` → `304px`) agar ruang kartu template lega tanpa mengorbankan kanvas.
  - Mengubah `.layout-act-grid` (`+ Save Layout | Restore | Apply All`) menjadi grid 2 kolom rapi dengan `#btnApplyLayoutAll` penuh 1 baris sehingga teks **`+ Save Layout`** tidak lagi terpotong di tepi kiri/kanan.
  - Menambahkan `white-space: nowrap` & horizontal scroll halus pada `.tpl-filter-seg` agar tombol **`7–12`** tetap 1 baris bersih (tidak pecah jadi `7–` / `12`).
  - Mengubah `.tpl-btn-main` pada mode compact/tablet menjadi **vertikal (thumbnail di atas, judul penuh di bawah)** dengan `overflow: hidden; min-width: 0` sehingga nama layout seperti *Full Bleed*, *Magazine Cover*, *Matte Passpartout*, dan *Photo + Story* tidak lagi terpotong.
- **Status `Code.gs.txt`:** Tidak berubah (terakhir diperbarui pada **`v5.8.11`**).

## v5.8.15 — 2026-12-24 (Fix Sinkronisasi Jumlah & Desain Page Layout Carousel/Magazine Lintas Perangkat)
- **Akar Masalah (`studio/js/layout-engine.js` — `applyPresetLibrary`):** Snapshot `smartlog_studio_preset_library_v1` lama di `localStorage`/IndexedDB sebelumnya **menimpa total** array `TEMPLATES.carousel` dan `TEMPLATES.magazine` bawaan, sehingga perangkat yang pernah menyimpan layout lama hanya menampilkan subset lama (mis. `4–6`: 9 layout, `7–12`: 2 layout) sementara perangkat baru menampilkan seluruh template terbaru (`70` Carousel, `60` Magazine).
- **Perbaikan Zero-Regression:** `applyPresetLibrary()` kini **menggabungkan** template kustom pengguna (`isCustom` atau ID di luar `DEFAULT_TEMPLATES`) di atas seluruh `DEFAULT_TEMPLATES` terbaru — sama persis dengan pola `SERIES_PRESETS` (`50` preset) — sehingga jumlah & desain Page Layout selalu 100% sinkron di HP, Tablet, dan PC tanpa menghapus layout kustom pengguna.
- **Status `Code.gs.txt`:** Tidak berubah (terakhir diperbarui pada **`v5.8.11`**).

## v5.8.14 — 2026-12-24 (Profil RAM Otomatis `/sortir/` & `beforeunload` Guard `/studio/`)
- **Profil RAM Otomatis (`sortir/js/worker-pool.js` & `sortir/js/studio-ui.js`):** Pada perangkat dengan `navigator.deviceMemory <= 4 GB`, jumlah worker paralel `CullingWorkerPool` dibatasi maksimal **2** dan batas `ThumbnailLRUCache` dipangkas maksimal **80** item untuk mencegah tab *reload* / OOM di HP dan tablet lawas.
- **`beforeunload` Guard di Studio Layout (`studio/js/studio-app.js`):** Menambahkan peringatan konfirmasi browser bila pengguna menutup/me-refresh tab setelah melakukan perubahan pada proyek multi-foto/multi-halaman (`index.html` dan `sortir/js/studio-ui.js` sudah memiliki guard serupa).
- **Status `Code.gs.txt`:** Tidak berubah (terakhir diperbarui pada **`v5.8.11`** untuk `backendVersion` Handshake).

## v5.8.13 — 2026-12-24 (Snapshot Backup Pra-Sync IndexedDB & Pelaporan Error `Storage.save`)
- **Snapshot Pra-Sync IndexedDB (`js/app-sync.js`):** Menambahkan brankas lokal `SmartLog_Snapshots` (menyimpan otomatis hingga **5** snapshot terakhir, di-*throttle* 5 menit untuk auto-backup sebelum `mergeStatesById` pada `sync_pull` & incremental sync) lengkap dengan API `SL_SNAP_SAVE`, `SL_SNAP_LIST`, dan `SL_SNAP_RESTORE`.
- **UI Manajemen Snapshot (`js/app-views-tools.js` & `js/app-events.js`):** Menambahkan panel **`Snapshot Pra-Sync (IndexedDB)`** di **Settings → Data & Cloud** dengan tombol **`Buat Snapshot`**, **`Muat Daftar`**, dan **`Pulihkan`** (dilengkapi konfirmasi sebelum mengganti state lokal).
- **Guard Kegagalan Simpan (`index.html`):** Mengarahkan error `save()` (mis. `QuotaExceededError`) ke `window.SL_REPORT_ERR('Storage.save', e)` agar langsung tercatat di **Audit & Alerts**.
- **Status `Code.gs.txt`:** Tidak berubah (terakhir diperbarui pada **`v5.8.11`** untuk `backendVersion` Handshake).

## v5.8.12 — 2026-12-24 (Global Runtime Error Reporter di `Audit & Alerts`)
- **Pencatat Error Global (`index.html`):** Menambahkan `window.SL_REPORT_ERR`, `window.SL_GET_ERRS`, `window.SL_CLEAR_ERRS`, serta listener `error` & `unhandledrejection` (mengabaikan noise `ResizeObserver loop`). Menyimpan maksimal **20** error terakhir di `localStorage` (`sl_runtime_errs`, *truncated* `<= 220` karakter, aman `try/catch`).
- **Panel `Log Error Runtime` (`js/app-views-tools.js` & `js/app-events.js`):** Di menu **Audit & Alerts**, tampil kartu status `0 error runtime tercatat` saat bersih, atau daftar error lengkap (sumber, waktu, pesan ter-*escape*) dengan tombol **`Salin Log`** (`copyErrLog`) dan **`Bersihkan`** (`clearErrLog`).
- **Status `Code.gs.txt`:** Tidak berubah (terakhir diperbarui pada `v5.8.11` untuk `backendVersion` Handshake).

## v5.8.11 — 2026-12-24 (`backendVersion` Handshake Frontend ↔ `Code.gs.txt`)
- **Backend Handshake (`Code.gs.txt`):** Menambahkan konstanta `BACKEND_VERSION = '5.8.11'` dan mengembalikannya pada respons `doGet` (`PING`), `doPost` (`PING`), `sync_check`, serta `sync_pull`/`sync_pull_owner`. Tombol **Salin Code.gs** (`js/app-events.js`) ikut disinkronkan otomatis.
- **Deteksi & Penyimpanan Versi Backend (`js/app-sync.js`):** Menambahkan `recordBackendVersion()`, pembanding versi semver `cmpVer()`, dan penyimpanan ringan `sl_backend_ver` di `localStorage` untuk mendeteksi backend lama (`legacy`) atau tertinggal dari `v5.8.11`.
- **Banner Status di Pengaturan (`js/app-views-tools.js`):** Menampilkan banner peringatan kuning (*redeploy Code.gs* + tombol 1-klik **Salin Code.gs**) di **Settings → Data & Cloud** jika versi backend tertinggal, atau badge hijau **Backend Code.gs sinkron: v5.8.11** jika sudah mutakhir.
- **PENTING:** Karena `Code.gs.txt` berubah pada rilis ini, lakukan **New Deployment** sekali di Google Apps Script agar handshake aktif.

## v5.8.10 — 2026-12-24 (Tahap P3: Hardening Storage Incognito & Isolasi Parsing Boot)
- **Isolasi Parsing Boot (`index.html`):** Memisahkan `JSON.parse` untuk `AUTH_KEY` dan `CALC_SIM_KEY` ke dalam blok `try/catch` independen sehingga kerusakan salah satu kunci cache lokal tidak menghalangi pemulihan kunci lainnya.
- **Guard `localStorage` pada Event `resize` (`index.html`):** Membungkus `localStorage.getItem('sl_side_collapsed')` dengan `try/catch` agar perubahan ukuran layar di mode privat/penyimpanan diblokir tidak melempar `SecurityError`.
- **Verifikasi `SUDAH BERES`:** `sortir/js/lru-cache.js` sudah otomatis memanggil `URL.revokeObjectURL()` & `bitmap.close()`, serta tidak ditemukan `min-width >= 380px` yang memicu overflow mobile di ketiga file CSS utama.
- **Status `Code.gs.txt`:** Tidak ada perubahan (terakhir diperbarui pada `v5.8.1`).

## v5.8.9 — 2026-12-24 (Tahap P2: Pembersihan Dead CSS `.hist-pop` & Pencegahan Kebocoran Blob URL Stiker/QR)
- **Dead-Code CSS Cleanup (`studio/css/studio.css`):** Menghapus deklarasi usang yang sudah tertimpa pada `.hist-pop` dan `.hist-pop-hd` (sebelumnya memuat `var(--sf, #fff)` dan `var(--ln, #e2e8f0)` serta duplikasi posisi/ukuran/padding) sembari mempertahankan properti tata letak dasar agar konsisten dengan blok utama v5.8.5.
- **Pencegahan Kebocoran Memori (`studio/js/studio-app.js`):** Menambahkan helper `revokeStickerUrls()` dan memanggilnya sebelum mengosongkan `state.customStickers` saat memuat draft (`loadDraftToActive`) maupun reset proyek (`btnResetZeroAll`) agar seluruh *object URL* stiker PNG kustom & QR code dicabut bersih dari memori browser.
- **Status `Code.gs.txt`:** Tidak ada perubahan (terakhir diperbarui pada `v5.8.1`).

## v5.8.8 — 2026-12-24 (Tahap P1: Harmonisasi Token CSS Lintas 3 Aplikasi, Polling GAS & Timeout Fetch)
- **Harmonisai Token CSS (`css/app.css`, `studio/css/studio.css`, `sortir/index.html`):** Menambahkan pemetaan alias semantik otomatis di `:root` masing-masing aplikasi (`--pn2`, `--bd`, `--bg-soft`, `--sf`, `--sf2`, `--acc`, `--ac`, `--ln2`, `--fg`, `--sc-col` di Core; `--bg1`, `--bg2`, `--sf`, `--ln`, `--warn`, `--stagger-i` di Studio; `--bg-soft`, `--bd`, `--mu`, `--pn`, `--pn2`, `--pr`, `--text-sub`, `--tx` di Sortir) sehingga **0 variabel CSS undefined** dan kontras Light/Dark Mode selaras di semua perangkat.
- **Perlindungan Kuota GAS (`js/app-sync.js`):** Mengubah interval `pollCloudIfChanged` dari `1800ms` menjadi `15000ms` (pemicu instan saat `focus`/`visibilitychange`/`online` tetap aktif).
- **Timeout Jaringan (`sortir/js/studio-ui.js`):** Menambahkan `AbortController` (`12s` untuk `Log_Sortir_Foto` POST, `30s` per file aset model AI offline MediaPipe) dengan pembersihan `clearTimeout` di `finally`.
- **Status `Code.gs.txt`:** Tidak ada perubahan (terakhir diperbarui pada `v5.8.1`).

## v5.8.7 — 2026-12-24 (Tahap P0: Perbaikan Relokasi Idle Privacy Auto-Lock & Trash Auto-Purge)
- **Bug Kritis P0 (`js/app-events.js`):** Memindahkan blok inisialisasi `window._slIdlePrivacyInit` (`defaultPrivacyBoot`, `trashAutoPurgeDays`, dan `autoLockMin` interval `30s`) keluar dari *closure* `async` tombol `saveAiConfig` ke *top-level* `init(ctx)` agar langsung aktif sejak *boot* pertama di semua perangkat tanpa harus menekan tombol Simpan Konfigurasi AI terlebih dahulu.
- **Sinkronisasi Versi & Cache:** Menaikkan `sw.js` ke `smartlog-offline-v5.8.7`, `AI_OFFLINE_CACHE_NAME` di `sortir/js/studio-ui.js`, serta query `?v=5.8.7` di `index.html`, `sortir/index.html`, dan `studio/index.html`.
- **Status `Code.gs.txt`:** Tidak ada perubahan (terakhir diperbarui pada `v5.8.1`).

## [v5.8.6] — 2026-12-24
### Perbaikan Kritis PWA Installability (Chrome HP/Tablet) & Sinkronisasi Cache Lintas Perangkat (PC/Tablet/HP)
- **Fix Kritis Penolakan Install PWA di Chrome (`index.html` & `manifest.json`)**: Menghapus penimpaan dinamis `<link rel="manifest" href="./manifest.json">` menjadi `data:application/manifest+json,...` di `setPwaManifest()` yang menyebabkan Chrome gagal menyelesaikan `start_url` & `scope` dan menolak pemasangan PWA. `manifest.json` kini memakai `id: "./"` yang selaras dengan `scope: "./"`, dan ditambahkan listener `appinstalled`.
- **Fix Perbedaan Versi antara HP, Tablet & PC (`sw.js` & `index.html`)**:
  - Registrasi Service Worker kini menggunakan `updateViaCache: 'none'`, memanggil `reg.update()` otomatis saat halaman dimuat dan saat tab kembali aktif (`visibilitychange`), serta mendengarkan pesan `SW_UPDATED` dari `sw.js` untuk reload otomatis satu kali (aman dari loop via `sessionStorage`).
  - Merampingkan `CORE_ASSETS` di `sw.js` dari `225` file (`~12 MB` yang sering memperlambat/menghambat instalasi SW di Chrome HP/tablet) menjadi **`40` file shell inti** (HTML, `manifest.json`, ikon PWA, CSS, JS, vendor). Seluruh aset berat di `/studio/assets/*` tetap di-cache otomatis secara *lazy on-demand*.
- **Guard Regresi Baru di `check_web_app.py`**: Menambahkan pemeriksaan otomatis yang melarang `data:application/manifest+json` di `index.html` serta memeriksa `updateViaCache: 'none'`.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.8.6`; query `?v=5.8.6` & `APP_VERSION` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. (`Code.gs.txt` tidak berubah sejak `v5.8.1`).

## [v5.8.5] — 2026-12-24
### Perbaikan UI Mobile (`All Pages`, Header/Stepper/Context Bar, & `History Popover`) di Studio Layout
- **All Pages Overlay (`#gridModal` & `#draftModal`, `studio/css/studio.css`)**: Memperbaiki bug pergeseran ke kanan dengan strip kosong hitam di sisi kiri pada mobile akibat `.grid-ov { align-items: flex-end; padding: 0 }`; kini `#gridModal` & `#draftModal` memakai `align-items: stretch; padding: 12px`, header 2-baris rapi (`All Pages` + hint di bawahnya, tombol `Close` tidak terpotong), dan grid `2` kolom seimbang (`1` kolom pada layar `<= 390px`).
- **Header Mobile, Workflow Stepper & Context Bar (`studio/css/studio.css`)**:
  - `.bar-l` & `.bar-r` diubah dari `justify-content: space-between` ke `flex-start` agar tombol kiri (`Undo`, `Drafts (0)`) tidak lagi terpotong saat scroll horizontal.
  - `.wf-bar` diringkas menjadi 1 baris scroll horizontal rapi (panah `.wf-sep` disembunyikan di mobile) sehingga jauh lebih hemat ruang vertikal.
  - `.ctx-bar` (`Selected Text | Center | Clone | Edit Props | Layers`) diubah menjadi strip aksi 1 baris scroll horizontal yang kompak agar area kanvas jauh lebih lega.
- **History Popover / Bottom-Sheet (`studio/index.html`, `studio/css/studio.css`, `studio/js/studio-app.js`)**: Mengganti fallback warna rusak `var(--sf, #fff)` yang membuat latar putih & judul tidak terbaca menjadi variabel tema `var(--pn)` / `var(--pn2)` / `var(--bd)` / `var(--tx)` yang selaras di semua 5 tema, mengubahnya menjadi *bottom-sheet* rapi di mobile (`<= 767px`), serta menambahkan lencana jumlah langkah (`#histCountBadge`), tombol cepat **`Undo` / `Redo` / `Bersihkan`**, nomor langkah `#`, label status **`Aktif` / `Pulihkan` / `Redo`**, dan footer petunjuk shortcut.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.8.5`; query `?v=5.8.5` & `APP_VERSION` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. (`Code.gs.txt` tidak berubah sejak `v5.8.1`).

## [v5.8.4] — 2026-12-24
### Perbaikan UI Tablet & Paritas Animasi *Sliding Active Pill* (`Studio Layout` & `Photo Culling`)
- **Studio Layout (`/studio/`)**:
  - **Tablet `768–1023px` (`studio/css/studio.css`)**: Memperbaiki konflik `.stage-top` (`justify-content: flex-start` agar ikon kiri tidak terpotong saat scroll horizontal), menyamakan tinggi tombol toolbar/zoom/`.guides-pill`/`.ctx-bar` ke **`36px`**, merapikan `.mob-tabs` menjadi *pill-track* terpusat (`max-width: 520px`), dan membatasi modal dengan `max-height: 88dvh` scrollable.
  - **Tablet Landscape `1024–1199px` (`studio/css/studio.css`)**: Merampingkan panel samping menjadi `192px | 1fr | 268px` sehingga kanvas utama mendapatkan tambahan ruang horizontal.
  - **Sliding Active Pill Modal Ekspor (`studio/css/studio.css`, `studio/js/studio-ui.js`, `studio/js/studio-io.js`)**: Menghubungkan `.exp-mode-tabs` (`Cetak Final` | `Proofing Klien` | `Paket Lengkap`) ke `syncSlidingPill()` agar bergeser mulus seperti tombol `Carousel ↔ Magazine`.
- **Photo Culling (`/sortir/`)**:
  - **Sliding Active Pill Filter Tabs (`sortir/index.html`, `sortir/js/studio-ui.js`)**: Menambahkan `#ftPill` (`260ms cubic-bezier(0.22, 1, 0.36, 1)`) dan `syncFilterPill()` pada `#filterTabs` (selaras dengan `Grid ↔ Loupe`, otomatis sinkron saat ganti filter, `resize`, dan `orientationchange`, serta menghormati `prefers-reduced-motion: reduce`).
  - **Tablet `768–1023px` & `1024–1199px` (`sortir/index.html`)**: Merapikan susunan `.topbar` & `.toolbar`, menyamakan tinggi kontrol ke **`36px`** (`768–1023px`) / **`34px`** (`1024–1199px`), memperbesar thumbnail filmstrip Loupe menjadi `64×48px`, menyeimbangkan `.compare-grid` 2 kolom di tablet portrait, dan membatasi dialog ke `max-height: 86dvh`.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.8.4`; query `?v=5.8.4` & `APP_VERSION` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. (`Code.gs.txt` tidak berubah sejak `v5.8.1`).

## [v5.8.3] — 2026-12-24
### Fitur #4: Ekspor Multi-Format Sekali Klik (*All-in-One Delivery Kit*) & Extreme `check_web_app.py`
- **All-in-One Delivery Kit (`studio/index.html` & `studio/js/studio-io.js`)**: Menambahkan tab **`Paket Lengkap (1-Klik)`** di `#exportSettingsModal` yang menjalankan antrean sekuensial ramah memori (jeda `60ms` dan pembersihan kanvas `width = 0; height = 0` di blok `finally`) dengan progres langsung di `#exportProgress`:
  1. `01_Feed_Master.zip` (seluruh slide/spread pada DPI pilihan)
  2. `02_Story_9x16.zip` (khusus mode Carousel bila dicentang: vertikal `1080×1920` *Magic Resize* + *Safe-Zone* non-destruktif tanpa mengubah proyek asli)
  3. `03_Proofing_Klien_WA.pdf` (PDF ringan ber-watermark anti-crop)
  4. `04_Caption_dan_Hashtag.txt` (UTF-8 caption, urutan slide, hashtag, dan *Alt-Text* Instagram siap tempel)
- **Bug Fix (`studio/js/studio-io.js`)**: Memperbaiki bug laten `ReferenceError: opts is not defined` pada opsi `transparentBg` di `renderPageToProofJpegBytes()`.
- **Extreme `check_web_app.py`**: Menambahkan auditor statis komprehensif di root workspace untuk memvalidasi sintaks JS klasik/ESM/`Code.gs.txt`, blok `<script>` inline, ID duplikat HTML, pasangan `data-i18n-id/en`, kontrak aksi `data-a`, aset `href`/`src`/`url()` & case-sensitivity GitHub Pages, `manifest.json`, `sw.js` `CORE_ASSETS`, konsistensi versi, serta sanity check keamanan dasar.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.8.3`; query `?v=5.8.3` & `APP_VERSION` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. (`Code.gs.txt` tidak berubah sejak `v5.8.1`).

## [v5.8.2] — 2026-12-24
### Fitur #3: Kalkulator Paket Bundling Multi-Layanan & Simulasi Cashflow 12 Bulan (Peak vs Low Season / BEP)
- **Kalkulator Paket Bundling (`js/calc-engine.js`, `index.html`, `js/app-views-core.js`, `js/app-events.js`)**: Menambahkan sub-tab **`Bundling`** pada halaman Kalkulator (`renderCalc`) untuk menggabungkan `2–4` paket dari `S.katalogLayanan` (state `C_BND` tersimpan otomatis di `saveCalcSim`). Mesin `SmartLogCalc.computeBundling()` menghitung total harga normal, penghematan overhead/admin/trip + transport gabungan, HPP gabungan, **Batas Diskon Bundling Maksimal (%)** agar margin bersih tetap di atas **`Tier 1 (Aman)`**, serta tombol **`Simpan sebagai Paket Bundling di Katalog`** (`saveBundleToCatalog`), **`Catat sebagai Job`**, dan **`Buat Invoice`**.
- **Proyeksi Cashflow 12 Bulan & BEP (`js/app-views-tools.js` — `renderSummary`)**: Menambahkan kartu visual **`Proyeksi Cashflow 12 Bulan (Peak vs Low Season) & BEP`** yang menghitung **Target Impas Bulanan (`BEP = Overhead Tetap Bulanan + Penyusutan Alat Bulanan`)**, memetakan omzet terrealisasi (`S.jobs`) dan proyeksi pemasukan mendatang (`S.bookings` tanpa double-count `jobId`) selama 12 bulan berjalan dengan grafik batang + garis BEP offline-ready, menandai bulan di bawah BEP sebagai **`Low Season Alert`**, dan menyertakan tombol cepat **`Buat Promo Low Season di Smart Assistant`** (`askLowSeasonPromo`). Seluruh nominal menghormati **Privacy Mode (`rp(..., true)`)** dan lokalisasi **ID/EN**.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.8.2`; query `?v=5.8.2` & `APP_VERSION` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. (`Code.gs.txt` **tidak berubah** pada `v5.8.2` — namun tetap wajib deploy ulang jika belum menerapkan perubahan `v5.8.0` / `v5.8.1`).

## [v5.8.1] — 2026-12-23
### Fitur #2: Auto-Storyboarding dari Teks / Brief Klien (*Prompt-to-Carousel*)
- **Panel Brief Storyboard di Tab Text (`studio/index.html`)**: Menambahkan kartu lipat **`Buat Naskah Slide Otomatis (AI)`** (`#storyboardAiBox`) pada `#rp_text` dengan input topik/klien (`#inpSbTopic`), pilihan jumlah slide (`5`, `7`, atau `10` slide), gaya narasi (`Editorial Puitis`, `Edukasi & Tips`, `Promo / Booking CTA`), tombol **`Racik Naskah Slide`** (`#btnGenerateStoryboard`), dan indikator status (`#sbStatusTxt`). Seluruh label, placeholder, dan tooltip dilengkapi atribut `data-i18n-id/en`, `data-i18n-ph-id/en`, dan `data-i18n-title-id/en`.
- **Hybrid Storyboard Engine (`studio/js/studio-app.js`)**: Jika `gasUrl` & internet tersedia, memanggil `ASK_ASSISTANT` (`mode: 'storyboard'`) untuk memperoleh array JSON terstruktur (`title`, `subtitle`, `quote`, `footer`) dari Slide 1 (*Hook Cover*) hingga Slide terakhir (*CTA Penutup*). Saat offline atau tanpa API Key, otomatis menjalankan **Offline Storyboard Composer** (`buildOfflineStoryboard`) bilingual ID/EN sesuai gaya dan jumlah slide. Naskah disuntikkan ke `state.pages` tanpa menghapus foto yang sudah terpasang, lalu memicu `ensurePageLayers()`, `pushHistory()`, `refreshAll(true)`, dan `scheduleAutoSave()`.
- **Backend Apps Script (`Code.gs.txt` & sinkron verbatim `copyGasCode`)**: Menambahkan dukungan `payload.mode === 'storyboard'` (`storyboardRule` JSON-only) di dalam `ASK_ASSISTANT` serta memperbarui `appKnowledgeGraph` ke `v5.8.1`.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.8.1`; query `?v=5.8.1` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. **Wajib deploy ulang `Code.gs.txt` ke Google Apps Script untuk mengaktifkan `mode: 'storyboard'` di server (dan penyimpanan `catatan_foto` / `pilihan_addon_foto` dari `v5.8.0`).**

## [v5.8.0] — 2026-12-23
### Fitur #1: Client Photo Picker & Album Proofing Interaktif (Ala Pilihin / Pixieset)
- **Panel Owner SOP (`js/app-views-core.js` & `js/app-events.js`)**: Menambahkan input `sop.daftar_kandidat_foto` (dukungan daftar koma/baris baru serta rentang `ANG0001..ANG0385` / `0001-0385`, maks `1.500` entri), input `sop.harga_addon_foto` (default `Rp 25.000`), pratinjau `catatan_foto`, tombol **`Buka Kunci Pilihan Klien`** (`sopUnlockSelection`), dan **`Impor Pilihan ke Sortir`** (`goSortirWithClientPicks`).
- **Client Photo Picker Interaktif (`js/app-views-core.js`, `js/app-events.js`, `css/app.css`)**: Hanya aktif pada Magic Link Personal (`?pid=...&key=...`), tersembunyi 100% di `?role=client`. Dilengkapi filter pill (`Semua`, `Dipilih Paket`, `Add-On`, `Belum Dipilih`), pencarian live (`#cpkSearch`), grid sentuh `>= 44×44px`, auto-routing jatah paket vs `+ Add-On`, catatan revisi opsional per foto (`<= 120` char), sticky summary + kalkulator biaya Add-On real-time, serta dialog konfirmasi sebelum mengunci pilihan.
- **Backend Apps Script (`Code.gs.txt` & sinkron verbatim `copyGasCode`)**: Memperbarui `sanitizeSopForClient_` dan `sop_client_action` (`submit_selection`) untuk menyimpan `pilihan_foto`, `pilihan_addon_foto`, dan `catatan_foto` (tervalidasi batas kuota di dalam `LockService`), serta menaikkan `appKnowledgeGraph` ke `v5.8.0`.
- **Jembatan 1-Klik ke `/sortir/` (`sortir/js/studio-ui.js`)**: Mengimpor `sessionStorage` (`sl_sortir_client_picks`) secara otomatis ke modal **Daftar Klien WhatsApp** saat dibuka dari SOP Admin.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.8.0`; query `?v=5.8.0` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. **Wajib deploy ulang `Code.gs.txt` ke Google Apps Script untuk mengaktifkan penyimpanan server `catatan_foto` & `pilihan_addon_foto`.**

## [v5.7.11] — 2026-12-23
### Peningkatan Sortir Foto: RAW Preview 12 MB, Filter Belum Diputuskan, Estimasi Ukuran GB & Auto-Advance (P/X)
- **Ekstraktor Pratinjau RAW Resolusi Penuh (`sortir/js/raw-extractor.js`)**: Rentang scan biner diperluas dari `8 MB` menjadi **`12 MB`**, ditambah `isValidJpegStartMarker()` dan `soiStack` untuk melacak blok JPEG bersarang (`0xFFD8 ... 0xFFD9`) sehingga thumbnail EXIF di `APP1` tidak memutus preview utama; `.RAF` dan RAW TIFF yang preview header-nya `< 200 KB` otomatis dipindai ulang untuk kandidat terbesar.
- **Filter `Belum Diputuskan` (`sortir/index.html` & `sortir/js/studio-ui.js`)**: Menambahkan tab filter `undecided` dengan counter `#cnt-undecided` serta terjemahan ID/EN (`Belum Diputuskan` / `Undecided`).
- **Estimasi Ukuran Total Terpilih (`sortir/js/studio-ui.js`)**: Menambahkan `formatPickedSizeEstimate()` dan `computePickedTotalBytes()` (termasuk pasangan `pairedRawFile`/`rawFile`/`rawEntry` dengan deduplikasi) yang ditampilkan langsung di `#btnExportLabel` dan `#batchInfoText`.
- **Mode Auto-Lanjut (`P/X`) (`sortir/index.html` & `sortir/js/studio-ui.js`)**: Menambahkan sakelar kompak `#loupeAutoAdvanceBtn` dan `#zoomAutoAdvanceBtn` (`SL_SORTIR_AUTO_ADVANCE`, default aktif) yang memberikan umpan balik visual `120ms` lalu otomatis maju ke foto berikutnya saat menekan `P`/`X` (berhenti rapi di foto terakhir).
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.7.11`; query `?v=5.7.11` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. (`Code.gs.txt` tidak berubah sejak `v5.7.0`).

## [v5.7.10] — 2026-12-23
### Audit & Sinkronisasi ID/EN Menyeluruh (Studio Layout, Smart Assistant, FAQ & Event Global)
- **`js/app-events.js`**: Memperbaiki `toggleLang` agar ikut menyinkronkan `SL_STUDIO_BRAND.lang` ke `localStorage`, serta menambahkan pembaruan `document.documentElement.lang` dan dispatch event `smartfg:langchange` pada `toggleLang` & `setLang`.
- **`studio/index.html` & `studio/js/studio-app.js`**: Memperluas `applyLanguage()` untuk mendukung `data-i18n-title-id/en`, `data-i18n-ph-id/en`, dan `data-i18n-aria-id/en`; menandai 27 elemen statis/modal yang sebelumnya hanya berbahasa Indonesia (tooltip toolbar, Lock Page, opsi AI Cutout, modal Strip Preview, placeholder pencarian font/QR/proofing, dan seluruh modal Koreksi Kuas Cutout AI); melokalisasi toast `'Gagal impor PNG.'`.
- **`js/ai-assistant.js`**: Melokalisasi penuh seluruh cabang respons **Owner Mode** dan baris kuota **Client Mode** ke Bahasa Inggris saat `S.lang === 'en'` tanpa mengubah perbandingan status internal.
- **`js/app-views-tools.js`**: Melokalisasi 6 blok teks FAQ (`hours`, `account_app`, `offline_backup`, `troubleshoot`, `privacy_sec`) dengan `L(id, en)`.
- **Sinkronisasi Versi**: `sw.js` cache & `AI_OFFLINE_CACHE_NAME` dinaikkan ke `smartlog-offline-v5.7.10`; query `?v=5.7.10` diperbarui di `index.html`, `sortir/index.html`, dan `studio/index.html`. (`Code.gs.txt` tidak berubah sejak `v5.7.0`).

## v5.7.9 (2026-12-23)
- **Sinkronisasi Penuh ID/EN pada Photo Culling (`sortir/index.html`, `sortir/js/studio-ui.js`)**:
  - Memperluas `applySortirLangAndTheme()` untuk menerjemahkan **seluruh** antarmuka statis saat berpindah mode `ID ↔ EN` (header, tab filter, switcher `Grid | Loupe`, toolbar, dropdown, panel sensitivitas AI, banner relink, batch bar, empty state, bilah aksi Loupe, modal Daftar Klien WhatsApp, modal Ekspor Fallback, dan modal Sinkron Jam Kamera), sambil tetap mempertahankan tombol bantuan `?` di dalam heading modal.
  - Menambahkan event sinkronisasi langsung **`smartfg:langchange`** + helper `isEnUi()` / `L(id, en)` di `sortir/js/studio-ui.js` sehingga label dinamis (kuota paket/add-on, status AI offline, badge `Wajah Jauh (Cek Manual)`, badge Loupe `Picked/Rejected/Auto`, dan progres salin/ZIP) ikut berubah real-time saat mode ID/EN berganti.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.9`), `AI_OFFLINE_CACHE_NAME` di `sortir/js/studio-ui.js`, `?v=5.7.9` di `index.html`, `sortir/index.html`, & `studio/index.html`, serta `ARCHITECTURE.md`.

## v5.7.8 (2026-12-23)
- **Audit & Peningkatan Extreme `offline.html`, `manifest.json`, dan `404.html`**:
  - **`offline.html`**: probe konektivitas nyata anti captive-portal & anti fake-200 cache (`manifest.json` JSON validation + `AbortController` timeout `4500ms`), auto-retry *exponential backoff* (`15s → 30s → 60s`, jeda saat tab tersembunyi), *return URL* pintar (`?from=` / `document.referrer` same-origin), deteksi otomatis modul lokal yang benar-benar ada di `CacheStorage` (`Beranda`, `Studio Layout`, `Sortir Foto`), validasi hex `cfg.acc`, serta guard timer klik `#illusOffline`.
  - **`manifest.json`**: penambahan `id: "./index.html"`, `lang: "id"`, `dir: "ltr"`, `categories`, `display_override`, `prefer_related_applications: false`, pemisahan entri ikon `purpose: "any"` vs `purpose: "maskable"`, dan penambahan shortcut **`Studio Layout` (`./studio/`)**.
  - **`404.html`**: guard `history.back()` hanya bila `document.referrer` same-origin, pemulihan rute pintar sesuai salah ketik URL (`Beranda`, `Catat Job`, `Invoice`, `Studio Layout`, `Sortir Foto`) dengan auto-highlight & tombol utama adaptif, `safeDecodePath()` + `title` penuh, validasi hex `cfg.acc`, serta guard timer klik `#illus404`.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.8`), `AI_OFFLINE_CACHE_NAME` di `sortir/js/studio-ui.js`, `?v=5.7.8` di `index.html`, `sortir/index.html`, & `studio/index.html`, serta `ARCHITECTURE.md`.

## v5.7.7 (2026-12-23)
- **Pembersihan Total Branding UI (`Smart Log` → `Smart FG`) & Nama Arsip (`smart-fg-repository.zip`)**:
  - Mengganti seluruh sisa teks tampilan & fallback runtime `'Smart Log'` / `'SMART LOG'` di `js/defaults.js`, `js/canvas-export.js`, `js/app-views-core.js`, `js/app-views-tools.js`, `js/app-events.js`, `js/app-diag.js`, `studio/js/studio-io.js`, `studio/js/studio-app.js`, `sortir/js/file-adapter.js`, `sortir/js/studio-ui.js`, `index.html`, dan `sortir/index.html`.
  - Mengganti nama paket distribusi dari `smart-log-repository.zip` menjadi **`smart-fg-repository.zip`**.
  - Nama global JS (`SmartLog*`), key `localStorage`/`IndexedDB`, dan cache `smartlog-offline-*` tetap dipertahankan agar tidak memutus kompatibilitas data lama maupun kontrak antar modul.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.7`), `AI_OFFLINE_CACHE_NAME` di `sortir/js/studio-ui.js`, `?v=5.7.7` di `index.html`, `sortir/index.html`, & `studio/index.html`, serta `ARCHITECTURE.md`.

## v5.7.6 (2026-12-23)
- **Rebrand Teks Tampilan UI (`Smart Log` → `Smart FG`)**:
  - Memperbarui nama tampilan pengguna di `manifest.json`, `index.html`, `studio/index.html`, `sortir/index.html`, `404.html`, dan `offline.html` tanpa mengubah nama global JS, key `localStorage`/`IndexedDB`, maupun skema penyimpanan internal agar data lama tetap utuh.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.6`), `AI_OFFLINE_CACHE_NAME` di `sortir/js/studio-ui.js`, `?v=5.7.6` di `index.html`, `sortir/index.html`, & `studio/index.html`, serta `ARCHITECTURE.md`.

## v5.7.5 (2026-12-23)
- **Migrasi Path Repositori GitHub (`smart-log` → `smart-fg`)**:
  - **`404.html`**: mengganti pengecekan hardcoded `/smart-log/` menjadi resolusi dinamis (`/smart-fg/index.html` atau otomatis mengikuti segmen pertama `location.pathname` di domain `*.github.io`, fallback `./index.html`).
  - **`js/app-events.js`**: memperbarui 3 URL fallback (`copyClientLink`, `copyBioLink`, `copyPairUrl`) dari `.../smart-log/` menjadi `https://hellokhafproject-blip.github.io/smart-fg/`.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.5`), `AI_OFFLINE_CACHE_NAME` di `sortir/js/studio-ui.js`, `?v=5.7.5` di `index.html`, `sortir/index.html`, & `studio/index.html`, serta `ARCHITECTURE.md`.

## v5.7.4 (2026-12-23)
- **Tahap 1 — Akurasi Deteksi Wajah & Saliency Objek (`sortir/js/culling-worker.js`, `sortir/js/worker-pool.js`)**:
  - **Iris-Anchored Eye Target (`computeEyeCenter` / `mtComputeEyeCenter`)**: menghitung `eyeCenterX` & `eyeCenterY` dari landmark iris MediaPipe `#468` & `#473` (fallback `#33, #133, #362, #263`), disimpan bersama `facePxHeight` di setiap `faceBoxes[i]` & `faceBox`.
  - **Urutan Spasial Kiri-ke-Kanan (`X-Sorted`) + `primaryFaceIdx`**: tetap memilih wajah utama paling tajam (`rankScore`) dan menandainya `isPrimary: true`, namun mengurutkan `faceBoxes` berdasarkan `a.x - b.x || a.y - b.y` agar navigasi `Tab` berpindah alami dari kiri ke kanan.
  - **Guard Wajah Jauh (`facePxHeight < 65px`)**: menandai `isSmallFace: true`, `eyeUncertain: true`, dan menahan `eyesClosed = false` (serta kuorum grup hanya mengevaluasi wajah `!eyeUncertain`) untuk menghapus alarm merah palsu "Mata Merem".
  - **Perbaikan Saliency Objek (`computeSaliency8x8`)**: menekan tekstur repetitif pinggir frame (`0.42×`) dan memprioritaskan kluster kontras terisolasi di zona tengah-atas (`x: 0.25..0.75, y: 0.22..0.65`, bobot `2.8`).
- **Tahap 2 — Kunci Zoom `eyeCenter`, Badge `Wajah Jauh` & Cache AI Offline (`sortir/js/studio-ui.js`, `sortir/index.html`)**:
  - `focusZoomOnFace()` kini mengunci pusat zoom 100% langsung ke `eyeCenterX` / `eyeCenterY` (fallback ke pusat `faceBox` untuk sesi lama) lengkap dengan titik bidik `.eye-center-dot` di modal **Fokus Wajah** dan mode **Loupe**.
  - Wajah `eyeUncertain === true` menampilkan lencana kuning-netral **`Wajah Jauh (Cek Manual)`** di `#zoomDetectBadge` serta bingkai reticle kuning lembut (`is-warn`), bukan merah "Mata Merem".
  - Menambahkan tombol **`Siapkan AI Offline`** (`#btnCacheAiModel`) yang menyimpan bundel MediaPipe Vision WASM + `face_landmarker.task` (6 file) ke `CacheStorage` **`smartlog-offline-v5.7.4`** dalam 1 klik untuk pemakaian 100% offline.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.4`), `?v=5.7.4` di `index.html`, `sortir/index.html`, & `studio/index.html`, serta `ARCHITECTURE.md`.

## v5.7.3 (2026-12-23)
- **Tahap 1 — Ekspor Batch Anti-OOM (`> 350` Foto) & Smart WhatsApp Client Picker (`sortir/js/file-adapter.js`, `sortir/index.html`, `sortir/js/studio-ui.js`)**:
  - **Multi-Part ZIP Otomatis (`exportSelectedAsZip`)**: `splitExportPlanIntoParts()` memecah unduhan ZIP otomatis bila `> 120` file atau estimasi ukuran total `> 450 MB` menjadi `..._Part1.zip`, `..._Part2.zip`, dst., sambil membebaskan buffer memori tiap bagian (`chunks.length = 0; blob = null`) dan jeda `450ms` antar bagian agar aman dari OOM di HP & Laptop.
  - **Progres Nyata Per-File (`copySelectedToFolderChromium`)**: menampilkan penghitung langsung **`Menyalin X / Y foto...`** pada modal progres selama penyalinan ratusan file.
  - **Smart WhatsApp Client Picker Matcher + Penghitung Kuota Edit (`20+` Foto)**: mendukung nama file penuh (`ANG00031`), angka pendek di akhir nama file (`31, 45, 120`), pemisah koma/spasi/baris baru, serta salinan langsung dari SOP Admin tanpa salah mencocokkan tanggal/tahun/jam/nomor HP. Dilengkapi input **Target Kuota Edit Paket** (default `20`, tombol cepat `20 / 30 / 40 / 60`), lencana langsung **`Terpilih: X / Y Foto Paket`** (otomatis menampilkan **`+N Add-on`** bila melebihi kuota), dan tombol **`Tandai Terpilih & Siap Ekspor`**.
- **Tahap 2 — Mode Tampilan `Grid | Loupe` + Filmstrip (`sortir/index.html`, `sortir/js/studio-ui.js`)**:
  - Switcher kompak **`Grid` | `Loupe`** dengan *sliding pill* halus (patuh pada `[data-anim="none"]` & `prefers-reduced-motion`).
  - Pratinjau besar beresolusi tinggi (`getFullPreviewUrl` LRU Cache) lengkap dengan *face reticle* (`getZoomTargets`), status ketajaman/mata langsung terlihat, filmstrip horizontal berjendela (`±40` item) yang auto-scroll mengikuti foto aktif, serta bilah aksi ergonomis (`Tolak (X)`, `Netral (U)`, `Pilih (P)`, `Fokus (Z)`, `← Sebelumnya` / `Berikutnya →`).
  - Pada mobile portrait (`<= 767px`), mendukung gestur *swipe* kiri/kanan (`>= 48px`) dan tombol aksi ibu jari `>= 44×44px`.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.3`), `?v=5.7.3` di `index.html`, `sortir/index.html`, & `studio/index.html`, serta `ARCHITECTURE.md`.

## v5.7.2 (2026-12-23)
- **Optimasi Hapus Latar AI + Kuas Koreksi Manual (`studio/js/bg-remover.js`, `studio/index.html`, `studio/css/studio.css`, `studio/js/studio-app.js`)**:
  - **Downscale Inference `1600px` + Full-Res Alpha Upsample**: `downscaleForInference()` mengecilkan kanvas input ke maksimal `1600px` (menjaga rasio aspek) sebelum masuk `@imgly/background-removal`, lalu `compositeFullRes()` meng-*upsample* halus *alpha mask* ke resolusi asli (`naturalWidth × naturalHeight`).
  - **Mini Brush Koreksi (`#cutoutBrushModal`, tombol buka ulang `#btnOpenCutoutBrush` di `#cutoutAiBox`, **`Undo Goresan`** 12-step, **`Reset Mask AI`**)**: modal cepat setelah proses AI selesai dengan 2 mode kuas (`Pulihkan Area` / `Hapus Noda`), ukuran kuas `10–80 px`, `Reset Mask`, `Batal`, dan `Terapkan ke Kanvas` melalui `buildRefinedCutoutBlob()`.
- **Deterministic 30 FPS Frame-Stepping (`studio/js/motion-engine.js`)**:
  - `exportWebm()` kini melangkah deterministik `t = frameIdx / 30` dengan `captureStream(0)` + `videoTrack.requestFrame()` saat didukung browser (fallback `captureStream(30)` + jeda *frame* sinkron) untuk mencegah *dropped frames*.
- Sinkronisasi `sw.js` (`smartlog-offline-v5.7.2`), `?v=5.7.2` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.

## v5.7.1 (2026-12-23)
- **Audit Kesiapan GitHub Pages & Perbaikan 404 Aset (`studio/js/layout-engine.js`)**:
  - Memperbaiki path aset hilang `heart_stamp`: `'stickers/heart-stamp.webp'` → `'stickers/heart-var-1.webp'` (satu-satunya file gambar hilang dari seluruh referensi `studio/js/layout-engine.js` & `studio/css/studio.css`).
  - Terverifikasi untuk subpath GitHub Pages: `GHP_ABS_PATH_ISSUES=0`, `CSS_FONTS=92 missing=0`, `ENGINE_ASSET_REFS=16 missing=0`, `RC_DOM_IDS=20 missing=0`, `STUDIO_REAL_DUP_IDS=0`, `carousel_svg_bad=0` (`70/70`), `mag_svg_bad=0` (`60/60`), serta `ensurePageLayers()` & `renderTemplateSvg()` sukses pada objek hasil `SmartLogReferenceCloner`.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.7.1`) dan `?v=5.7.1` di `index.html`, `studio/index.html`, & `sortir/index.html`.

## v5.7.0 (2026-12-23)
  - **Tahap 2 (Final `v5.7.0`) — UI Modal Wireframe, Paste `Ctrl+V`, Append Slide & Sync**:
    - Tombol **`Tiru Referensi (AI)`** (`#btnOpenRefCloner`) di tab **Layout** (`#rp_layout`) membuka modal responsif **`#refClonerModal`** (centered dialog desktop/tablet, bottom-sheet `safe-area-inset-bottom` di mobile `<= 767px`) dengan dukungan **multi-upload**, **drag-and-drop**, **clipboard paste (`Ctrl+V` / `Cmd+V`)**, serta progress bar laser.
    - **Interactive SVG Wireframe Inspector**: biru = slot foto (geser/drag & hapus `×`), hijau = zona teks, kuning = ornamen, skor **`XX% Match`**, swatch HEX, badge `Color`/`B&W`, toggle teks/ornamen, **`+ Tambah Referensi Lagi`**, dan **`Simpan Layout`** (`blueprintToCustomTemplate()` + `persistPresetLibrary()`).
    - **Mode Penerapan Cerdas**: **`Append`** (otomatis terpilih bila proyek sudah berisi foto/editan) vs **`Mulai Baru`**, memanggil `buildClonedPages()` (foto klien belum terpakai), `ensurePageLayers()`, `pushHistory()`, animasi *staggered reveal* `#pageStrip`, `refreshAll(true)`, dan `scheduleAutoSave()`.
    - Lokalisasi penuh **ID/EN**, `Esc` & backdrop close, aksesibilitas sentuh `>= 38px`, serta kepatuhan `[data-anim="none"]` & `prefers-reduced-motion`.
    - Sinkronisasi **`Code.gs.txt`** (`appKnowledgeGraph` `v5.7.0`, `130` template / `50` preset seri / AI Reference Cloner) dan **`ARCHITECTURE.md`** (`92` font `.woff2`, `75` stiker `.webp`, `studio/js/reference-cloner.js`).
- **Tahap 1 — Extreme Local Vision Reference Cloner (`studio/js/reference-cloner.js`, `v5.7.0-step1`)**:
  - Modul mandiri baru `window.SmartLogReferenceCloner` (zero-server, zero-OOM `180×225 px` + `cv.width = 0; cv.height = 0` + `URL.revokeObjectURL()` di `try/finally`, serta antrean `analyzeBatch` sekuensial jeda `16ms`).
  - Mengimplementasikan seluruh 10 pilar: **Color & Mood DNA** (`THEMES` 22 / `TEXTURES` 19), **Sobel Edge & Seam-Line Splitter** (memecah kolase rapat `gap 0–4px` + filter otomatis `bw`/`noir` saat saturasi `< 0.12`), **Overlapping Z-Order** (`shadow: 'editorial'`), **Geometric Shape Classifier** (`rect`/`rounded`/`circle`/`oval`/`arch`/`pill`/`polaroid`), **Text Zone & 3-Slot Font Lockup Matcher** (`FONT_PAIRINGS` 73 / `FONT_MIX_CATALOG` 47), **Ornament & Frame Fingerprinting** (`magazine` dikunci `clean` + `none`), **Cross-Slide Harmonizer (`harmonizeBatchDNA`)**, serta **Semantic Photo-to-Slot Assignment (`buildClonedPages`)** + **`blueprintToCustomTemplate`**.
  - Terdaftar di `studio/index.html` (`?v=5.7.0`, sebelum `studio-app.js`) dan `sw.js` (`smartlog-offline-v5.7.0`). Tanpa mengubah alur UI modal besar (menunggu persetujuan **Tahap 2**).

## v5.6.13 (2026-12-23)
- **Ekspansi Arsitektural Carousel: `63 → 70` Page Layout & `42 → 50` Series Presets (`studio/js/layout-templates.js`)**:
  - **7 Page Layout Carousel baru** (seluruhnya lolos render preview SVG `7/7`):
    `c_swiss_offset_1` (*Swiss Offset Portrait*), `c_horizon_duo_bleed` (*Horizon Bleed + Floating Detail*), `c_diptych_uneven_2` (*Golden Ratio Diptych 62/38*), `c_pillar_triptych_3` (*Architectural Pillar Trio*), `c_gallery_cross_4` (*Gallery Crosshair 4*), `c_film_l_shape_4` (*L-Shape Editorial Spread 4*), `c_cinema_pan_window_1` (*Anamorphic Window + Margin*).
  - **8 Series Presets 1-Klik baru** memanfaatkan seluruh **5 tema belum terpakai** (`kyoto`, `parisian`, `velvet_gold`, `amalfi`, `nordic`), **5 tekstur belum terpakai** (`img:white-drape`, `img:cream-drape`, `img:charcoal-silk`, `img:peach-gauze`, `gradient`), dan **8 pairing font belum terpakai** (`gambarino_switzer`, `didot_chic`, `melodrama_telma`, `editorial_new`, `satoshi_clean`, `basteleur_satoshi`, `makcasa_space`, `playfair_black`):
    `kyoto_stone_silence`, `parisian_limestone_drape`, `silk_obsidian_opera`, `amalfi_sun_bleached`, `nordic_fjord_archive`, `peach_gauze_dream`, `atelier_monograph_no9`, `sunset_horizon_gradient`.
  - Normalisasi `textureId: 'none'` → `'solid'` di `terracotta_boho` & `editorial_white_gallery`.
  - **Audit akhir seluruh katalog**: `CAROUSEL=70 PRESETS=50 BAD=0 FLAGGED=0 SVG_OK=7/7`.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.13`), `?v=5.6.13` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.

## v5.6.12 (2026-12-23)
- **Batch 5 (Final Cleanup) — 42/42 Preset Seri Bersih (`studio/js/layout-templates.js`)**:
  - Merapikan seluruh **18** preset tersisa (`cotton_watercolor`, `baroque_ivory_crest`, `baroque_silver_navy`, `kodachrome_cinema`, `dusty_blue_corduroy`, `espresso_corduroy`, `linen_natural_boho`, `ivory_peony_romance`, `hydrangea_garden`, `magnolia_minimal`, `cerita_senja_warm`, `washi_torn_journal`, `postcard_wax_vintage`, `midnight_classic`, `dusty_romance`, `ivory_minimal`, `zine_newsprint`, `tuscan_olive_archive`) dengan tetap mempertahankan identitas tema, font, tekstur, dan **1–2** aksen utama masing-masing.
  - Menghapus duplikat `c_quote_slide` di `linen_natural_boho` → `c_breather_landscape`.
  - **Audit akhir 42/42 preset**: `FLAGGED=0`, `BAD_REFS=0` (`0` template duplikat, `≤ 2` stiker, `≤ 2` frame ornamen di seluruh katalog).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.12`), `?v=5.6.12` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.

## v5.6.11 (2026-12-23)
- **Batch 4 Art Direction Preset Seri Heritage, Botanical & Polaroid (`studio/js/layout-templates.js`)**:
  - `batik_stamp_heritage` (acuan **REF 20** maroon velvet & kontras putih galeri): ganti pengulangan stempel dengan **1** `oval_ivory` fokus + **1** `wax_seal`, `c_scatter_5` (`split_horizon`), `c_top1_3mini_4`, `c_grid_8_monogram`, `c_grid_9_clean`, `c_split_panel_4`, `c_grid_4`, `c_strip_float_3`, `c_vstrip_center_3` B&W, dan `c_edge_title_bot`.
  - `swarna_heritage` (acuan **REF 18** espresso sinematik bersih): pangkas `double_rule` & `oval_bronze` berlebih; ritme `c_hero_1` hairline, `c_scatter_5`, `c_edge_full`, `c_bleed_split_v`, `c_grid_12_contact`, `c_breather_portrait`, `c_overlap_inset_1`, `c_edge_title_bot`, `c_breather_landscape`, dan `c_quote_slide`.
  - `sage_botanical` (acuan **REF 19** sage tenang): pangkas 9 stiker & 8 frame ornamen menjadi **1** `oval_ivory` + maks **2** aksen lembut (`png:wax-seal-sage`, `png:floral-babybreath`), 0 `double_rule`.
  - `sage_corduroy_bot`: pangkas 9 stiker & duplikat `c_quote_slide` menjadi **0** duplikat dan maks **2** stiker (`png:wax-seal-sage`, `png:env-sage`).
  - `polaroid_memory`: pangkas `polaroid` menjadi tepat **2** slide (`c_polaroid_2` + `c_scrapbook_3` `polaroid_wide`) agar nostalgia terasa seimbang.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.11`), `?v=5.6.11` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.

## v5.6.10 (2026-12-23)
- **Batch 3 Art Direction Preset Seri Modern, Magazine, Noir & Zine (`studio/js/layout-templates.js`)**:
  - `bold_engagement_mag` (acuan **REF 15** burgundy/kinetic): pindah dari `dark` ke `velvet` agar berbeda jelas dari Noir/Vogue; urutan tegas `c_magazine_cover` → `c_wide_top_bot` → `c_edge_title_bot` → `c_asym_3_air` → `c_grid_4` → `c_diag_duo_clean` → `c_split_panel_4` → `c_bleed_split_v` B&W → `c_top1_3mini_4` → `c_matte_1`.
  - `bold_magazine_cover` (acuan **REF 16** fashion putih/hitam): pindah dari `newsprint` ke `minimal` putih bersih; `c_magazine_cover`, `c_grid_9_clean`, `c_grid_4`, `c_bleed_split_v` B&W, `c_cinema_stack_4` B&W, `c_overlap_inset_1`, dan `c_grid_12_contact`.
  - `noir_high_contrast` (acuan **REF 13** noir dramatis): hapus `film35` ganda & `wax-black-blank`, susun `c_edge_title_bot`, `c_magazine_cover` B&W, `c_scatter_5`, `c_sidebar_thumb_4` noir, `c_matte_1` (`matte` putih di latar gelap), `c_split_2h`, `c_cinema_4` B&W, `c_bleed_split_v`, `c_breather_portrait`, dan `c_edge_full` B&W.
  - `vogue_noir_editorial` (acuan **REF 13/16** monokrom high-fashion): 0 stiker clutter (`editorial_rule` maks 2 slide), `c_magazine_cover` noir, `c_letterbox_239`, `c_asym_3_air`, `c_overlap_inset_1`, `c_bleed_split_v`, `c_cinema_stack_4`, `c_top1_3mini_4`, `c_grid_9_clean`, `c_hero_1` hairline, dan `c_quote_slide`.
  - `typewriter_zine_log` (acuan **REF 14** zine krem bersih): pangkas seluruh stiker clutter (`postmark-circle` ganda, `paper-post`, `stamp-wildflower`, `date_badge` ganda, `polaroid_2`, `scrapbook_3`), diganti ritme bersih `c_edge_title_bot`, `c_breather_landscape`, `c_top_bleed_quote`, `c_sidebar_thumb_4` B&W, `c_stair_4`, `c_top1_3mini_4`, `c_grid_12_contact`, `c_scatter_5`, `c_strip_float_3`, dan `c_quote_slide`.
  - Seluruh 5 preset lolos validasi: **0** template duplikat, **0** ID invalid, **0** frame ornamen, dan **0** stiker clutter.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.10`), `?v=5.6.10` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.

## v5.6.9 (2026-12-23)
- **Batch 2 Art Direction Preset Seri Wedding & Heritage (`studio/js/layout-templates.js`)**:
  - `royal_baroque_gold` (acuan **REF 06** hitam/emas): pangkas frame ornamen dari 8 menjadi **1** `oval_gold` fokus + **1** `wax_seal`, pindah ke tema `dark` solid dengan ritme pita sinema (`c_cinema_4`), ruang bernapas (`c_asym_3_air`), `c_top1_3mini_4`, dan potret penuh tanpa tepi.
  - `baroque_rosegold` (acuan **REF 05** hijau hutan/krem): pindah dari `champagne` ke `sage` + `split_horizon` agar rose gold terasa editorial (bukan norak), dengan **2** `oval_rosegold`, **1** `wax_seal` di garis horizon `c_split_2h`, `c_grid_8_monogram`, dan `c_sidebar_thumb_4`.
  - `akad_heritage_gold` (acuan **REF 10** navy/krem segel lilin): pisahkan dari `velvet` ke `navy` + `split_horizon`, **1** `oval_gold` sampul, **1** potret `stamp` B&W, `c_diag_duo_clean`, `c_overlap_inset_1` B&W, `c_grid_6`, `c_stamp_pair_2`, `c_vstrip_center_3`, dan maks **2** `wax_seal`.
  - `champagne_signature` (acuan **REF 09** editorial hangat): ganti sampul baroque dengan full-bleed whisper signature (`c_edge_title_bot`), `c_stair_4` hairline, `c_overlap_inset_1` B&W (**1** `wax_seal`), `c_split_2v`, `c_vstrip_3`, `c_sidebar_thumb_4`, `c_vstrip_center_3`, dan penutup B&W bersih.
  - Seluruh 4 preset lolos validasi: **0** template duplikat, **0** ID invalid, **≤ 2** frame ornamen, dan **≤ 2** stiker.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.9`), `?v=5.6.9` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.

## v5.6.8 (2026-12-23)
- **Studio Layout (Batch 1 Art Direction) — Rebuild 4 Preset Seri Langsung dari Visual Asli `REF 01`, `REF 02`, `REF 03`, & `REF 12`**:
  - `editorial_white_gallery` (`REF 12`): ritme galeri *borderless* murni (`0` stiker, `0` bingkai norak) dengan kombinasi *full-bleed hero*, *breather*, *split B&W*, *2-stack horizontal*, dan penutup B&W tenang.
  - `kinfolk_alabaster` (`REF 02`): krem hangat editorial (`1` jangkar `stamp`, `0` spam stiker) dengan *detail bands*, *3-strip mengambang* di ruang kosong, *top1 + 3 mini*, dan penutup B&W.
  - `terracotta_boho` (`REF 01`): disiplin monokrom terracotta bersih (tanpa *polaroid/torn/stiker*) menggunakan garis *hairline* halus, `c_top1_3mini_4`, dan penutup B&W.
  - `velvet_editorial` (`REF 03`): sinema burgundy tajam dengan kontras tinggi, *sidebar 3 mini*, `split horizontal`, dan penutup B&W tanpa dekorasi berlebih.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.8`), `?v=5.6.8` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.6.2`).

## v5.6.7 (2026-12-23)
- **Studio Layout — Perbaikan Stiker `Gold Wax Seal`, Proporsi `c_filmstrip_3`/`c_vstrip_3`, & Desain Ulang 12 Preset Seri**:
  - `studio/js/layout-engine.js`: memperbaiki path aset **`wax_seal` (*Gold Wax Seal / Stempel Lilin Emas*)** yang hilang (`stickers/wax-seal.webp` → `stickers/wax-cream-gold.webp`).
  - `studio/js/layout-templates.js`: meredesain proporsi slot **`c_filmstrip_3`** (lebar `0.72` dengan gap vertikal rapi) dan **`c_vstrip_3`** (lebar `0.64`, tidak lagi terjepit `0.34`).
  - `studio/js/layout-templates.js`: meredesain **12 Preset Seri** yang dilaporkan norak/monoton/terlalu penuh bingkai (`batik_stamp_heritage`, `editorial_white_gallery`, `bold_engagement_mag`, `kinfolk_alabaster`, `baroque_rosegold`, `antique_love_letter`, `champagne_signature`, `swarna_heritage`, `botanical_press`, `polaroid_memory`, `akad_heritage_gold`, `terracotta_boho`) — membatasi bingkai dekoratif maksimal **2–3 slide** (mayoritas `clean`/`hairline`/`matte`), memangkas stiker berlebih menjadi maksimal **2 slide aksen**, dan meniadakan pengulangan template `c_stamp_pair_2 × 4`.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.7`), `?v=5.6.7` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.6.2`).

## v5.6.6 (2026-12-23)
- **Studio Layout — Fix Bug Selector Accordion `.r-pane` → `.rpanel` & Dukungan Dynamic `#layerPropBox`**:
  - Memperbaiki akar penyebab kenapa **9 bagian sidebar** (`Output & Print Size`, `Page Layout`, `Series Presets`, `Theme Palette & Background`, `Main Title & Subtitle`, `Editorial Font Pairing`, `Typography & Position`, `Layer Stack`, dan `Selected Layer`) tidak bisa di-*collapse*: selector sebelumnya menarget `.r-pane` (tidak ada di HTML), padahal kelas aktual di `studio/index.html` adalah **`.rpanel`**.
  - Menambahkan `wireDynamicGrp()` berbasis `MutationObserver` untuk `#layerPropBox` (**Selected Layer**) sehingga tetap bisa di-*minimize* meski isinya di-render ulang saat berganti layer.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.6`), `?v=5.6.6` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.6.2`).

## v5.6.5 (2026-12-23)
- **Studio Layout (Tahap C) — Normalisasi & Audit Total Animasi Lintas Browser**:
  - `studio/js/studio-ui.js`: membersihkan kelas animasi (`pg-anim-next`/`pg-anim-prev`/`canvas-drop-spring`) pada `animationend` di `triggerCanvasAnim()` agar lapisan GPU tidak tertahan, serta memanggil `syncAllSlidingPills()` saat `document.fonts.ready`.
  - `studio/js/studio-app.js`: memicu `syncAllSlidingPills()` otomatis saat `window.resize` (debounce 80 ms), perpindahan tab (`openRightTab`), dan saat kartu sidebar `.grp.is-collapsible` dibuka kembali agar *sliding active pill* tidak meleset atau tersangkut di `width: 0`.
  - `studio/css/studio.css`: menambahkan animasi buka lintas browser (`rAccIn`) pada konten `.r-pane .grp.is-collapsible` yang tetap menghormati `data-anim="none"` & `prefers-reduced-motion`.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.5`), `?v=5.6.5` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.6.2`).

## v5.6.4 (2026-12-23)
- **Studio Layout (Tahap B) — Accordion *Minimize* Seragam di Seluruh Sidebar (Gambar 3)**:
  - `studio/css/studio.css`: menambahkan style `.r-pane .grp.is-collapsible` dengan caret `▾`/`▸` yang selaras dengan `.r-acc`, keyboard focus outline, dan `.is-collapsed` tanpa merusak struktur DOM.
  - `studio/js/studio-app.js`: menambahkan `initSidebarAccordions()` untuk menjadikan seluruh kartu `.grp` di 5 tab sidebar (`Layout`, `Gaya`, `Teks`, `Slot`, `Layer`) serta 4 `<details class="r-acc">` bisa di-*minimize* dengan state tersimpan di `localStorage` (`SL_STUDIO_ACC_STATE`), aman terhadap klik tombol bantuan `?`.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.4`), `?v=5.6.4` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.6.2`).

## v5.6.3 (2026-12-23)
- **Studio Layout (Tahap A) — Sinkronisasi Visual Preview Sidebar vs Kanvas (Gambar 1 & 2)**:
  - `studio/css/studio.css`: menghapus override gelap `background: #1e293b !important` pada `.sp-mini.is-bw` agar kartu Preset Seri tetap memakai warna kertas tema aslinya (`thBg`, misalnya putih pada *Minimalis Margin Lebar* & *Galeri Plaster Halus*), plus menambahkan indikator `.sp-dot-bw` monokrom kecil.
  - `studio/js/layout-engine.js`: menambahkan parameter opsional `bgColor` pada `renderTemplateSvg()` sehingga backing layer overlap memakai warna kertas tema asli (`fill-opacity: 0.96`), bukan `#21242C` hitam pekat dari mode gelap UI.
  - `studio/js/studio-ui.js`: meneruskan `thBg` ke `renderTemplateSvg()` pada **Preset Seri** dan **Grid Template (`#tplGrid`)**, membungkus thumbnail template dalam `.tpl-svg-wrap` bertema aktif, serta merapikan wrapping `.tpl-lbl` agar label tidak terpotong (`1 Mengamb...`).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.3`), `?v=5.6.3` di `index.html`, `studio/index.html`, & `sortir/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.6.2`).

## v5.6.2 (2026-12-23)
- **Audit Stabilitas Tahap 3 — Sinkronisasi Dokumentasi, Knowledge Graph & Cache-Bust**:
  - `ARCHITECTURE.md`: menyelaraskan header `App Version` (`5.4.3` → `5.6.2`) dan menambahkan **6 file modul JS baru** ke tabel *File Inventory* (`js/storage-meter.js`, `studio/js/layout-templates.js`, `studio/js/bg-remover.js`, `studio/js/motion-engine.js`, `studio/js/qr-mini.js`, `studio/js/studio-app.js`).
  - `Code.gs.txt`: memperbarui `appKnowledgeGraph` dan referensi `ethicsAndMatrix` (`v5.3.14` → `v5.6.2`) dengan metrik aktual (**123 template**, **42 Preset Seri**, **92 font `.woff2`**, **SmartLogBgRemover**, **SmartLogMotion**, **Seamless Flow**). **Catatan: Apps Script wajib di-redeploy** agar cloud AI membaca `appKnowledgeGraph` terbaru.
  - Menyeragamkan seluruh query cache-bust `?v=5.6.2` di `index.html`, `studio/index.html`, dan `sortir/index.html`, serta `sw.js` (`smartlog-offline-v5.6.2`).

## v5.6.1 (2026-12-23)
- **Audit Stabilitas Tahap 2 — Perbaikan Item `[MENENGAH]` (Modifier & Cleanup Safety)**:
  - `studio/js/studio-app.js`: membungkus `JSON.parse(hist.stack[hist.idx])` di `jumpToHistory()` dengan `try/catch`, menyelaraskan *fast nudge* `Shift + Arrow` dari `3%` ke `5%` (`0.05`), serta menambahkan `Tab` / `Shift + Tab` untuk siklus fokus antar layer kanvas.
  - `studio/js/motion-engine.js`: menambahkan `cleanup()` & `try/catch` menyeluruh pada `exportWebm()` agar kanvas/stream selalu dilepas bila terjadi error di tengah perekaman.
  - `sortir/js/studio-ui.js`: menambahkan shortcut `U` (reset status ke `'auto'`) dan `Z` (alias `Space` untuk toggle Face Zoom).
  - Verifikasi ulang: `Shift + Klik` vs `Shift + Drag` slot di `studio/js/studio-canvas.js:1117` sudah aman terpisah (`!drag.moved && drag.shiftSwap`) — tidak diubah.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.1`), `?v=5.6.1` di `index.html` & `studio/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.3.13`).

## v5.6.0 (2026-12-23)
- **Audit Stabilitas Tahap 1 — Perbaikan Seluruh Item `[KRITIS]` (Zero-Crash & Anti-Stuck)**:
  - `studio/js/studio-app.js`: menambahkan `resetSpacePanState()` pada `window.blur` dan `document.visibilitychange` agar mode *pan* (`Space + Drag`) tidak pernah terkunci saat berpindah tab/jendela.
  - `studio/js/bg-remover.js`: menambahkan `URL.revokeObjectURL(url)` pada handler `img.onerror` di `removeBgFromImage()` untuk mencegah kebocoran memori Blob PNG saat hasil cutout korup.
  - `js/app-views-core.js`, `js/app-events.js`, `js/app-diag.js`: menambahkan `AbortController` timeout (`12.000 ms`) + `finally { clearTimeout(...) }` pada 3 pemanggilan `fetch()` (`sop_client_action`, `SAVE_AI_CONFIG`, dan cek `GeminiAPI` langsung).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.6.0`), `?v=5.6.0` di `index.html` & `studio/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.3.13`).

## v5.5.9 (2026-12-23)
- **Studio Layout — Cakupan 100% Template Carousel/Magazine & Integrasi 8 Font Pairing Baru di 42 Preset Seri**:
  - Memetakan seluruh **8 `FONT_PAIRINGS` baru (`v5.5.8`)** ke 8 Preset Seri yang sesuai (`sage_botanical` → `seasons_space`, `baroque_ivory_crest` → `tanpearl_bd`, `clean_gallery_print` → `soligant_space`, `tuscan_olive_archive` → `recoleta_space`, `dusty_blue_corduroy` → `bentley_bd`, `midnight_classic` → `robinson_space`, `terracotta_boho` → `makcasa_space`, `plaster_gallery` → `eternalo_bd`).
  - Memasukkan `c_bleed_split_h` ke `carouselSeq` slide tengah `bold_magazine_cover` sehingga cakupan Carousel mencapai **63/63 (100%)**.
  - Memasukkan seluruh **21 template Magazine yang belum terpakai** (`m_pano_1`..`m_letterbox_239`) ke slide tengah (`1..8`) lintas 21 Preset Seri sehingga definisi `layout-templates.js` mencapai **60/60** (`43/60` non-panoramik aktif langsung di runtime `SERIES_PRESETS`; `17` template `isPanoramic` tetap disaring otomatis oleh safeguard lipatan tengah `layout-engine.js`).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.9`), `?v=5.5.9` di `index.html` & `studio/index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.3.13`).

## v5.5.8 (2026-12-23)
- **Studio Layout — Integrasi 12 Family Font Kurasi Ramping (`19` file `.woff2`, `507,6 KB`)**:
  - Mengonversi 19 varian pilihan dari `Refrensi FONT.zip` (`1,90 MB` → `0,50 MB` `.woff2`) ke `studio/assets/fonts/` (`73` → `92` file): **Soligant**, **Tan Pearl**, **The Seasons** (Regular/Italic/Bold, DEMO), **Recoleta** (DEMO), **Bentley Floyd** (Regular/Bold), **Space Grotesk** (Regular/Medium/Bold), **BD Sans** (Regular/Bold), **Robinson** (Regular/Outline), **Makcasa**, **Eternalo**, **Antro Vectra**, dan **BD Script**.
  - Menambahkan 19 `@font-face` di `studio/css/studio.css`, 8 entri `FONT_PAIRINGS` baru, serta 14 item baru di `FONT_MIX_CATALOG` (`studio/js/layout-engine.js`).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.8`, precache `+19` file `.woff2`), `?v=5.5.8` di `studio/index.html` & `index.html`, serta `ARCHITECTURE.md`.
- **Apps Script**: Tidak ada perubahan pada `Code.gs.txt` (tetap sejak `v5.3.13`).

## v5.5.7 (2026-12-23)
- **Studio Layout — Penyempurnaan Tepi Hapus Latar AI (`Select & Mask` Ringan)**:
  - **Pilihan Model AI (`studio/js/bg-remover.js`, `studio/index.html`, `studio/js/studio-app.js`)**: menambahkan `#selCutoutModel` dengan 3 tingkat bobot (`Cepat / isnet_quint8` untuk HP, `Seimbang / isnet_fp16` default, dan `Detail Maksimal / isnet` untuk desktop).
  - **Haluskan Tepi (*Feather*) & Kikis Halo (*Edge Choke*)**: menambahkan slider `#rngCutoutFeather` (`0–4 px`, blur lembut pada *alpha mask*) dan `#rngCutoutChoke` (`0–4`, `refineAlphaData()` untuk mengikis *halo putih* tipis di pinggir bahu/rambut) sebelum komposit `source-in` resolusi penuh.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.7`) dan `?v=5.5.7` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.5.6 (2026-12-23)
- **Studio Layout — Modul Hapus Latar AI On-Demand (`Latar 3D & Teks di Belakang Subjek`)**:
  - **Modul Baru (`studio/js/bg-remover.js` — `window.SmartLogBgRemover`)**:
    - *Zero ZIP bloat*: lazy-load model `@imgly/background-removal@1.5.5` hanya saat tombol **Hapus Latar Slot Aktif (AI)** diklik (otomatis di-cache oleh browser setelah 1× online sehingga bisa dipakai offline).
    - *Non-destructive & resolusi penuh*: mengomposisikan *alpha mask* langsung di atas resolusi asli foto (`naturalWidth × naturalHeight`) ke PNG transparan tanpa menimpa file foto asli.
    - *Fallback offline instan*: menyediakan `importCutoutFile(file)` untuk impor PNG/WebP transparan secara langsung.
  - **Panel & Otomasi 3-Layer (`studio/index.html`, `studio/js/studio-app.js`)**: menambahkan `#cutoutAiBox` di bawah **Seamless Flow** (mode Carousel) dengan indikator status kesiapan WASM/cache, progres `%` langsung, tombol **Hapus Latar Slot Aktif (AI)**, **Impor Cutout PNG Transparan**, serta opsi **Otomatis sisipkan teks besar di belakang subjek** yang langsung menyusun urutan Z-Order (`Slot Foto Latar` < `Teks Besar` < `Cutout Subjek PNG` dengan bayangan lembut).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.6`, tambah `./studio/js/bg-remover.js` ke `CORE_ASSETS`) dan `?v=5.5.6` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.5.5 (2026-12-23)
- **Studio Layout — Ekspansi Audit `REF 11`–`REF 20` (6 Template Carousel Baru, Filter `7–12` & 3 Preset Seri Signature)**:
  - **6 Template Carousel Baru (`studio/js/layout-templates.js`)**: total template Carousel naik dari **57 → 63**:
    - `c_stamp_pair_2` (2 slot prangko atas–bawah + ruang teks tengah, ref `REF 11`).
    - `c_strip_float_3` (3 slot strip horizontal mengambang dengan whitespace lega, ref `REF 18 S15` / `REF 20 S9`).
    - `c_sidebar_thumb_4` (1 hero besar kiri + 3 thumbnail vertikal kanan atas, ref `REF 13 S4`).
    - `c_scatter_5` (5 slot galeri melayang asimetris, ref `REF 13 S3` / `REF 18 S2`).
    - `c_grid_8_monogram` (8 slot `3×3` dengan sel tengah kosong untuk monogram/judul, ref `REF 20 S4/S12`).
    - `c_grid_12_contact` (12 slot *contact sheet* `3×4` rekap acara, ref `REF 14 S8` / `REF 18 S5`).
  - **Filter Carousel Akurat (`studio/js/studio-ui.js`)**: label filter **`7–9`** diperbarui menjadi **`7–12`** (`5` template).
  - **3 Preset Seri Signature Baru (`studio/js/layout-templates.js`)**: total Preset Seri naik dari **39 → 42** — **Batik Stamp Heritage** (`wedding`), **Editorial White Gallery** (`editorial`), dan **Bold Engagement Magazine** (`wedding`), seluruhnya patuh protokol desainer (cover 1 foto, penutup tenang, maks. 3 bingkai, 1 filter warna, `eventCat` terpasang).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.5`) dan `?v=5.5.5` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.5.4 (2026-12-23)
- **Studio Layout — Tahap 3: Standarisasi 39 Preset Seri & Badge Kategori Acara**:
  - **Protokol Desainer Profesional (`studio/js/layout-templates.js`)**:
    - **Cover Slide 1**: 2 preset (`linen_natural_boho`, `washi_torn_journal`) diubah dari `c_scrapbook_3` menjadi hero 1 foto (`c_cover_stamp`/`c_hero_1`) — **0 preset** lagi memakai cover ramai.
    - **Penutup Slide 10**: 5 preset (`sage_corduroy_bot`, `linen_natural_boho`, `noir_high_contrast`, `vogue_noir_editorial`, `kodachrome_cinema`) diperbarui ke slide penutup tenang bertipografi (`c_quote_slide`/`c_matte_1`).
    - **Konsistensi Color Grading**: menyeragamkan filter warna pada `postcard_wax_vintage` (0 preset mencampur 2+ filter warna).
    - **Disiplin Gaya Bingkai**: merapikan seluruh preset yang sebelumnya memakai 4–8 bingkai menjadi **maksimal 3 gaya bingkai dominan** per seri (bingkai Slide 1 selalu dipertahankan).
  - **Badge Kategori Acara (`studio/js/studio-ui.js`, `studio/css/studio.css`)**: menambahkan metadata `eventCat` dan badge visual (**Wedding / Wisuda / Event / Editorial**) di setiap kartu Preset Seri agar pengguna lebih cepat memilih preset sesuai jenis acara.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.4`) dan `?v=5.5.4` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.5.3 (2026-12-23)
- **Studio Layout — Tahap 2: 7 Template Carousel Baru Berbasis Referensi (`REF 01`–`REF 10`) & Filter `4–6 | 7–9`**:
  - **7 Template Baru (`studio/js/layout-templates.js`)**: total template Carousel meningkat dari **50 → 57**:
    - `c_book_card_2` (2 slot — kartu editorial dua panel berdampingan, ref `REF 07 S2` / `REF 09 S3` / `REF 10 S3`).
    - `c_vstrip_center_3` (3 slot — 3 strip vertikal tengah dengan whitespace lega, ref `REF 09 S8`).
    - `c_split_panel_4` (4 slot — 1 foto besar kiri + 3 panel tumpuk kanan, ref `REF 03 S6`).
    - `c_stair_4` (4 slot — tangga asimetris editorial, ref `REF 09 S2`).
    - `c_cinema_stack_4` (4 slot — 4 strip horizontal sinematik penuh tanpa celah, ref `REF 04 S4`).
    - `c_top1_3mini_4` (4 slot — 1 foto lanskap atas + 3 mini kotak rata tengah bawah, ref `REF 01 S5`).
    - `c_grid_7_checker` (7 slot — mengisi celah 7-slot Carousel dengan grid `3×3` + 2 sel ruang teks bersih, ref `REF 06 S11` / `REF 08 S4`).
  - **Filter Carousel Baru (`studio/js/studio-ui.js`)**: dipisahkan menjadi **`Semua | 1 | 2 | 3 | 4–6 | 7–9`** (total kategori 4–6 = 13 template, 7–9 = 3 template).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.3`) dan `?v=5.5.3` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.5.2 (2026-12-23)
- **Studio Layout — Tahap 1 Perbaikan Pratinjau Sidebar Preset Seri & Page Layout**:
  - **Konsolidasi CSS `.sp-strip` & `.sp-mini` (`studio/css/studio.css`)**: menghapus duplikasi definisi lama dan menambahkan mode `.is-spread` (`aspect-ratio: 16/10`, grid 3 kolom) agar pratinjau 10 spread **Magazine** di sidebar tidak lagi gepeng di kotak portrait `4:5`.
  - **Akurasi Tema & B&W di Preset Seri (`studio/js/studio-ui.js`)**: memperbaiki `_magThemeMap` agar seluruh preset gelap (`velvet`, `navy`, `espresso`, `dark`, `terracotta`) tetap menampilkan warna aslinya pada sidebar Magazine, serta menjaga warna latar & tinta tema pada mini slide B&W.
  - **Peningkatan `renderTemplateSvg()` (`studio/js/layout-engine.js`)**: menambahkan `preserveAspectRatio="xMidYMid meet"`, *stroke inset* (`0.9px`) agar garis template *full-bleed* (`c_bleed_trio`, `c_bleed_grid_4`, `c_bleed_grid_6`) tidak terpotong setengah oleh `viewBox`, lapisan *backing* solid tipis pada slot *overlap* (`c_edge_pip`, `c_overlap_inset_1`, `c_scrapbook_3`, dll.) agar layer atas terbaca jelas, serta radius lengkung untuk template `arch`/`oval`.
  - **Koreksi Label Filter Carousel (`studio/js/studio-ui.js`)**: mengubah label tombol filter **`4–6`** menjadi **`4–9`** sesuai isi aktual (mencakup `c_grid_8_clean` dan `c_grid_9_clean`).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.2`) dan `?v=5.5.2` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.5.1 (2026-12-23)
- **Studio Layout — Paket Perbaikan Mobile Lengkap (Hasil 2 Putaran Audit)**:
  - **CSS Responsif & Label `Guides`/`Safe-Zone` (`studio/css/studio.css`)**: menghapus konflik `flex-wrap: wrap !important` pada `.stage-tools` di `≤767px`, menambahkan *edge fade cue* pada baris scroll horizontal (`.bar-r`, `.stage-top`), mempertahankan label `Guides` & `Safe-Zone` ringkas (`10px`) di `≤480px` agar tidak menjadi checkbox kosong, memperbesar tap target mobile (`38px` untuk tombol toolbar/filter & `28px` untuk palet warna), serta menambahkan tata letak ringkas *landscape* HP (`max-height: 520px`).
  - **Anti Auto-Zoom iOS Safari**: mengatur `font-size: 16px !important` pada `input`, `select`, dan `textarea` di `@media (max-width: 767px)`.
  - **Bottom-Sheet Aman untuk Semua Modal Mobile**: memperluas gaya *bottom sheet* (`max-height: 90dvh; overflow-y: auto; safe-area-inset-bottom`) ke seluruh `.grid-ov.open .modal-card`.
  - **Undo/Redo Mudah Dijangkau & Sliding Pill Mobile (`studio/js/studio-ui.js`, `studio/js/studio-app.js`)**: menyematkan `#btnUndo` & `#btnRedo` di urutan paling kiri pada baris tombol mobile, serta menambahkan animasi *sliding pill* ke `.mob-tabs` (`Kanvas | Foto | Desain`) dan `.scope-seg`.
  - **Pinch-to-Zoom Dua Jari (`studio/js/studio-canvas.js`)**: menambahkan gestur cubit dua jari untuk zoom kanvas (`0.4×–3.0×`) sambil otomatis membatalkan drag objek satu jari yang tidak sengaja.
  - **Indikator Kompatibilitas WebM (`studio/index.html`, `studio/js/studio-app.js`)**: menampilkan catatan inline ramah `#motionCompatNote` di bawah tombol ekspor video ketika `SmartLogMotion.isExportSupported()` bernilai `false` (mis. Safari iOS).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.1`) dan `?v=5.5.1` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.5.0 (2026-12-23)
- **Animasi Sliding Pill Universal & Audit Responsif Toolbar Studio**:
  - **Sliding Active Pill (`studio/css/studio.css`, `studio/js/studio-ui.js`)**: menambahkan helper reusable `syncSlidingPill()` + CSS `.sl-pill-host` / `.sl-pill` (GPU `transform`/`width`, `260ms cubic-bezier(0.22,1,0.36,1)`, hormati `data-anim="none"` dan `prefers-reduced-motion`). Diterapkan ke filter layout **`Semua | 1 | 2 | 3 | 4–6`** (`#tplFilterBar`, mempertahankan elemen pill tanpa re-render agar benar-benar meluncur mulus), filter foto (**`#trayFilterBar`**), perataan teks (**`#txtAlignSeg`**), dan tab panel kanan (**`.rtabs`: Layout | Gaya | Teks | Slot | Layer**).
  - **Fix Duplikasi Toolbar & Menu `⋯` (`studio/css/studio.css`, `studio/js/studio-app.js`)**: memperbaiki bug spesifisitas CSS di mana `.btn.icon-only` (`display:inline-flex`) menimpa `.tb-more-btn` (`display:none`) sehingga menu `⋯` ikut tampil di desktop berdampingan dengan 6 tombol yang sama (`Geser Kiri`, `Geser Kanan`, `Tukar Slot`, `Pratinjau Strip`, `Presentasi`, `Duplikat Halaman`). Kini `⋯` murni tersembunyi di desktop (`>=1024px`) dan hanya aktif di tablet/mobile (`<=1023px`), lengkap dengan penutupan via `Escape`/resize, `z-index: 60` di atas contextual bar, `flex-shrink:0`, serta scroll horizontal rapi tanpa terpotong di laptop sempit (`1024–1360px`).
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.5.0`) dan `?v=5.5.0` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.4.9 (2026-12-23)
- **Studio Layout — Kontinuitas Visual (Seamless Flow) Carousel**:
  - **Panduan Garis Sambung Antar-Slide (`studio/js/studio-canvas.js`)**: menambahkan overlay SVG `showSeamlessFlow` khusus mode Carousel (garis tepi sambung kiri/kanan `← Slide N` / `Slide N+2 →`, dua garis horizon kontinuitas atas & footer/swipe, serta badge peran slide **COVER / ISI / PENUTUP**).
  - **Preset Pasangan Elemen (`studio/index.html`, `studio/js/studio-app.js`)**: menambahkan panel lipat `#seamlessFlowBox` di bawah Animasi Gerak dengan 3 preset narasi (**Editorial Ribbon**, **Story Arc**, **Minimal Folio**), tombol **Terapkan Semua Slide** (otomatis mengisi footer konsisten & elemen jembatan bertanda `_seamlessTag` tanpa duplikasi, lengkap dengan Undo/Redo + auto-save), dan tombol **Hapus**.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.4.9`) dan `?v=5.4.9` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.4.8 (2026-12-23)
- **Studio Layout — Animasi Gerak Slide Carousel & Ekspor Video WebM Offline**:
  - **Engine Animasi (`studio/js/motion-engine.js`)**: menambahkan `window.SmartLogMotion` dengan 7 gaya animasi (`none`, `fade`, `rise`, `zoom`, `pop`, `slide`, `breathe`), pratinjau langsung via `requestAnimationFrame` (`previewOnCanvas` / `stopPreview`), dan perekaman video `.webm` sisi klien 100% offline via `captureStream(30)` + `MediaRecorder` (`vp9`/`vp8`).
  - **Panel Kontrol Animasi (`studio/index.html`, `studio/js/studio-app.js`)**: menambahkan panel lipat `#motionPanelBox` di bawah Magic Resize (mode Carousel) berisi pemilih gaya per-slide (`pg.motionStyle`), durasi (`3 / 4 / 5 detik`), tombol **Terapkan Semua** (Undo/Redo + auto-save), **Putar Preview**, dan **Unduh .webm** dengan indikator progres `%` serta pesan fallback ramah bila browser tidak mendukung `captureStream`/`MediaRecorder`.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.4.8`, tambah `./studio/js/motion-engine.js` ke `CORE_ASSETS`) dan `?v=5.4.8` di `studio/index.html` serta `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.4.7 (2026-12-23)
- **Studio Layout — Magic Resize & Out-of-Canvas Editing Visual Ghosting**:
  - **Magic Resize (`studio/index.html`, `studio/js/studio-app.js`)**: menambahkan tombol rasio cepat **Feed 4:5**, **Square 1:1**, dan **Story 9:16** tepat di bawah pemilih Ukuran Output (mode Carousel). Saat diklik, seluruh halaman otomatis di-reflow proporsional (posisi & tinggi slot + offset vertikal teks/stiker dengan batas aman *Safe-Zone* untuk `9:16`) lengkap dengan Undo/Redo dan auto-save.
  - **Out-of-Canvas Visual Ghosting (`studio/js/studio-canvas.js`)**: menambahkan SVG mask redup otomatis untuk bagian objek terpilih yang keluar melewati batas trim/bleed kanvas, label indikator *Di luar kanvas (terpotong)*, serta outline dashed samar untuk objek non-terpilih yang menjorok keluar agar penyusunan panoramic carousel & bleed presisi.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.4.7`) dan `?v=5.4.7` di `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.4.6 (2026-12-23)
- **Studio Layout Tahap Cepat — Transform Terpadu, Drop Shadow, Rasio Cepat & Ekspor Transparan/Kompresi**:
  - **Unified Transform Panel (`studio/js/studio-ui.js`, `studio/js/studio-app.js`, `studio/js/layout-engine.js`)**: menambahkan slider **Rotasi (`-180°` s.d. `+180°`)** dengan tombol cepat `-90° / 0° / +90°` (`slot`, `sticker`, `xtext`, `xsticker`), preset **Bayangan / Drop Shadow** (`Mati / Lembut / Tegas`) di semua layer, serta tombol **Rasio Potong Cepat** (`4:5`, `1:1`, `3:2`, `16:9`) untuk slot foto — langsung terintegrasi di panel Transform & Z-Order yang sudah ada (`#layerList` drag reorder, lock/hide, opacity, flip H/V, align).
  - **Ekspor Kompresi & PNG Transparan (`studio/index.html`, `studio/js/studio-io.js`, `studio/js/layout-engine.js`)**: menambahkan slider **Kualitas Kompresi (`40–100%`)** untuk ekspor `JPG`, `WEBP`, & `ZIP`, serta opsi **Latar Belakang Transparan** (`#chkModalTransparentBg`, `opts.transparentBg`) khusus `PNG`.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.4.6`) dan `?v=5.4.6` di `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.4.5 (2026-12-23)
- **Self-Check Menyeluruh & Scorecard Kesehatan (lanjutan v5.4.4)**:
  - Menambahkan pemeriksaan baru di `js/app-diag.js`: status kuota browser & IndexedDB via `SmartLogStorageMeter` (`SmartLogSortirDB` & `SmartLogStudioDB`), validitas JSON `Brand Kit` (`smartlog.studio.brandkit.v1`), verifikasi cache offline 5 aset modular kritis (`storage-meter.js`, `layout-templates.js`, `layout-engine.js`, `qr-mini.js`, `studio-app.js`), serta deteksi dukungan ekspor `WEBP`, `OffscreenCanvas`, `EyeDropper`, dan `BroadcastChannel`.
  - Memperluas **Auto-Heal** dengan `repair_brandkit`, `prune_studio_db`, dan `prune_sortir_db`, plus label tombol Auto-Fix yang spesifik sesuai masalah.
  - Menambahkan **Scorecard Kesehatan** (`0–100%`, bar progres `scaleX`, ringkasan `OK · Warn · Critical`, dan waktu pemeriksaan terakhir), angka jumlah pada setiap pill filter, animasi staggered hasil (`diagFadeIn`) yang menghormati `data-anim="none"` & `prefers-reduced-motion`, serta laporan Markdown `copyDiagReport()` yang kini menyertakan skor kesehatan & snapshot IndexedDB/SW/Brand Kit.
  - Sinkronisasi `sw.js` (`smartlog-offline-v5.4.5`) dan `?v=5.4.5` di `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.4.4 (2026-12-23)
- **Pembersihan Cache & SmartLogStorageMeter 100% Fungsional**:
  - Menambahkan modul `js/storage-meter.js` (`window.SmartLogStorageMeter`) yang sebelumnya hilang sehingga panel `#idbQuotaBox` di Pengaturan → Data & Backup kini aktif menampilkan estimasi kuota browser, jumlah cache & aset Service Worker, ukuran `localStorage`, serta statistik aktual `SmartLogSortirDB` dan `SmartLogStudioDB`.
  - Mengimplementasikan `pruneSortirSessions()` dan `pruneStudioDrafts()` lengkap dengan deteksi & pembersihan *orphaned media blobs* serta `repairCorruptBrandKit()` untuk memperbaiki JSON `smartlog.studio.brandkit.v1` yang korup tanpa menyentuh data proyek.
  - Meningkatkan UX pembersihan cache (`clearSwCachesOnly` & `forceClearCacheReload`): spinner halus pada tombol dengan laporan jumlah cache & aset terhapus, dialog konfirmasi jelas sebelum muat ulang penuh, dan overlay progres animasi halus (`scaleX` + checkmark selesai) yang otomatis mengikuti `data-anim="none"` & `prefers-reduced-motion`.
  - Menambahkan `./js/storage-meter.js` ke precache `sw.js` (`smartlog-offline-v5.4.4`) dan menyinkronkan `?v=5.4.4` di `index.html`.
- `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah sejak `v5.3.13`).

## v5.4.3 — 2026-12-23 (Hardening Konflik Ekspor, Validasi Brand Kit & UX Modal QR)
- **Kunci Perpindahan Mode Saat Ekspor (`studio/js/studio-io.js`, `studio/js/studio-app.js`)**: Mengekspor `isExporting()` dari `ioApi` dan memblokir `setMode()` dengan notifikasi toast bila pengguna mencoba berpindah Carousel ↔ Magazine saat render PDF/ZIP/JPG masih berjalan.
- **Validasi Brand Kit (`studio/js/studio-app.js`)**: `#btnApplyBrandKit` kini memvalidasi `textureId` terhadap `E.TEXTURES` dan `frameId` terhadap `E.FRAMES` agar file `.json` impor lama/rusak tidak meninggalkan state tekstur/bingkai kosong.
- **UX Modal `#qrModal` (`studio/js/studio-app.js`)**: Menambahkan penutupan modal dengan tombol **`Esc`** dan klik area *backdrop* (`e.target === modal`).
- **Sinkronisasi Versi**: Diperbarui ke **`5.4.3`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.4.3`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah**.

## v5.4.2 — 2026-12-23 (Sinkronisasi Label Draf Maks. 20 & i18n EN Spine/Caption)
- **Sinkronisasi Batas Draf (`studio/index.html`, `studio/js/studio-app.js`)**: Memperbarui teks modal `#draftModalTitle` dan *tooltip* `#btnDrafts` dari `Maks. 8` / `up to 8` menjadi **`Maks. 20`** / **`up to 20`** sesuai kapasitas aktual `MAX_DRAFTS = 20` di `studio/js/studio-db.js`.
- **Terjemahan EN/ID Opsi Kalkulator Spine & Caption Generator (`studio/js/studio-app.js`)**: Menambahkan sinkronisasi label `<option>` berdasarkan `opt.value` untuk `#selSpinePaper` dan `#selCaptionTone` saat pengguna mengganti bahasa ID/EN.
- **Sinkronisasi Versi**: Diperbarui ke **`5.4.2`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.4.2`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah**.

## v5.4.1 — 2026-12-23 (Penyempurnaan 100% Fungsional Studio Layout Tahap 1–3)
- **Pre-flight Seluruh Wajah Grup (`studio/js/layout-engine.js`)**: `face_gutter` kini memindai seluruh wajah pada `photo.faceBoxes` (dengan *fallback* ke `primaryFaceBox`), sehingga wajah sekunder pada foto grup yang jatuh di lipatan tengah Magazine ikut tertandai (mis. `Slot 1 (wajah #2)`).
- **Kalkulator Spine Custom (`studio/index.html`, `studio/js/studio-io.js`)**: Menambahkan mode `custom` (`#inpSpineCustomMm` & `#inpSpineCustomBoard`) agar ketebalan kertas per lembar dan board cover dapat disesuaikan persis dengan spesifikasi lab cetak.
- **Alt-Text Otomatis di Caption Generator (`studio/js/studio-io.js`)**: `buildCarouselCaption()` kini menyertakan baris `Alt-Text` siap tempel untuk aksesibilitas Instagram di bawah hashtag.
- **Brand Kit Portabel Lintas Perangkat (`studio/js/studio-io.js`)**: Ekspor/impor proyek `.json` kini otomatis menyertakan dan memulihkan `brandKit` (`smartlog.studio.brandkit.v1`) tanpa perlu perubahan backend.
- **Sinkronisasi Versi**: Diperbarui ke **`5.4.1`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.4.1`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah**.

## v5.4.0 — 2026-12-23 (Studio Layout Peningkatan Tahap 3: Caption Generator & Brand Kit Studio)
- **Generator Caption & Hashtag Carousel (`studio/index.html`, `studio/js/studio-io.js`)**: Panel lipat `#captionGenBox` pada modal ekspor mode **Carousel** yang otomatis menyusun draf caption, urutan slide, dan hashtag berdasarkan judul, subjudul, lokasi, `momentType`, serta `brandTitle` dengan 3 gaya (*Editorial Hangat*, *Singkat & Elegan*, *Promo / Booking CTA*) dan tombol salin 1-klik (`#btnCopyCaption`).
- **Brand Kit Studio Terpusat (`studio/index.html`, `studio/js/studio-app.js`)**: Tombol **Simpan Brand Kit** (`#btnSaveBrandKit`) dan **Pakai Brand Kit** (`#btnApplyBrandKit`) yang menyimpan paket identitas studio (`themeId`, `textureId`, `frameId`, `fontId`, `fontMix`, `brandTitle`) di `localStorage` (`smartlog.studio.brandkit.v1`) dan menerapkannya kembali dalam 1 klik dengan dukungan Undo/Redo serta auto-save.
- **Rollover Versi (`Z > 20 → Y+1, Z=0`)**: Diperbarui dari **`5.3.20`** ke **`5.4.0`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.4.0`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah**.

## v5.3.20 — 2026-12-23 (Studio Layout Peningkatan Tahap 2: Kalkulator Spine & Pre-flight Wajah/Judul)
- **Kalkulator Ketebalan Punggung Cover / Spine Width (`studio/index.html`, `studio/js/studio-io.js`)**: Menambahkan panel lipat `#spineCalcBox` di modal ekspor mode **Magazine** dengan 4 preset kertas/jilid (*Art Paper 150gsm*, *Matte 190gsm*, *Ivory 230gsm*, *Hardcover Lay-Flat*), sinkronisasi otomatis jumlah halaman (`pages × 2`), serta keluaran lebar *spine* (`mm`/`cm`) dan ukuran bentang cover total termasuk *bleed*.
- **Perluasan Pre-flight Cetak Magazine (`studio/js/layout-engine.js`, `studio/js/studio-io.js`)**: `runPreFlight()` kini juga mendeteksi **judul utama** (`title_gutter`) yang berada tepat di lipatan tengah serta **wajah utama** (`face_gutter` dari `primaryFaceBox`) yang terpotong lipatan *spine*. Klik *chip* langsung membuka tab yang sesuai (`text` untuk judul utama, `layer` untuk teks tambahan, `slot` untuk foto wajah).
- **Sinkronisasi Versi**: Diperbarui ke **`5.3.20`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.3.20`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah**.

## v5.3.19 — 2026-12-23 (Studio Layout Peningkatan Tahap 1: Safe-Zone Carousel & Fix Label Ekspor)
- **Overlay Safe-Zone Instagram / TikTok (`studio/index.html`, `studio/js/studio-canvas.js`, `studio/js/studio-app.js`)**: Menambahkan toggle `#chkSafeZone` (**Safe-Zone**) khusus mode **Carousel** yang menampilkan overlay SVG non-destruktif (tidak ikut terekspor) untuk area *Header*, *Caption / Dots / CTA* bawah, dan kolom *Ikon* kanan. Dapat diaktifkan terpisah dari `Guides`.
- **Perbaikan Label Dropdown `#expModalFormat` (`studio/js/studio-app.js`)**: Memperbaiki bug i18n yang menimpa label opsi `png` dan `webp` karena memakai indeks array (`options[0..2]`). Kini dicocokkan berdasarkan `opt.value` (`jpg`, `png`, `webp`, `zip`, `pdf`, `psd`).
- **Sinkronisasi Versi**: Diperbarui ke **`5.3.19`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.3.19`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah**.

## v5.3.18 — 2026-12-23 (Audit Runtime Studio Layout: 3 Perbaikan UX/Offline)
- **Pre-flight `gutter` Jump Fix (`studio/js/studio-io.js`)**: Memperbaiki klik *chip* peringatan teks dekat lipatan (`xtext:...`) agar membuka tab **`'layer'`** (tempat editor `#xtText` berada), bukan tab `'text'` (yang khusus judul/kutipan utama).
- **QR Code 100% Offline (`studio/js/studio-app.js`)**: Mengganti `fetch(out.dataUrl)` dengan konversi langsung `atob()` + `Uint8Array` → `Blob` agar pembuatan stiker QR bebas ketergantungan CSP/fetch di semua browser & konteks offline.
- **Ekstensi Ekspor Sesuai MIME (`studio/js/studio-io.js`)**: Menambahkan `resolveExt(blob, fmt)` pada ekspor JPG/PNG/WEBP sehingga bila browser lama diam-diam melakukan fallback dari `image/webp` ke `image/png`, ekstensi file yang diunduh otomatis mengikuti MIME aslinya.
- **Sinkronisasi Versi**: Diperbarui ke **`5.3.18`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.3.18`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah**.

## v5.3.17 — 2026-12-23 (Studio Layout Tahap 3: Modularisasi Inline JS & Data Template)
- **Modularisasi `studio/index.html` → `studio/js/studio-app.js`**: Memisahkan blok inline `<script>` utama (`4,317` baris) ke file eksternal `studio/js/studio-app.js` tanpa mengubah urutan eksekusi maupun logika bisnis. Ukuran `studio/index.html` turun drastis dari `5,140` baris menjadi **`~823` baris (`-84%`)**, sementara penjaga akses keamanan (`27` baris) di `<head>` tetap inline agar berjalan sebelum skrip eksternal dimuat.
- **Pemisahan Data Template `studio/js/layout-engine.js` → `studio/js/layout-templates.js`**: Memisahkan konstanta statis `TEMPLATES` dan `SERIES_PRESETS` (`5,505` baris) ke `studio/js/layout-templates.js` (`window.SmartLogStudioTemplates`), sehingga `studio/js/layout-engine.js` menyusut dari `8,926` baris menjadi **`~3,425` baris (`-61.6%`)**.
- **Sinkronisasi Offline & Versi**: Menambahkan `./studio/js/layout-templates.js` dan `./studio/js/studio-app.js` ke daftar precache `sw.js` (`smartlog-offline-v5.3.17`) dan menyinkronkan versi **`5.3.17`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah** (tidak perlu redeploy Apps Script untuk rilis ini).

## v5.3.16 — 2026-12-23 (Studio Layout Tahap 2: Auto-Fill Orientasi & QR Code Offline)
- **Auto-Fill Orientasi Cerdas (`studio/index.html`)**: Memperbarui tombol **Isi Slot Kosong** (`#btnFillEmptySlots`) agar mencocokkan orientasi foto (**portrait → portrait**, **landscape → landscape**) serta rasio aspek & bonus deteksi wajah ke slot kosong, lengkap dengan notifikasi jumlah slot yang cocok orientasi dan entri Undo/Redo.
- **QR Code Dinamis Offline (`studio/js/qr-mini.js`, `studio/index.html`)**: Menambahkan generator QR Code murni client-side tanpa CDN (mode Byte, EC Level L, Versi 1–10, hingga ~271 byte) lengkap dengan modal `#qrModal` (tombol **+ QR Code** di panel *Ornamen & Stiker*), konversi otomatis nomor WA (`08...` → `https://wa.me/628...`), label bawah opsional, pilihan warna, pratinjau langsung, dan penempatan default ke **halaman terakhir (closing slide)** sebagai `extraSticker` yang bisa digeser, diubah ukuran, dirotasi, disimpan di IndexedDB, serta ikut terekspor ke JPG/PNG/WEBP/ZIP/PDF/PSD.
- **Sinkronisasi Offline & Versi**: Menambahkan `./studio/js/qr-mini.js` ke daftar precache `sw.js` (`smartlog-offline-v5.3.16`) dan menyinkronkan versi **`5.3.16`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah** (tidak perlu redeploy Apps Script untuk rilis ini).

## v5.3.15 — 2026-12-22 (Studio Layout Tahap 1: Pre-flight, Crop Marks & PNG/WEBP)
- **Pre-flight Print Checker (`studio/js/layout-engine.js`, `studio/js/studio-io.js`)**: Diperluas untuk memisahkan tingkat keparahan resolusi (`<150 DPI` **Kritis**, `150–250 DPI` **Peringatan** untuk Magazine; setara rasio untuk Carousel), mendeteksi slot kosong, serta mendeteksi teks tambahan (`extraTexts`) yang terlalu dekat atau melintasi garis lipatan tengah (*gutter*) pada mode Magazine. Klik chip langsung melompat ke halaman & layer yang bermasalah. Jika 0 masalah, tampil indikator hijau **Pre-flight Cetak OK**.
- **Tanda Potong / Crop Marks (`studio/index.html`, `studio/js/studio-io.js`)**: Menambahkan opsi `#chkModalCropMarks` (aktif pada mode Magazine bila `bleedMm > 0`) yang menggambar garis *trim/crop marks* hitam-putih tipis di 4 sudut plus *tick* tengah (*spine/fold*) murni di area *bleed* pada ekspor JPG/PNG/WEBP/ZIP/PDF. Properti `cropMarks` ikut tersimpan di auto-save, draf, dan ekspor/impor JSON.
- **Ekspor PNG & WEBP (`studio/index.html`, `studio/js/studio-io.js`)**: Menambahkan format **PNG (Lossless)** dan **WEBP (Ringan & Tajam)** pada `#expModalFormat` lengkap dengan dukungan *split-spread* (L/R) dan pembersihan memori kanvas (`canvas.width = 0; canvas.height = 0`) di blok `finally`.
- **Sinkronisasi Versi**: Diperbarui ke **`5.3.15`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.3.15`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. **`Code.gs.txt` tidak berubah** (tidak perlu redeploy Apps Script untuk rilis ini).

## v5.3.14 — 2026-12-22 (Hotfix Kritis: ReferenceError PIN_LOCK_UNTIL)
- **Bug Fix (`js/app-views-tools.js`)**: Memperbaiki `Uncaught ReferenceError: PIN_LOCK_UNTIL is not defined` (beserta `PIN_LOCK_TMR` dan `PIN_FAILS` yang belum memakai prefiks `ctx.`) di `syncPinLockUi()` dan `showPinModal()`.
- **Sinkronisasi Versi**: Diperbarui ke **`5.3.14`** di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.3.14`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. (Perubahan `Code.gs.txt` hanya label versi di `appKnowledgeGraph`.)

## v5.3.13 — 2026-12-22 (Universal Extreme Deep-Audit v2 Fixes)
- **Backend Revisi SOP (`Code.gs.txt` & `js/app-events.js` `copyGasCode`)**: `submit_revision` kini membaca batas `state.cfg.maxRevision` (`0–20`, fallback `2`) dan menaikkan `jumlah_revisi` secara inkremental (sinkron dengan frontend `v5.3.10`). Referensi versi `appKnowledgeGraph` diperbarui ke `v5.3.13`. **Perlu redeploy Apps Script versi baru.**
- **Halt Boot Terkunci (`/sortir/` & `/studio/`)**: `sortir/js/studio-ui.js` dan `studio/js/studio-io.js` kini menghentikan eksekusi bila `window.__SL_ACCESS_DENIED` aktif (mencegah `TypeError` background & akses data lokal saat mode Client).
- **Lifecycle `BroadcastChannel` (`js/app-sync.js`, `studio/js/studio-io.js`)**: Menutup `SL_BUS` dan `studioBus` pada event `pagehide` untuk menjaga kompatibilitas *bfcache* dan mencegah kebocoran listener.
- **Pelepasan Memori Canvas (`sortir/js/raw-extractor.js`)**: `<canvas>` fallback kini mengosongkan `canvas.width = 0; canvas.height = 0;` di blok `finally` setelah `toBlob()`.
- **Sinkronisasi Dokumentasi & Versi**: `ARCHITECTURE.md` diperbarui (`sw.js` `312` baris / `~14.1 KB`, hapus referensi lama `smartlog-offline-v2.9.12`); seluruh `?v=5.3.13`, `sw.js` (`smartlog-offline-v5.3.13`), dan `CHANGELOG.md` disinkronkan.

## v5.3.12 — 2026-12-22 (Security & URL Access Control Deep-Audit)
- **Strict GAS URL Whitelist (`index.html`, `js/app-sync.js`, `js/app-views-tools.js`, `js/app-events.js`)**: Menambahkan `Validate.gasUrl()` dengan pola eksak `^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$` dan mengganti seluruh validasi endpoint GAS dari `Validate.url()` untuk menutup celah Open Endpoint / Phishing Backend Injection.
- **Blokir Total `?tok=` & Pembersihan URL (`index.html`, `js/app-events.js`)**: Parameter `?tok=` dari URL tidak pernah dibaca atau disimpan ke `S.cfg.appToken`; `copyPairUrl` kini bebas `&tok=`; parameter sensitif (`tok`, `gas`, `key`, `role`) dihapus otomatis dari address bar via `history.replaceState` sambil menjaga `ACTIVE_PID`/`ACTIVE_KEY` hanya di memori sesi.
- **Anti-Privilege Escalation & Client Route/Action Firewall (`index.html`, `js/app-views-tools.js`, `js/app-events.js`)**: `?role=owner` ditolak tanpa sesi Owner sah; `sessionStorage.sl_last_view` dihapus saat masuk mode Client & tidak ditulis saat mode Client; `render()` dan `go()` menerapkan whitelist rute Client (`home`, `catalog`, `sched`, `inv` [hanya bila `?pid=` valid], `ai`, `help`); `OWNER_ONLY_ACTIONS` memblokir seluruh aksi sensitif Owner (`delJob`, `saveActual`, `sync_push`, `quickSync`, `goSortirSmooth`, `goStudioSmooth`, `exportData`, `resetAll`, dll.).
- **Penguncian Akses Langsung `/sortir/` & `/studio/` (`sortir/index.html`, `studio/index.html`)**: Menambahkan skrip pengunci awal yang menampilkan layar **"Akses Terbatas — Khusus Studio Owner"** dengan tombol kembali ke Portal Client saat terdeteksi mode Client (`?role=client`, `?pid=`, `sl_bio_mode`, atau `smartlog.v4.unified` non-owner).
- **Verifikasi `Code.gs.txt`**: `SUDAH BERES` — `verifyAppToken()`, `verifyOwner()`, `timingSafeEqual_()`, `ownerActions`, dan isolasi `handlePublicPortal_()` telah terverifikasi tanpa perubahan backend (tidak perlu redeploy jika sudah pada `v5.2.18`).
- **Sinkronisasi Versi & Dokumentasi**: Diperbarui ke **`5.3.12`** di `sw.js` (`smartlog-offline-v5.3.12`), seluruh query `?v=5.3.12`, `ARCHITECTURE.md`, `CHANGELOG.md`, dan `SECURITY_CHECKLIST.md`.

## v5.3.11 — 2026-12-22 (Hotfix Uji Smoke Runtime: AI Financial Mask & Length Hint)
- **Bug Caught by Runtime Smoke Test (`js/ai-assistant.js`)**: Memindahkan penyensoran `aiAllowFinancial` (`Rp***`) dan penyisipan panduan `aiMaxLength` (`concise` / `balanced` / `detailed`) di `buildAiLiveContext()` ke output **Owner** (sebelumnya hanya menempel di dalam loop booking **Client**). Output **Client** kini juga menyertakan `_lenHint`.
- **Sinkronisasi Versi**: Diperbarui ke `5.3.11` di `index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`, `sw.js` (`smartlog-offline-v5.3.11`), `ARCHITECTURE.md`, dan `CHANGELOG.md`. `Code.gs.txt` tidak berubah.

## v5.3.10 — 2026-12-22 (Cross-Module Wiring Gelombang B)
- **Sortir Foto (`sortir/js/studio-ui.js`)**: Membaca `smartlog.v4.unified` via `readMainAppCfg()` untuk menerapkan `sortirLruLimit` (`30–500`) pada `ThumbnailLRUCache` (termasuk saat `onProfileChange`) dan `sortirMaxFilesWarn` (`50–5000`) sebagai peringatan konfirmasi pemindaian massal di `startCullingSession()`.
- **Kalkulator Freelance (`js/calc-engine.js`)**: Tier `Wajar Pasaran` dan `Ideal / Premium` kini memakai `S.cfg.freelancePremiumMult` (`1–5×`, default `1.25×`).
- **Gemini AI Timeout (`js/app-views-tools.js`)**: Kedua jalur fetch AI (Apps Script `ASK_ASSISTANT` dan direct Gemini API) kini memakai `AbortController` dengan batas waktu `S.cfg.aiTimeoutSec` (`10–60` detik) + pesan error timeout yang jelas.
- **Invoice, SOP & Portal Klien (`index.html`, `js/app-events.js`, `js/app-views-core.js`)**: `defaultInv()` & `jobToInv` kini memakai `S.cfg.dueDays`; `jobToInv` mengisi otomatis `dp` berdasarkan `S.cfg.defaultDpPct`; `computeSopState()` & `sopClientAction()` memakai `S.cfg.maxRevision` (inkremental hingga batas maksimal); boot Portal Klien Publik memakai `S.cfg.clientLang`; `tm()` & cap waktu `LAST_SAVED_AT` menghormati `S.cfg.timeFormat` (`24h`/`12h`).
- **Sinkronisasi Versi**: Seluruh `?v=5.3.10`, `sw.js` (`smartlog-offline-v5.3.10`), `studio/js/studio-io.js`, `ARCHITECTURE.md`, dan `CHANGELOG.md` diperbarui. `Code.gs.txt` tidak berubah (tidak perlu redeploy jika sudah pada `v5.2.18`).

## v5.3.9 (2026-12-22) — Cross-Module Wiring Gelombang A (Sync, AI Privacy, Backup Alert & Trash Auto-Purge)
- **`autoSyncMode` Aktif (`js/app-sync.js`):** Ketika diset ke `manual`, `enqueue()`, `triggerAutoPull()`, dan `pollCloudIfChanged()` kini otomatis berhenti menarik/mendorong di latar belakang (sinkronisasi manual tetap berjalan).
- **`aiAllowFinancial` & `aiMaxLength` Aktif (`js/ai-assistant.js`):** `buildAiLiveContext()` kini otomatis menyamarkan nominal Rupiah (`Rp***`) bila akses finansial diblokir di Settings dan menyisipkan preferensi panjang jawaban (`concise`/`balanced`/`detailed`).
- **`backupReminderDays` & `trashAutoPurgeDays` Aktif (`js/app-events.js`, `js/app-views-tools.js`):** Ekspor `.json` mencatat `sl_last_backup_at`, kartu **Audit & Alerts** menampilkan badge peringatan bila backup melewati batas hari, dan item `S.trash` yang melewati umur `trashAutoPurgeDays` otomatis dibersihkan saat boot.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.9` dan query `?v=5.3.9`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.8 (2026-12-22) — Motion & GPU Polish Tahap 3 (Final): Core SPA
- **Touch, Scroll & Fallback GPU Rendah (`css/app.css`):** Menambahkan `touch-action: manipulation` pada kontrol interaktif, `overscroll-behavior: contain` pada modal/tabel/sidebar/drawer, fallback `@media (prefers-reduced-transparency: reduce)`, dan pembatasan `blur(6px)` pada mobile untuk performa 60 FPS di perangkat spek rendah.
- **Verifikasi Lintas Modul:** `transition: all = 0` di seluruh `css/app.css`, `studio/css/studio.css`, dan `sortir/index.html`, serta kurung kurawal CSS seimbang.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.8` dan query `?v=5.3.8`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.7 (2026-12-22) — Motion & GPU Polish Tahap 2: Sortir Foto
- **Hapus `transition: all` (`sortir/index.html`):** Mengganti seluruh `3` aturan `transition: all` menjadi properti spesifik GPU (`transform`, `opacity`, `background-color`, `border-color`, `color`) dengan kurva `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Aksesibilitas Fokus & Performa GPU Rendah (`sortir/index.html`):** Menambahkan ring `:focus-visible` lengkap untuk tombol/input/select/card, `touch-action: manipulation`, `overscroll-behavior: contain`, fallback `@media (prefers-reduced-transparency: reduce)`, dan `blur(6px)` di layar mobile.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.7` dan query `?v=5.3.7`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.6 (2026-12-22) — Motion & GPU Polish Tahap 1: Studio Layout
- **Hapus `transition: all` (`studio/css/studio.css`):** Mengganti seluruh `transition: all` pada `.fm-prev-accent` dan `.fm-prev-title` ke properti spesifik GPU (`opacity`, `transform`, `color`) dengan kurva `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Touch & Scroll Feel + Fallback GPU Rendah (`studio/css/studio.css`):** Menambahkan `touch-action: manipulation` pada kontrol interaktif, `overscroll-behavior: contain` pada panel scroll/modal, fallback `@media (prefers-reduced-transparency: reduce)`, serta pembatasan `blur(6px)` di layar mobile agar lebih mulus di perangkat spek rendah.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.6` dan query `?v=5.3.6`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.5 (2026-12-22) — Help Center Tahap 3 (Final): Interactive 5-Step Onboarding Checklist
- **Checklist Onboarding Interaktif (`js/app-views-tools.js` — `renderHelp()`, `js/app-events.js`):** Menambahkan kartu **Checklist Onboarding Studio Baru** (`5` langkah dengan penyimpanan lokal `sl_onboard_chk`, indikator progres `X/5`, dan tombol pintasan **Buka** langsung ke `settings`, `calc`, `log`, dan `invoice`).
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.5` dan query `?v=5.3.5`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.4 (2026-12-22) — Audit & Alerts Tahap 2: Filter Severity & Quick-Jump Shortcuts
- **Filter Tingkat Keparahan (`js/app-views-tools.js`, `js/app-events.js`):** Menambahkan pill filter **Semua / Kritis / Peringatan / Info** dengan hitungan live pada daftar `Audit Bisnis & Saran Prosedural` (`setAlertLvl`).
- **Quick-Jump Shortcuts:** Menambahkan pintasan langsung ke **Settings**, **Log Job**, **Tugas**, dan **Laporan** pada kartu **Status Keamanan, Sesi & Backup**.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.4` dan query `?v=5.3.4`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.3 (2026-12-22) — Reports & Analytics Tahap 1: Run-Rate Projection, MoM Trend & Safe CSV Export
- **Proyeksi Akhir Bulan & Tren MoM (`js/app-views-tools.js` — `renderSummary()`):** Menambahkan kartu proyeksi *run-rate* akhir bulan (`(curRev / dayNow) * daysInMo`) beserta `%` terhadap `goalRevenue`, dan perbandingan *Month-over-Month* (MoM) otomatis terhadap bulan sebelumnya.
- **Ekspor Laporan CSV Aman (`js/app-events.js` — `exportReportCsv`):** Tombol ekspor CSV UTF-8 BOM sekali klik yang otomatis memblokir akses Guest & `Privacy Mode`, menetralkan *formula injection* (`=`, `+`, `-`, `@`), dan melepas `URL.revokeObjectURL()`.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.3` dan query `?v=5.3.3`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.2 (2026-12-22) — Sync Help Center, Audit & Alerts, Reports & Analytics
- **Help Center (`js/defaults.js` — `GL_DATA` & `GL_LABELS`):** Menambahkan `6` topik bilingual (`ID/EN`) terbaru: `studioMultiWorkspace`, `magazineGutterSafe`, `securityPinReset`, `sessionPrivacy`, `settingsDefaults`, dan `cacheClearSafe`.
- **Audit & Alerts (`js/app-views-tools.js` — `renderNotif()`):** Menambahkan kartu **Status Keamanan, Sesi & Backup** live yang menampilkan `autoLockMin`, `defaultPrivacyBoot`, `aiAllowFinancial`, `backupReminderDays`, `autoSyncMode`, dan `studioConfirmPreset`, serta pengingat `resetOwnerPinHash()`.
- **Reports & Analytics (`js/app-views-tools.js` — `renderSummary()`):** Menampilkan kapasitas jam kerja bulanan riil (`hariKerja × jamHari`), persentase `kontingensi`, dan indikator aktif `Privacy Mode` langsung pada banner laporan.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.2` dan query `?v=5.3.2`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.1 (2026-12-22) — Settings Tahap 4 (Final): Sinkronisasi, Backup, Format Jam, Asisten AI & Cache Terpilih
- **Kartu Sinkronisasi, Backup, Format & Asisten AI (`js/defaults.js`, `js/app-views-tools.js`, `js/app-events.js`):** Menambahkan `autoSyncMode` (`auto`/`manual`), `backupReminderDays` (`0/3/7/14/30`), `timeFormat` (`24h`/`12h`), `aiMaxLength` (`concise`/`balanced`/`detailed`), `aiTimeoutSec` (`10–60`), dan toggle privasi `aiAllowFinancial`.
- **Pembersihan Cache Aset Terpilih (`clearSwCachesOnly`):** Tombol di Settings untuk menghapus cache aset Service Worker saja **tanpa** menyentuh `localStorage`, `IndexedDB`, proyek klien, atau draf Studio.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.1` dan query `?v=5.3.1`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.3.0 (2026-12-22) — Settings Tahap 3: Default Studio Layout & Sortir Foto (Rollover `v5.2.20` → `v5.3.0`)
- **Kartu Default Studio Layout & Sortir Foto (`js/defaults.js`, `js/app-views-tools.js`, `js/app-events.js`):** Menambahkan `studioDefaultMode`, `studioDefaultDpi` (`150`/`300`), `studioDefaultBleedMm` (`0–15`), `studioDefaultFooter` (`Khaf Project`), `studioConfirmPreset`, `sortirLruLimit` (`30–500`), dan `sortirMaxFilesWarn` (`50–5000`) lengkap dengan validasi clamp.
- **Integrasi Langsung ke Studio (`studio/index.html`):** Saat boot tanpa workspace tersimpan, Studio otomatis membaca default mode, DPI, bleed, dan footer dari konfigurasi Core SPA, serta menghormati toggle `studioConfirmPreset` sebelum menimpa halaman dengan Series Preset.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.3.0` dan query `?v=5.3.0`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.20 (2026-12-22) — Settings Tahap 2: Keamanan Sesi, Privasi & Standar Portal Klien/SOP
- **Standar Revisi, Pembayaran & Retensi Trash (`js/defaults.js`, `js/app-views-tools.js`):** Menambahkan pengaturan `maxRevision` (`2`), `defaultDpPct` (`30%`), `dueDays` (`7`), `clientLang` (`id`/`en`), dan `trashAutoPurgeDays` (`60`) di tab Pengaturan Portal Klien.
- **Keamanan & Privasi Sesi Owner (`js/app-views-tools.js`, `js/app-events.js`):** Menambahkan `autoLockMin` (Off/15/30/60 menit) dan `defaultPrivacyBoot`, lengkap dengan *idle privacy watcher* ringan (cek tiap 30 detik), *boot privacy guard*, validasi clamp `data-cfg`, dan petunjuk cepat `resetOwnerPinHash()`.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.2.20` dan query `?v=5.2.20`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.19 (2026-12-22) — Settings Tahap 1: Parameter Operasional, Lapangan & Pembulatan Kalkulator
- **Kartu D Kalkulator di Settings (`js/app-views-tools.js`):** Membuka seluruh `12` parameter operasional yang sebelumnya ter-hardcode di `js/defaults.js`: `hariKerja`, `jamHari`, `detikCulling`, `kontingensi`, `handlingPassThrough`, `freelancePremiumMult`, `tarifTransportKm`, `tarifAsistenJam`, `makanFreelance`, `roundJob`, `roundVolume`, dan `roundFreelance`.
- **Validasi Clamp Anti-Divide-by-Zero (`js/app-events.js`):** Menambahkan pembatasan nilai aman (`hariKerja` 1–31, `jamHari` 1–24, `detikCulling >= 0`, `kontingensi`/`handlingPassThrough` 0–1, `freelancePremiumMult` 1–5) pada handler `data-cfg`.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.2.19` dan query `?v=5.2.19`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.18 (2026-12-22) — Emergency PIN Hash Reset Helper & Weekly Security Checklist
- **Helper Reset PIN Darurat (`Code.gs.txt`, disinkronkan ke `copyGasCode` di `js/app-events.js`):** Menambahkan fungsi Editor-only `resetOwnerPinHash(newPin)` (tidak diekspos via `doGet`/`doPost`) untuk mereset `OWNER_PIN` langsung ke format aman `sha256:<hex>` dan membersihkan cache percobaan gagal (`pin_fail`/`pin_lock`).
- **Dokumentasi SOP Keamanan (`SECURITY_CHECKLIST.md`):** Menambahkan panduan pemulihan PIN darurat, checklist keamanan mingguan 5 menit, prosedur rotasi saat pergantian tim, dan kebiasaan anti-*human error* di Studio Layout.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.2.18` dan menyeragamkan query `?v=5.2.18`. (**`Code.gs.txt` berubah — lakukan redeploy Apps Script** untuk memunculkan helper `resetOwnerPinHash()` di Editor.)

## v5.2.17 (2026-12-22) — Security Hardening (CSP, Referrer Policy, SHA-256 & Timing-Safe PIN/Token Auth)
- **Browser Security Headers (`index.html`, `sortir/index.html`, `studio/index.html`):** Menambahkan `<meta name="referrer" content="no-referrer">` dan `<meta http-equiv="Content-Security-Policy">` (membatasi `script-src` ke `'self' 'unsafe-inline' blob:`, `object-src 'none'`, `base-uri 'self'`, serta `connect-src` khusus ke domain Apps Script, Gemini API, dan Google Fonts).
- **Timing-Safe & SHA-256 Auth (`Code.gs.txt`, disinkronkan ke `copyGasCode` di `js/app-events.js`):** Menambahkan `timingSafeEqual_()` dan `sha256Hex_()` (`Utilities.computeDigest` SHA-256) pada `verifyOwner()` dan pengecekan `appToken`. Tetap kompatibel mundur dengan `OWNER_PIN` polos maupun format `sha256:<hex>` di `PropertiesService`.
- **Verifikasi Sanitasi Formula (`Code.gs.txt`):** Dikonfirmasi `sanitizeCellText_()` telah aktif di `20+` titik tulis spreadsheet.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.2.17` dan menyeragamkan query `?v=5.2.17`. (**`Code.gs.txt` berubah — lakukan redeploy Apps Script** untuk mengaktifkan `timingSafeEqual_` & `sha256Hex_` di server.)

## v5.2.16 (2026-12-22) — Studio Multi-Workspace Isolation, Tab Conflict Guard & Preset Overwrite Protection
- **Workspace Terpisah per Mode (`studio/index.html`, `studio/js/studio-io.js`):** Auto-save kini disimpan terpisah ke `active_carousel` dan `active_magazine` di IndexedDB (dengan fallback otomatis ke kunci lama `active`). Saat berpindah mode, `setMode()` mem-flush mode aktif terlebih dahulu lalu memuat workspace mode tujuan tanpa merusak desain asli mode sebelumnya.
- **Isolasi Tab & Deteksi Konflik Multi-Tab (`studio/js/studio-io.js`):** Menambahkan `sl_studio_tab_id` + `sl_studio_active_mode` di `sessionStorage` dan `BroadcastChannel('smartlog_studio_bus')` untuk memperingatkan pengguna jika dua tab mengedit mode yang sama agar tidak saling menimpa.
- **Proteksi `isDirty` saat Tutup Tab (`studio/js/studio-io.js`):** `beforeunload` kini memperingatkan bila masih ada perubahan belum tersimpan (`isDirty === true`) sebelum debounce auto-save selesai.
- **Konfirmasi Timpa `Series Presets` (`studio/index.html`):** Menambahkan dialog konfirmasi sebelum `Series Presets (1-Click All)` menyusun ulang halaman yang belum dikunci bila sudah ada editan manual.
- **Batas Draf Naik & Konfirmasi Hapus Tertua (`studio/js/studio-db.js`, `studio/js/studio-io.js`):** Menaikkan `MAX_DRAFTS` dari `8` ke `20` dan meminta konfirmasi pengguna sebelum menyimpan draf baru yang akan menghapus draf tertua.
- **Cache Offline:** Menaikkan `sw.js` ke `smartlog-offline-v5.2.16` dan menyeragamkan query string `?v=5.2.16` di seluruh modul. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.15 (2026-12-22) — Universal Deep-Audit Hardening (Quota Guard, Version & Cache-Busting Sync)
- **Proteksi `QuotaExceededError` Core SPA (`js/app-sync.js`):** Menambahkan helper `warnQuotaError_(err)` (terintegrasi ke `safeStorageSet` dan 4 jalur simpan `localStorage` utama) dengan pencatatan `logDiag` dan toast peringatan ter-*throttle* (15 detik) agar kondisi penyimpanan lokal penuh tidak lagi gagal diam-diam.
- **Sinkronisasi Versi & Cache-Busting (`index.html`, `sortir/index.html`, `studio/index.html`, `studio/js/studio-io.js`):** Menyeragamkan seluruh query string `?v=5.2.15` lintas Core SPA, Sortir, dan Studio, menaikkan `APP_VERSION` ke `5.2.15`, serta memperbarui versi payload Export Project JSON di `studio/js/studio-io.js` (`5.2.11` → `5.2.15`).
- **Sinkronisasi Dokumentasi & SW Cache (`ARCHITECTURE.md`, `CHANGELOG.md`, `sw.js`):** Memperbarui `ARCHITECTURE.md` dari `5.2.8` ke `5.2.15` dan menaikkan cache `sw.js` ke `smartlog-offline-v5.2.15`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.14 (2026-12-22) — Magazine Print-Safety Overhaul (Gutter-Safe Presets, PANO Badge, Spine-Safe Footer & Print Contrast)
- **39 Magazine Series Presets 100% Gutter-Safe (`studio/js/layout-engine.js`):** Mengganti seluruh `122` pemakaian template `isPanoramic` (melintasi lipatan tengah) di dalam `magazineSeq` dengan template **gutter-safe** berjumlah slot sama (`0` template cross-spine tersisa di Series Presets Magazine).
- **Filter `Aman` (`Gutter-Safe`) & Badge `PANO` (`studio/js/studio-ui.js`, `studio/css/studio.css`):** Menambahkan chip filter `Aman` / `Safe` dan badge visual `PANO` pada template yang melintasi lipatan tengah (khusus album layflat), plus peringatan di Pre-Flight saat layout panorama aktif.
- **Footer Aman Lipatan & Kontras Cetak (`studio/js/layout-engine.js`):** Menggeser footer tunggal mode Magazine ke rata kanan (`x = 94.5%`) agar tidak lagi jatuh tepat di garis lipatan tengah `x = 50%`, serta memperdalam kontras teks `muted` di atas tema kertas off-white menjadi `#4A433C` agar tetap tajam saat dicetak.
- **Cache Offline:** Menaikkan cache `sw.js` ke `smartlog-offline-v5.2.14` dan query aset `studio/index.html` ke `?v=5.2.14`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.13 (2026-12-22) — Studio Layout UI Redesign, 5x2 Series Preview, Bleed Preview Sync & Clean Magazine Presets
- **Redesign `PROJECT PHOTOS` & `2. PAGE LAYOUT` (`studio/index.html`, `studio/css/studio.css`):** Merapikan tombol upload, hint ringkas 1 baris, segmented bar filter `All/Unused/Used`, toolbar 3 kolom kompak (`+ Simpan`, `Pulihkan`, `Semua Hal.`), dan segmented bar filter jumlah slot.
- **Perluasan `3. SERIES PRESETS` & Grid Mini 10 Slide (`studio/index.html`, `studio/css/studio.css`):** Memperluas tinggi kontainer `#seriesList` menjadi `460px` (`380px` mobile) dengan scrollbar tipis, serta mengubah `.sp-strip` menjadi grid **5×2** agar seluruh 10 mini slide langsung terlihat tanpa scroll horizontal.
- **Sinkronisasi Preview Sidebar ↔ Kanvas (`studio/js/studio-ui.js`):** Meneruskan `bleedMm` ke `E.renderTemplateSvg()` pada `renderTemplates()` dan `renderSeriesList()` agar pratinjau layout sidebar identik dengan hasil di kanvas pada mode Carousel maupun Magazine.
- **Standarisasi Bersih 39 Magazine Series Presets (`studio/js/layout-engine.js`, `studio/index.html`, `studio/js/studio-ui.js`):** Menormalisasi seluruh `magazineSeq` menjadi **0 ornamen/stiker (`stickerId: 'none'`), 0 photo frame (`frameId: 'clean'`), background texture solid (`textureId: 'solid'`), dan tema off-white bersih** (melalui pemetaan tema ringan otomatis saat diterapkan di mode Magazine).
- **Cache Offline:** Menaikkan cache `sw.js` ke `smartlog-offline-v5.2.13` dan query aset `studio/index.html` ke `?v=5.2.13`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.12 (2026-12-22) — Studio Layout Frame Inner-Hole Mask, Toolbar Specificity & Edge Text Hit-Box
- **Inner-Hole Alpha Mask Bingkai PNG (`studio/js/layout-engine.js`):** Menambahkan `getFrameInnerMask()` (flood-fill BFS lubang transparan bagian dalam pada offscreen canvas, di-cache per frame) serta mengetatkan seluruh 11 fallback `box` bingkai Baroque agar foto dan placeholder `Slot N` terpotong **100% mengikuti kontur asli lubang frame** tanpa pernah bocor keluar celah bunga/mutiara.
- **Anti-Duplikasi Toolbar Tablet/Mobile (`studio/css/studio.css`):** Memperbaiki spesifisitas `.stage-tools .btn.icon-only.tb-sec, .stage-tools .tb-sec, .stage-tools .tb-sep { display: none }` pada `@media (max-width:1023px)` agar ke-6 tombol sekunder tidak tampil ganda di luar menu `More (...)`.
- **Klik & Edit Teks Samping (`studio/js/layout-engine.js`, `studio/index.html`):** Mendaftarkan `hitBox` khusus (`isEdge: true`, lebar nyaman `0.075 × 0.50`) untuk `edgeText` sehingga tidak lagi tertimpa footer bawah, dan membuka tab Layers + auto-fokus ke `#lpEdge` / `#inpEdgeText` saat di-double-click.
- **Cache Offline:** Menaikkan cache `sw.js` ke `smartlog-offline-v5.2.12` dan query aset `studio/index.html` ke `?v=5.2.12`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.11 (2026-12-22) — Studio Layout Font Mixing Wiring & Auto-Save Error Visibility
- **Event Listener 3-Slot Font Mixing (`studio/index.html`):** Memasang seluruh 7 event listener yang sebelumnya hilang (`#fmTabPreset`, `#fmTabMix`, `#fmSelTitle`, `#fmSelAccent`, `#fmSelSans`, `#fmLockups`, dan `#fmQuick`) agar tab **Racik 3 Slot**, pilihan font Headline/Accent/Body, mode lockup (`Stack`/`Top Accent`/`Overlap`), dan **Kombinasi Cepat Aman** langsung berfungsi dan tersinkron ke kanvas, pratinjau, strip thumbnail, serta penyimpanan otomatis.
- **Auto-Save & Versi Export JSON (`studio/js/studio-io.js`):** Memperbarui `version` pada payload Export Project JSON dari `'4.3.2'` menjadi `'5.2.11'` dan mengganti blok `catch (err) {}` kosong pada `scheduleAutoSave()` agar error penyimpanan tampil jelas di `#saveStatus`.
- **Cache Offline:** Menaikkan cache `sw.js` ke `smartlog-offline-v5.2.11` dan query aset `studio/index.html` ke `?v=5.2.11`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.10 (2026-12-22) — Studio Layout Critical Boot Crash Hotfix (`$$` ReferenceError)
- **Fix Crash Boot & `refreshAll()` (`studio/js/studio-ui.js:436`):** Mengganti pemanggilan `$$('#fmLockups button')` (tidak terdefinisi dan memicu `ReferenceError: $$ is not defined` sebagai *unhandled promise rejection* saat `bootStudio()`) menjadi `document.querySelectorAll('#fmLockups button')`. Sebelumnya error ini memutus `refreshAll()` tepat di `syncInputs()`, sehingga `renderLayerPanel()`, `renderPreFlight()`, `renderCtxQuickBar()`, `drawPreview()`, `renderStrip()`, dan `scheduleAutoSave()` tidak pernah berjalan.
- **Verifikasi Runtime Node.js VM DOM:** `bootStudio()` kini berjalan tuntas tanpa error (`BOOT_CLEAN: true`, `0` error/warning, `pageStrip`, `layerList`, `ctxQuickBar`, dan `themeSwatches` terender penuh).
- **Cache Offline:** Menaikkan cache `sw.js` ke `smartlog-offline-v5.2.10` dan query aset `studio/index.html` ke `?v=5.2.10`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.9 (2026-12-22) — Studio Layout Deep Fix (Export, Persistence, Bleed Sync, Responsive & Motion)
- **Ekspor & Persistensi Font Mixing (`studio/js/studio-io.js`):** Menambahkan `fontMix` (shallow clone) ke keempat fungsi ekspor (`renderPageToProofJpegBytes`, `renderPageToJpegBytes`, `renderPageToPsdBlob`, `renderPageToSplitJpegBytes`) serta menyimpan/memulihkan `fontMix` pada auto-save, draf snapshot, Export JSON, dan Import JSON.
- **Template Lookup & Smart Snap (`studio/index.html`, `studio/js/studio-canvas.js`):** Memperbaiki pemanggilan `E.getTemplateById(pg.templateId)` yang tidak ada menjadi `E.getTemplate(state.mode, pg.tplId)` untuk memulihkan Match Slot Sizes, Distribute H/V, dan Magnetic Smart Snap slot bawaan template.
- **Sinkronisasi `bleedMm` (`studio/index.html`, `studio/js/studio-canvas.js`, `studio/js/studio-ui.js`):** Meneruskan `bleedMm` pada seluruh 21 pemanggilan eksternal `E.getAdaptedSlots()` agar hit-testing, seleksi, drag/drop, dan handle resize presisi mengikuti inset bleed.
- **Responsif Desktop/Tablet/Mobile & Animasi (`studio/css/studio.css`, `studio/index.html`):** Menghapus konflik `!important` pada `.stage-top`, `.stage-tools`, `.ctx-bar`, dan `.ctx-grp`; menampilkan `.tb-more-btn` di Tablet (`<=1023px`) agar tidak ada tombol kanan terpotong; menambahkan animasi `histPopIn` pada `.tb-more-pop.open`; memperbaiki outside-click `#btnStageMore` dengan `.contains(e.target)`; menambahkan null-guard di `applyLanguage()`; dan menyeragamkan query version `?v=5.2.9` di `studio/index.html`.
- **Cache Offline:** Menaikkan cache `sw.js` ke `smartlog-offline-v5.2.9`. (`Code.gs.txt` tidak berubah — tidak perlu redeploy Apps Script.)

## v5.2.8 — Smart Assistant 20x Upgrade & Full Knowledge Graph (Tahap 1 & 2)
- **Tahap 1 — `js/ai-assistant.js` & `js/app-views-tools.js`**:
  - Menambahkan **Fuzzy Typo Normalizer** (kamus singkatan chat ID/EN + toleransi *Levenshtein distance ≤ 2*) dan **Multi-Intent Parser** (hingga 3 niat berurutan dalam satu kalimat panjang).
  - Membangun **Full-Spectrum Knowledge Graph (`v5.2.7`)** 10 modul: Core SPA 13 rute & RBAC, Kalkulator 5-Tier, SOP 5-Fase (SLA 30 jam) & 4 Alur Drive, LWW 3-Way Sync & `SmartLogStorageMeter`, Sortir Foto Cerdas (3-Layer/XMP/Clock-Sync/Kalibrasi JSON/TTL), Studio Layout (`110` template, `39` Series Presets, Racik 3-Slot Font Mixing & Lockup, `73` `.woff2`, `75` `.webp`, `11` Bingkai Baroque terkalibrasi, `getSpreadMetrics`/`bleedMm`, Proofing WA PDF, 300 DPI Split Spread, Layered `.PSD`), dan panduan bisnis fotografi.
  - Memperluas `buildAiLiveContext()` & `answerAssistantRichLocal()` dengan diagnosa mandiri (tren MoM, margin %, overrun jam, SOP 30 jam, `SmartLogStorageMeter`) dan rotasi pembuka anti-monoton berbasis riwayat 10-turn.
  - Memperketat **RBAC Firewall Mode Client**: `renderAssistant()` & `answerAssistantRichLocal()` kini menyembunyikan seluruh metrik/shortcut Owner dan memblokir HPP/profit/modal/kasbon/data klien lain di mode offline maupun online.
- **Tahap 2 — `Code.gs.txt`, `js/app-events.js`, `index.html`, `sw.js`, `ARCHITECTURE.md`**:
  - Memperbarui `appKnowledgeGraph` dan protokol penalaran **4 langkah** (*Pahami Maksud & Koreksi Typo → Audit Data Telemetri → Diagnosis Akar Masalah & Solusi Taktis → Rekomendasi Fitur/Tindakan Konkret*) pada `ASK_ASSISTANT` di `Code.gs.txt` (**perlu redeploy Web App Apps Script jika menggunakan backend GAS**).
  - Menyinkronkan string `copyGasCode` di `js/app-events.js` 100% identik dengan `Code.gs.txt`.
  - Memperbarui `APP_VERSION` & query string `?v=5.2.8` di `index.html`, menaikkan cache `sw.js` ke `smartlog-offline-v5.2.8`, dan memperbarui inventaris `ARCHITECTURE.md` (`73` font `.woff2`, `75` stiker `.webp`, `11` Bingkai Baroque terkalibrasi).

## v5.2.7 — Presisi Geometri & Bentuk Photo Frame
- **Arch (`applyArchPath`)**: Memperbaiki bug kubah meluber keluar batas slot pada rasio landscape/lebar (`w/2 > h*0.50`) dengan mengganti `ctx.arc()` berjari-jari kaku `w/2` ke `ctx.ellipse()` yang selalu presisi di dalam `[x, y, w, h]`.
- **11 Bingkai PNG Baroque/Oval (`FRAMES`)**: Menambahkan rasio aspek eksak (`asp`) dari ukuran piksel `.webp` asli pada seluruh 11 bingkai (`oval_floral_blue`, `oval_floral_cream`, `oval_champagne`, `oval_gold_2`, `oval_ivory`, `oval_bronze`, `oval_gold`, `oval_silver`, `oval_crest`, `oval_rosegold`, `round_scrapbook`) sehingga *fallback* sebelum gambar selesai dimuat tidak lagi meleset 23–64%.
- **Stempel (`stamp`) & Kertas Sobek (`torn`)**: Mengubah gerigi `stamp` menjadi simetris penuh per sisi dan diskalakan ke `Math.min(w, h)` slot (bukan lebar kanvas `W`); memperbaiki `applyTornPaperPath()` ke segmen integer mulus tanpa lompatan sudut.
- **Kontur Bentuk Konsisten**: `hairline`, `double_rule`, `matte` (inner stroke), dan latar `overlapInset` (kini ikut berputar bersama `rotRad` dan tidak muncul kaku di belakang bingkai PNG) seluruhnya menggunakan `applySlotShapePath()` agar selalu presisi mengikuti `circle`, `oval`, `arch`, `pill`, `rounded`, `diamond`, `hexagon`, dan `torn`.
- **Cache**: `smartlog-offline-v5.2.7`. `Code.gs.txt` tidak berubah (tanpa redeploy Apps Script).

## v5.2.6 — Sync Hardening & CSS Cleanup
- **Dokumentasi (`ARCHITECTURE.md`)**: Memperbaiki `App Version` pada baris `3` yang tertinggal di `5.2.3` menjadi `5.2.6` agar sinkron dengan `CHANGELOG.md` dan `sw.js`.
- **Pembersihan CSS (`studio/css/studio.css`)**: Menghapus selector mati `.sw-dot` serta deklarasi duplikat lama yang sudah ditimpa pada blok `v5.2.5` (`.pal-bar`, `.pal-dot`, `.scope-seg`, `.scope-pill`, `.sw-btn`), dengan tetap mempertahankan `.pal-dot:hover`.
- **Verifikasi `sw.js`**: Mengonfirmasi `'./studio/index.html'` hanya 1 kali di array precache utama (`202` entri unik, `0` hilang); 2 kemunculan lainnya adalah `cache.put()` dan `cache.match()` untuk fallback navigasi runtime.
- **Cache**: `smartlog-offline-v5.2.6`. `Code.gs.txt` tidak berubah (tanpa redeploy Apps Script).

## v5.2.5 — UI/UX Upgrade: Style Target Scope & Theme Palette
- **Style Target Scope (`studio/index.html`, `studio/css/studio.css`)**: Mengubah `.scope-seg` menjadi *segmented control* 3 kolom sama lebar (`repeat(3, minmax(0, 1fr))`) agar tidak ada lagi tombol yatim yang turun baris pada `Photo Frame Scope`, lengkap dengan label ringkas 1 baris dan tooltip ID/EN.
- **Theme Palette (`studio/index.html`, `studio/css/studio.css`, `studio/js/studio-ui.js`)**:
  - Mengubah daftar 22 tema menjadi grid 2 kolom kompak yang dapat di-*scroll* (`max-height: 228px`) dengan nama 1 baris rapi (tanpa *wrap* 2 baris).
  - Mengganti titik warna tunggal dengan *trio color chip* (`bg` + `text` + `accent`) agar kontras teks & aksen terlihat sebelum diklik.
  - Merapikan bar `Custom Background Color` menjadi 1 baris utuh (swatch dots + tombol `+` & ikon pipet di kanan, tidak ada lagi tombol `Pick` turun baris sendiri) dan meringkas 4 tombol aksi bawah (`Ikuti Tema`, `BG ke Semua`, `Salin → Berikut`, `Salin → Semua`) dengan tooltip lengkap.
- **Cache**: `smartlog-offline-v5.2.5`. `Code.gs.txt` tidak berubah (tanpa redeploy Apps Script).

## v5.2.4 — Audit Hardening, Print Sync & Legacy Cleanup
- **Toolbar Icon-Only Fix (`studio/index.html`)**: Memperbaiki `applyLang()` agar tidak lagi menimpa `#btnPresentation`, `#btnAddPage`, dan `#btnDelPage` kembali ke teks label; tooltip (`title`/`aria-label`) tetap tersinkronisasi ID/EN.
- **Lokalisasi Menu Mobile (`studio/index.html`)**: Menambahkan terjemahan ID/EN untuk `#btnStageMore` dan keenam tombol di dalam popover `#stageMorePop`.
- **Sinkronisasi `bleedMm` & `getSpreadMetrics()` (`studio/js/layout-engine.js`, `studio/js/studio-ui.js`)**:
  - `resolvePreset()` kini mengembalikan `bleedMm` secara eksplisit.
  - Meneruskan `bleedMm` ke seluruh 6 titik pemanggilan `getAdaptedSlots()` (otomatis mengaktifkan bleed-aware inset).
  - Menghubungkan `getSpreadMetrics()` langsung ke rendering *guides* kanvas (`showGuides`) dan `renderPreFlight()` sebagai satu sumber kebenaran.
- **Tag `isPanoramic: true` (`studio/js/layout-engine.js`)**: Menambahkan `isPanoramic: true` pada 11 template Magazine yang melintasi `x = 0.50` (`m_flank_3`, `m_center_flank6`, `m_center_square_1`, `m_2_top_bottom_wide`, `m_3_top1_bot2`, `m_4_hero_bot3`, `m_5_center_flank4`, `m_7_top1_bot6`, `m_overlap_inset_2`, `m_overlap_gallery_3`, `m_breather_float_1`).
- **Lockup & Cleanup (`studio/js/layout-engine.js`, `studio/index.html`, `sw.js`)**:
  - Mengalihkan `quoteBottom` ke `drawLockupText()` agar mendukung mode `Top Accent` / `Overlap`.
  - Melakukan *shallow clone* `state.fontMix` saat diteruskan ke opsi render.
  - Menghapus 6 file stiker legacy yang tidak terdaftar dari disk dan `sw.js` (`heart-stamp`, `heart-var-4`, `heart-var-5`, `pack-vintage-4`, `pack-vintage-6`, `wax-seal`).
- **Cache**: `smartlog-offline-v5.2.4`. `Code.gs.txt` tidak berubah (tanpa redeploy Apps Script).

# Smart Log & Studio Suite V2 — Changelog

## v5.2.3 — Tahap 4 Sinkronisasi Print/Bleed, Wide Spread & Final Deep Audit
- Memperluas `getAdaptedSlots(tpl, W, H, bleedMm)` untuk **spread lebar ekstrem (`ar > 2.1`, mis. `20×60`)** dan **inset aman otomatis proporsional `bleedMm`** pada template Magazine non-bleed/non-panoramic.
- Menambahkan label tooltip **`Aman Lipatan` (`Gutter-Safe`)** vs **`Panoramic (Lintas Lipatan)`** pada template Magazine di sidebar.
- Audit menyeluruh: sintaks seluruh JS & inline HTML script, precache `sw.js` (`210` aset, `0` hilang), integritas 73 `@font-face`, 75 `STICKERS`, 39 `SERIES_PRESETS`, dan CRC ZIP.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.2.2 — Tahap 3 Optimasi Responsif Tablet & Mobile
- **Tablet (`768–1023px`)**: `.stage-top` & `.ctx-bar` menjadi 1 baris *horizontal scroll rail* halus (`scroll-snap`, tanpa scrollbar tebal) dengan ukuran tombol ramah sentuh (`34×34px`).
- **Mobile (`<768px`)**: Aksi sekunder (*Geser Kiri/Kanan, Tukar Slot, Pratinjau Strip, Presentasi, Duplikat*) otomatis diringkas ke menu popover **`⋯` (`#btnStageMore`)**, tombol naik ke **`36×36px`**, dan teks `#stageInfo`/label Guides diringkas otomatis pada layar `<480px`.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.2.1 — Tahap 2 Toolbar Canvas Minimalis (Ikon + Tooltip)
- Merombak `.stage-top` menjadi **1 baris konsisten** pada **Magazine & Carousel** dengan badge info `#stageInfo` (`stage-info-pill`), pemisah kelompok visual (`.tb-sep`), dan tombol ikon seragam (`30×30px`) ber-tooltip.
- **Menyembunyikan `#btnTrimClip` (Trim View)** otomatis saat mode **Carousel**.
- Merampingkan baris konteks slot (`#ctxQuickBar`) menjadi tombol ikon ringkas ber-tooltip (`Pan`, `Center`, `Clone`, `Detail`, `Delete`) + hint singkat adaptif.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.2.0 — Tahap 1 Arsitektur Cetak Magazine & Fix Gutter/Overlap
- Menambahkan `getSpreadMetrics(preset, bleedMm, safeMm)` sebagai satu sumber kebenaran untuk `trimBox`, `safeBox`, dan `gutter` dinamis.
- Memperbaiki template Magazine yang tidak sengaja memotong lipatan `x = 0.50` (`m_asym_2_wv`, `m_wide_2stack_3`, `m_4_left1_stack3`, `m_2_vert_horiz`, `m_3_left2_right1` → **Gutter-Safe**) serta menandai template lintas lipatan (`isPanoramic: true`).
- Memperbaiki tabrakan judul pada `m_panoramic_quote` (tinggi slot `0.64 → 0.56`) dan memindahkan judul + kutipan `quoteBottom` pada mode Spread ke kolom aman kiri (`x = 0.06..0.46`).
- Memindahkan footer brand (`Khaf Project`) di mode Spread ke sudut kanan bawah (`W * 0.945`) dan menggeser folio vertikal ke `W * 0.022` agar tidak menempel handle seleksi slot.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.1.2 — Live Canvas Lockup (`Stack` / `Top Accent` / `Overlap`)
- Menambahkan `drawLockupText()` di `studio/js/layout-engine.js` sehingga mode **Stack**, **Top Accent** (aksen script/italic kecil rapat di atas headline), dan **Overlap** (aksen miring `-5°` menyentuh sudut headline khusus Cover/Hero/Masthead) langsung ter-render identik pada preview, strip thumbnail, PDF, PSD, dan ekspor ZIP.
- Sinkronisasi cache `sw.js` (`smartlog-offline-v5.1.2`), query string `studio/index.html` (`?v=5.1.2`), dan `ARCHITECTURE.md`.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.1.1 — Perbaikan Sinkronisasi Audit `v5.1.0`
- Memperbarui query string `studio.css?v=5.0.6` → `?v=5.1.1` (beserta `layout-engine.js?v=5.1.1` dan `studio-ui.js?v=5.1.1`) agar styling **Racik 3 Slot** selalu sinkron tanpa cache lama.
- Melengkapi pemulihan `state.fontMix` pada `saved.fontId` (restore proyek tersimpan di `studio/index.html`) dan menambahkan reset `state.fontMix.enabled = false` pada upload font baru, pilihan font PC/Mac lokal, dan `#selFont`.
- Menambahkan entri riwayat `## v5.1.0` & `## v5.1.1` di `CHANGELOG.md` serta menaikkan cache `sw.js` ke `smartlog-offline-v5.1.1`.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.1.0 — Sistem Font Mixing Modular (3 Slot) & Refresh Series Preset
- Tab baru `Preset 1-Klik` / `Racik 3 Slot` di panel Tipografi Studio Layout dengan Live Preview 3 Slot, 3 Lockup Mode (`Stack`, `Top Accent`, `Overlap`), 4 Quick Safe Pairings, dan Guardrail Anti-Norak (`validateFontMix`).
- `FONT_MIX_CATALOG` (33 cut lokal terkelompok berdasarkan psikologi *Serif / Sans / Display / Script*), `resolveFontPair()` terhubung ke preview, strip, dan ekspor.
- Penyegaran 14 `SERIES_PRESETS` dengan font & 11 stiker cover baru.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.0.7 — Kurasi 28 Ornamen & Stiker Editorial Baru (`.webp`)
- Kurasi, crop tepi transparan otomatis, dan konversi 28 aset terbaik dari `asset new.zip` ke `.webp` tajam (`max 720px`, `quality=88`, total `2,36 MB`) di `studio/assets/stickers/`: 8 Wax Seal (Hitam Matte, Zamrud, Navy Bulan, Burgundy, Ivory, Krem Emas, Blush), 6 Tape/Mounting Minimalis (Crimson, Frosted Clear, Krem, Bening Kerut, Abu Matte, Beige), 8 Sudut Baroque & Emas, 2 Amplop Gelap, 2 Aksen Film 35mm, dan 2 Line-Art Minimal.
- Registrasi ke `STICKERS` (`layout-engine.js`) dan precache `sw.js` (`smartlog-offline-v5.0.7`).
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.0.6 — Aset Font Lokal Tahap UP 2: 17 Keluarga Editorial (46 Cut `.woff2`)
- Kurasi & konversi 46 file `.woff2` (~1.25 MB total) dari `font extra.zip`: **Boska, Melodrama, Zodiak, Gambarino, PP Editorial New, Migra, Redaction, Redaction 35, Basteleur, Le Murmure, Satoshi, Switzer, General Sans, Cabinet Grotesk, Clash Display, Telma, Aston Script, Photograph Signature**.
- Registrasi 46 `@font-face` di `studio/css/studio.css`, precache offline di `sw.js` (`smartlog-offline-v5.0.6`), dan penambahan 17 preset kombinasi editorial di `FONT_PAIRINGS`.
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.0.5 — Aset Font Lokal Tahap UP 1: Apfel Grotezk (5 Cut)
- Konversi 5 file `.otf` **Apfel Grotezk** (`Regular`, `Mittel`, `Fett`, `Satt`, `Brukt`) menjadi `.woff2` ringan di `studio/assets/fonts/`.
- Registrasi `@font-face` di `studio/css/studio.css`, precache offline di `sw.js` (`smartlog-offline-v5.0.5`), serta penambahan 6 preset kombinasi di `FONT_PAIRINGS` (`apfel_clean`, `apfel_brukt`, `apfel_sig`, `playfair_apfel`, `corm_apfel`, `cinzel_apfel`).
- Tidak ada perubahan pada `Code.gs.txt` (tidak perlu redeploy Apps Script).

## v5.0.4 (2026-12-22) — Fix 404 Font Lokal, Scroll Rail Preset Bersih & 1 Font 1 Preview
- **Perbaikan Path `@font-face` (`studio/css/studio.css`)**: Mengubah seluruh path `./assets/fonts/` menjadi `../assets/fonts/` (memperbaiki 404 font lokal sehingga 22 file `.woff2` tampil akurat) serta menghapus 4 deklarasi `@font-face` duplikat.
- **Sinkronisasi Preset Bawaan (`studio/js/layout-engine.js`)**: `applyPresetLibrary()` kini selalu memuat definisi terbaru `DEFAULT_SERIES_PRESETS` sambil mempertahankan preset kustom (`isCustom: true`) milik pengguna agar cache lama `localStorage` tidak lagi menimpa urutan 10 slide terbaru.
- **Scroll Rail Preset Horizontal Bersih & Berwarna Asli (`studio/css/studio.css` & `studio/js/studio-ui.js`)**: Menyembunyikan scrollbar horizontal tebal pada `.sp-strip`, menambah `scroll-snap-type: x proximity`, memperbesar `.sp-mini` (`height: 40px`), dan mewarnai setiap kartu mini sesuai `theme.bg` & `theme.text` asli preset.
- **1 Font = 1 Preview Murni (`studio/js/studio-ui.js`)**: Menghapus teks campuran `"Story"` di kartu sidebar font sehingga setiap kartu menampilkan satu sampel `Aa Bb` murni dengan wujud asli font tersebut (siap menunggu referensi mixing Pinterest untuk `v5.1.0`).
- **Sinkronisasi**: Cache `sw.js` diperbarui ke `smartlog-offline-v5.0.4` bersama `?v=5.0.4` untuk `studio.css`, `layout-engine.js`, dan `studio-ui.js`.

## v5.0.3 (2026-12-22) — Default Kosong/Netral Form Kalkulator & Log Job (Opsi A)
- **Reset Pilihan Default Awal (`index.html`)**: Mengosongkan pilihan bawaan `C_JOB` (`svc`, `client`), `C_FREE` (`role`, `meal`, `strategic`), dan `C_VOL` (`svc`, `client`) serta `S.draft.svc` pada `renderCatat()` menjadi `''` sementara daftar referensi katalog bawaan tetap tersedia.
- **Placeholder Dropdown Netral (`js/app-views-core.js`)**: Menambahkan `<option value="">— Pilih —</option>` pada `#cj_svc`, `#cj_cli`, `#cf_role`, `#cf_meal`, `#cf_strat`, `#cv_svc`, `#cv_cli`, dan `#jf_svc`, serta melepas fallback `S.katalogLayanan[0]` pada `curSvc`.
- **Hapus Fallback Diam-Diam `[0]` (`js/calc-engine.js`)**: `computeMandiri`, `computeFreelance`, dan `computeVolume` kini menggunakan nilai nol/netral saat pilihan layanan/peran masih kosong `''`, mencegah angka phantom sebelum pengguna memilih.
- **Sinkronisasi**: Cache `sw.js` diperbarui ke `smartlog-offline-v5.0.3` bersama `?v=5.0.3` untuk `calc-engine.js` dan `app-views-core.js`.

## v5.0.2 (2026-12-22) — Penyempurnaan Filter 1-Baris & UX Activity Log
- **Filter Bar 1 Baris Proporsional (`.log-filter-bar`)**: Desktop `>= 768px` kini sejajar 1 baris penuh (`Search`, `All Types`, `All Statuses`, dan tombol `Reset` otomatis saat filter aktif). Tablet/Mobile Landscape membagi baris kedua rapi 50/50.
- **Quick Status Chips & Clear Chip**: Ditambahkan pill status satu klik (`Semua`, `Draft`, `Selesai`, `Dibayar`) dan chip aktif tipe dengan animasi `.sl-chip-in`.
- **Panel `+ Tambah Biaya / Overtime` Halus (`.sl-collapse`)**: `#md_quick_adjust_panel` tidak lagi memakai `hidden` mentah, melainkan membuka/menutup dua arah mulus.
- **Empty State Panel Inspeksi Netral**: Mengganti teks *"Pilih log di sebelah kiri"* menjadi empty state berikon yang akurat untuk desktop maupun mobile.
- **Sinkronisasi**: Cache `sw.js` diperbarui ke `smartlog-offline-v5.0.2` bersama `?v=5.0.2` untuk `app.css`, `app-views-core.js`, dan `app-events.js`.

## v5.0.1 (2026-12-21) — Poles Animasi Baris Dinamis, Chip & Accordion Dua Arah
- **Core SPA (`css/app.css`)**: Menambahkan class animasi GPU ringan `.sl-row-in`, `.sl-row-out`, dan `.sl-chip-in` untuk nuansa nyaman tambah/hapus baris & morph chip pill ala referensi video, serta animasi masuk otomatis untuk konten di dalam `.sl-collapse.is-open`.
- **Studio Layout (`studio/css/studio.css`)**: Menambahkan transisi buka/tutup dua arah mulus pada `details.r-acc::details-content` (`interpolate-size: allow-keywords`), animasi buka `#historyPopover` & `#stripPreviewModal`, serta transisi halus hover pada `.hist-item`, `.sp-card`, dan `.l-row`.
- **Aksesibilitas & Performa**: Seluruh aturan dilengkapi guard `[data-anim="none"]` dan `@media (prefers-reduced-motion: reduce)`.
- **Sinkronisasi**: Cache `sw.js` diperbarui ke `smartlog-offline-v5.0.1`, `app.css?v=5.0.1`, dan `studio.css?v=5.0.1`.

## v5.0.0 (2026-12-21) — Normalisasi Skema Versi X.Y.Z & Sinkronisasi Audit Menyeluruh
- **Normalisasi Penomoran Versi**: Mulai rilis ini berlaku skema versi kustom `X.Y.Z` (`Z`: `0–20` untuk perubahan minor; `Y`: `0–9` naik saat `Z > 20` atau fitur mayor; `X`: naik saat `Y` mencapai `10`).
- **Sinkronisasi `ARCHITECTURE.md` & `sw.js`**: Header `App Version` pada `ARCHITECTURE.md` diselaraskan dari `4.5.12` ke `5.0.0`, statistik ukuran/baris file inventaris diperbarui, dan cache `sw.js` dinaikkan ke `smartlog-offline-v5.0.0`.
- **Hasil Audit Menyeluruh (Tanpa Regresi)**: Seluruh 23 file JS (`sw.js`, `js/*`, `studio/js/*`, `sortir/js/*` ES module) lulus `node --check`, 131 entri `CORE_ASSETS` di `sw.js` valid tanpa file hilang, 8 kontrak `ctx` antar-modul lengkap, dan `Code.gs.txt` tidak memerlukan deploy ulang.

## v4.17.0 (2026-12-21) — Tahap 3 Ritme Tipografi Editorial & Pratinjau Strip Seri
- **Ritme Tipografi & Folio Otomatis**: `autoArrangePages()` di `layout-engine.js` kini mengatur penomoran folio (`01`, `02`, …), judul chapter lembut pada halaman breather/jeda, serta teks penutup bergaya edisi majalah pada halaman akhir (`isFinalWithPhotos`).
- **Indikator Tekstur & Monokrom pada Strip 10 Slide**: `renderSeriesList()` di `studio-ui.js` menambahkan titik penanda tekstur (`sp-dot-tex`) dan gaya monokrom (`.sp-mini.is-bw`) beserta tooltip ringkas pada setiap kartu `.sp-mini`.
- **Sinkronisasi**: Cache `sw.js` dinaikkan ke `smartlog-offline-v4.17.0` bersama `?v=4.17.0` untuk `studio.css`, `layout-engine.js`, dan `studio-ui.js`.

## v4.16.0 (2026-12-21) — Tahap 2 Koreografi Preset & Susun Otomatis
- **Kepatuhan Koreografi Series Preset (`strictSeries`)**: Bonus `seqOv.tplId` di `autoArrangePages()` dinaikkan dari `+0.55` menjadi `+4.6` (mode preset aktif) sehingga seluruh 39 Series Preset menampilkan urutan unik 10-slide Carousel & 10-spread Magazine alih-alih jatuh ke template pemenang generik.
- **Anti-Duplikasi Diperluas**: Jendela `recentTplIds` diperlebar dari **2 → 4 halaman** dengan penalti bertahap (`-3.8` / `-2.6` / `-1.9`).
- **Perbaikan Bug Cover Ganda**: Menambahkan opsi `hasLockedCover` sehingga saat halaman pertama terkunci sebagai cover, halaman bebas berikutnya tidak lagi diberi judul/skor cover kedua.
- **Variasi `seed` pada Susun Otomatis**: Klik ulang `Susun Otomatis` kini menaikkan `state.arrangeSeed` untuk memilih alternatif komposisi dari kandidat teratas secara deterministik, disertai label riwayat (`Susun Otomatis #N`) dan toast notifikasi.
- **Sinkronisasi**: Cache `sw.js` dinaikkan ke `smartlog-offline-v4.16.0` dan `layout-engine.js?v=4.16.0`.

## v4.15.0 (2026-12-21) — Tahap 1 Perbaikan Series Preset & 4 Aset Tekstur Baru
- **4 Aset Tekstur Baru**: Menambahkan `cream-drape.jpg`, `charcoal-silk.jpg`, `peach-gauze.jpg`, dan `white-drape.jpg` ke `studio/assets/textures/`, mendaftarkan `img:cream-drape`, `img:charcoal-silk`, `img:peach-gauze`, dan `img:white-drape` di `TEXTURES` (`layout-engine.js`), serta menambahkannya ke `CORE_ASSETS` di `sw.js`.
- **Proteksi Halaman Terkunci & Jumlah Halaman**: Klik kartu Series Preset kini mempertahankan halaman `p.locked` beserta fotonya (`lockedPhotoIds`) dan menghormati jumlah halaman proyek yang sedang aktif.
- **Penyimpanan Preset 10 Slide & Filter**: `extractSeriesPresetFromState()` kini menyimpan hingga **10 slide** (sebelumnya 8) serta menyertakan properti `filter` per halaman.
- **Sinkronisasi `frameId`, Filter Magazine & Aksesibilitas Keyboard**: `state.frameId` disinkronkan dari slide pertama preset untuk Carousel maupun Magazine; filter `magazineSeq` pada `noir_high_contrast` dan `kodachrome_cinema` diselaraskan; kartu `.sp-card` kini dapat diaktifkan dengan `Enter`/`Space`.
- **Sinkronisasi**: Cache `sw.js` dinaikkan ke `smartlog-offline-v4.15.0` dan `layout-engine.js?v=4.15.0`.

## v4.14.0 (2026-12-21) — Tahap C Studio Layout
- **Pratinjau Strip Panoramik (Carousel & Multi-Page)**: Ditambahkan tombol `Strip` dan modal `#stripPreviewModal` untuk meninjau semua slide tersambung tanpa celah secara horizontal dengan toggle garis batas slide serta klik langsung untuk melompat ke halaman target.
- **Bayangan Lipatan Tengah & Pre-Flight Gutter (Magazine)**: `layout-engine.js` kini merender gradien bayangan jilid dan pita peringatan tipis di sekitar lipatan tengah saat `showGuides && preset.isSpread` (hanya pratinjau, tidak ikut diekspor). `renderPreFlight()` di `studio-ui.js` mendeteksi slot foto non-penuh maupun teks tambahan yang melintasi zona gutter (`0.485–0.515`).
- **Daftar Riwayat Berlabel**: `hist` di `studio/index.html` kini menyimpan label deskriptif (`hist.labels`) hingga 25 langkah, dilengkapi tombol `Riwayat` dan popover `#historyPopover` untuk melompat langsung ke langkah mana pun.
- **Sinkronisasi**: Cache `sw.js` diperbarui ke `smartlog-offline-v4.14.0` bersama `?v=4.14.0` untuk `studio.css`, `layout-engine.js`, dan `studio-ui.js`.

Riwayat lengkap pembaruan, perbaikan bug, audit keamanan, dan pemekaran modular untuk Core SPA (`index.html`), `/sortir/`, `/studio/`, dan `Code.gs.txt`. Untuk spesifikasi arsitektur aktif saat ini, lihat [ARCHITECTURE.md](https://www.google.com/search?q=.%2FARCHITECTURE.md).

## Rilis Terbaru (`v2.9.31` – `v4.13.0`)

### Update Log `v4.13.0` (Tahap B Studio Layout: Smart Guides Antar-Objek, Distribute Rata & Match Size — `studio/js/studio-canvas.js`, `studio/js/studio-ui.js`, `studio/index.html`)
* **Smart Guides Antar-Objek (`buildSmartSnapTargets`, nearest-target `snapVal`)**: Meng-upgrade seluruh snap geser & resize tepi/sudut slot agar mengunci ke tepi kiri/tengah/kanan dan atas/tengah/bawah **semua slot foto lain** di halaman yang sama (selain tepi/tengah kanvas `0 / 0.5 / 1`) dengan pemilihan target terdekat.
* **Distribute Rata & Match Size (`distH`, `distV`, `matchSize`)**: Menambahkan tombol **Rata H**, **Rata V**, dan **Samakan** langsung pada bar aksi multi-select saat memilih `>=2` slot foto (lengkap dengan undo history & notifikasi toast).
* **Sinkronisasi (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.13.0` dan query versi `studio-canvas.js?v=4.13.0` serta `studio-ui.js?v=4.13.0`.

### Update Log `v4.12.0` (Tahap A Studio Layout: Ergonomi Sentuh, Lantai Tipografi & Artikulasi ID — `studio/css/studio.css`, `studio/index.html`)
* **Target Sentuh Lintas Device (`>= 36px–42px`)**: Menaikkan ukuran tekan tombol utama pada HP (`<=767px`), Tablet (`768–1023px`), dan `@media(pointer:coarse)` untuk `.bar .btn.sm`, `.wf-bar .wf-step`, `.stage-tools .btn.sm`, `.stage-tools .seg button`, `.ctx-bar .btn.sm`, `.lbtn`, dan `.r-acc>summary`, lengkap dengan indikator fokus `:focus-visible`.
* **Lantai Keterbacaan Font (`>= 11.5px`) & Laptop Pendek (`<=820px` tinggi)**: Menaikkan label mikro `10px–11px` menjadi `11.5px` serta memadatkan padding vertikal header pada layar laptop pendek agar area kanvas lebih lega.
* **Artikulasi Bahasa Indonesia Konsisten**: Menyeragamkan istilah ambigu/singkatan di `studio/index.html` (`Area Aman Potong (Bleed)`, `Pisahkan Halaman Kiri & Kanan saat Ekspor`, `Tema Otomatis saat Susun`, `Preset Seri`, `Semua Halaman`, `Salin Gaya ke Halaman Berikutnya`).
* **Sinkronisasi (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.12.0` dan query versi `studio.css?v=4.12.0`.

### Update Log `v4.11.0` (Bundel Offline Lokal `Chart.js` & `fflate` — `vendor/`, `index.html`, `sortir/js/file-adapter.js`, `sw.js`)
* **Vendor Lokal (`./vendor/`)**: Menambahkan `vendor/chart.umd.min.js` (`Chart.js v4.4.1`) dan `vendor/fflate.browser.js` (`fflate v0.8.2` ESM) sehingga grafik dasbor dan ekspor ZIP/XMP di Sortir tetap berfungsi 100% offline sejak kunjungan pertama tanpa bergantung pada CDN.
* **Sinkronisasi (`sw.js`, `index.html`, `sortir/js/file-adapter.js`, `ARCHITECTURE.md`)**: Mendaftarkan kedua file vendor ke `CORE_ASSETS`, menaikkan cache `sw.js` ke `smartlog-offline-v4.11.0`, dan mengarahkan referensi grafik/ZIP ke path relatif lokal.

### Update Log `v4.10.0` (Harness Kalibrasi Akurasi Sortir: Engine Badge & Laporan JSON — `sortir/index.html`, `sortir/js/studio-ui.js`)
* **Engine Source Badge (`MP` / `MT` / `NAT` / `OFF` / `+BR`)**: Menampilkan lencana ringkas sumber deteksi wajah pada setiap kartu foto di virtual grid (`mediapipe` → `MP`, `mediapipe-main` → `MT`, `native` → `NAT`, `ycbcr` → `OFF`, serta sufiks `+BR` untuk propagasi lintas-burst).
* **Laporan Kalibrasi Akurasi JSON (`#btnExportDiag`, `handleExportDiagJson`)**: Menambahkan tombol ekspor 1-klik yang mengunduh file JSON tanpa blob gambar berisi distribusi engine deteksi, ringkasan *False Positive* / *False Negative* (perbedaan keputusan AI vs kurasi manual), rata-rata ketajaman, dan saran penyesuaian ambang batas otomatis (*adaptive suggestions*).
* **Sinkronisasi (`sw.js`, `sortir/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.10.0` dan query versi `studio-ui.js?v=4.10.0`.

### Update Log `v4.9.0` (Meter Kuota Browser/IndexedDB & Pembersihan Draf Lama — `js/app-views-tools.js`, `js/app-events.js`, `index.html`)
* **Meter Kuota Browser & IndexedDB (`window.SmartLogStorageMeter`)**: Menambahkan panel `#idbQuotaBox` di menu **Pengaturan → Data & Backup** untuk memantau kuota total browser via `navigator.storage.estimate()` beserta jumlah data aktual di `SmartLogSortirDB` (sesi & hasil foto) dan `SmartLogStudioDB` (draf, aset media, handoff, font).
* **Inspeksi Non-Destructive**: Menggunakan guard `tx.abort()` pada `onupgradeneeded` agar pembacaan database yang belum dibuat tidak membentuk DB kosong v1 yang menghambat modul Sortir/Studio.
* **Pembersihan Draf Lama Aman (`pruneSortirDb`, `pruneStudioDb`)**: Menambahkan tombol konfirmasi untuk memangkas sesi Sortir lama (menyisakan 3 terbaru beserta pembersihan hasil yatim) serta merapikan draf Studio lama (menyisakan draf aktif + 2 terbaru, mengosongkan antrean handoff sementara, dan membersihkan blob media yatim).
* **Sinkronisasi (`sw.js`, `index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.9.0` dan query versi `app-views-tools.js?v=4.9.0` serta `app-events.js?v=4.9.0`.

### Update Log `v4.8.0` (Sistem Proofing Klien Non-Destructive di Studio Layout — `studio/index.html`, `studio/js/studio-io.js`, `studio/css/studio.css`)
* **Mode Tab Ekspor (`Cetak Final (Master)` | `Proofing Klien (WA)`)**: Menambahkan panel khusus Proofing Klien dengan input Nama Klien, Teks Watermark, Nomor Revisi (`Rev N`), dan estimasi ukuran file (`MB`).
* **Non-Destructive PDF Proofing (`renderPageToProofJpegBytes`, `drawProofOverlays`)**: Merender PDF ringan (`max 1280px`, JPEG `0.74`, `~96 DPI`) dengan watermark diagonal berlapis (anti-crop) dan footer nomor halaman + revisi + tanggal tanpa mengubah master cetak `300 DPI`.
* **Pesan Review WhatsApp Siap Salin (`#btnCopyProofWa`)**: Otomatis menyiapkan template pesan review terstruktur dengan nama proyek, revisi, jumlah halaman, ukuran file, dan contoh format balasan revisi klien.
* **Sinkronisasi (`sw.js`, `studio/index.html`, `sortir/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.8.0` dan query versi `studio.css`/`studio-io.js`/`studio-db.js`/`studio-ui.js`.

### Update Log `v4.7.4` (Global Motion & Micro-Interaction Audit: Dead-Code Cleanup & GPU-60FPS Transitions)
* **Core SPA (`css/app.css`, `index.html`)**: Menghapus `@keyframes drawerSlide` yatim, memperbaiki selector ganda `[data-anim="on"] [data-anim="on"] .st`, serta menambahkan transisi halus *Privacy Mode* (`180ms`), *Modal/Sheet dismissal* (`.modal.is-closing`), dan umpan balik tekan sub-tab/pill.
* **Sortir Foto Cerdas (`sortir/index.html`)**: Menambahkan dukungan penuh `[data-anim="none"]`, animasi buka modal Fokus Wajah/Bandingkan (`sortirModalIn`), transisi halus *face reticle* saat tekan `Tab` (`180ms`), serta *tactile pulse* kartu `is-picked`/`is-rejected` (`cardStatusPop`).
* **Studio Layout (`studio/css/studio.css`, `studio/index.html`)**: Menambahkan animasi reveal tab panel kanan (`rPanelIn`), reveal isi accordion `<details class="r-acc">` (`rAccIn`), dan *pulse* lompatan Pre-Flight (`slotJumpPulse`) dengan kepatuhan penuh `[data-anim="none"]` & `prefers-reduced-motion`.
* **Sinkronisasi (`sw.js`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.7.4` dan query versi `app.css`/`studio.css`.

### Update Log `v4.7.3` (Audit Studio Layout: Escaping XSS `innerHTML`, `QuotaExceededError` Guard & Kesiapan GitHub Pages)
* **Sanitasi `innerHTML` (`studio/js/studio-ui.js`)**: Membungkus nama stiker kustom (`s.name`), nama file foto (`p.name`), ID (`p.id`, `f.id`, `s.id`), dan nama font (`f.name`) dengan `escHtml()` agar simbol kutip/`&`/`<` tidak merusak DOM maupun memicu injeksi HTML lokal.
* **Penanganan `QuotaExceededError` (`studio/js/studio-db.js`)**: Menambahkan `normalizeDbError()` pada `saveProjectState()` dan `saveMediaItem()` untuk memberi pesan jelas saat penyimpanan browser penuh.
* **Sinkronisasi (`sw.js`, `studio/index.html`, `sortir/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.7.3` dan menyinkronkan query `studio-db.js?v=4.7.3` serta `studio-ui.js?v=4.7.3`.

### Update Log `v4.7.2` (Perbaikan Favicon Logo Kustom di Sortir Foto Cerdas — `sortir/js/studio-ui.js`, `sortir/index.html`)
* **Favicon Canvas 64×64 Anti-Pecah (`sortir/js/studio-ui.js`, `sortir/index.html`)**: Menyelaraskan `applySortirTabBranding()` dengan Core SPA & Studio Layout agar tidak menimpa ikon tab dengan gambar mentah (`logoSrc`), melainkan memakai badge kanvas `64×64` sudut membulat, latar kontras otomatis, padding proporsional, dan cache `window._favIconKey`/`window._favIconPng`.
* **Sinkronisasi (`sw.js`, `sortir/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.7.2` dan query `./js/studio-ui.js?v=4.7.2`.

### Update Log `v4.7.1` (Audit Mendalam Sortir Foto Cerdas: RAW Handoff, Offline fflate, Quota Guard & Dead-Code Cleanup)
* **Perbaikan RAW Handoff ke Studio Layout (`sortir/js/studio-ui.js`)**: `handleSendToStudio()` kini mengekstrak `previewBlob` JPEG via `extractPhotoPreviewAndMeta()` untuk file RAW agar tidak mengirim biner `.ARW/.CR2/.NEF` mentah ke `SmartLogStudioDB`.
* **Offline-Safe Dynamic Import `fflate` (`sortir/js/file-adapter.js`, `sortir/js/studio-ui.js`)**: Memindahkan `fflate` dari impor statis ke *dynamic import on-demand* (`ensureFflate()`) agar modul Sortir 100% dapat dibuka dan memindai folder lokal saat offline.
* **QuotaExceededError Guard & Double-Scan Lock (`sortir/js/db-session.js`, `sortir/js/studio-ui.js`)**: Menangani kuota penyimpanan penuh dengan *auto-prune* sesi lama (`pruneOldSessions(3)`) serta memblokir pemanggilan ganda `startCullingSession()` saat `state.isScanning` aktif.
* **Pembersihan Dead-Code CSS (`sortir/index.html`)**: Menghapus 6 aturan CSS yatim (`.clock-sync-row`, `.clock-sync-meta`, `.clock-sync-model`, `.clock-sync-count`, `.clock-sync-ctrl`, `.clock-sync-input`).
* **Sinkronisasi (`sw.js`, `sortir/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.7.1` dan query `./js/studio-ui.js?v=4.7.1`.

### Update Log `v4.7.0` (Accuracy-First Face Detection, Gamma-Lift, Multi-Scale Integral Image & Cross-Burst Consistency — `sortir/js/culling-worker.js`, `sortir/js/worker-pool.js`, `sortir/js/db-session.js`, `sortir/js/studio-ui.js`)
* **Layer 1 MediaPipe 2-Pass + Gamma-Lift (`sortir/js/culling-worker.js`)**: Menaikkan resolusi analisis minimal ke `1024px–1280px`, `numFaces: 24`, `minFaceDetectionConfidence: 0.34`, menambahkan *Gamma Lift* otomatis pada foto malam / *direct flash*, serta *2-Pass Upper-Center Crop* (`y: 0.03..0.68`) untuk mendeteksi wajah grup lebar.
* **Main-Thread MediaPipe Fallback & Cross-Burst Propagation (`sortir/js/worker-pool.js`)**: Menambahkan verifikasi MediaPipe di *main thread* bila Module Worker WASM gagal, serta propagasi ROI wajah antar-foto dalam satu *Burst Stack* (`>= 50%` saudara berwajah).
* **Layer 3 Multi-Scale Integral Image (`sortir/js/culling-worker.js`)**: Mengganti *flood-fill* `96×96` dengan *Integral Image* `192px` multi-skala (`5.5%–50%`), rentang kulit adaptif *direct flash*, pemisahan leher/tangan, dan batas `centerY <= 0.84`.
* **Saliency Objek/Cincin & Ambang Tajam Adaptif (`sortir/js/culling-worker.js`, `sortir/js/studio-ui.js`, `sortir/js/db-session.js`)**: Pembobotan kontras lokal pada `computeSaliency8x8`, perbaikan `getEyeStatusMeta` (`!isFallbackHotspot`), kalibrasi `effectiveMinSharp` untuk `group` (`0.78x`) dan `object` (`0.80x`), serta `analysisVersion: 2`.
* **Sinkronisasi (`sw.js`, `sortir/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.7.0` dan memperbarui query `./js/studio-ui.js?v=4.7.0`.

### Update Log `v4.6.8` (Batas Waktu Pemulihan Sesi Lokal Sortir Foto `3 / 6 / 12 / 24 Jam` — `sortir/js/studio-ui.js`, `sortir/index.html`)
* **Batas Waktu Pemulihan Sesi (`3 / 6 / 12 / 24 Jam`) (`sortir/js/studio-ui.js`, `sortir/index.html`)**: Menambahkan pengaturan durasi kedaluwarsa sesi lokal (`SL_SORTIR_RESUME_TTL_HOURS`, default `12 jam`, pilihan `3 / 6 / 12 / 24 jam`) pada banner pemulihan sesi (`#relinkBanner`), lengkap dengan hitung mundur waktu tersisa dan tombol **Tutup**. Sesi yang melewati batas waktu otomatis dihapus dari IndexedDB saat boot maupun secara *live* dan langsung mengembalikan halaman ke tampilan default **Sortir Foto Cerdas**.
* **Sinkronisasi (`sw.js`, `sortir/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.8` dan memperbarui query `./js/studio-ui.js?v=4.6.8`.

### Update Log `v4.6.7` (Audit UI/UX Navigasi Tab Pengaturan Tablet `768px–899px` — `css/app.css`)
* **Penghapusan Scrollbar Horizontal & Pemotongan Tab (`css/app.css`)**: Mengubah `.set-nav` pada rentang `768px–899px` dari baris horizontal `overflow-x: auto` menjadi grid fleksibel membungkus (`flex-wrap: wrap; overflow: visible`) dengan tombol proporsional (`flex: 1 1 calc(33.333% - 8px); min-width: 170px`), sehingga seluruh 7 tab Pengaturan tampil utuh tanpa scrollbar abu-abu atau terpotong.
* **Sinkronisasi (`sw.js`, `index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.7` dan memperbarui query `./css/app.css?v=4.6.7`.

### Update Log `v4.6.6` (Perbaikan Menyeluruh Tombol `(?)`, Layout `.hp` & Cakupan Tooltip Semua Modul — Core SPA, `/sortir/`, `/studio/`)
* **Perbaikan Tombol `(?)` yang Tidak Berfungsi (`index.html`, `js/app-events.js`)**: Meneruskan `glLabel` dan `glText` ke `SmartLogAppEvents.init()` serta mendestrukturisasinya di `js/app-events.js`, sehingga seluruh tombol `(?)` (`data-a="tip"`) tidak lagi memicu `ReferenceError: glLabel is not defined`.
* **Perbaikan Layout `.hp` / `.hp-wrap` (`css/app.css`, `js/app-views-core.js`, `js/app-views-tools.js`)**: Menambahkan `flex-shrink: 0; line-height: 1` pada `.hp` agar tidak gepeng di kontainer flex, serta membungkus label+ikon dengan `.hp-wrap` pada `Teks Logo Invoice` (`.set-logo-row > label`), `kpiNj`, `Cek Pasar`, `Override Kesulitan`, dan `PIN Kunci Mode Owner` agar `(?)` tidak turun ke baris sendiri.
* **Cakupan `(?)` dari Akar Sampai Daun (`js/defaults.js`, `js/app-views-core.js`, `js/app-views-tools.js`, `sortir/index.html`, `studio/index.html`, `studio/css/studio.css`)**: Menambahkan 13 entri glosarium baru di `GL_DATA`/`GL_LABELS` untuk seluruh fitur Core SPA (Dashboard SOP/Target/Audit, Kalkulator Mandiri/Freelance/Volume, Katalog, Catat Job, Log, Jadwal, Tugas, Invoice, Ringkasan, AI, Pengaturan, Diagnosa) serta memasang sistem tooltip `(?)` mandiri pada modul **Sortir Foto Cerdas** dan **Studio Layout**.
* **Sinkronisasi (`sw.js`, `index.html`, `studio/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.6` dan memperbarui query aset ke `?v=4.6.6`.

### Update Log `v4.6.5` (Perbaikan Responsif Toolbar Studio & Tombol Bahasa `ID / EN` — `studio/css/studio.css`, `js/app-events.js`)
* **Perbaikan Tombol Bahasa `Indonesia / English` (`js/app-events.js`)**: Memperbaiki `ReferenceError: el is not defined` pada handler klik `setLang` (serta `toggleMstEdit`, `purgeTrash`, `delInvArchive`, dan `delTask`) dengan menggunakan `btn` yang terdeklarasi, sehingga tombol segmen bahasa di Pengaturan langsung menggeser pill dan mengubah bahasa `ID <-> EN`.
* **Penyelarasan Toolbar Studio Mobile & Tablet (`studio/css/studio.css`, `studio/index.html`)**: Pada Mobile (`<= 767px`), mengubah `.wf-bar`, `.stage-tools`, dan `.ctx-bar` agar membungkus rapi terpusat tanpa memotong `Urutan Layer`, `+ Halaman`, atau `Hapus` di tepi kanan. Pada Tablet (`768px–1023px`), memadatkan padding & jarak `.stage-tools` agar seluruh tombol sejajar dalam 1 baris tanpa menyisakan tombol `Hapus` yatim di baris kedua.
* **Sinkronisasi (`sw.js`, `index.html`, `studio/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.5` dan memperbarui query aset ke `?v=4.6.5`.

### Update Log `v4.6.4` (Eksekusi Deep-Audit Keamanan Portal Client, Memori Ekspor & Pembersihan Dead-Code — `Code.gs.txt`, `js/app-events.js`, `css/app.css`, `index.html`, `sortir/index.html`)
* **Otorisasi `sop_client_action` & Penguncian `accessKey` (`Code.gs.txt`, `js/app-events.js`)**: Mengecualikan `sop_client_action` dari `verifyAppToken()` agar klien di Magic Link dapat mengirim pilihan foto/revisi tanpa membocorkan `APP_TOKEN`, serta menutup celah bypass `accessKey` kosong (`String(payload.key || '') !== String(b.accessKey)`). Menyinkronkan string `copyGasCode` di `js/app-events.js` 100% dengan `Code.gs.txt`.
* **Pencegahan Kebocoran Memori Ekspor & Penyelarasan Aset (`js/app-events.js`, `sortir/index.html`)**: Menambahkan `URL.revokeObjectURL(el.href)` pada `exportExcel`, `dlIcs`, `exportCatalog`, `exportCsvLog`, dan `downloadJsonFile`, serta menyelaraskan query `../studio/js/studio-db.js?v=4.5.13` pada `sortir/index.html`.
* **Pembersihan *Dead-Code Zone* (`index.html`, `Code.gs.txt`, `css/app.css`)**: Menghapus parameter yatim `tm` pada `SmartLogAppViewsCore.init`, menghapus aksi tak terpakai `'DELETE_LOG'` & `'GET_FINANCE'` di `ownerActions`, serta membersihkan 12 aturan CSS yatim (`.tile`/`.tiles`, `.mob-only`, `.no-print`, `.ls-dots`, `.sync-glyph`, `.mob-panel`, `.mob-pop-lbl`, `.portal-step`/`.portal-dot`, `.sop-card`, `.cat-tabs`) di `css/app.css`.
* **Sinkronisasi (`sw.js`, `index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.4` dan memperbarui query aset terkait ke `?v=4.6.4`.

### Update Log `v4.6.3` (Perbaikan Prioritas Tombol Kembali Dinamis di Studio & Sortir — `index.html`, `studio/index.html`, `sortir/index.html`)
* **Prioritas Nama Brand Dinamis (`index.html`, `studio/index.html`, `sortir/index.html`)**: Memperbaiki urutan resolusi label tombol kembali (`#backBtn` di Studio dan `#sortirBackLabel` di Sortir) agar memprioritaskan `cfg.brandName` non-default sebelum `brand.title` dan `cfg.tabTitle`, menyertakan `backTitle` di `SL_STUDIO_BRAND`, serta memperbarui label secara langsung pada event `storage` di Studio dan `applySortirLangAndTheme()` di Sortir.
* **Sinkronisasi (`sw.js`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.3`.

### Update Log `v4.6.2` (Audit UI/UX PIN Kunci Mode Owner & Migrasi Ikon Mata SVG — `js/app-views-tools.js`, `js/app-events.js`, `css/app.css`)
* **Migrasi Seluruh Ikon Mata ke SVG (`js/app-views-tools.js`, `js/app-events.js`, `css/app.css`)**: Mengganti seluruh emoji mentah `👁` pada input PIN (`#ownerPinInp`, `#pinCheckInp`), `App Token` (`#appTokenInp`), dan `Gemini API Key` (`#cfgGemKeyInp`) dengan ikon vektor `ic('eye', 15)` / `ic('eyeOff', 15)` yang simetris serta menandai status aktif `.pin-eye.is-shown`.
* **Penyempurnaan UI/UX `PIN Kunci Mode Owner` di Pengaturan & Modal Akses (`js/app-views-tools.js`, `js/app-events.js`, `css/app.css`)**: Menambahkan petunjuk validasi panjang digit langsung (`#pinLenHint`) pada `#ownerPinInp`, menyelaraskan `.pin-ctrl-col` & `.pin-clear-btn` di layar mobile (`<= 639px`), serta merombak `showPinModal()` menjadi `.modal-card.pin-modal-card` (`max-width: 380px` konsisten lintas tablet/desktop) dengan ikon gembok `ic('lock', 18)`, pembungkus `.pin-wrap` + tombol lihat/sembunyikan PIN (`toggleCheckPinVis`), input angka terpusat (`letter-spacing: 6px`), dan tombol aksi bottom-sheet ergonomis di mobile (`min-height: 44px`).
* **Sinkronisasi (`sw.js`, `index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.2` dan memperbarui query aset terkait ke `?v=4.6.2`.

### Update Log `v4.6.1` (Kompaksi Mobile Studio Layout, Animasi Sliding Pill Bahasa & Audit PIN — `studio/css/studio.css`, `css/app.css`, `js/app-views-tools.js`, `js/app-events.js`)
* **Kompaksi & Ergonomi Mobile Studio (`studio/css/studio.css`)**: Merapikan `.bar` menjadi 2 baris ringkas, mencegah pemotongan label pada `.wf-bar` (`Semua (N)` tetap utuh satu baris), menyelaraskan `.stage-tools` & `.ctx-bar` dengan scroll horizontal halus (`scroll-snap-type: x proximity`) tanpa teks terpotong, memperluas ruang kanvas (`#previewCanvas`), serta membersihkan aturan CSS mati `.tray-tools select`.
* **Animasi GPU Sliding Pill `Bahasa (ID / EN)` & Penyelarasan Baris PIN (`js/app-views-tools.js`, `css/app.css`, `js/app-events.js`)**: Menambahkan `.set-lang-pill` dengan transisi `transform: translateX(100%)` (`280ms cubic-bezier(.22,1,.36,1)`) sebelum `render()` dijalankan serta menyelaraskan tinggi input dan tombol di `.set-pin-row`.
* **Sinkronisasi (`sw.js`, `index.html`, `studio/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.1` dan query aset terkait ke `?v=4.6.1`.

### Update Log `v4.6.0` (Perombakan AI Culling 3-Layer & 7-Pilar Fotografi + Fokus Multi-Subjek & Objek — `sortir/js/*`, `sortir/index.html`)
* **3-Layer Hybrid Face Detection & 7-Pilar Fotografi (`sortir/js/culling-worker.js`, `sortir/js/worker-pool.js`, `sortir/js/db-session.js`)**: Dynamic import MediaPipe `FaceLandmarker` di Module Worker, fallback Native `FaceDetector` + **YCbCr Skin-Tone & Ocular Contrast Finder** offline (anti-kebaya/bunga), Ocular Band Laplacian (`24%–52%`), Foreground Occlusion Guard (`sharpness² × frontalConfidence`), Group Quorum (`>= 3` wajah, Core Subjects `>= 45%`, toleransi kedip `>= 80%`, `groupBoundingBox`), Candid/Prayer Pose Guard (EAR adaptif `0.18 → 0.135`), Still-Life `8×8` Saliency (top 3 `focusHotspots`), serta `relativeSharpness` per burst & persistensi `SmartLogSortirDB`.
* **Fokus Area Tajam Multi-Subjek & Live Re-Filter 0ms (`sortir/js/studio-ui.js`, `sortir/index.html`)**: Mode Fokus Zoom kini menampilkan `Fokus Wajah` untuk Solo/Couple, `Semua Grup (Fit Baris Wajah)` + siklus `Wajah 1/N` untuk Grup, dan `Titik Tajam 1/3` untuk Objek/Cincin, disertai `evaluateAiDecision()` kontekstual 0ms sesuai `sceneType` dan `relativeSharpness`.
* **Sinkronisasi (`sw.js`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.6.0` dan query `sortir/js/studio-ui.js?v=4.6.0`.

### Update Log `v4.5.18` (Penyelarasan Tinggi Kartu `Penyimpanan & Backup` di `Settings -> Kelola Data & Cloud` — `js/app-views-tools.js`, `css/app.css`)
* **Penyelarasan Kolom `Penyimpanan & Backup` (`js/app-views-tools.js`, `css/app.css`)**: Menambahkan `.set-data-grid` (`align-items: stretch`) dan `.set-backup-card` (`display: flex; flex-direction: column; height: 100%;`) pada tab `Kelola Data & Cloud` di `renderSettings()`, serta mengatur `#dataBox` agar meregang proporsional (`flex: 1 1 auto; min-height: 290px;` pada `@media (min-width: 768px)`, tetap `min-height: 110px;` pada `@media (max-width: 767px)`).
* **Sinkronisasi (`sw.js`, `index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.5.18` dan memperbarui query aset `css/app.css?v=4.5.18` serta `js/app-views-tools.js?v=4.5.18` pada `index.html`.

### Update Log `v4.5.17` (Perbaikan Proporsi & Tata Letak UI Studio — `studio/css/studio.css`, `studio/js/studio-ui.js`)
* **Perbaikan Overflow `#magPrintOpts .row2` (`studio/css/studio.css`)**: Mengubah `grid-template-columns` pada `#magPrintOpts .row2` menjadi `1fr` agar dropdown `Patokan Percetakan Tujuan` dan `Batas Aman / Bleed (Area Potong)` tersusun vertikal selebar penuh (`100%`) tanpa terpotong di tepi kanan maupun memicu scrollbar horizontal pada `.rbody`.
* **Kartu Template Magazine `.tpl-btn.is-mag` (`studio/js/studio-ui.js`, `studio/css/studio.css`)**: Menambahkan kelas `.is-mag` pada `.tpl-btn` di `renderTemplates()` saat `state.mode === 'magazine'` serta menata `.tpl-btn.is-mag .tpl-btn-main` vertikal terpusat (`flex-direction: column; align-items: center; text-align: center; gap: 6px;`) agar preview SVG spread tampil utuh di atas dan nama layout tampil penuh selebar kartu.
* **Penyelarasan `.tray-tools` (`studio/css/studio.css`)**: Menyamakan tinggi `.tray-tools .c-sel-btn` dan `.tray-tools .btn` menjadi `height: 36px; min-height: 36px; padding: 0 12px;` (`42px` pada `@media(pointer:coarse)`) dengan `gap: 6px`.
* **Sinkronisasi (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.5.17` dan memperbarui query aset `studio/css/studio.css?v=4.5.17` serta `studio/js/studio-ui.js?v=4.5.17`.

### Update Log `v4.5.16` (Finalisasi 39 `SERIES_PRESETS` 10-Slide Unik & Pemisahan Karakter Carousel vs Magazine — `studio/js/layout-engine.js`)
* **Ekspansi Penuh 39 Preset (`Batch 1–3`: `#1 minimal_wide_print` hingga `#39 botanical_press`)**: Seluruh 39 preset di `SERIES_PRESETS` kini memiliki tepat 10 langkah eksplisit (`length === 10`) pada `carouselSeq` dan `magazineSeq` tanpa pengulangan `tplId` berurutan, lengkap dengan `descId` dan `descEn` yang akurat.
* **Pemisahan Total Karakter `Carousel` vs `Magazine`**: `carouselSeq` memadukan komposisi sosial media yang ekspresif (bingkai `FRAMES`, tekstur `TEXTURES`, stiker `STICKERS` serasi tema, *overlap*, *polaroid/scrapbook*, *filmstrip*, dan *letterbox*); `magazineSeq` menerapkan tata letak buku cetak editorial profesional (**100% `frameId: 'clean'` dan `stickerId: 'none'`**, menyertakan **1–2 spread 1 foto penuh `m_pano_1` / `m_bleed_strip_1`**, dan teks hanya pada pembuka/narasi dengan ruang kosong luas).
* **Sinkronisasi (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.5.16` dan query aset `./js/layout-engine.js?v=4.5.16` pada `studio/index.html`.

### Update Log `v4.5.15` (Audit & Penyempurnaan UI/UX Halaman Settings — `js/app-views-tools.js`, `css/app.css`)
* **Perbaikan Konflik Media Query `.set-shell` Lintas Layar (`css/app.css`)**: Menghapus `.set-shell` dari aturan paksa `1fr !important` pada rentang `640px–1099px`, menata navigasi horizontal pada `768px–899px`, 2-kolom sticky pada `900px–1099px` & `1100px+`, dan Master-Detail ber-ikon pada mobile `<= 767px`.
* **Penyelarasan Tab `Profil Bisnis`, `Harga`, `Master Data`, `Alat & Overhead`, & `Tema` (`js/app-views-tools.js`, `css/app.css`)**: Menambahkan ikon navigasi `.set-nav-ico`, menyelaraskan tinggi `Teks Logo Invoice` & `Logo Gambar Kop Invoice` (`.set-logo-row`), mengganti `Bahasa (ID / EN)` menjadi segmented control `.set-lang-seg`, menambahkan tombol `Simpan & Sinkronkan` di kartu identitas pertama, menyamakan tinggi tombol `+6,5%` (`44px`) & grid 2-kolom `5 Profit Tier` di tablet, membuat `#masterSearch` fleksibel, merapikan baris `Biaya Tetap Bulanan` di mobile, serta menambahkan tanda centang aktif `.swa.on::after` pada swatch warna/gradien.
* **Sinkronisasi (`sw.js`, `index.html`, `ARCHITECTURE.md`)**: Memperbarui cache `sw.js` dan query aset `index.html` ke `v4.5.15`.

### Update Log `v4.5.14` (Sinkronisasi Tombol Kembali Dinamis di `sortir/index.html`)
* **Tombol Kembali Dinamis (`sortir/index.html`)**: Menambahkan pembacaan `brand.title` / `cfg.brandName` / `cfg.tabTitle` dari `smartlog.v4.unified` (fallback `'Smart Log'`) untuk memperbarui `#sortirBackLabel`, atribut `title` pada `#sortirBackBtn`, dan `document.title`.
* **Sinkronisasi Cache (`sw.js`, `ARCHITECTURE.md`)**: Menaikkan cache `sw.js` ke `smartlog-offline-v4.5.14`.

### Update Log `v4.5.13` (Studio Layout Step 1 — 10-Slide Series Presets, Z-Order Layer, Miniatur SVG, Sliding Pill & Aset Asli Stiker)
* **Ekspansi `SERIES_PRESETS` Menjadi 10 Slide/Spread & Z-Order `ensurePageLayers` (`studio/js/layout-engine.js`, `studio/index.html`)**: Memperluas seluruh 39 preset di `SERIES_PRESETS` menjadi 10 langkah variatif di `carouselSeq` dan `magazineSeq` (menyertakan minimal 1–2 spread penuh `m_pano_1` / `m_bleed_strip_1`, `frameId: 'clean'`, `stickerId: 'none'` di Magazine, serta `descEn` berbahasa Inggris). Mengkalibrasi urutan default `ensurePageLayers` menjadi `Background -> Photo Slots -> Ornaments/Stickers -> Title, Subtitle, Quote & Footer`.
* **Preview Aset Asli Stiker & 10 Miniatur SVG di Series Presets (`studio/js/studio-ui.js`, `studio/css/studio.css`)**: Mengganti ilustrasi SVG datar pada `wax_seal` (`./assets/stickers/wax-seal.webp`) dan `stamp_heart` (`./assets/stickers/heart-stamp.webp`) di `#stickerGrid`, serta menambahkan deretan horizontal 10 miniatur SVG (`.sp-strip`) lengkap dengan titik indikator ornamen/teks pada setiap kartu `#seriesList`.
* **Switcher Mode `Carousel` / `Magazine` + GPU Sliding Pill & Tombol Kembali Dinamis (`studio/index.html`, `studio/css/studio.css`)**: Mengubah label `#modeCarousel` & `#modeMagazine` menjadi `Carousel` dan `Magazine` dengan kapsul `#modeSegPill` (`transform: translateX(...) 260ms cubic-bezier(0.22, 1, 0.36, 1)`), serta membaca nama brand/tab aktif dari `smartlog.v4.unified` untuk label `#backBtn`.

### Update Log `v4.5.12` (Hardening Ekspor `toBlob` Null-Safety & Memori Kanvas — `studio/js/studio-io.js`)
* **Guard `canvas.toBlob() === null` (`studio/js/studio-io.js`)**: Menambahkan `canvasToJpegBlobSafe(cv, quality)` dengan *fallback* otomatis ke `toDataURL('image/jpeg', quality)` (konversi base64 → `Uint8Array`/`Blob`) pada `renderPageToJpegBytes()` dan `renderPageToSplitJpegBytes()`, serta membungkus pelepasan memori `off.width = 0; off.height = 0` di blok `try/finally` agar ekspor `300 DPI` tetap aman di iOS Safari dan perangkat RAM terbatas.
* **Sinkronisasi (`sw.js`, `ARCHITECTURE.md`, `studio/index.html`)**: Menaikkan query aset `studio/index.html` dan cache `sw.js` ke `smartlog-offline-v4.5.12`, serta memverifikasi `node --check` dan uji fallback `toBlob -> null` di Node VM.

### Update Log `v4.5.11` (Hotfix Kritis `SKIP_CSEL_IDS` di Studio Layout — `studio/js/studio-ui.js`, `studio/index.html`)
* **Perbaikan `ReferenceError: SKIP_CSEL_IDS is not defined` (`studio/js/studio-ui.js`, `studio/index.html`)**: Menambahkan `SKIP_CSEL_IDS` ke destrukturisasi `ctx` di `studio/js/studio-ui.js` serta meneruskannya pada `SmartLogStudioUI.init()` di `studio/index.html`. Sebelumnya, `syncSelectOptions()` di dalam `bootStudio()` terhenti sebelum `refreshAll()`, sehingga seluruh panel (`#themeSwatches`, `#seriesList`, `#tplGrid`, `#texGrid`, `#frameGrid`, `#stickerGrid`, `#fontGrid`, `#layerList`) tampak kosong.
* **Verifikasi Simulasi `<select>` Nyata (`v4.5.11`)**: Lulus uji Node VM dengan ke-17 elemen `<select>` nyata dari `studio/index.html`, memverifikasi seluruh 10 kontainer UI terisi HTML penuh (`tplGrid` `104 KB`, `seriesList` `89 KB`, `fontGrid` `24 KB`, `stickerGrid` `17 KB`, `layerList` `5,6 KB`, `themeSwatches` `3 KB`) serta sinkronisasi `sw.js` ke `smartlog-offline-v4.5.11`.

### Update Log `v4.5.10` (Hotfix Kritis Boot & Kontrak Modul Studio Layout — `studio/index.html`, `studio/js/studio-canvas.js`)
* **Perbaikan Boot Crash `ReferenceError: showToast is not defined` (`studio/index.html`)**: Menambahkan implementasi `showToast(msg, ms)` yang menyinkronkan umpan balik langsung ke `#saveStatus` sebelum pemanggilan `SmartLogStudioCanvas.init()` sehingga `bootStudio()` kembali berjalan normal 100%.
* **Perbaikan Kontrak `studio/js/studio-canvas.js` (`escHtml`, `renderTray`, `setMobilePane`)**: Menambahkan `escHtml`, `renderTray`, dan `setMobilePane` ke destrukturisasi `ctx` di `studio/js/studio-canvas.js` serta meneruskannya dari `studio/index.html` untuk mencegah `ReferenceError` pada `syncPasteboardOverlay()`, *eyedropper* mobile, dan *drag-and-drop* foto ke kanvas.
* **Sinkronisasi Aset & Validasi (`sw.js`, `ARCHITECTURE.md`)**: Menaikkan query aset `studio/index.html` dan cache `sw.js` ke `smartlog-offline-v4.5.10`; lulus simulasi boot penuh Node VM + alur kerja interaktif (`ModeMag`, `ModeCar`, `AddPage`, `AutoArrange`, `ExportModal`) dan `node --check`.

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

   * Menambahkan fungsi `updatePkIndexCache_(sheetName, pkValue, rowIdx)` menggunakan `getRowMapFromCache_` dan `saveRowMapToCache_` agar penyimpanan sesi sortir foto baru (`simpanLogSortirFoto`) di `Log_Sortir_Foto` memperbarui indeks cache baris tanpa melempar `ReferenceError`.

2. **Pembersihan 100% *Dead-Code Zone***:

   * `index.html` & `smart-log-v2.html`: Menghapus fungsi yatim `debounce`, `LAST_PICK`, `pick`, dan `answerSmartAssistant` (\~17,5 KB, sudah digantikan penuh oleh `js/ai-assistant.js`).

   * `Code.gs.txt` & `copyGasCode`: Menghapus helper yatim `deleteRowByPk_`.

   * `css/app.css`: Menghapus deklarasi duplikat `@keyframes spin`.

3. **Pembaruan Cache & Paket Distribusi Bersih**:

   * Versi aplikasi & Service Worker dinaikkan ke `v2.9.32` (`smartlog-offline-v2.9.32`).

   * Menghapus `smart-log-blueprint.html` dari direktori dan paket `smart-log-repository.zip` agar arsip distribusi hanya berisi file produksi yang dibutuhkan.

### 12.12 Penguatan Anti-Revert Tema & Bahasa (`v2.9.33`)

* Memperluas jendela kunci anti-revert `_slLastThemeSwitchAt` dari 15 detik menjadi **60 detik** pada `mergeStatesById`, `bootPull`, dan `INCREMENTAL_PULL`.

* Menambahkan pembaruan `_slLastThemeSwitchAt = Date.now()` pada aksi `toggleLang` dan `setLang` agar perubahan bahasa `ID/EN` ikut terlindungi dari *pull* latar belakang.

* Menjaga `LAST_CLOUD_TS = Math.max(...)` setelah `sync_push` sukses agar `pollCloudIfChanged` tidak langsung memicu *pull* ulang.

### 12.13 Konsistensi Header ID/EN pada Desktop Kecil (`1100px–1359px`, `v2.9.34`)

* Menambahkan aturan responsif di `css/app.css` agar pada rentang `1100px–1359px` saat sidebar terbuka (`html:not([data-collapsed="1"])`), header memakai tata letak 2 baris yang seragam untuk **ID** maupun **EN** (Baris 1: Judul + Status Sync; Baris 2: Pencarian fleksibel + 5 tombol aksi), sehingga tinggi header tidak lagi melonjak saat mengganti bahasa.

* Pada sidebar tertutup (`[data-collapsed="1"]`) atau layar `>= 1360px`, header dikunci 1 baris rapi dengan `.srch-wrap` fleksibel (`130px–220px`) dan judul `text-overflow: ellipsis`.

### 12.14 N-Device Causal & Field-Level Merge Engine (`v2.9.35`)

* **Device ID & Server-Anchored Clock (`SL_SRV_OFFSET_MS`, `serverNow()`)**: Menghilangkan bias selisih jam lokal antar perangkat (`clock skew`).

* **3-Way Field-Level Diff (`_fieldTs` & `SL_SYNC_BASE_SNAP`)**: `save()` menandai timestamp hanya pada kolom yang benar-benar berubah, sehingga edit offline pada kolom berbeda di `N` perangkat (`cost` di HP + `paid/status` di Laptop + `note` di PC) tergabung 100% utuh tanpa *Lost Update*.

* **4-Class Semantic Merge (`index.html` & `Code.gs.txt` `mergeRecordFieldDelta_`)**:

  1. Progres monoton (`paid`, `stage`, dan seluruh timestamp `booking.sop`) tidak mundur.

  2. Teks bebas (`note`) digabung aman (`[Sync]:`) bila dua perangkat mengubah catatan secara independen.

  3. Penambahan biaya/overtime (`_deltaEvents`) digabung via *Set Union* oleh `id` agar tidak ada kasbon/lembur yang hilang.

  4. Bentrok nyata pada kolom skalar kritis yang sama masuk ke `S._conflicts` dengan UI 1-klik (**Pakai Versi Saya** / **Pakai Versi Cloud**) di halaman Notifikasi.

* **Tombstone Timestamp Guard & Client SOP Version Bump**: Penghapusan (`_deletedIds`) membandingkan `delTs >= updated_at` untuk mencegah *zombie data*, dan `sop_client_action` kini memanggil `bumpGlobalVersion_(ss)` agar Owner langsung menerima progres Client.

### v2.9.36 – v2.9.38 (UI Motion, Help Center & Consistency Sync)

* **Progressive Disclosure & Morphing Cards (`css/app.css`, `index.html`)**: Smooth `grid-template-rows: 0fr -> 1fr` `.sl-collapse` and `.sl-tog-card` transitions for *Catat Job* (`#jf_crew_box_wrap`), *Pengaturan → Jam Operasional AI* (`timeGuardOn`), and *Master Data* (`toggleMstEdit`) with zero focus-ring clipping, `prefers-reduced-motion` / `[data-anim="none"]` guards, and Tier-1 shadow reduction.

* **Help Center & `(?)` Tooltip Alignment (`js/defaults.js`, `index.html`)**: Fixed missing `timeGuard` key in `GL_DATA`/`GL_LABELS`, added `delegasi`, `magicLink`, `syncConflict`, and `sortirFoto` glossary entries, prevented `<label>`/`<summary>` click propagation on `.hp` buttons, updated `renderHelp()` workflow & sync/offline docs, and bumped `app.css?v=2.9.38` + `sw.js` `v2.9.38`.

### v3.0.0 (Studio Layout Sub-App: Magazine Cetak & Carousel Sosmed)

* **Isolated `/studio/` Module (`studio/index.html`, `studio/js/layout-engine.js`)**: Pure client-side & offline-ready layout builder supporting **Carousel Sosmed** (`4:5` `1080×1350`, `3:4` `1080×1440`, 1–15 slides) and **Magazine Cetak** (`20×30`, `30×30`, `30×40` cm spread @ 300 DPI, 1–40 spreads) with orientation-aware auto-arrange, frame styles, print bleed/gutter guides, pre-flight checks, and pure-JS sequential **JPG**, **ZIP**, and **Multi-Page PDF** export.

* **Zero-Regression Bridge (`index.html`, `sw.js`)**: Added `Studio Layout` navigation alongside `Sortir Foto` (`goStudioSmooth`), inheriting Smart Log's brand title, theme, and language via `SL_STUDIO_BRAND`, and registered offline cache assets in `sw.js` `v3.0.0`.

### v3.1.0 (Studio Layout Overhaul: Editorial Frames, Textures, Typography & Interactive Canvas)

* **Modular Layout Engine (`studio/js/layout-engine.js`)**: Upgraded with 8 color `THEMES`, 5 procedural `TEXTURES` (*solid, velvet, grain, gradient, split_horizon*), 9 procedural `FRAMES` (*clean, rounded, border, polaroid, matte, stamp, torn, arch, oval*), 5 editorial `FONT_PAIRINGS` (*editorial, classic, luxury, romantic, modern*), 5 procedural `STICKERS` (*none, wax_seal, stamp_heart, floral_corner, date_badge*), 12 Carousel templates, 8 Magazine Spread templates with live `renderTemplateSvg()` thumbnails, and 5 one-click `SERIES_PRESETS` with auto B&W alternation (`bwPattern: 'alt'`) and 3-column footer/micro-corner typography.

* **Interactive Studio Canvas (`studio/index.html`)**: 4-tab right inspector (`Layout`, `Gaya`, `Teks`, `Slot`), non-blocking Google Fonts with `document.fonts.ready` redraw, direct canvas `pointerdown`/`pointermove`/`pointerup` drag-to-pan, per-slot photo filter (`color`, `bw`, `warm`), 25-step Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), live filmstrip page thumbnails + reorder controls, and sequential memory-safe JPG/ZIP/PDF export.

### v3.2.0 (Studio Layout Expansion: Scrapbook, 35mm Film, Freeform Typography & Custom PNG Stickers)

* **Expanded Visual Library (`studio/js/layout-engine.js`)**: Expanded to 12 `THEMES` (added *Terracotta Clay, Dusty Blue, Champagne Silk, Newspaper Zine*), 7 `TEXTURES` (added *Canvas Linen, Editorial Vignette*), 11 `FRAMES` (added *35mm Film Strip, Double Gold Rule*), 9 `STICKERS` (added *Washi Tape, Monogram Crest, Editorial Rule, Custom PNG Sticker* with X/Y/Scale positioning), 6 `PHOTO_FILTERS` (*Original, B&W, High-Contrast Noir, Warm Film, Classic Sepia, Matte Fade*), 18 Carousel templates + 12 Magazine Spread templates (including rotated Scrapbook/Polaroid Scatter, 35mm Filmstrip, Magazine Masthead, and Quote/Chapter Divider slides), and 8 one-click `SERIES_PRESETS`.

* **Typography Freedom & Custom Overlays (`studio/index.html`)**: Added multi-line Editorial Quote/Story paragraphs (`inpQuote`), vertical side-edge typography (`inpEdgeText`), title scale/X/Y offset and custom color picker, custom PNG/SVG sticker/logo upload (`#stickerInput`) with X/Y/Scale sliders, and dynamic filter selector.

### v3.3.0 (Curated Graphic Assets, Ornate Baroque Frames, Offline Fonts & 28 Magazine Print Spreads)

* **Clean Print Magazine Mode**: Added 28 print-ready `magazine` spread templates (0–12 photos) with slot-count filter bar and automatic `clean_gallery_print` default when switching to Magazine Cetak.

* **Bundled Transparent Asset Library (`studio/assets/`)**: Integrated 24 curated transparent PNG stickers (*Washi Tape, Torn Papers, Botanicals, Envelopes, Vintage Stamps, Quote Clippings*), 2 ornate baroque oval frames (`oval-gold.png`, `oval-bronze.png`), luminance ribbed velvet texture, and 12 offline `@font-face` editorial & signature font files (including *Brittany Signature, Alex Brush, Cerita Senja, Playfair Display, Cormorant Garamond, Cinzel, Montserrat, Bebas Neue*).

### v3.4.0 (Full-Scale Aesthetic Expansion: 52 Magazine Spreads, 34 Series Presets, 27 Frames, 42 Font Pairings, 49 Stickers)

* **Complete Editorial Library (`studio/js/layout-engine.js`, `studio/index.html`)**: Expanded to 52 clean print `magazine` spread templates (0–12 photos), 34 curated `SERIES_PRESETS`, 27 `FRAMES` (including 11 real baroque/floral/scrapbook PNG frames), 42 `FONT_PAIRINGS` backed by 22 local offline font files across 13 families, 15 `TEXTURES` (including 8 real corduroy/linen/paper photo textures from user packs), and 49+ transparent PNG sticker assets.

### v3.4.1 (Print-Lab Magazine Sizes, Closed/Spread Basis & Bleed Guides)

* **11 Standard Print Sizes (`studio/js/layout-engine.js`, `studio/index.html`)**: Added all 11 print sizes (*15×15, 15×21, 20×25, 20×30, 30×20, 25×30, 30×30, 30×40, 20×50, 20×60, 25×60 cm*) with `resolvePreset(presetId, magBasis, bleedMm)` supporting **1 Halaman Tertutup (×2 Bentang)** vs **Bentang 2 Halaman**, **0/3/5 mm Bleed** expansion, trim/safe/spine preview guides, and sheet/page counter.

### v3.4.2 (Smart Dynamic Auto-Layout — ✨ Susun Otomatis Expert Engine)

* **Active Canvas Aspect Awareness**: `autoArrangePages` now resolves exact trim dimensions via `resolvePreset(presetId, magBasis, bleedMm)` so slot aspect calculations match all 11 magazine sizes (including `15×15`, `20×60`, `25×60`) and carousel ratios.

* **Auto Page-Count & Zero-Leftover Packing**: Automatically scales page/spread count to fit all uploaded photos (up to 15 Carousel slides / 40 Magazine spreads) with zero leftover photos and zero empty slots.

* **Dynamic Template Scoring & Editorial Pacing**: Evaluates templates against a lookahead photo window using log-aspect distortion, orientation-flip penalties, hero-slot priority, anti-repeat cooldowns, and breather spacing after dense spreads.

* **Face-Safe Upper-Third Framing**: Automatically applies `panY = 0.36` when a portrait photo is placed into a wider slot so heads/faces stay framed cleanly.

### v3.5.0 (Fase 4: IndexedDB Auto-Save, Sortir Foto Handoff & 5W+1H Context)

* **5W+1H Editorial Context (`MOMENT_TYPES`)**: Added event category selector (`wedding`, `prewedding`, `family`, `graduation`, `travel`, `product`, `general`) and Venue/Location (`inpLocation`) in `/studio/` so `autoArrangePages` generates context-aware chapter headings, non-repeating editorial quotes, and vertical edge text (`Date • Location`).

* **IndexedDB Project Auto-Save (`studio/js/studio-db.js`)**: Automatically persists active Studio project settings, pages, uploaded photo blobs, and custom PNG stickers into `SmartLogStudioDB`, restoring seamlessly on reload with a `Reset` button.

* **Sortir Foto → Studio Layout Handoff**: Added `Kirim ke Studio Layout` (`#btnSendToStudio`) in `/sortir/` to transfer `Terpilih` photos directly via `SmartLogStudioDB` into `/studio/?from=sortir` and auto-arrange immediately.

### v3.6.0 (Tahap B: Polish Carousel/Magazine, 34 Series Presets & Studio Workspace)

* **72 Bilingual Templates**: Added `nameEn` to all 18 Carousel and 52+ Magazine templates for complete ID/EN synchronization.

* **Diversified 34 Series Presets**: Curated distinct 4-step `magazineSeq` print rhythms across all 34 Series Presets (clean editorial, hairline, matte passpartout, border, 35mm filmstrip) while keeping Magazine Cetak free of tacky ornaments.

* **Studio Workspace & Zoom Polish**: Added Canvas Zoom/Fit (`−`, `Fit`, `+`), 1-click Duplicate Page (`⧉`), wider 348px inspector pane, and complete section header localization.

### v3.6.1 – v3.6.2 (35mm Filmstrip Orientation & 42 Carousel Templates)

* **Orientation-Aware `film35` Frame (`studio/js/layout-engine.js`)**: Rewrote `film35` perforation cutouts to dynamically use `page.bgColor || theme.bg` and adapt sprocket holes horizontally (landscape slots) vs vertically (portrait slots), paired with natural 3:2 proportions on `c_filmstrip_3`.

* **Carousel Expansion (`18 → 42` Templates)**: Added 10 true zero-border edge-to-edge full-bleed templates (*Edge Full*, *Edge Title Bottom* with `bottomScrim` readability gradient, *Top Bleed + Quote*, *Bleed Split V/H*, *Edge PiP*, *Bleed Trio*, *1+2 Bleed*, *Bleed 2×2*, *Bleed 3×2*) plus 14 editorial/asymmetric/arch/mosaic/8–9 photo layouts, all with bilingual ID/EN names and aspect-aware `getAdaptedSlots()` across 5 Carousel ratios (`4:5`, `3:4`, `1:1`, `9:16`, `16:9`).

### v3.6.3 – v3.6.5 (Gallery White Fix, Custom Page Background & HD Sticker Audit)

* **Clean Gallery White (`minimal`) & Custom `bgColor`**: Updated `THEMES.minimal` (`bg: #FFFFFF`, `card: #F1F2F4`) so Magazine spreads render on crisp pure white without yellowish tint against slots, toned down `duotone_wash` on light themes, and added per-page/all-page custom color picker (`#inpBgColor`) in `#rp_style`.

* **Sticker Library Consolidation (`53` PNGs in `studio/assets/stickers/`)**: Moved `floral-peony.png`, `heart-stamp.png`, and `wax-seal.png` into `studio/assets/stickers/`, upgraded 12 `pack-sage-*` and `pack-vintage-*` assets to 1542–2481 px HD PNGs, added `wax-seal-sage.png` and `tag-olive-twine.png`, and purged 5 low-resolution/defective assets (`floral-lavender-sprig`, `pack-sage-6`, `clip-brass-vintage`, `floral-marigold`, `brooch-daisy-gold`).

### v3.7.0 (Tahap C: Z-Order Layering Panel & Direct Canvas Manipulation)

* **Z-Order Layer Engine (`ensurePageLayers` in `studio/js/layout-engine.js`)**: Added per-page `layers`, `extraTexts`, and `extraStickers` rendering pipeline with visibility (`👁`), lock (`🔒`), opacity (`10%–100%`), forward/backward Z-ordering (`↑`/`↓`), and bounding-box hit-testing (`canvas._hitBoxes`, `canvas._resizeHandle`).

* **Layer Tab & Direct Canvas Editing (`studio/index.html`)**: Added 5th inspector tab (`Layer`) with `+ Teks Bebas` and `+ Stiker Baru`, Canva-style selection box + corner resize handle, top-to-bottom click-drag on canvas for text/stickers/slots, double-click text-to-edit shortcut, and keyboard arrow nudging / `Delete` removal.

### v3.7.1 – v3.7.5 (Unified Dark/Light Contrast, SVG Icon Audit & Offline Sync)

* **Unified Soft Charcoal Dark Palette (`#181A20` / `#21242C` / `#2A2E38`)**: Harmonized dark theme surfaces across `index.html` (`studio-default`), `sortir/index.html`, and `studio/index.html`, with `smartlog.v4.unified` live resonance for theme, language, accent color, and brand name.

* **Global Contrast & `<select>` Audit (`css/app.css`, `sortir/index.html`, `studio/index.html`)**: Replaced hardcoded `color: #fff` on accent backgrounds with `color: var(--on)` (YIQ guard), added `color-scheme` and `select option` theming across all 3 apps, and darkened light-mode `--muted` in Sortir Foto.

* **SVG Icon Dictionary Audit (`index.html`, `smart-log-v2.html`)**: Added the 5 missing `IC` SVG definitions (`link`, `msg`, `palette`, `sliders`, `sparkles`) so all 28 `ic(...)` call sites resolve across 36 defined icons.

* **Studio Favicon Sync (`studio/index.html`)**: Menambahkan `<link id="appFavicon">` beserta `syncStudioFavicon()` yang tersinkronisasi dengan `smartlog.v4.unified` (`cfg.tabIcon`, `cfg.acc`, `cfg.brandName`, `cfg.brand`) dan fallback ikon grid Studio Layout agar tab browser tidak lagi menampilkan ikon bola dunia standar.

* **Offline & Cache Synchronization (`sw.js`, `studio/index.html`)**: Updated `studio-db.js?v=3.7.5` and `layout-engine.js?v=3.7.5`, added offline shell caching for `/studio/` and on-demand caching for `/studio/assets/*` in `sw.js` `v3.7.5`.

* **Verified Production Inventory (`v3.7.5`)**: `16` Output Presets (`5` Carousel + `11` Magazine), `42` Carousel Templates, `52` Magazine Spreads, `34` Series Presets, `12` Canvas Themes, `15` Textures, `27` Frames, `42` Font Pairings (`22` font files), `53` PNG Stickers, and `36` SVG UI Icons.

### v3.8.0 (Creative Upgrade, Drag & Drop, Touch Ergonomics & Export Safety)

* **Editorial Themes & Art-Direction (`studio/js/layout-engine.js`)**: Menambahkan 10 tema kurasi bertaraf majalah (`Kinfolk Warm Alabaster`, `Vogue High-Contrast Noir`, `Tuscan Clay & Olive`, `Kyoto Mist`, `Parisian Silk`, `Midnight Velvet Gold`, `Amalfi Sunlit Linen`, `Nordic Slate`, `Cinematic Kodachrome`, `Botanical Archive`) sehingga total menjadi `22` tema dan `39` Series Presets.

* **16 Template Non-Boxy Baru (`studio/js/layout-engine.js`)**: Menambahkan `8` Carousel (`50` total) dan `8` Magazine Spread (`60` total) bertipe *Layered Overlap/Inset*, *Editorial Negative Space (Breather)*, *Cinematic Letterbox 2.39:1*, serta *Contact Strip / Darkroom Sheet* lengkap dengan penomoran frame film dan bayangan inset.

* **Anti-Monotony Rhythm (`autoArrangePages`)**: Memperkuat penalti kepadatan beruntun agar halaman *breather* lega otomatis menyelingi halaman padat.

* **Drag & Drop & Ergonomi Sentuh (`studio/index.html`)**: Mendukung seret-lepas foto dari tray langsung ke slot kanvas maupun file dari desktop, efek redup pada foto terpakai + filter tray (`Semua`/`Belum`/`Dipakai`), tombol 1-klik `↻ Variasi`, `touch-action: manipulation`, serta perluasan area sentuh *resize handle* di perangkat mobile/tablet.

* **Keamanan Memori Ekspor & Offline (`studio/index.html`, `sw.js`)**: Menunggu `document.fonts.ready` sebelum ekspor JPG/ZIP/PDF, menambahkan pengaman `beforeunload` selama ekspor, jeda `35ms + requestAnimationFrame` antar-halaman, perbaikan variabel `--mu` pada `#saveStatus`, dan pembaruan cache `smartlog-offline-v3.8.0`.

### v3.9.0 – v3.9.1 (Structured Workflow Bar, Contextual Quick Bar, Grid Overview & Live DPI Badges)

* **Guided 3-Step Workflow & Collapsible Panels (`studio/index.html`)**: Menambahkan *Workflow Bar* (`1. Foto` → `2. Tata Letak & Gaya` → `3. Siap Ekspor` dengan status *Pre-Flight* langsung terlihat) serta tombol lipat panel kiri/kanan (`◧ Foto`, `Desain ◨`) untuk memaksimalkan ruang kanvas.

* **Contextual Quick Bar (`#ctxQuickBar`)**: Toolbar mini kontekstual di atas kanvas untuk aksi cepat 1-klik sesuai seleksi (`Zoom −/+`, `B&W`, `★ Utama`, `Kosongkan` untuk slot; `Edit Properti`, `Hapus` untuk teks/stiker).

* **Drag-Reorder Filmstrip & Grid Overview (`G`)**: Mendukung seret-lepas urutan halaman langsung di strip bawah serta modal **`⊞ Semua Halaman`** (shortcut `G`) untuk meninjau, melompat, menduplikat, atau menghapus halaman dalam satu tampilan grid.

* **Live Low-Res DPI Badge (`studio/js/layout-engine.js`)**: Menampilkan lencana peringatan resolusi (`⚠ XXX dpi` / `⚠ Low-Res`) di sudut slot saat pratinjau jika kualitas foto di bawah ambang cetak (`< 180 dpi`), tanpa ikut terekspor.

* **Bugfix & Cache (`studio/index.html`, `sw.js`)**: Mengekstrak `addPhotoFiles()` agar *drag-and-drop* file dari desktop berjalan mulus tanpa error runtime, dan memperbarui cache ke `smartlog-offline-v4.0.0`.

* **Responsivitas Tablet & Mobile (`v3.9.1`)**: Menyembunyikan tombol lipat desktop di `< 1024px`, mencegah `.hide-left`/`.hide-right` mengunci tab mobile, menjadikan `.wf-bar` dan `.ctx-bar` horizontal-scroll di layar sempit, serta menyesuaikan Grid Overview ke 2 kolom di ponsel.

### v3.9.2 — Studio Layout Deep Audit, Bug Fixes & Unified Inline SVG System

* **System & Runtime Bug Fixes**:

  * Removed duplicate low-res DPI warning overlay block in `studio/js/layout-engine.js` (`drawSlotAt`) and replaced canvas emoji prefix with clean `! ` indicator.

  * Fixed `ReferenceError: renderThumbnails is not defined` on custom page background color input (`#inpBgColor`) by calling `renderStrip()`.

  * Fixed undefined CSS custom property `var(--border)` -> `var(--bd)` in custom background color section.

  * Fixed `applyLanguage()` overwriting `<h4>` #10 (`Posisi & Ukuran Judul`) and `#lblSlotIdx` span, and preserving inline `<svg>` icons on buttons across ID/EN switches.

  * Upgraded `#btnNextTpl` to use `E.changePageTemplate()` (preserving slot filters, zoom, and pan) and added full drag-to-reorder support on `#gridModalBody` cards (`G` Grid Overview).

* **100% Emoji Removal & Inline SVG Icons**: Replaced all UI emojis and unicode pictographs in `studio/index.html` with a unified `IC` / `ic()` 24x24 `stroke="currentColor"` SVG icon system.

### v3.9.3 — Asset Optimization (WebP + WOFF2) & Repository Cleanup

* **Sticker & Frame WebP Conversion (`studio/assets/stickers/`, `studio/assets/frames/`)**: Resized `53` stickers (max `800px`) and `11` ornate frames (max `1400px`) and converted from raw PNG (`36.80 MB` combined) to lossless-alpha **WebP RGBA** (`3.68 MB` combined), updating all references in `studio/js/layout-engine.js` and `sw.js`.

* **Font WOFF2 Compression (`studio/assets/fonts/`)**: Converted all `22` TTF/OTF bundled fonts (`4.71 MB`) to **WOFF2** (`1.24 MB`) and updated `@font-face` declarations in `studio/index.html` and `sw.js`.

* **Single Root Shell Cleanup**: Removed redundant `smart-log-v2.html` (updating `404.html`, `offline.html`, and `sw.js` to point exclusively to `index.html`), reducing total repository ZIP footprint from `40.54 MB` down to `~6 MB` with full GitHub Pages compatibility.

### v3.9.4 — HiDPI / 4K–8K Adaptive Preview & High-Quality Canvas Smoothing

* **HiDPI / 8K Adaptive Preview (`studio/index.html`)**: Upgraded `drawPreview()` from fixed `960px` to device-pixel-ratio and zoom-aware scaling (`1280px` cap on mobile `< 768px`, up to `1920px` on HiDPI/4K/8K desktop displays) and re-renders crisp pixels on `#btnZoomIn`.

* **High-Quality Canvas Resampling (`studio/js/layout-engine.js`)**: Enforced `ctx.imageSmoothingEnabled = true` and `ctx.imageSmoothingQuality = 'high'` inside `renderPageToCanvas()` for artifact-free scaling across all preview and 300 DPI export targets.

### v3.9.5 — Tablet/Mobile Touch Ergonomics & Canvas Interaction Polish

* **Touch Target Hardening (`@media(pointer:coarse)` in `studio/index.html`)**: Expanded touch hit targets across `.lbtn` (`34×34px`), `.btn.sm` (`38px`), `.tray-filter .btn` (`36px`), `.seg button` (`36px`), `.rtab`, `.wf-step`, `.sw-btn`/`.tpl-btn` (`40px`), and `input[type="range"]` (`28px`), plus `env(safe-area-inset-bottom)` padding on mobile strips/panes and 3–4 column grids on `600px–1023px` tablets.

* **Mobile Stage Space & UX Sync**: Added `.stage-tools` horizontal scroll strip on `<= 767px`, `renderCtxQuickBar()` sync on direct canvas `pointerdown`, `pointercancel` drag cleanup, and automatic return to Canvas tab on `< 1024px` once page slots are filled from the photo tray.

### v3.9.6 — Visual Asset/Font Galleries & Full-Spectrum Layer Inspector

* **Visual Pickers (`#texGrid`, `#frameGrid`, `#stickerGrid`, `#fontGrid` in `studio/index.html`)**: Replaced text-only `<select>` discovery with scrollable visual thumbnail galleries showing live `.jpg` textures, `.webp` Baroque frames & stickers, CSS procedural frame/texture previews, and live-rendered `Aa Bb` typography previews for all `42` font pairings.

* **Full-Spectrum Layer Inspector (`renderLayerPanel` & `#layerPropBox`)**: Added complete in-place property controls for every layer type (`slot:i` filter/zoom/pick/clear, `text` title/subtitle/quote/edge/scale/color, `sticker` scale/style jump, `xtext`/`xsticker` duplicate), a touch-friendly Precision Nudge D-Pad (`← ↑ ↓ →`) for tablet/mobile, `dblclick` slot-to-photo flow, and fixed `nameEl.innerHTML` SVG preservation on free-text rename.

### v3.9.7 — Anti-Squash Typography, Proportional Frames & Sticker Hit-Box Fix

* **Zero-Squash Typography (`drawFittedText` in `studio/js/layout-engine.js`)**: Replaced all `ctx.fillText(..., maxW)` calls (which horizontally compressed glyphs on long titles/subtitles/footers) with proportional font-size fitting so typography always keeps its true editorial proportions.

* **Proportional Baroque Frames & Ornaments**: Fitted `pngFrameMeta` oval/round frames proportionally inside slot bounds (`fBox`) and aligned photo clip masks directly to `fBox` so Baroque frames never stretch or squash in square/landscape slots; enforced `naturalHeight/naturalWidth` aspect ratio on `wax_seal` and `stamp_heart`.

* **Interactive Ornament Hit-Boxes (`drawStickerOverlay`)**: Returned accurate normalized `hitRect` coordinates for `custom_png` and `png:*` overlays so main page stickers are directly selectable, draggable, and resizable on canvas.

### v3.9.8 — Full Studio Audit Fixes (Layer API, Bilingual Templates & Offline WOFF2/Sticker Precache)

* **Layer Inspector API Fixes (`studio/index.html`)**: Fixed `E.FILTERS` -> `E.PHOTO_FILTERS` (prevented `TypeError` when selecting photo slot layers) and replaced `E.createEmptySlot(null)` with explicit default slot object `{ photoId: null, zoom: 1, panX: 0, panY: 0, filter: 'color' }`.

* **100% Bilingual Template Coverage (`studio/js/layout-engine.js`)**: Added `nameEn` labels to `m_10_mosaic`, `m_10_hero2_8mini`, and `m_12_story_grid` (all `110` templates verified bilingual).

* **Complete Offline Asset Cache (`sw.js`)**: Added `woff2` to the `/studio/assets/` cache-first regex and precached all `50` remaining `.webp` stickers in `CORE_ASSETS` (`95/95` Studio assets verified).

### v3.9.9 — Full Smart Log ↔ Studio Layout Theme, Moodboard, Brand & Favicon Synchronization

* **Moodboard & Accent Token Sync (`index.html`, `studio/index.html`)**: Added `syncStudioBrandCache()` in `index.html` (invoked in `applyThemeTokens()`, `applyTabBranding()`, and `goStudioSmooth()`) and embedded Smart Log's 5 calibrated moodboards (`studio-default`, `midnight-peach`, `cobalt-cyber`, `velvet-obsidian`, `nordic-alabaster`) in `studio/index.html`. `applySmartLogTheme()` now syncs `--bg`, `--pn`, `--pn2`, `--bd`, `--tx`, `--mu`, `--pr`, `--pr2`, `--on` (contrast foreground), and `<meta id="appThemeColor">` instead of only toggling `data-theme="dark"`.

* **Uploaded Brand Logo & Tab Title Parity (`studio/index.html`)**: Fixed `readSmartLogPrefs()` to read top-level `d.brand` (plus `d.cfg.brand`/`d.cfg.brandLogo` fallback), `d.cfg.tabTitle`, `d.cfg.moodboard`, and `d.cfg.lastDarkMoodboard`. `syncStudioFavicon()` now mirrors `index.html` adaptive rounded-rect favicon rendering for uploaded logos (`logo`), camera (`cam`), initials (`initials`), or blank (`none`), while `applyLanguage()` and the cross-tab `storage` listener keep `<title>` (`<tabTitle> — Studio`) and live theme updates synchronized without reload.

### v4.0.0 — Full Canvas/Layer Editability (>90%), Pointer Drag Layers, True Font/Texture/Frame/Sticker Previews & 100% ID/EN

* **Full Element & Slot Editability (`studio/js/layout-engine.js`, `studio/index.html`)**: Split monolithic `text:main` into independent `text:main` (title/subtitle + custom font & alignment), `quote:main` (story/quote + align/color/scale/offset), and `footer:main` (editable `footerLeft`/`footerCenter`/`footerRight` + vertical `edgeText`, scale/color/offset). Added `pg.slotBoxes` & per-slot `frameId` override with `Geser Foto / Geser Bingkai` (`slotDragMode`) and corner resize handles on every `slot:*`, `quote:main`, `footer:main`, `sticker:main`, `xtext:*`, and `xsticker:*` layer across all 110 templates & 39 Series Presets.

* **Cross-Device Pointer Drag-to-Reorder Layers (`#layerList` in `studio/index.html`)**: Added `.layer-grip` drag handles with `touch-action: none` and unified Pointer Events (`pointerdown`/`pointermove`/`pointerup`/`pointercancel`) so layers can be dragged up/down smoothly with mouse, tablet touch/stylus, or mobile touch.

* **True Font, Texture, Frame & Sticker Visual Previews (`studio/index.html`, `studio/js/layout-engine.js`)**: Declared all `22` bundled `.woff2` font weights (`300`/`400`/`500`/`600`/`700`/`900`), added Google Fonts (`Bodoni Moda`, `Libre Baskerville`, `EB Garamond`) for Windows/cross-OS serif accuracy, and rendered dual-font pairing samples in `#fontGrid`. Fixed `png:` sticker prefix bug (all `50` `.webp` stickers now render their real artwork + custom SVG previews for vector ornaments), eliminated `.vpick-grid` horizontal overflow (`minmax(0, 1fr)`), and rebuilt distinct procedural previews for `#texGrid` and `#frameGrid`.

* **100% ID / EN Studio Localization (`studio/index.html`)**: Replaced fragile positional `h4Map` with explicit `data-i18n-id` / `data-i18n-en` attributes across all Studio headings, field labels, and buttons so every panel switches completely between Indonesian and English.

### v4.1.0 — Priority #1 Studio Export Speed (150/300 DPI + Split Spread), FaceBoxes Auto-Framing & Tray Sort/Batch Insert

* **Adaptive Export Quality (`150 DPI` vs `300 DPI`) & Magazine Split Pages (`studio/index.html`)**: Loaded `../js/device-profiler.js` in Studio Layout so `Tier 1–2` low-RAM mobile/tablet devices auto-default to `150 DPI (Draft WA)` (`0.5×` scale) while Desktop defaults to `300 DPI (Cetak Lab)` (`1×` scale), preventing OOM on large spreads. Added `#chkSplitSpread` in Magazine mode to export Left & Right single pages sequentially (`renderPageToSplitJpegBytes`, releasing each half-canvas immediately with `width = 0; height = 0`) into JPG downloads or ZIP (`page-01-L.jpg`, `page-01-R.jpg`).

* **`faceBoxes` Inheritance & Auto-Framing (`sortir/js/studio-ui.js`, `studio/js/layout-engine.js`, `studio/index.html`)**: `handleSendToStudio()` now forwards compact normalized `faceBoxes`, `primaryFaceBox`, and `exifTs` via `SmartLogStudioDB.saveSortirHandoff()`. Added `computeFaceAutoPan()` in `layout-engine.js` (used by both `autoArrangePages()` and manual/batch slot placement) to center single faces or multi-face groups safely without forehead/chin cropping, keeping the `panY = 0.36` fallback when no face metadata is present.

* **Photo Tray Sorting & Multi-Select Batch Insert (`studio/index.html`)**: Added `#selTraySort` (`Urutan Upload`, `Kronologis EXIF`, `Nama File A–Z`) backed by a lightweight 64 KB `DataView` `DateTimeOriginal` parser (`readExifTimestamp()`), plus `#btnTrayMulti` & `#trayBatchBar` (`Masukkan ke Halaman Ini`) for multi-photo selection and one-tap batch slot filling across Desktop, Tablet, and Mobile.

* **Dead-Code Cleanup & Cache Sync**: Removed unused `persistBrandPrefs()` in `studio/index.html` and bumped `sw.js` cache to `smartlog-offline-v4.1.0`.

### v4.2.0 — FLIP Live Layer Reorder, Magnetic Snap Guides, Copy Page Style, 8-Draft Manager & Close-Up UI/UX Polish

* **FLIP Live Layer Reorder (`#layerList` in `studio/index.html`)**: Replaced static drop-border previews with real-time DOM displacement and `FLIP` (`transition: transform 200ms cubic-bezier(0.2, 0, 0, 1)`) during `pointermove`, paired with elevated `.layer-row.dragging` (`scale(1.02)`) and `#layerDropLine` for smooth mouse and touch reordering.

* **Magnetic Snap Guides (`studio/index.html`, `studio/js/layout-engine.js`)**: Added `±1.5%` magnetic snapping (`SNAP_THR = 0.015`) to canvas horizontal/vertical centers (`50%`) and Magazine spine during box/element dragging, rendering live `1px dashed` cyan (`#06b6d4`) snap guides via `opts.snapGuides` in `renderPageToCanvas()`.

* **Copy Page Style & 8-Draft Project Manager (`studio/index.html`, `studio/js/studio-db.js`)**: Added `#btnCopyStyleNext` and `#btnCopyStyleAll` in `#rp_style` to duplicate `bgColor`, texture, frame, font, and typography scales/colors across slides in one click. Extended `SmartLogStudioDB` (`DB_VERSION = 1`) with `listDrafts()`, `saveDraftSnapshot()`, `loadDraftToActive()`, and `deleteDraft()` supporting up to 8 isolated projects (`draftId`-scoped `STORE_MEDIA` so `Reset` never wipes saved drafts and inactive draft blobs stay out of mobile RAM).

* **Close-Up Desktop, Tablet & Mobile UI/UX Fixes (`studio/index.html`)**: Locked Desktop sidebars (`>= 1024px`) to `100dvh` full-height stretch; consolidated `Download JPG` / `Export ZIP` / `Export PDF` into an `Export ▾` popover on `< 1024px`; made empty slot hint adaptive (`>= 1024px` left panel vs `< 1024px` top `Foto` tab); completed `data-i18n-id`/`data-i18n-en` coverage (`2. Layout & Style`, `All/Unused/Used`, `Size Scale`, `Offset X/Y`); aligned `#inpTitleColor` height to `38px`; and replaced native `#selTraySort` with a custom theme-matched rounded dropdown (`#traySortWrap`).

* **Offline Cache Sync**: Bumped `sw.js` cache to `smartlog-offline-v4.3.2` (`0` dead functions in `studio/index.html`).

### v4.3.0 — True Auto-Fit Canvas, Universal Custom Dropdowns, Unified Export Modal & Art Director `autoArrangePages`

* **True Auto-Fit Canvas, Pinch-Zoom & Spacebar Pan (`studio/index.html`)**: Added `fitCanvasToViewport()` driven by `ResizeObserver` on `#canvasBox` so Carousel & Magazine spreads always auto-scale proportionally across `320px–8K` screens without cropping; unlocked smooth `25%–300%` zoom (`setCanvasZoom`, `Ctrl/Cmd + Wheel`, two-finger pinch-to-zoom) and `Spacebar + Drag` viewport panning.

* **Universal Custom Dropdowns, Live Font Loading & Inspector Micro-Cards (`studio/index.html`)**: Added `syncCustomSelectUI()` / `syncAllCustomSelects()` upgrading all Studio `<select>` controls to theme-matched `.c-sel` popovers (`10px` radius, `padding: 7px 36px 7px 12px`, SVG chevron at `right: 12px`, `backdrop-filter: blur(12px)`). Added `document.fonts.load()` live loading status & auto re-render on `#fontGrid`, styled `.rpanel .grp` as micro-cards (`12px` radius, `36px+` touch targets), and completed 100% ID/EN localization (`data-i18n-id`/`data-i18n-en`, `#stageInfo`, `renderStrip()`, tooltips).

* **Unified Export & Print Settings Modal (`#exportSettingsModal` in `studio/index.html`)**: Consolidated `150 DPI`, `300 DPI`, `Custom DPI (72–600)`, `JPG`/`ZIP`/`PDF` format, Magazine Split Left/Right (`#chkSplitSpread`), Print Guides toggle, and live `#exportProgress` bar into a single clean modal.

* **Art Director `autoArrangePages` Upgrade (`studio/js/layout-engine.js`)**: Added `MOMENT_ART_DIRECTIONS`, `getPageFaceRectsNorm()`, `getStickerBoundsNorm()`, and `pickFaceSafeSticker()` so `autoArrangePages()` contextually pairs editorial frames, textures, harmonious color/B&W/film grading, and transparent stickers placed in **face-safe corners** without overlapping `faceBoxes`, while steering face-heavy photos to Hero slots (`area >= 0.30`) and preserving a Cover → Middle Contrast → Closing Quote storytelling arc.

* **Offline Cache Sync (`sw.js`, `studio/index.html`)**: Bumped script cache-busting query strings to `?v=4.3.0` and `sw.js` `OFFLINE_CACHE` to `smartlog-offline-v4.3.2`.

### v4.3.1 — 60 FPS GPU Animations, Fullscreen Presentation Mode, Interactive Pre-Flight Jump & IndexedDB Media Deduplication

* **60 FPS GPU Animations & Tactile Choreography (`studio/index.html`)**: Added `triggerCanvasAnim()` targeting static `#canvasBox` with explicit `void box.offsetWidth` reflows (`pgSlideNext`/`pgSlidePrev` `240ms`, `canvasDropSpring` `250ms` on slot drop, staggered filmstrip `stripRiseIn` after `btnAutoArrange`, tactile `:active` `scale(0.97)` feedback, desktop `modalPopIn`, and mobile bottom-sheet `modalSheetUp` on `#exportSettingsModal`), fully respecting `[data-anim="none"]` and `@media (prefers-reduced-motion: reduce)`.

* **Fullscreen Presentation / Client Proofing Mode (`studio/index.html`)**: Added `#btnPresentation` and clean `#presentModal` overlay (`showGuides: false`, `1 / N` counter, keyboard `ArrowLeft`/`ArrowRight`/`Esc`, and touch swipe navigation).

* **Interactive Pre-Flight Jump (`studio/js/layout-engine.js`, `studio/index.html`)**: Extended `runPreFlight()` with per-slot `{ pageIdx, slotIdx, type, dpi }` `items` and rendered clickable `.pf-jump-chip` badges inside `#exportSettingsModal` (`#exportPreFlightBox`) that close the modal and jump straight to the affected page, slot, and `Slot` inspector tab.

* **Cross-Draft IndexedDB Media Deduplication (`studio/js/studio-db.js`)**: Added `computeMediaFingerprint()` and `blob::` canonical blob records with `draftRefs` reference counting in `STORE_MEDIA`, eliminating duplicate photo blobs across up to 8 saved drafts and garbage-collecting orphaned blobs on draft deletion or project reset.

* **Offline Cache Sync (`sw.js`, `studio/index.html`)**: Bumped script query strings to `?v=4.3.1` and `sw.js` `OFFLINE_CACHE` to `smartlog-offline-v4.3.2`.

### v4.3.2 — Smart Color-Harmony Auto-Theme, Typography Pro Controls, Slot-to-Slot Drag Swap & Cross-Device Project JSON/Re-Link

* **Smart Color-Harmony Auto-Theme (`studio/js/layout-engine.js`, `studio/index.html`)**: Added `analyzePhotoPalette(photos)` (`32×32px` pixel sampling for luminance, warmth, and green dominance) paired with `#btnAutoTheme` (**Tema Serasi Foto**) and `#chkAutoTheme` (**Auto-Theme saat Susun**) to automatically pick harmonious `THEMES` (`botanical`/`sage`, `kinfolk`/`champagne`/`tuscan`, `velvet_gold`/`vogue_noir`, `kyoto`/`dusty_blue`, `ivory`).

* **Typography Pro Controls & Fill Empty Slots (`studio/index.html`, `studio/js/layout-engine.js`)**: Added `#rngLineHeight` (`1.0–2.0`) and `#rngLetterSpacing` (`-0.02em–+0.30em`) in `Text` tab rendered via `measureTrackedWidth()` + `drawFittedText()` across titles, subtitles, and quotes (also copied by `copyActivePageStyle()`), plus `#btnFillEmptySlots` (**Isi Slot Kosong Saja**) in `Layout` tab to populate empty slots using unused photos and `computeFaceAutoPan()` without disturbing existing pages.

* **Drag-and-Drop Slot-to-Slot Swap & Desktop Shortcuts (`studio/index.html`, `studio/js/layout-engine.js`)**: Enabled `Shift + Drag` (and swap-target cyan dashed highlight via `opts.swapTargetIdx`) to swap two slots including `zoom`, `panX/Y`, and `filter` with `canvas-drop-spring` feedback, alongside Desktop shortcuts (`ArrowLeft`/`ArrowRight` page switch, `0` Fit Canvas, `[` / `]` layer Z-order nudge).

* **Cross-Device `.json` Project Export/Import & Auto Re-Link (`studio/index.html`)**: Added `#btnExportProjectJson`, `#btnImportProjectJson`, and `#btnRelinkPhotos` (`webkitdirectory` filename matching) in `#draftModal` so mobile/tablet layouts can be transferred to Desktop for 300 DPI print export.

* **Offline Cache Sync (`sw.js`, `studio/index.html`)**: Bumped script query strings to `?v=4.3.2` and `sw.js` `OFFLINE_CACHE` to `smartlog-offline-v4.3.2`.

* **Deep Audit 110 Templates, 39 Series Presets, Sticker Hit-Boxes & Layered `.psd` Export (`studio/js/layout-engine.js`, `studio/index.html`)**:

  * **Template & Series Audit (`100%` Match)**: Verified all `39` `SERIES_PRESETS` (`carouselSeq` & `magazineSeq`) reference valid `TEMPLATES` (`50` Carousel + `60` Magazine), `FRAMES`, `TEXTURES`, and `STICKERS` with zero typos. Fixed slot/text vertical & horizontal clearance on `c_overlap_2`, `c_vstrip_3`, `c_overlap_inset_1`, `m_scrapbook_4`, `m_filmstrip_6`, and added `titleRight: true` layout support on `m_portrait_left_1` so titles and quotes sit cleanly in the right column without overlapping the left portrait.

  * **Studio UI/UX & Interaction Polish (`studio/index.html`)**: Replaced native OS `<input type="color">` pickers with theme-derived **Palette Swatch Bars** (`#bgSwatchBar`, `#titleSwatchBar`, `+ Kustom`, Hex readout); fixed `.canvas-box` flex overflow clipping at `150%–300%` zoom (`margin: auto` + empty-area pan); fixed `#fontGrid` true font previews for single-weight `400` scripts/display fonts; expanded sticker offsets to `-0.55..+0.55` and scale to `0.25..2.50`; added subtle `.stage` studio dot-grid, centered `.stage-tools`, polished `#draftModal` header (`×` top-right), and added `doSplit` support to PDF export.

  * **Sticker Hit-Box & Edge Safety (`studio/js/layout-engine.js`)**: Fixed `top_edge` (`Rangkaian Perangko Atas`) vertical anchor (`Math.max(drawH * 0.52, H * 0.06)`), added `primaryRect` fallbacks for 0-slot templates, and returned accurate `hitRect` bounds across `wax_seal`, `washi_tape`, `monogram_crest`, `editorial_rule`, `floral_corner`, `stamp_heart`, and `date_badge`.

  * **Pure-JS Layered `.psd` Export (`buildPsdBlob` in `studio/js/layout-engine.js`, `#btnExportPsdQuick` in `studio/index.html`)**: Added `captureLayers` mode to `renderPageToCanvas()` and `buildPsdBlob()` (`8BPS` 8-bit RGB with per-layer tight bounding boxes, planar RGBA channels, layer opacity, and flattened composite preview) for exporting active pages as Photoshop- and Affinity-editable `.psd` files.

### v4.3.3 — Extreme Deep-Audit Hardening (Streaming PSD RAM, Lazy-Asset Export Sync, ObjectURL Cleanup & Offline Sortir Pre-Cache)

* **Streaming `.psd` Layer Extraction & Pixel Cap (`studio/js/layout-engine.js`, `studio/index.html`)**: Added `extractPsdLayerData()` inside `renderPageToCanvas()` (`captureLayers` mode) to extract tight bounding boxes and planar RGBA channels per layer immediately and release temporary `<canvas>` backing stores on every iteration, paired with an adaptive pixel ceiling (`12 MP` for Tier 1–2 devices, `28 MP` for Desktop) in `renderPageToPsdBlob()` to prevent OOM crashes on large Magazine spreads.

* **Lazy-Asset Export Barrier (`studio/js/layout-engine.js`, `studio/index.html`)**: Added `ensureAssetsForPages()` (with 3-second offline-safe timeout) awaited in `#btnRunUnifiedExport` before rendering JPG, ZIP, PDF, or `.PSD` so recently selected textures, Baroque frames, and stickers are guaranteed to be decoded prior to export.

* **ObjectURL Lifecycle & `.json` Import Validation (`studio/index.html`)**: Added `revokePhotoUrls()` on draft loads, project resets, `.json` imports, and photo re-linking to eliminate `blob:` memory leaks, and hardened `#importJsonInput` with `presetId`/`themeId`/`fontId` validation plus full mode/select/theme UI synchronization.

* **Full Offline Pre-Cache (`sw.js`, `studio/index.html`)**: Added all 7 `/sortir/js/*.js` modules (`culling-worker.js`, `db-session.js`, `file-adapter.js`, `lru-cache.js`, `raw-extractor.js`, `studio-ui.js`, `worker-pool.js`) to `CORE_ASSETS`, bumped `OFFLINE_CACHE` to `smartlog-offline-v4.3.3`, and updated Studio script query strings to `?v=4.3.3`.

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

  * Seluruh koordinat `box: [bx, by, bw, bh]` pada 11 bingkai `.webp` (`oval_gold`, `oval_gold_2`, `oval_crest`, `oval_bronze`, `oval_silver`, `oval_champagne`, `oval_rosegold`, `oval_ivory`, `oval_floral_blue`, `oval_floral_cream`, `round_scrapbook`) dikalibrasi ulang terhadap lubang transparan aktual file `.webp` dengan *bleed overlap* tipis (\~0.7%) agar foto masuk rapat tanpa celah maupun bocor keluar ukiran.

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

### Update Log `v4.4.2` (Gelombang 1 Fitur Pro — Out-of-Frame Resize & Magnetic Snap, Pasteboard Selection Overlay, & Bring to Center)

* **1. Canvas-Anchored Out-of-Frame Resize & Soft Magnetic Snap (`studio/js/layout-engine.js`, `studio/index.html`)**:

  * Memperluas batas posisi dan ukuran/skala seluruh elemen kanvas untuk mendukung *bleed* & *pasteboard* di luar kanvas: Slot Foto (`w/h: 0.04..3.00`, `x/y: -1.50..+2.50`), Ornamen & Stiker (`scale: 0.15..5.00`, `x/y: -1.50..+1.50`), dan Teks (`scale: 0.40..4.00`, `x/y: -1.50..+1.50`, `xt.fontSize: 0.012..0.16`) di seluruh handler seret/resize, slider UI, input `#layerPropBox`, multi-select, nudge, dan sanitasi impor `.json`.

  * Menambahkan tarikan magnetik lembut `±1.5%` (`SNAP_THR = 0.015`) pada tepi `0%`, `50%`, dan `100%` kanvas saat menggeser maupun me-resize slot foto sebelum terlepas mulus ke area luar kanvas.

* **2. Pasteboard Selection Overlay (`#pasteboardOverlay` di `studio/index.html`)**:

  * Menambahkan lapisan SVG vektor melayang (`overflow: visible`) tepat di atas `#previewCanvas` (tersinkron otomatis di `drawPreview()` dan `applyCanvasZoom()`), sehingga garis seleksi putus-putus (`#3B82F6` / `#0EA5E9` multi-select / `#F59E0B` terkunci) dan *corner resize handle* tetap tampil tajam serta dapat diklik-seret/resize langsung meskipun objek berada 100% di luar kanvas pada Desktop, Tablet, maupun Mobile.

* **3. Tombol Cepat `Pusatkan ke Kanvas` (`studio/js/layout-engine.js`, `studio/index.html`)**:

  * Menambahkan dan mengekspor `centerCanvasElement(page, uid, preset, hitBoxes)` pada `SmartLogStudioEngine` serta tombol 1-klik **`Pusatkan ke Kanvas`** di `#layerPropBox` (`data-calign="both:center"`) dan `#ctxQuickBar` (`data-ctx="bringCenter"`).

* **Validasi & Sinkronisasi Cache (`sw.js`, `ARCHITECTURE.md`)**:

  * Validasi `node --check` pada seluruh file JS & blok skrip inline `studio/index.html` (`0` error), tes runtime Node VM, serta `check_web_app.py studio/index.html` (`0 JS_SYNTAX`, `0` warning).

  * Versi cache `sw.js` diperbarui ke `smartlog-offline-v4.4.2` dan `smart-log-repository.zip` dibangun ulang.

### Update Log `v4.4.3` (Gelombang 2 Fitur Pro — Eyedropper Pipet, Edge Mid-Handles, Trim Clip View `W`, & Alt+Drag / Kloning Cepat)

* **4. Eyedropper Color Picker (`studio/index.html`)**:

  * Menambahkan tombol pipet ringkas (`ic('pipette')`) tepat di samping `#bgSwatchBar` dan `#titleSwatchBar` (`renderColorSwatchBars()`). Saat aktif (`toggleEyedropper()`), pengguna dapat mengetuk titik warna mana pun langsung di atas kanvas foto (`ctx.getImageData(px, py, 1, 1)`) di Desktop, Tablet, maupun HP untuk langsung diterapkan ke warna latar (mengikuti `getStyleTargetPageIndices()`) atau warna judul, serta batal otomatis dengan `Esc`.

* **5. Edge Mid-Handles Crop & Frame Resize (`studio/index.html`)**:

  * Menambahkan 4 titik tarik pipih di tengah sisi **Atas, Bawah, Kiri, dan Kanan** (`data-pb-edge="n|s|w|e"`) pada `#pasteboardOverlay` untuk slot foto terpilih (`!locked && !multiSet`), sehingga lebar atau tinggi bingkai potong dapat diubah secara independen (`drag.mode === 'edgeResize'`) lengkap dengan rotasi lokal & tarikan magnetik lembut `±1.5%`.

* **6. Trim Clip View Toggle (`#btnTrimClip` / Shortcut `W` di `studio/index.html`)**:

  * Menambahkan tombol **`Potong Tepi`** (`toggleTrimClip()`) di `.stage-tools` serta shortcut `W` untuk menyembunyikan sementara `#pasteboardOverlay` dan garis panduan cetak (`showGuides: state.showGuides && !state.trimClip`) guna meninjau hasil bersih terpotong tepi dalam 1 klik.

* **7. `Alt + Drag` Duplicate & Tombol `Kloning` Cepat (`studio/index.html`)**:

  * Mengekstrak helper bersama `cloneLayerAt(pg, uid, ox, oy)` untuk menduplikasi `slot`, `xtext`, `xsticker`, `sticker:main`, `text:main`, maupun `quote:main`; mendukung **`Alt + Drag`** instan di kanvas Desktop serta tombol **`Kloning`** (`data-ctx="cloneLayer"`) di `#ctxQuickBar` untuk layar sentuh.

* **Validasi & Sinkronisasi Cache (`sw.js`, `ARCHITECTURE.md`)**:

  * Validasi `node --check` pada seluruh file JS & blok skrip inline `studio/index.html` (`0` error) serta `check_web_app.py studio/index.html` (`0 JS_SYNTAX`, `0` warning).

  * Versi cache `sw.js` diperbarui ke `smartlog-offline-v4.4.3` dan `smart-log-repository.zip` dibangun ulang.

### Update Log `v4.5.0` (Gelombang 3 Fitur Pro — Multi-Select `Shift+Klik` & Skala Grup, Distribute Evenly, & Panorama Split Lintas Slide Carousel)

* **8. Multi-Select (`Shift + Klik` & Mode Pilih Banyak + Skala Grup) (`studio/index.html`)**:

  * Memperluas `startCanvasPointerDown()`, `handleCanvasPointerUp()`, dan klik `#layerList` agar **`Shift + Klik`** langsung menambah/menghapus layer dari `state.multiSelectUids` (tetap mempertahankan `Shift + Drag` pada slot untuk *swap* cepat apabila kursor digeser), bekerja berdampingan dengan `Ctrl/Cmd + Klik` dan tombol sentuh **`Pilih Banyak`** (`#btnToggleMultiLayer`).

  * Menambahkan kontrol **`Skala Grup`** (`-10%` / `+10%` via `[data-mscale]` → `scaleSelectedLayers(factor)`) di kartu Multi-Pilih `#layerPropBox` untuk memperbesar atau memperkecil seluruh elemen terpilih secara proporsional terhadap titik pusat grup.

* **9. Smart Spacing & Distribute Evenly (`Ratakan Jarak Merata`) (`studio/index.html`)**:

  * Menambahkan tombol kontekstual **`Jarak Horizontal`** (`data-mdist="h"`) dan **`Jarak Vertikal`** (`data-mdist="v"`) pada kartu Multi-Pilih `#layerPropBox` saat `>= 2` layer terpilih, memanggil `distributeSelectedLayers(axis)` + `applyLayerDeltaByUid()` untuk membagi jarak antar-objek secara simetris dalam 1 klik.

* **10. Seamless Panorama Split Lintas Slide Carousel (`Bentangkan ke Slide Berikutnya`) (`studio/index.html`)**:

  * Menambahkan tombol kontekstual **`Bentangkan ke Slide Berikutnya (Panorama Split)`** (`#btnSlotPanoramaSplit` di tab `Slot` serta tombol cepat `Panorama` `[data-ctx="panoramaSplit"]` di `#ctxQuickBar`) yang hanya muncul pada mode **Social Carousel** ketika slot aktif berisi foto **lanskap** (`ph.w > ph.h`).

  * Memanggil `applyPanoramaSplit()` untuk membelah foto menyambung mulus lintas 2 slide (`[0, bandY, 2.0, bandH]` pada slide aktif dan `[-1.0, bandY, 2.0, bandH]` pada slide berikutnya dengan otomatis membuat slide baru bila belum ada, serta menyelaraskan `zoom`, `panX`, `panY`, `filter`, `frameId: 'clean'`, dan `borderWidth: 0` agar sambungan di tepi `x = W` presisi 100%).

* **Validasi & Sinkronisasi Cache (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**:

  * Validasi `node --check` pada `sw.js`, `studio/js/layout-engine.js`, `studio/js/studio-db.js`, `js/device-profiler.js`, dan seluruh blok skrip inline `studio/index.html` (`0` error), serta `check_web_app.py studio/index.html` (`0 JS_SYNTAX`, `0` warning).

  * Versi aplikasi, query aset `?v=4.5.0` di `studio/index.html`, dan cache `sw.js` disinkronkan ke `smartlog-offline-v4.5.0`, serta `smart-log-repository.zip` dibangun ulang.

### Update Log `v4.5.1` (Tahap A Pemekaran Modular Studio Layout — `studio/css/studio.css` & `studio/js/studio-io.js`)

* **Pemekaran CSS Eksternal (`studio/css/studio.css`)**:

  * Memindahkan seluruh `362` baris `<style>` inline dari `studio/index.html` ke `studio/css/studio.css?v=4.5.1` tanpa mengubah satu pun aturan responsif (`320px–8K`), tema, maupun gaya komponen.

* **Pemekaran Modul I/O & Ekspor (`studio/js/studio-io.js`)**:

  * Mengekstrak mesin ekspor 300 DPI (`renderPageToJpegBytes`, `renderPageToSplitJpegBytes`, `renderPageToPsdBlob`, `downloadBlob`, `openExportModal`, `#btnRunUnifiedExport`, `#btnExportPsdQuick`), `scheduleAutoSave()`, serta impor/ekspor proyek `.json` dan re-link foto (`updateRelinkBanner`, `revokePhotoUrls`, `#btnSaveDraftNow`) ke modul global `window.SmartLogStudioIO.init(ctx)` (`534` baris), sehingga `studio/index.html` menyusut dari `7.374` baris (`402,5 KB`) menjadi `6.519` baris (`343,2 KB`).

* **Validasi & Sinkronisasi Cache (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**:

  * Mendaftarkan `./studio/css/studio.css` dan `./studio/js/studio-io.js` ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.1`, serta menyinkronkan query `?v=4.5.1` di `studio/index.html`.

  * Lulus `node --check` pada seluruh file JS & skrip inline `studio/index.html` (`0` error), uji runtime Node VM pada `SmartLogStudioIO.init(ctx)`, dan `check_web_app.py studio/index.html` (`0 JS_SYNTAX`, `0` warning).

### Update Log `v4.5.2` (Tahap B Pemekaran Modular Studio Layout — `studio/js/studio-canvas.js`)

* **Pemekaran Modul Interaksi Kanvas (`studio/js/studio-canvas.js`)**:

  * Mengekstrak seluruh mesin interaksi kanvas (`1.084` baris / `52,6 KB`) dari `studio/index.html` ke modul `window.SmartLogStudioCanvas.init(ctx)`, meliputi `hitTestPoint()`, `syncPasteboardOverlay()`, `startCanvasPointerDown()`, `handleCanvasPointerMove()`, `handleCanvasPointerUp()`, *magnetic snap* `±1.5%`, *edge mid-handles*, *eyedropper* (`toggleEyedropper`), *trim clip view* (`toggleTrimClip`), kloning (`cloneLayerAt`), *multi-select* (`toggleMultiSelectUid`, `alignSelectedLayers`, `distributeSelectedLayers`, `scaleSelectedLayers`), `applyPanoramaSplit()`, serta *drag-and-drop* foto ke kanvas.

  * `studio/index.html` kini menyusut menjadi `5.494` baris (`295,4 KB`) dengan *stub* penerus yang aman (`canvasApi`) agar seluruh panggilan dari `drawPreview()`, panel properti, dan *pinch-zoom* tetap identik 100%.

* **Validasi & Sinkronisasi Cache (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**:

  * Mendaftarkan `./studio/js/studio-canvas.js` ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.2`, serta menyinkronkan query `?v=4.5.2` di `studio/index.html`.

  * Lulus `node --check` pada seluruh file JS & skrip inline `studio/index.html` (`0` error), uji runtime Node VM pada `SmartLogStudioCanvas.init(ctx)`, dan `check_web_app.py studio/index.html` (`0 JS_SYNTAX`, `0` warning).

### Update Log `v4.5.3` (Tahap C Pemekaran Modular Studio Layout — `studio/js/studio-ui.js`)

* **Pemekaran Modul Renderer UI (`studio/js/studio-ui.js`)**:

  * Mengekstrak seluruh renderer UI (`1.262` baris / `83,1 KB`) dari `studio/index.html` ke modul `window.SmartLogStudioUI.init(ctx)`, meliputi `syncAllCustomSelects()`, `syncSelectOptions()`, `renderSeriesList()`, `renderVisualPickers()`, `renderStyleScopeUI()`, `renderColorSwatchBars()`, `renderThemes()`, `renderTemplates()`, `renderTray()`, `renderStrip()`, `syncInputs()`, `renderPreFlight()`, `renderCtxQuickBar()`, `drawPreview()`, `refreshAll()`, `openRightTab()`, `getLayerLabel()`, dan `renderLayerPanel()` (`#layerPropBox`).

  * `studio/index.html` kini menyusut menjadi `4.304` baris (`217,6 KB` — turun lebih dari `3.070` baris / `46%` dari ukuran awal `7.374` baris / `402,5 KB`) dengan *stub* penerus `uiApi` serta getter langsung (`EN`, `canvasApi`) dan `applyCanvasZoom` di `ctx`.

* **Validasi & Sinkronisasi Cache (`sw.js`, `studio/index.html`, `ARCHITECTURE.md`)**:

  * Mendaftarkan `./studio/js/studio-ui.js` ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.3`, serta menyinkronkan query `?v=4.5.3` di `studio/index.html`.

  * Lulus `node --check` pada seluruh file JS & skrip inline `studio/index.html` (`0` error), uji integrasi Node VM penuh (`layout-engine.js` + `studio-ui.js`), dan `check_web_app.py studio/index.html` (`0 JS_SYNTAX`, `0` warning).

### Update Log `v4.5.4` (Tahap 1 Pemekaran Modular Core SPA — `js/app-sync.js`)

* Mengekstrak seluruh mesin sinkronisasi cloud, antrean offline, LWW field-level merge (`CloudAdapter.mergeStatesById`, `pullPublicPortal`, `bootPull`, `enqueue`, `flush`), polling otomatis (`pollCloudIfChanged`, `triggerAutoPull`), `BroadcastChannel('smartlog_realtime_bus')`, `safeStorageGet/Set`, `updateConnBadge`, `syncMobileIslandState`, & `updateBeforeUnloadGuard` dari `index.html` ke `js/app-sync.js` (`window.SmartLogAppSync.init(ctx)`, `868` baris / `~43.8 KB`).

* Menambahkan *thin forwarding wrappers* dan *live getters/setters* di `index.html` agar `S`, `INV`, `V`, `CONN_STATE`, `LAST_CLOUD_TS`, `SESSION_EXPIRED`, `ACTIVE_CLIENT_ID`, dan `ACTIVE_PID` tetap tersinkronisasi 100% dengan memangkas `index.html` dari `6,497` baris (`~913.6 KB`) menjadi `5,844` baris (`~879.7 KB`).

* Mendaftarkan `./js/app-sync.js` ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.4`, serta memverifikasi dengan `node --check`, *Node VM runtime smoke test*, dan `check_web_app.py`.

### Update Log `v4.5.5` (Tahap 2 Pemekaran Modular Core SPA — `js/app-views-core.js`)

* Mengekstrak shell navigasi & pencarian global (`renderSide`, `renderMobDrawer`, `renderTabbar`, `renderTop`, `openSearchModal`), mesin 5-Phase SOP (`computeSopState`, `renderSopAdminPanel`), *Focus Deck* & *Client Portfolio Carousel*, serta renderer rute utama (`renderHome`, `renderCatalog`, `showCatPkgModal`, `renderCalc`, `renderCatat`, `renderLogView`) dari `index.html` ke `js/app-views-core.js` (`window.SmartLogAppViewsCore.init(ctx)`, `1,520` baris / `~163.7 KB`).

* Memperbaiki referensi `LAST_SAVING_STATE` di `renderTop()` agar memanggil `syncMobileIslandState()` dengan argumen default aman, serta menyinkronkan *live getters/setters* untuk `CAT_FILTER`, `SOP_FILTER`, `CL_REV_OPEN`, `CL_CAR_CAT`, `CL_CAR_IDX`, `CATAT_DIRTY`, dan `CATPKG_DIRTY` sehingga `index.html` menyusut dari `5,844` baris (`~879.7 KB`) menjadi `4,607` baris (`~748.3 KB`).

* Mendaftarkan `./js/app-views-core.js` ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.5`, serta memverifikasi dengan `node --check`, *Node VM runtime smoke test*, dan `check_web_app.py`.

### Update Log `v4.5.6` (Tahap 3 Pemekaran Modular Core SPA — `js/app-views-tools.js`)

* Mengekstrak seluruh renderer rute operasional & utilitas (`renderSchedule`, `renderTasks`, `renderInvoice`, `buildInvPreviewHtml`, `downloadInvoiceJpg/Pdf`, `renderAssistant`, `sendAiQuery`, `renderSummary`, `initCharts`, `renderNotif`, `renderHelp`, `renderSettings`, `showConfirm`, `openWaBookModal`, `showRoleModal`, `showPinModal`, `showGearModal`, `renderStatusScene`, `openCustomSelect`, `enhanceCustomSelects`, & `render()`) dari `index.html` ke `js/app-views-tools.js` (`window.SmartLogAppViewsTools.init(ctx)`, `1,781` baris / `~227.1 KB`).

* Memperbaiki potensi `ReferenceError: conflictHtml is not defined` di `renderSchedule()`, menambahkan `tm` dan *live getters/setters* (`V`, `LAST_V`, `SUB_ANIM`, `CHARTS`, `CONFIRM_CB`, `PIN_LOCK_UNTIL`, `PIN_LOCK_TMR`) ke `ctx`, sehingga `index.html` menyusut dari `4,607` baris (`~748.3 KB`) menjadi `3,151` baris (`~575.6 KB`).

* Mendaftarkan `./js/app-views-tools.js` ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.6`, serta memverifikasi dengan `node --check`, *Node VM runtime smoke test*, dan `check_web_app.py`.

### Update Log `v4.5.7` (Tahap 4 Pemekaran Modular Core SPA — `js/app-events.js`)

* Mengekstrak seluruh blok event delegation global (`click`, `input`, `change`, `submit`, seluruh aksi `[data-a]` lintas 13 rute & modal) serta `handleImageUpload()` dari `index.html` ke modul `js/app-events.js` (`window.SmartLogAppEvents.init(ctx)`, `1,272` baris / `~184.0 KB`).

* Menambahkan *thin forwarding wrapper* `handleImageUpload(...args)` serta *live getters/setters* di `ctx` untuk seluruh 55 variabel state yang dimutasi di event handler, sehingga `index.html` menyusut dari `3,151` baris (`~575.6 KB`) menjadi `2,062` baris (`~402.7 KB`).

* Mendaftarkan `./js/app-events.js` ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.7`, serta memverifikasi dengan `node --check`, *Node VM runtime smoke test* (`SmartLogAppEvents.init(ctx)` + simulasi aksi `go`, `calcTab`, `setTab`, `schedView`), dan `check_web_app.py`.

### Update Log `v4.5.8` (Tahap 5 Pemekaran Modular Core SPA — `js/app-diag.js`)

* Mengekstrak seluruh mesin diagnostik, progress bar GPU `rAF`, audit 7-lapisan, dan pemulihan otomatis (`setDiagProgress`, `runDeepSelfCheckClient`, `resolveDiagByFix`, `runAutoHeal`, `forceClearCacheReload`, & `copyDiagReport`) dari `index.html` ke modul `js/app-diag.js` (`window.SmartLogAppDiag.init(ctx)`, `326` baris / `~22.2 KB`).

* Menambahkan *thin forwarding wrappers* dan *live getters/setters* di `ctx` (`S`, `V`, `SET_TAB`, `DIAG_FILTER`, `DIAG_RUNNING`, `DIAG_STEP_TXT`, `DIAG_PCT`, `AI_FALLBACK_MODE`), sehingga `index.html` menyusut dari `2,062` baris (`~402.7 KB`) menjadi `1,781` baris (`~383.2 KB`).

* Mendaftarkan seluruh modul `js/app-*.js` (`app-sync.js`, `app-views-core.js`, `app-views-tools.js`, `app-events.js`, `app-diag.js`) ke `CORE_ASSETS` di `sw.js`, menaikkan versi cache ke `smartlog-offline-v4.5.8`, serta memverifikasi dengan `node --check`, *Node VM runtime smoke test* (`SmartLogAppDiag.init(ctx)`), dan `check_web_app.py`.

### Update Log `v4.5.9` (Audit Menyeluruh Pra-Push GitHub — Core SPA, `/sortir/`, & `/studio/`)

* **Audit Kontrak Modul & Mitigasi Runtime (`index.html`)**: Memeriksa seluruh 130 file proyek (sintaks JS/ESM/inline HTML, `Code.gs.txt`, `manifest.json`, `sw.js` `CORE_ASSETS`, referensi lokal HTML, serta pemetaan `ctx` pada ke-8 modul `SmartLogApp*` & `SmartLogStudio*`). Menemukan dan langsung memperbaiki `tm` yang terlewat di `SmartLogAppViewsTools.init()` (mencegah `TypeError` di `renderNotif`/`renderSettings`) serta `10` *live getters/setters* state (`SOP_FILTER`, `CL_REV_OPEN`, `CL_BK_IDX`, `CL_CAR_CAT`, `CL_CAR_IDX`, `CAT_SORT`, `CAT_Q`, `CATAT_DIRTY`, `CATPKG_DIRTY`, `SPOT_IDX`) di `SmartLogAppViewsCore.init()` (`index.html` kini `1,791` baris / `~383.9 KB`).

* **Keamanan & Konsistensi Offline (`sw.js`)**: Memastikan `0` kebocoran API key `AIza`, URL `/exec`, maupun path lokal; seluruh `123` aset `CORE_ASSETS` tervalidasi ada di disk dan versi cache dinaikkan ke `smartlog-offline-v4.5.9`.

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

## Detail Awal & Hardening (`v2.8.2` – `v2.8.18`)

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