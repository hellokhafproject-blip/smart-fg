# Smart FG & Studio Suite V2

* **App Version**: `6.0.19`
* **Live Hosting**: [hellokhafproject-blip.github.io/smart-fg](https://hellokhafproject-blip.github.io/smart-fg/)
* **Backend**: Google Apps Script (`Code.gs.txt` → Web App `/exec`) + Google Sheets RDBMS
* **AI Engine**: Google Gemini API (*live model discovery* via AI Studio `LIST_MODELS` / **Sync Live**, prioritas default `gemini-4-hydrogen` → `gemini-helium` → `gemini-3.8-flash` → `gemini-3.5-flash-lite`, persona default **`auto` / Adaptif**)

## Modul Utama
1. **Core SPA (`index.html`)** — 13 rute operasional & RBAC 2-Role (**Owner** vs **Client**): Dashboard, Kalkulator Harga 5-Tier, Katalog Paket, Catat Pekerjaan, Activity Log, Schedule & Booking, Task Manager, Invoice Builder, Client Portal (`?pid=&key=`) dengan **Client Portfolio Gallery** (URL HTTPS + upload terkompresi), Smart Assistant (Hero Empty State, live model sync, persona adaptif), Reports & Analytics, Audit & Diagnostics (7 lapisan), dan Settings.
2. **Sortir Foto Cerdas (`sortir/index.html`)** — Culling lokal 3-lapisan (Face EAR/blur, Group komposisi, Object dHash burst/duplikat), sidecar `.XMP`, Clock-Sync multi-kamera, ekspor `Siap_Edit` / `Siap_Upload` / ZIP.
3. **Studio Layout (`studio/index.html`)** — Editor desain Carousel & Magazine siap cetak (`getSpreadMetrics()` & bleed `0/3/5mm`), **AI Reference-to-Layout Cloner**, **Auto-Storyboarding**, **Hapus Latar AI**, dan ekspor Proofing Watermark PDF / 300 DPI Split Spread / Layered `.PSD`.

## Aset Lokal Terverifikasi
- **130 Template** (70 Carousel + 60 Magazine Gutter-Safe/Panoramic)
- **50 Series Presets** (10-Slide)
- **92 Font Lokal `.woff2`**
- **78 Stiker / Ornamen `.webp`** (`studio/assets/stickers/`)
- **12 Bingkai `.webp`** (`studio/assets/frames/`)

## Setup Backend (`Code.gs.txt`)
1. Salin isi `Code.gs.txt` (atau klik **Copy Code.gs** di `Settings > Data & Cloud`) ke proyek Google Apps Script.
2. **Deploy → New Deployment → Web App** (Execute as: **Me**, Who has access: **Anyone**).
3. Di **Project Settings → Script Properties**, atur properti:
   - `APP_TOKEN` — samakan dengan **App Token** di aplikasi
   - `OWNER_PIN` — PIN proteksi Owner *(opsional, langsung aktif tanpa redeploy)*
   - `GEMINI_API_KEY` — API key dari Google AI Studio
   - `GEMINI_MODEL` — `gemini-4-hydrogen` *(default)*
   - `AI_PERSONA` — `auto` *(default)*

## Dokumentasi Terkait
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Cetak biru arsitektur sistem, aliran data, dan struktur modul
- [`CHANGELOG.md`](./CHANGELOG.md) — Riwayat perubahan kronologis (`v2.5.0` – `v6.0.19`)
- [`SECURITY_CHECKLIST.md`](./SECURITY_CHECKLIST.md) — Checklist keamanan RBAC, CSP, dan sanitasi backend
