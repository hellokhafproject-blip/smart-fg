# SOP & Checklist Keamanan Mingguan — Smart Log & Studio Suite

Panduan operasional ringkas untuk menjaga keamanan data klien, finansial studio, dan mencegah *human error* pada penggunaan harian.

## 1. Pemulihan Darurat Jika Owner Lupa PIN
1. Login ke **Google Apps Script** proyek Smart Log menggunakan akun Google pemilik.
2. Pilih salah satu cara berikut:
   - **Cara cepat (UI):** Buka **Project Settings → Script Properties → `OWNER_PIN`**, ganti dengan PIN baru (minimal 6 karakter), lalu klik **Save script properties**.
   - **Cara aman (Hash SHA-256 via Editor):** Jalankan fungsi `resetOwnerPinHash('PIN_BARU_ANDA')` langsung dari Editor Apps Script (fungsi ini **tidak** diekspos ke URL publik).
3. Tidak perlu *redeploy* Web App untuk perubahan `OWNER_PIN`.
4. Bersihkan `localStorage` browser lama jika sempat menyimpan sesi/PIN kedaluwarsa, lalu login ulang.

## 2. Checklist Mingguan (5 Menit)
- [ ] Pastikan **2-Step Verification (2FA)** akun Google pemilik aktif dan *backup codes* tersimpan aman offline.
- [ ] Periksa izin sharing **Google Sheet** dan folder foto klien tetap **Restricted** (bukan *Anyone with the link can edit/view*).
- [ ] Pastikan **Privacy Mode** selalu aktif sebelum *screen-share* atau menampilkan layar di depan klien.
- [ ] Ekspor backup proyek penting Studio Layout (`.json`) dengan format nama `YYYY-MM-DD_NamaKlien_Mode_vX.json` ke Google Drive/folder lokal (jangan mengandalkan cache browser semata).
- [ ] Periksa tidak ada API Key Gemini atau URL editor Apps Script yang pernah ditempel di grup chat atau repositori publik.

## 3. Saat Ada Pergantian Tim / Freelancer
- [ ] Rotasi **`OWNER_PIN`** menggunakan `resetOwnerPinHash()`.
- [ ] Rotasi **`appToken`** di `Script Properties` bila pernah dibagikan.
- [ ] Cabut izin akses Google Drive/Sheet dari akun mantan anggota tim.

## 4. Kebiasaan Anti-Human Error di Studio Layout
- [ ] **Gembok (`Lock`)** halaman yang sudah disetujui klien sebelum mencoba **Series Presets (1-Click All)**.
- [ ] Gunakan **Simpan Draf** (`MAX_DRAFTS = 20`) untuk memisahkan pekerjaan antar klien (hindari mengedit mode yang sama di 2 tab bersamaan).
- [ ] Tunggu status **Auto-saved** sebelum menutup tab browser.
- [ ] Untuk mode **Magazine**, selalu aktifkan filter **Aman (`Gutter-Safe`)** dan cek panel **Pre-Flight** sebelum kirim file ke percetakan.

## URL & Cross-Module Access Control (`v5.3.12`)
- [x] **Strict GAS URL Whitelist**: `Validate.gasUrl()` enforces `^https://script.google.com/macros/s/[A-Za-z0-9_-]+/exec$` on `?gas=` and all GAS `fetch()` targets (`index.html`, `js/app-sync.js`, `js/app-views-tools.js`, `js/app-events.js`).
- [x] **No Token in URL**: `?tok=` is permanently ignored and stripped; `copyPairUrl` omits `&tok=`.
- [x] **Anti-Privilege Escalation**: `?role=owner` cannot elevate to Owner without authenticated session; `sl_last_view` is cleared and never persisted in Client/Bio mode.
- [x] **Client Route & Action Firewall**: `render()` and `go()` enforce whitelist (`home`, `catalog`, `sched`, `inv` [requires `?pid=`], `ai`, `help`); `OWNER_ONLY_ACTIONS` blocks Owner mutations in Client mode.
- [x] **Sub-App Direct Access Lock**: `/sortir/` and `/studio/` render "Akses Terbatas — Khusus Studio Owner" lock screen when Client/Bio session is detected.
- [x] **Address Bar Hygiene**: `history.replaceState` strips `tok`, `gas`, `key`, and `role` after boot parsing while keeping Magic Link credentials strictly in memory.
- [x] **Backend Server-Side (`Code.gs.txt`)**: `verifyAppToken()`, `verifyOwner()`, `timingSafeEqual_()`, `ownerActions`, and `handlePublicPortal_()` remain verified (`SUDAH BERES`).

## Hardening Audit v3 — Step 1 (`v5.9.13`)
- [x] **`sync_pull` & `ASK_ASSISTANT` RBAC Gate (`Code.gs.txt`)**: `role: 'owner'` wajib lolos `verifyOwner(payload)`; `payload.apiKey` hanya diizinkan pada `aiRole === 'owner'`.
- [x] **Timing-Safe `pinHash` Verification (`Code.gs.txt`)**: `verifyOwner()` menerima `ownerPin` maupun `pinHash` (SHA-256 64-char hex) untuk `/sortir/` (`simpan_log_sortir_foto`) dan `/studio/` Auto-Storyboarding.
- [x] **LWW Stale-Delta Guard (`Code.gs.txt`)**: `DELTA_PUSH` melewati `mergeRecordFieldDelta_()` saat `itemTs < prevTs` dan mencatat ID ke `conflictsSkipped`.
- [x] **Studio Access Lock & GAS Whitelist (`studio/js/studio-app.js`)**: Guard `window.__SL_ACCESS_DENIED` aktif di awal skrip; fetch Auto-Storyboarding memvalidasi URL GAS ketat dan menyertakan `pinHash`.
