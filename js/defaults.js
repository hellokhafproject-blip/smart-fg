/**
 * js/defaults.js
 * Kamus I18N (ID/EN), Data Referensi UMK/Glosarium & Default State Smart FG V2.
 * Diekstrak secara modular (v2.8.18) dari smart-log-v2.html.
 */
(function (global) {
  'use strict';

const I18N = {
  id: {
    hello:'Halo', ownerMode:'Mode Owner', guestMode:'Mode Kru/Klien',
    navOverview:'Ringkasan Utama', navCalc:'Kalkulator Harga', navCatalog:'Katalog Paket',
    navCatat:'Catat Pekerjaan', navLog:'Riwayat Log', navSum:'Laporan & Analitik',
    navSched:'Jadwal & Booking', navTasks:'Task Manager', navInv:'Buat Invoice',
    navAi:'Smart Assistant', navNotif:'Audit & Peringatan', navHelp:'Pusat Bantuan', navSet:'Pengaturan', navPortal:'Portal Client & Galeri',
    secOps:'Utama', secSales:'Harga & Penjualan', secClient:'Proyek & Klien', secCreative:'Studio & AI', secMgmt:'Manajemen & Klien', secSys:'Sistem',
    searchPlaceholder:'Cari log (status:draft tipe:catat)',
    heroTitle:'Smart FG Studio Suite', heroSub:'Hitung harga jual aman dengan rumus V2, kelola paket layanan, jadwal, tugas, invoice JPEG/PDF, dan pantau target bisnis.',
    heroBtn:'Catat Job Baru', calcBtn:'Hitung Harga',
    kpiJobs:'Job Tercatat', kpiRev:'Total Pemasukan', kpiNj:'Rata-rata Laba/Jam', kpiLow:'Di Bawah Target',
    maskedNotice:'Mode Kru/Klien aktif: HPP, biaya tetap, margin laba, analitik, dan pengaturan dikunci dan tidak dirender ke layar.',
    periodMonth:'Bulan Ini', periodQuarter:'Kuartal Ini', periodYear:'Tahun Ini', periodAll:'Semua Periode'
  },
  en: {
    hello:'Hello', ownerMode:'Owner Mode', guestMode:'Crew/Client Mode',
    navOverview:'Dashboard', navCalc:'Price Calculator', navCatalog:'Service Catalog',
    navCatat:'Log Job', navLog:'Activity Log', navSum:'Reports & Analytics',
    navSched:'Schedule & Booking', navTasks:'Task Manager', navInv:'Invoice Builder',
    navAi:'Smart Assistant', navNotif:'Audit & Alerts', navHelp:'Help Center', navSet:'Settings', navPortal:'Client Portal & Gallery',
    secOps:'Overview', secSales:'Sales & Pricing', secClient:'Client & Projects', secCreative:'Creative & AI', secMgmt:'Management & Client', secSys:'System',
    searchPlaceholder:'Search log (status:draft type:catat)',
    heroTitle:'Smart FG Studio Suite', heroSub:'Price jobs safely with V2 formulas, manage service packages, schedules, tasks, JPEG/PDF invoices, and track business goals.',
    heroBtn:'New Job Entry', calcBtn:'Calculate Price',
    kpiJobs:'Logged Jobs', kpiRev:'Total Revenue', kpiNj:'Avg Net / Hour', kpiLow:'Below Target',
    maskedNotice:'Crew/Client Mode active: COGS, overhead, profit margins, analytics, and settings are locked and omitted from the screen.',
    periodMonth:'This Month', periodQuarter:'This Quarter', periodYear:'This Year', periodAll:'All Time'
  }
};

const UMK_REGIONS = [
  { name:'Kab. Kudus (2026)', umk:2818585 }, { name:'Kota Semarang', umk:3454827 }, { name:'Kab. Jepara', umk:2610224 },
  { name:'Kab. Demak', umk:2940716 }, { name:'Kab. Pati', umk:2332350 }, { name:'Kota Surakarta (Solo)', umk:2416560 },
  { name:'Kab. Banyumas', umk:2338410 }, { name:'DI Yogyakarta', umk:2655041 }, { name:'DKI Jakarta', umk:5396761 },
  { name:'Kota Bandung', umk:4482914 }, { name:'Kota Bekasi', umk:5690752 }, { name:'Kab. Karawang', umk:5599593 },
  { name:'Kota Bogor', umk:5126897 }, { name:'Kota Tangerang', umk:5069708 }, { name:'Kota Surabaya', umk:4961753 },
  { name:'Kota Malang', umk:3507693 }, { name:'Kab. Sidoarjo', umk:4870511 }, { name:'Kota Denpasar', umk:3298116 },
  { name:'Kab. Badung', umk:3534338 }, { name:'Kota Mataram', umk:2859620 }, { name:'Kota Medan', umk:4014072 },
  { name:'Kota Batam', umk:4989600 }, { name:'Kota Pekanbaru', umk:3675937 }, { name:'Kota Palembang', umk:3916635 },
  { name:'Kota Bandar Lampung', umk:3305367 }, { name:'Kota Balikpapan', umk:3701508 }, { name:'Kota Samarinda', umk:3724437 },
  { name:'Kota Banjarmasin', umk:3599192 }, { name:'Kota Pontianak', umk:3024820 }, { name:'Kota Makassar', umk:3880136 }, { name:'Kota Manado', umk:3824264 }
];
const FEE_PRESETS = [
  { label:'Tunai (Cash) / Transfer Bank Langsung (0%)', labelEn:'Cash / Direct Bank Transfer (0%)', val:0 },
  { label:'QRIS Standar BI (0,7%)', labelEn:'Standard QRIS MDR (0.7%)', val:0.007 },
  { label:'Virtual Account / E-Wallet (1,5%)', labelEn:'Virtual Account / E-Wallet (1.5%)', val:0.015 },
  { label:'Kartu Kredit / Payment Gateway (2,9%)', labelEn:'Credit Card / Payment Gateway (2.9%)', val:0.029 },
  { label:'Marketplace / Platform Jasa (5%)', labelEn:'Marketplace / Platform Fee (5%)', val:0.05 }
];

const GL_DATA = {
  umk:{id:'Patokan Upah Minimum Kabupaten/Kota sebagai lantai pendapatan bulanan agar usaha tidak rugi.',en:'Regional Minimum Wage baseline used as your monthly income floor.'},
  level:{id:'Tahap pengalaman (Pemula–Senior) yang otomatis mengatur pengali target gaji dan jam produktif.',en:'Experience tier that scales salary multiplier and billable utilization.'},
  freelanceFactor:{id:'Pengali 1,3× sebagai cadangan karena pekerja lepas tidak mendapat BPJS, THR, atau cuti berbayar.',en:'1.3x buffer because freelancers lack paid leave and benefits.'},
  utilisasi:{id:'Porsi jam kerja yang benar-benar menghasilkan uang (jam produktif).',en:'Share of working hours that directly earn revenue.'},
  overhead:{id:'Biaya rutin bulanan dibagi total jam produktif per bulan.',en:'Monthly fixed costs divided by monthly billable hours.'},
  gear:{id:'Penyusutan otomatis: (Harga Beli × Porsi Kerja × (1 − Nilai Sisa)) ÷ Umur Alat.',en:'Auto depreciation: (Price × Work Share × (1 − Residual)) ÷ Lifespan.'},
  hppModal:{id:'Modal HPP: Upah kerja + overhead + biaya langsung + risiko kontingensi.',en:'Break-Even Cost (COGS): Labor + overhead + direct costs + contingency.'},
  simMarkupMargin:{id:'Markup menambah persen di atas HPP (sering memberi net lebih tipis). Margin menghitung harga agar profit bersih sesuai target setelah potongan.',en:'Markup adds a % on top of COGS (often yields lower net). Margin calculates the price needed to hit your net target after fees.'},
  gearDeprMode:{id:'Bulanan: masuk overhead rata per jam. Per Sesi: dikeluarkan dari overhead bulanan (anti double-counting) & hanya masuk HPP job yang memakai alat ini.',en:'Monthly: averaged into hourly overhead. Per Session: excluded from monthly overhead (no double-counting) & charged only when selected on a job.'},
  teamPayables:{id:'Daftar kru dengan skema tarif Rp/Sesi atau Persen (%). Saldo Terutang dihitung otomatis dari sesi aktif yang belum ditandai Lunas.',en:'Crew roster with per-session (Rp) or percentage (%) fee rules. Owed balance auto-sums active sessions not yet marked Paid.'},
  accrualCashSplit:{id:'DP/cicilan untuk sesi belum selesai dicatat sebagai Uang Muka Diterima. Omzet baru diakui saat sesi berstatus Selesai, mencegah double-counting.',en:'Deposits for upcoming sessions are tracked as Deferred Revenue. Revenue is recognized when a session is Done, preventing double-counting.'},
  activeDevices:{id:'Menampilkan perangkat Mode Owner yang terhubung ke URL Code.gs & PIN yang sama. Otomatis refresh tiap 8 detik selama 3 menit pertama (lalu 30 detik agar hemat kuota GAS). Perangkat baru tanpa gasUrl hanya berjalan lokal & tidak muncul di sini.',en:'Shows Mode Owner devices linked to the same Code.gs URL & PIN. Auto-refreshes every 8s for the first 3 minutes (then 30s to save GAS quota). Unlinked devices run locally and do not appear here.'},
  profitTier:{id:'Margin laba bersih dihitung dari Harga Jual agar saat dipotong pajak/fee tidak tekor.',en:'Net margin calculated on Selling Price so fees never erode profit.'},
  cekPasar:{id:'Perbandingan harga paketmu terhadap rentang harga vendor lain di daerahmu (Min / Tengah / Atas).',en:'Compares your calculated price against local vendor market ranges (Low / Mid / High).'},
  directCost:{id:'Biaya langsung yang keluar khusus untuk 1 proyek ini (bensin, makan, asisten, cetak, sewa lokasi).',en:'Direct out-of-pocket expenses for this specific job (transport, meals, assistant, print).'},
  talangan:{id:'Biaya pihak ketiga (cetak album, MUA, vendor lain) yang ditagihkan terpisah + handling 10% agar tidak memotong margin jasamu.',en:'Pass-through third-party costs (album print, MUA) billed separately + 10% handling without cutting your service margin.'},
  modifier:{id:'Tambahan harga opsional (mis. Weekend +10%, Express +35%, Drone) yang otomatis menambah total tagihan di Kalkulator.',en:'Optional price add-ons (Weekend +10%, Express +35%, Drone) added on top of the package.'},
  kesulitan:{id:'Pengali tingkat kerumitan acara (Mudah 1.0×, Standar 1.15×, Sulit 1.3×).',en:'Event complexity multiplier (1.0x, 1.15x, 1.3x).'},
  feePayment:{id:'Potongan admin metode pembayaran (Tunai/Transfer = 0%, QRIS = 0,7%). Masuk ke pembagi Harga Jual agar profit bersih utuh.',en:'Payment transaction fee (Cash/Transfer = 0%, QRIS = 0.7%). Protects net profit margin.'},
  pajak:{id:'Persentase pajak penghasilan/PPN (misal 0,5% = 0.005).',en:'Tax percentage deducted from gross revenue (e.g. 0.005).'},
  nj:{id:'Nilai Jam (Laba Bersih ÷ Jam Aktual). Mengukur berapa rupiah bersih yang kamu hasilkan per 1 jam kerja.',en:'Hourly Yield (Net Profit ÷ Actual Hours). Shows net profit earned per hour worked.'},
  overrun:{id:'Kondisi ketika jam kerja atau biaya aktual di lapangan melebihi perkiraan awal saat deal.',en:'Occurs when actual hours or costs exceed the initial estimate.'},
  estimasiVsAktual:{id:'Perbandingan jam & biaya awal vs kenyataan di lapangan.',en:'Compares quoted hours & costs against actual field work.'},
  impas:{id:'Jumlah minimal peserta pada paket Volume agar tidak rugi (titik impas).',en:'Minimum participants needed in Volume packages to break even.'},
  jamTetap:{id:'Jam persiapan & koordinasi acara massal di luar waktu memotret per orang.',en:'Fixed setup & coordination hours outside per-person shooting speed.'},
  tarifUmum:{id:'Patokan bayaran standar yang biasa ditawarkan vendor lokal untuk peran freelance tersebut.',en:'Typical local vendor rate offered for that freelance role.'},
  logoText:{id:'Teks kotak monokrom yang muncul di kop Invoice jika kamu belum mengunggah gambar logo.',en:'Monochrome text badge shown on the Invoice header when no logo image is uploaded.'},
  ownerPin:{id:'PIN 4–6 digit untuk mengunci akses kembali ke Mode Owner saat perangkat dipinjam Crew atau Klien.',en:'4–6 digit PIN that locks switching back to Owner Mode when Crew or Clients use this device.'},
  appToken:{id:'Kata sandi rahasia tambahan untuk endpoint Apps Script (samakan dengan APP_TOKEN di Script Properties).',en:'Optional secret token for Apps Script doPost (must match APP_TOKEN in Script Properties).'},
  timeGuard:{id:'Mengaktifkan pengingat etika waktu otomatis saat Smart Assistant menyusun draf follow-up atau quotation di luar rentang jam kerja yang Anda tentukan.',en:'Enables automatic time-etiquette reminders when Smart Assistant drafts follow-ups or quotations outside your configured working hours.'},
  delegasi:{id:'Pilih Solo jika dikerjakan sendiri, Dibantu Kru jika membawa asisten, atau Delegasi jika menyerahkan pemotretan/edit ke freelancer. Pilihan Alat menentukan persentase penyusutan gear.',en:'Choose Solo if working alone, With Assistant when bringing crew, or Delegate to assign shooting/editing to a freelancer. Field Gear controls gear depreciation %.'},
  magicLink:{id:'Link Bio Global menampilkan katalog & jadwal umum tanpa akses invoice pribadi. Magic Link Klien mengunci portal khusus untuk 1 proyek, invoice, dan sortir foto klien tersebut.',en:'Global Bio Link shows public packages & schedule without private invoices. Client Magic Link locks the portal to one specific client project, invoice, and photo selection.'},
  syncConflict:{id:'Jika dua perangkat mengedit kolom yang sama hampir bersamaan, Smart FG menahannya di Notifikasi agar Anda bisa memilih Pakai Versi Saya atau Pakai Versi Cloud tanpa menimpa data.',en:'When two devices edit the exact same field concurrently, Smart FG queues it in Notifications so you can choose Keep Mine or Use Cloud without silent overwrites.'},
  sortirFoto:{id:'Kirim link Sortir Foto ke klien agar mereka bisa menandai foto pilihan & mengirim catatan revisi langsung masuk ke antrean SOP studio.',en:'Send the Photo Selection link to clients so they can pick favorite shots and submit revision notes directly into your studio SOP queue.'},
  sopStudio:{id:'Mengatur 4 alur pengiriman Google Drive (Out Client, In-Then-Out tim, QA Review, atau Skip SOP) dengan hitungan SLA hari kerja Senin–Jumat.',en:'Controls 4 Google Drive workflows (Out Client, In-Then-Out team, QA Review, or Skip SOP) tracked in Mon–Fri business days.'},
  targetBulanan:{id:'Memantau progres omzet, jumlah job bulan ini, dan perbandingan laba bersih terhadap target kebutuhan hidup bulanan Anda.',en:'Tracks monthly revenue, job count progress, and net profit against your monthly living-cost goal.'},
  auditBisnis:{id:'Mendeteksi otomatis job dengan laba di bawah patokan, draf menggantung >3 hari, dan jadwal padat agar studio tetap sehat.',en:'Automatically flags underpriced jobs, stale drafts (>3 days), and tight schedules to protect studio health.'},
  katalogPublik:{id:'Daftar paket resmi yang bisa dilihat klien di Portal Publik. Klik paket untuk mengirim estimasi ke Kalkulator, Catat Job, atau Invoice.',en:'Public-facing service packages shown in the Client Portal. Send any package straight to Calculator, Log Job, or Invoice.'},
  logAktivitas:{id:'Riwayat seluruh pekerjaan tercatat. Klik salah satu baris untuk menginspeksi, mengoreksi jam/biaya aktual, dan menghitung ulang laba bersih.',en:'History of all logged jobs. Click any row to inspect, adjust actual hours/costs, and recalculate live net profit.'},
  jadwalBentrok:{id:'Kalender interaktif dengan deteksi bentrok <2 jam otomatis serta ekspor .ics atau sinkronisasi manual ke Google Calendar.',en:'Interactive calendar with <2h overlap detection plus .ics export or manual sync to Google Calendar.'},
  tugasOtomatis:{id:'Daftar tugas pasca-shooting yang dibuat otomatis sesuai mode & delegasi job, lengkap dengan tenggat dan prioritas.',en:'Post-shoot checklist auto-generated by job mode and delegation, complete with due dates and priorities.'},
  invoiceDp:{id:'Buat tagihan resmi dari data job atau paket, atur diskon/DP/pajak, lalu ekspor sebagai file JPEG atau PDF siap kirim.',en:'Generate official invoices from jobs or packages, configure discounts/DP/tax, and export ready-to-send JPEG or PDF.'},
  marginLaba:{id:'Persentase laba bersih dibanding total omzet setelah dikurangi biaya langsung, overhead, dan fee.',en:'Percentage of net profit over gross revenue after direct costs, overhead, and fees.'},
  aiAssistant:{id:'Asisten bisnis yang membaca data riil studio Anda dan menyusun draf WhatsApp sesuai 6 pilar etika komunikasi profesional.',en:'Business assistant grounded in your live studio data, drafting WhatsApp replies following 6 professional etiquette pillars.'},
  lockDownload:{id:'Auto membuka link unduhan otomatis saat status klien Lunas; Terkunci menahan unduhan sampai Anda membuka manual.',en:'Auto unlocks the download link once marked Paid; Locked holds downloads until manually unlocked.'},
  cloudSync:{id:'Menyimpan data lokal secara instan (<20ms) dan menyinkronkan ke Google Sheets RDBMS melalui Apps Script atau ekspor/impor JSON.',en:'Saves locally in <20ms and syncs to Google Sheets RDBMS via Apps Script or JSON backup export/import.'},
  diagSelfCheck:{id:'Memeriksa 7 lapisan sistem (GAS, Skema RDBMS, Keamanan RBAC, Gemini AI, LocalStorage, Antrean Sync, dan UI) beserta Auto-Heal.',en:'Audits 7 system layers (GAS, RDBMS Schema, RBAC Security, Gemini AI, LocalStorage, Sync Queue, and UI) with Auto-Heal.'},
  studioMultiWorkspace:{id:'Auto-save Studio Layout terpisah untuk mode Carousel (active_carousel) dan Magazine (active_magazine), lengkap dengan peringatan konflik multi-tab, konfirmasi Series Preset, dan batas hingga 20 draf.',en:'Studio Layout auto-saves separately for Carousel (active_carousel) and Magazine (active_magazine), with multi-tab conflict warnings, Series Preset confirmation, and up to 20 drafts.'},
  magazineGutterSafe:{id:'Seluruh 39 Series Presets Magazine bebas template yang memotong lipatan tengah (gutter-safe). Gunakan filter Aman dan perhatikan badge PANO khusus album layflat sebelum mencetak.',en:'All 39 Magazine Series Presets avoid cross-spine cuts (gutter-safe). Use the Safe filter and watch for the PANO badge for layflat albums before printing.'},
  securityPinReset:{id:'Proteksi CSP, Referrer Policy, SHA-256 & timing-safe auth aktif sejak v5.2.17. Jika Owner lupa PIN, jalankan resetOwnerPinHash("PIN_BARU") di Google Apps Script Editor tanpa perlu redeploy.',en:'CSP, Referrer Policy, SHA-256 & timing-safe auth are active since v5.2.17. If Owner forgets PIN, run resetOwnerPinHash("NEW_PIN") in Google Apps Script Editor without redeploy.'},
  sessionPrivacy:{id:'Atur auto-kunci Privacy Mode saat perangkat idle (autoLockMin) dan aktifkan defaultPrivacyBoot agar angka finansial otomatis tersamar saat aplikasi dibuka di depan klien.',en:'Configure idle Privacy Mode auto-lock (autoLockMin) and defaultPrivacyBoot so financial figures stay masked on boot in front of clients.'},
  settingsDefaults:{id:'Kini seluruh parameter operasional kalkulator, standar revisi/DP/dueDays, default Studio (mode/DPI/bleed/footer), Sortir (LRU/bulk warn), backup, dan AI dapat diatur langsung dari menu Settings.',en:'All operational calculator parameters, revision/deposit/dueDays defaults, Studio defaults (mode/DPI/bleed/footer), Sortir limits, backup reminders, and AI preferences are now configurable in Settings.'},
  cacheClearSafe:{id:'Tombol Bersihkan Cache Aset Saja di Settings hanya menghapus cache Service Worker tanpa menyentuh proyek klien, draf Studio, maupun data localStorage/IndexedDB Anda.',en:'The Clear Asset Cache Only button in Settings removes only Service Worker asset caches without touching client projects, Studio drafts, or localStorage/IndexedDB data.'}
};
const GL_LABELS = {
  umk:{id:'UMK (Upah Minimum)',en:'UMK (Regional Min. Wage)'},
  level:{id:'Level Keahlian',en:'Skill Tier'},
  freelanceFactor:{id:'Faktor Freelance (1,3×)',en:'Freelance Factor (1.3x)'},
  utilisasi:{id:'Utilisasi Jam Produktif',en:'Billable Utilization'},
  overhead:{id:'Overhead Bulanan',en:'Monthly Overhead'},
  gear:{id:'Penyusutan Alat (Gear)',en:'Gear Depreciation'},
  hppModal:{id:'HPP / Modal Dasar',en:'COGS / Break-Even Cost'},
  simMarkupMargin:{id:'Simulasi Markup vs. Margin',en:'Markup vs. Margin Simulator'},
  gearDeprMode:{id:'Mode Penyusutan Alat',en:'Gear Depreciation Mode'},
  teamPayables:{id:'Master Tim & Honor Terutang',en:'Team Master & Crew Payables'},
  accrualCashSplit:{id:'Uang Masuk vs. Uang Muka vs. Omzet',en:'Cash-In vs. Deposit vs. Revenue'},
  activeDevices:{id:'Perangkat Aktif (Sesi Owner)',en:'Active Devices (Owner Sessions)'},
  profitTier:{id:'Profit Tier (Margin)',en:'Profit Tier (Margin)'},
  cekPasar:{id:'Cek Pasar',en:'Market Check'},
  directCost:{id:'Direct Cost (Biaya Langsung)',en:'Direct Cost'},
  talangan:{id:'Biaya Talangan (Pass-Through)',en:'Pass-Through Cost'},
  modifier:{id:'Modifier / Add-On',en:'Modifier / Add-On'},
  kesulitan:{id:'Tingkat Kesulitan',en:'Difficulty Multiplier'},
  feePayment:{id:'Fee Payment / Admin',en:'Payment Gateway Fee'},
  pajak:{id:'Pajak (Tax)',en:'Tax Rate'},
  nj:{id:'Nilai Jam (NJ)',en:'Hourly Yield (NJ)'},
  overrun:{id:'Overrun (Pembengkakan)',en:'Overrun'},
  estimasiVsAktual:{id:'Estimasi vs Aktual',en:'Estimate vs Actual'},
  impas:{id:'Titik Impas (BEP Volume)',en:'Break-Even Point (Volume)'},
  jamTetap:{id:'Jam Tetap Acara',en:'Fixed Event Hours'},
  tarifUmum:{id:'Tarif Umum Vendor',en:'Market Freelance Rate'},
  logoText:{id:'Teks Logo Invoice',en:'Invoice Logo Text'},
  ownerPin:{id:'PIN Kunci Mode Owner',en:'Owner Lock PIN'},
  appToken:{id:'App Token (doPost)',en:'App Token (doPost)'},
  timeGuard:{id:'Jam Operasional AI',en:'AI Working Hours'},
  delegasi:{id:'Pelaksana, Delegasi & Alat',en:'Crew, Delegation & Gear'},
  magicLink:{id:'Link Bio Global vs Magic Link',en:'Global Bio Link vs Magic Link'},
  syncConflict:{id:'Resolusi Konflik Sync',en:'Sync Conflict Resolution'},
  sortirFoto:{id:'Sortir Foto Klien',en:'Client Photo Selection'},
  sopStudio:{id:'Alur SOP Drive Studio',en:'Studio Drive SOP Flow'},
  targetBulanan:{id:'Target Bulanan & Hidup',en:'Monthly & Living Goals'},
  auditBisnis:{id:'Audit Bisnis Otomatis',en:'Automated Business Audit'},
  katalogPublik:{id:'Katalog Paket & Publik',en:'Package Catalog & Visibility'},
  logAktivitas:{id:'Riwayat & Inspeksi Log',en:'Log History & Inspection'},
  jadwalBentrok:{id:'Jadwal & Deteksi Bentrok',en:'Schedule & Overlap Guard'},
  tugasOtomatis:{id:'Tugas Pasca-Shooting',en:'Post-Shoot Tasks'},
  invoiceDp:{id:'Invoice, DP & Ekspor',en:'Invoice, DP & Export'},
  marginLaba:{id:'Kesehatan Margin Bersih',en:'Net Margin Health'},
  aiAssistant:{id:'Smart Assistant AI',en:'Smart Assistant AI'},
  lockDownload:{id:'Kunci Unduhan Klien',en:'Client Download Lock'},
  cloudSync:{id:'Sinkronisasi Cloud & Backup',en:'Cloud Sync & Backup'},
  diagSelfCheck:{id:'Diagnosa 7 Lapisan',en:'7-Layer Diagnostics'},
  studioMultiWorkspace:{id:'Multi-Workspace & Draf Studio',en:'Studio Multi-Workspace & Drafts'},
  magazineGutterSafe:{id:'Keamanan Cetak Magazine (Gutter-Safe)',en:'Magazine Print-Safety (Gutter-Safe)'},
  securityPinReset:{id:'Keamanan & Reset PIN Darurat',en:'Security & Emergency PIN Reset'},
  sessionPrivacy:{id:'Auto-Lock & Privasi Sesi',en:'Auto-Lock & Session Privacy'},
  settingsDefaults:{id:'Pengaturan Default Lintas Modul',en:'Cross-Module Default Settings'},
  cacheClearSafe:{id:'Bersihkan Cache Aset Aman',en:'Safe Asset Cache Clearing'}
};

const STD_CATS = ['Wedding', 'Lamaran & Prewed', 'Wisuda & Keluarga', 'Komersial & Produk', 'Event & Dokumentasi', 'Lainnya'];

function defaultState() {
  return {
    lang:'id', theme:'dark', roleMode:'owner', privacyMode:false, ownerPin:'', ownerPinHash:'',
    brand:{ mode:'preset', presetId:'cam', dotColor:'#EF4444', customDataUrl:'', title:'SMART FG', subtitle:'by KHAF PROJECT' },
    vendor:{ name:'Studio Foto Anda', email:'', ig:'', wa:'', addr:'', bank:'', logoText:'STUDIO', logoImg:'' },
    cfg:{
      wilayah:'Kabupaten Kudus', umk:2818585, level:'Pemula', faktorFreelance:1.15,
      hariKerja:22, jamHari:8, utilisasiOverride:'', feePayment:0.007, pajak:0, kontingensi:0.05,
      handlingPassThrough:0.10, tarifTransportKm:1500, tarifAsistenJam:30000, detikCulling:5,
      roundJob:10000, roundVolume:2500, freelancePremiumMult:1.25, roundFreelance:5000, makanFreelance:30000,
      goalRevenue:5000000, goalJobs:6, defaultLanding:'home', autoLockMin:0, defaultPrivacyBoot:false, maxRevision:2, defaultDpPct:30, dueDays:7, clientLang:'id', trashAutoPurgeDays:60, studioDefaultMode:'carousel', studioDefaultDpi:300, studioDefaultBleedMm:3, studioDefaultFooter:'Khaf Project', studioConfirmPreset:true, sortirLruLimit:120, sortirMaxFilesWarn:300, backupReminderDays:7, autoSyncMode:'auto', aiAllowFinancial:true, aiMaxLength:'balanced', aiTimeoutSec:25, timeFormat:'24h',
      tiers:{ 'Batas Bawah':0, 'Aman':0.15, 'Standar':0.25, 'Premium':0.38, 'Prestige':0.50 },
      levels:{ 'Pemula':{factor:1,util:0.50}, 'Menengah':{factor:1.5,util:0.55}, 'Profesional':{factor:2.5,util:0.65}, 'Senior / Spesialis':{factor:4,util:0.70} },
      kesulitan:{ 'Mudah':1.0, 'Standar':1.15, 'Sulit':1.30 },
      clientTypes:[
        { name:'Personal', addKont:0, revFactor:1.0, piutang:0 },
        { name:'Keluarga', addKont:0, revFactor:1.0, piutang:0 },
        { name:'Kelompok', addKont:0.02, revFactor:1.2, piutang:0 },
        { name:'Instansi', addKont:0.03, revFactor:1.5, piutang:0.03 },
        { name:'Massal (Sekolah/Kampus)', addKont:0.05, revFactor:1.5, piutang:0.03 }
      ],
      dense:'', tdense:'', fz:'15', acc:'#6a47e0', rad:'20', shadow:'soft', anim:'on', collapsed:'',
      showHero:true, showKpi:true, showAgenda:true, showCalc:true, showCatalog:true, showCatat:true, showLog:true, showSched:true, showTasks:true, showInv:true, showAi:false, showSum:true, showPortal:true, showNotif:true, showHelp:true,
      brandName:'Smart FG', brandIcon:'cam', brandLogo:'', brandPreset:'cam', brandRecDot:'#EF4444', launchTitle:'SMART FG', launchSub:'by KHAF PROJECT', tabTitle:'', tabIcon:'cam',
      clientCtrl:{ showProgress:true, showBilling:true, lockDownload:'auto', showPortfolio:true, showConcierge:true, sessionStage:2, deliveryUrl:'', requireWa4:true, maxClientDevices:2 }, heroIdx:0, heroColor:'', heroImg:'', heroOverlay:0.45, heroTitle:'', heroSub:'', tabStyle:'classic', moodboard:'studio-default', lastDarkMoodboard:'studio-default',
      nOk:true, nSt:true, autoNotif:true, autoSave:true, daily:true, dailyHour:18, gasUrl:'', webhookUrl:'', geminiKey:'', geminiModel:'auto', geminiCustomModel:'', geminiModelsCache:[], geminiModelsFetchedAt:'', aiPersona:'auto', aiTimeoutSec:35, hasBackendAiKey:false, invPrefix:'KP-', invQuote:'', timeGuardOn:true, workStartHour:7, workEndHour:21, clientSessionDays:60, sopKeepDays:14, aiPromptSys:'', aiPromptExtra:''
    },
    gearOwned:[],
    gearRent:[
      { id:'r1', name:'Paket a6400 + Sigma 30mm + 2 flash', rate:150000 },
      { id:'r2', name:'Paket a7C + Sigma 35mm f/1.4 + 2 flash', rate:150000 },
      { id:'r3', name:'iPhone 14 Pro 256GB (WCC)', rate:0 }
    ],
    overhead:[
      { id:'o1', name:'Software editing (Lightroom/Photoshop)', tier:'Starter', amount:150000, active:true },
      { id:'o2', name:'Storage cloud & backup', tier:'Starter', amount:50000, active:true },
      { id:'o3', name:'Internet & listrik (porsi kerja)', tier:'Starter', amount:100000, active:true },
      { id:'o4', name:'Pulsa / paket data kerja', tier:'Starter', amount:50000, active:true },
      { id:'o5', name:'Marketing minimal (IG, boost)', tier:'Starter', amount:100000, active:true },
      { id:'o6', name:'Dana ganti alat (cadangan)', tier:'Growth', amount:150000, active:false }
    ],
    katalogLayanan:[
      { id:'kl1', category:'Lamaran & Prewed', name:'Foto Lamaran (3 jam)', adm:0.5, surv:0, trip:1, shoot:3, raw:350, fin:40, editMin:4, revPct:0.15, deliv:0.5, dc:0, diff:'Mudah', mLow:450000, mMid:750000, mHigh:1300000, publicPrice:650000, deliverables:'3 jam liputan, 40 foto edit, Google Drive', showPublic:true },
      { id:'kl2', category:'Lamaran & Prewed', name:'Prewedding Outdoor (5 jam)', adm:2, surv:2, trip:2, shoot:5, raw:900, fin:50, editMin:10, revPct:0.25, deliv:1, dc:0, diff:'Standar', mLow:1500000, mMid:2500000, mHigh:4000000, publicPrice:2500000, deliverables:'5 jam sesi outdoor, 50 foto retouch, 2 cetak 16R', showPublic:true },
      { id:'kl3', category:'Wedding', name:'Pernikahan Akad + Resepsi (8 jam)', adm:3, surv:2, trip:2, shoot:8, raw:2500, fin:300, editMin:3, revPct:0.2, deliv:2, dc:0, diff:'Sulit', mLow:2500000, mMid:4000000, mHigh:6500000, publicPrice:3800000, deliverables:'8 jam liputan, 300 foto edit, 1 album kolase', showPublic:true },
      { id:'kl4', category:'Wisuda & Keluarga', name:'Wisuda Personal (1,5 jam)', adm:0.5, surv:0.5, trip:1, shoot:1.5, raw:200, fin:20, editMin:4, revPct:0.2, deliv:0.5, dc:0, diff:'Mudah', mLow:500000, mMid:750000, mHigh:1200000, publicPrice:750000, deliverables:'1.5 jam sesi kampus, 20 foto edit', showPublic:true },
      { id:'kl5', category:'Wisuda & Keluarga', name:'Foto Keluarga (1,5 jam)', adm:0.5, surv:0.5, trip:1, shoot:1.5, raw:150, fin:15, editMin:6, revPct:0.2, deliv:0.5, dc:0, diff:'Standar', mLow:600000, mMid:950000, mHigh:1500000, publicPrice:950000, deliverables:'1.5 jam sesi, 15 foto edit', showPublic:true }
    ],
    katalogVolume:[
      { id:'kv1', name:'Foto Raport TK/SD (per anak)', fixHr:3, speed:20, rawPer:3, editMinPer:1.5, revPct:0.1, delivHr:1, printCost:3000, packCost:1000, dcFix:150000 },
      { id:'kv2', name:'Wisuda Kolektif (per anak)', fixHr:4, speed:10, rawPer:5, editMinPer:3, revPct:0.15, delivHr:1.5, printCost:15000, packCost:3000, dcFix:250000 },
      { id:'kv3', name:'Yearbook / Buku Tahunan (per siswa)', fixHr:6, speed:12, rawPer:6, editMinPer:6, revPct:0.2, delivHr:3, printCost:90000, packCost:5000, dcFix:500000 }
    ],
    katalogFreelance:[
      { id:'kf1', name:'Asisten Fotografer', attend:8, trip:1.5, wait:0.5, edit:0, gearOwn:'Tidak (alat vendor)', km:30, usual:150000 },
      { id:'kf2', name:'Second Shooter', attend:8, trip:1.5, wait:0.5, edit:0, gearOwn:'Tidak (alat vendor)', km:30, usual:150000 },
      { id:'kf3', name:'WCC (Wedding Content Creator)', attend:8, trip:1.5, wait:0.5, edit:0, gearOwn:'Tidak (alat vendor)', km:30, usual:150000 },
      { id:'kf4', name:'Pengganti Fotografer Utama', attend:8, trip:1.5, wait:0.5, edit:0, gearOwn:'Tidak (alat vendor)', km:30, usual:200000 }
    ],
    modifiers:[
      { id:'m1', name:'Weekend / hari libur', type:'%', val:0.10, internalCost:0 },
      { id:'m2', name:'Peak season', type:'%', val:0.20, internalCost:0 },
      { id:'m3', name:'Express delivery (<= 3 hari)', type:'%', val:0.35, internalCost:0 },
      { id:'m4', name:'Second shooter tambahan', type:'Rp', val:500000, internalCost:300000 },
      { id:'m5', name:'Drone', type:'Rp', val:600000, internalCost:150000 }
    ],
    templates:[
      { id:'tp1', name:'Lamaran Standard Kudus', mode:'Mandiri', svc:'Foto Lamaran (3 jam)', estHours:11.5, estCost:250000, income:1500000 },
      { id:'tp2', name:'Wedding Full Day + 2nd Shooter', mode:'Mandiri', svc:'Pernikahan Akad + Resepsi (8 jam)', estHours:22, estCost:700000, income:4200000 },
      { id:'tp3', name:'Second Shooter Vendor Lokal', mode:'Freelance', svc:'Second Shooter', estHours:10, estCost:45000, income:250000 }
    ],
    seeded:false, jobs:[], invoices:[], trash:[], logs:[], notifs:[], tasks:[], bookings:[], syncQueue:[], diagLogs:[], freelancerRates:{}, team:[], payments:[],
    portfolio:[
      {id:'pf1',category:'Wedding',title:'Akad & Resepsi Intimate',caption:'Dokumentasi penuh momen sakral dengan tone hangat sinematik.',img:'',grad:'linear-gradient(135deg,#1f2430,#3d3652)'},
      {id:'pf2',category:'Lamaran',title:'Momen Lamaran Hangat',caption:'Abadikan prosesi tukar cincin, reaksi keluarga, dan detail hantaran.',img:'',grad:'linear-gradient(135deg,#28222a,#523e4a)'},
      {id:'pf3',category:'Prewedding',title:'Golden Hour Outdoor',caption:'Sesi prewedding konseptual di alam terbuka dengan arahan pose natural.',img:'',grad:'linear-gradient(135deg,#1e2a36,#3e5266)'},
      {id:'pf4',category:'Wisuda',title:'Potret Wisuda & Kampus',caption:'Foto kelulusan tajam di area kampus maupun studio untuk kenangan abadi.',img:'',grad:'linear-gradient(135deg,#1a2b2c,#355254)'},
      {id:'pf5',category:'Keluarga',title:'Sesi Keluarga Natural',caption:'Potret hangat multi-generasi yang santai, rapi, dan siap cetak.',img:'',grad:'linear-gradient(135deg,#292520,#544a3f)'},
      {id:'pf6',category:'Produk',title:'Katalog Produk Studio',caption:'Pencahayaan presisi dan komposisi bersih untuk meningkatkan nilai jual brand.',img:'',grad:'linear-gradient(135deg,#1f212b,#3c4257)'},
      {id:'pf7',category:'Event',title:'Dokumentasi Event & Korporat',caption:'Liputan acara seminar, launching, dan gathering dengan ritme cepat dan rapi.',img:'',grad:'linear-gradient(135deg,#20242c,#3f4b5e)'},
      {id:'pf8',category:'Potret',title:'Editorial & Personal Portrait',caption:'Sesi potret individu untuk profil profesional, branding, maupun editorial.',img:'',grad:'linear-gradient(135deg,#242029,#473f52)'}
    ], draft:null
  };
}


  global.SmartLogDefaults = {
    I18N,
    UMK_REGIONS,
    FEE_PRESETS,
    GL_DATA,
    GL_LABELS,
    STD_CATS,
    defaultState
  };
})(typeof window !== 'undefined' ? window : globalThis);
