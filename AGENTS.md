# AGENTS.md — Smart FG Studio Suite V2

Standar aturan wajib untuk agen AI (Google Antigravity / IDE / CLI) saat bekerja di repositori **Smart FG — Studio Suite V2**.

## 1. Identitas & Struktur Proyek

* **Produk:** Smart FG — Studio Suite V2 (100% lokal + sync Google Sheets Apps Script + GitHub Pages).

* **Live Site:** `https://hellokhafproject-blip.github.io/smart-fg/`

* **Versi aktif saat ini:** `v6.2.20` (rilis berikutnya: `v6.2.20`).

* **Entry Point Produksi:** `index.html` di root (jangan ganti dengan file legacy).

* **Modul Utama:**

  * Core SPA: `index.html`, `css/app.css`, `js/*.js`, `sw.js`, `manifest.json`

  * Photo Culling (Sortir Foto): `sortir/index.html`, `sortir/js/*.js`

  * Studio Layout (Carousel/Magazine): `studio/index.html`, `studio/js/*.js`

  * Backend Apps Script: `Code.gs.txt` (wajib sinkron byte-for-byte dengan `copyGasCode` di `js/app-events.js`)

  * Dokumentasi: `ARCHITECTURE.md`, `README.md`, `CHANGELOG.md`

  * Auditor: `check_web_app.py` (16-lapis audit)

## 2. Skema Penomoran Versi Kustom (`X.Y.Z`)

Gunakan aturan rollover kustom berikut **pada setiap rilis**:

* **`Z` (`0–20`):** naik `+1` untuk update minor, perbaikan bug, atau penambahan kecil. **Jika `Z > 20`**, reset `Z` ke `0` dan naikkan `Y` sebesar `+1`.

* **`Y` (`0–9`, rollover di `10`):** naik `+1` saat `Z` melewati `20` atau saat merilis fitur besar/kompleks (reset `Z` ke `0`).

* **`X`:** naik `+1` saat `Y` mencapai `10` (reset `Y` dan `Z` ke `0`).

Contoh: `v6.2.20` → update minor berikutnya **`v6.2.20`**.

## 3. Daftar Wajib Sinkronisasi Versi (13 File)

Setiap kali versi berubah, perbarui versi secara serentak di:

 1. `index.html` (`APP_VERSION` dan query `?v=`)

 2. `sw.js` (`OFFLINE_CACHE = 'smartlog-offline-vX.Y.Z'`)

 3. `Code.gs.txt` (`BACKEND_VERSION` dan referensi versi di system prompt)

 4. `js/app-events.js` (`copyGasCode` — **wajib identik byte-for-byte** dengan isi `Code.gs.txt`)

 5. `js/app-sync.js` (`REQUIRED_BACKEND_VERSION`)

 6. `js/ai-assistant.js` (`DEFAULT_APP_VER`, `KNOWLEDGE_GRAPH.version`, dan string versi terkait)

 7. `js/app-views-tools.js` (referensi versi pada prompt/template)

 8. `sortir/index.html` (komentar versi dan query `?v=`)

 9. `sortir/js/studio-ui.js` (`AI_OFFLINE_CACHE_NAME`)

10. `studio/index.html` (query `?v=`)

11. `studio/js/studio-io.js` (`version`)

12. `studio/js/reference-cloner.js` (`version`)

13. `ARCHITECTURE.md`, `README.md`, dan entri terbaru di bagian atas `CHANGELOG.md`

## 4. Aturan Teknis & UI yang Tidak Boleh Dirusak

* **Identifier Internal:** jangan rename `SmartLog*`, `smartlog.v4.unified`, atau prefix cache `smartlog-offline-*`.

* **Header `.top` 3-Fase:** pertahankan perilaku `transparent` pra-scroll → *frosted glass* `color-mix(in srgb, var(--bg) 78%, transparent)` + `blur(14px) saturate(145%)` saat `html.is-scrolled`.

* **Estetika UI:** jaga tampilan *editorial minimal* (tanpa gradasi mencolok, tanpa kotak putih yang tidak selaras dengan tema dark/light, tanpa border ramai atau ruang kosong berlebih).

* **Lokalisasi ID/EN:** pertahankan simetri pasangan `L('ID', 'EN')`.

* **Photo Culling (`sortir/`) v3 (`ANALYSIS_VERSION = 3`):**

  * Jangan hapus/merusak `estimateNoiseFloor()`, `computeSharpnessMetrics()`, `parseExifContext()`, `getSkinCoreBox()`, `computeRegionPercentileStats()`, `computeBackgroundStats()`, `computeSmartFaceRankScore()`, 10 style guards (`Strobist`, `Silhouette`, `High-Key`, `Chiaroscuro`, `Neon`, `Rim Light`, `Direct Flash`, `Moody`, `Bokeh`, `Motion`), maupun **Per-Burst Personal EAR Baseline** (`burstEarMedian`, `eyeNaturalNarrow`).

  * Pertahankan keselarasan `rankScore` dan flag `exposureProtected` / `bokehProtected` / `intentionalMotion` antara `sortir/js/culling-worker.js`, `sortir/js/worker-pool.js`, dan `sortir/js/studio-ui.js`.

  * Pertahankan tombol `Auto-Adjust Sesi` (`#btnAutoCalibrate`) dan `Workflow Strip` 4-langkah di `sortir/index.html`.

* **Keamanan & Privasi:** jangan pernah menuliskan atau mengekspos secret (`GEMINI_API_KEY`, `APP_TOKEN`, `OWNER_PIN`) ke dalam file repositori atau output chat.

## 5. Checklist Verifikasi Wajib Sebelum Selesai

1. Jika mengubah logika (`culling-worker.js`, `calc-engine.js`, dll.), jalankan uji perilaku nyata dengan Node.js (bukan hanya cek sintaks).

2. Pastikan `Code.gs.txt` dan string `copyGasCode` di `js/app-events.js` identik **byte-for-byte**.

3. Jalankan auditor utama (jika tersedia di folder repo):

   ```
   python3 check_web_app.py
   
   ```

   Target wajib: **`RESULT: PASS | errors=0 | warnings=0`**.

4. Jangan memodifikasi file di luar cakupan tugas user. Lakukan perubahan bertahap dan terukur agar mudah di-*rollback* lewat Git.

## 6. Gaya Kerja & Hemat Kuota

* Jawab dalam **Bahasa Indonesia**, ringkas, jelas, dan langsung ke inti.

* Kerjakan perubahan **fokus pada 1 tujuan per prompt**; hindari membaca/menulis ulang seluruh file besar jika cukup edit bagian terkait.

* Jangan membuat perubahan tak diminta atau mengulang penjelasan yang tidak diperlukan.