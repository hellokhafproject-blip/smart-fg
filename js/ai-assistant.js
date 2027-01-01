/**
 * js/ai-assistant.js
 * Smart Assistant Engine v6.3.8 — Fuzzy Typo Normalizer, Multi-Intent Parser,
 * Full-Spectrum Knowledge Graph (v6.3.8 + Photography Business),
 * Autonomous Diagnostic Engine & Strict RBAC Firewall (Owner vs Client).
 */
(function (global) {
  'use strict';

  const DEFAULT_APP_VER = '6.3.8';

  // ==================== 1. FUZZY TYPO NORMALIZER ====================
  const ABBR_MAP = {
    // Tanya / penghubung / umum
    brp: 'berapa', brpa: 'berapa', brapa: 'berapa',
    gmn: 'gimana', gmna: 'gimana', gimn: 'gimana', bgmn: 'gimana',
    knp: 'kenapa', knpa: 'kenapa', knp2: 'kenapa',
    apa2: 'apa', dgn: 'dengan', dg: 'dengan', sm: 'sama',
    blm: 'belum', blom: 'belum', belom: 'belum',
    sdh: 'sudah', udh: 'sudah', udah: 'sudah', dah: 'sudah',
    bsk: 'besok', skrg: 'sekarang', skg: 'sekarang', hr: 'hari',
    bln: 'bulan', mgg: 'minggu', thn: 'tahun', tgl: 'tanggal',
    bgs: 'bagus', krg: 'kurang', lbh: 'lebih', bth: 'butuh',
    bgt: 'banget', bngt: 'banget', utk: 'untuk', u: 'untuk',
    yg: 'yang', dlm: 'dalam', pd: 'pada', dr: 'dari',
    bkn: 'buat', bikin: 'buat', krm: 'kirim', tny: 'tanya',
    tlg: 'tolong', mhn: 'mohon', cek: 'cek', liat: 'lihat',
    tdk: 'tidak', ga: 'tidak', gak: 'tidak', gk: 'tidak',
    jg: 'juga', tp: 'tapi', kl: 'kalau', klo: 'kalau',
    // Bisnis & keuangan
    hrga: 'harga', hrg: 'harga', hrgnya: 'harga', prc: 'harga',
    omset: 'omzet', omzt: 'omzet', omzetnya: 'omzet', rev: 'omzet',
    untung: 'profit', prft: 'profit', prfit: 'profit', lba: 'laba',
    rugi: 'defisit', mrg: 'margin', mrgn: 'margin',
    byr: 'bayar', lns: 'lunas', trf: 'transfer', dpnya: 'dp',
    inv: 'invoice', invoic: 'invoice', tagih2: 'tagih',
    dskn: 'diskon', diskn: 'diskon', disc: 'diskon',
    pkt: 'paket', pket: 'paket', pricelistnya: 'pricelist',
    kln: 'klien', clien: 'klien', clnt: 'klien', clientnya: 'klien',
    rvisi: 'revisi', revsi: 'revisi', rvs: 'revisi',
    nego2: 'nego', ngobrol: 'chat', wa: 'wa', watsap: 'wa', wasap: 'wa', whatsapp: 'wa',
    jdwl: 'jadwal', jdwal: 'jadwal', bkng: 'booking',
    tgs: 'tugas', tsk: 'tugas', alt: 'alat', gearnya: 'alat',
    trun: 'turun', naik2: 'naik',
    // Teknis aplikasi / Sync / Sortir / Studio
    lmot: 'lemot', lambat: 'lemot', lag: 'lemot', ngelag: 'lemot',
    pnh: 'penuh', full: 'penuh', storag: 'storage', strg: 'storage', kuot: 'kuota',
    sinkrn: 'sinkron', sync: 'sinkron', synk: 'sinkron', singkron: 'sinkron',
    sortr: 'sortir', srtr: 'sortir', cull: 'sortir', culling: 'sortir',
    layot: 'layout', laout: 'layout', layut: 'layout', lyout: 'layout',
    ekspor: 'ekspor', expor: 'ekspor', export: 'ekspor', expt: 'ekspor',
    pdff: 'pdf', psdd: 'psd', zipp: 'zip', raw: 'raw', xmp: 'xmp',
    fnt: 'font', mx: 'mix', mxg: 'mix',
    blid: 'bleed', bled: 'bleed', bld: 'bleed',
    spin: 'spine', gtr: 'gutter', gutr: 'gutter', guter: 'gutter',
    trm: 'trim', frm: 'frame', fram: 'frame', bingkai2: 'bingkai',
    stkr: 'stiker', stckr: 'stiker', orn: 'ornamen',
    prfg: 'proofing', proffing: 'proofing', proof: 'proofing',
    wtrmk: 'watermark', watrmrk: 'watermark', wm: 'watermark',
    crsl: 'carousel', carasoul: 'carousel', carosel: 'carousel', karosel: 'carousel',
    mgz: 'magazine', magz: 'magazine', majalah: 'magazine',
    tmplt: 'template', templ: 'template', prst: 'preset',
    ovr: 'overlap', stk: 'stack',
    kalibrs: 'kalibrasi', clbr: 'kalibrasi', clck: 'clock',
    ovhd: 'overhead', tmo: 'waktu', jm: 'jam',
    bantu: 'bantuan', hlp: 'bantuan', help: 'bantuan',
    // EN aliases -> canonical ID/mixed keywords
    profitability: 'profit', revenue: 'omzet', income: 'omzet',
    loss: 'defisit', price: 'harga', pricing: 'harga',
    discount: 'diskon', package: 'paket', packages: 'paket',
    revision: 'revisi', revisions: 'revisi', schedule: 'jadwal',
    overdue: 'telat', bill: 'tagihan', billing: 'tagihan',
    slow: 'lemot', quota: 'kuota', error: 'error', bug: 'bug',
    sticker: 'stiker', stickers: 'stiker', typography: 'font',
    printing: 'cetak', print: 'cetak', spread: 'spread',
    folder: 'drive', backup: 'backup', guide: 'guides',
    magnetic: 'magnetic', eyedropper: 'eyedropper', pipet: 'eyedropper',
    palette: 'tema', theme: 'tema', scope: 'scope'
  };

  const DOMAIN_VOCAB = [
    'profit', 'omzet', 'margin', 'diskon', 'harga', 'modal', 'overhead', 'penyusutan',
    'target', 'defisit', 'tagihan', 'invoice', 'draft', 'lunas', 'jadwal', 'booking',
    'tugas', 'revisi', 'klien', 'negosiasi', 'ghosting', 'komplain', 'promo', 'bundling',
    'strategi', 'upsell', 'closing', 'branding', 'portofolio', 'efisiensi', 'burnout',
    'waktu', 'audit', 'overrun', 'alat', 'kamera', 'paket', 'pricelist', 'katalog',
    'sinkron', 'offline', 'storage', 'kuota', 'lemot', 'backup', 'cache', 'error',
    'sortir', 'wajah', 'group', 'objek', 'clock', 'kalibrasi', 'sesi',
    'layout', 'template', 'carousel', 'magazine', 'spread', 'gutter', 'panoramic',
    'bleed', 'spine', 'trim', 'safe', 'pasteboard', 'magnetic', 'guides',
    'font', 'lockup', 'stack', 'overlap', 'accent', 'series', 'preset',
    'stiker', 'ornamen', 'frame', 'bingkai', 'baroque', 'polaroid', 'stamp', 'arch',
    'oval', 'circle', 'torn', 'matte', 'eyedropper', 'tema', 'scope',
    'ekspor', 'proofing', 'watermark', 'panorama', 'split', 'drive', 'status',
    'antrean', 'bantuan', 'fitur', 'versi', 'arsitektur', 'panduan'
  ];

  function levenshtein(a, b) {
    if (a === b) return 0;
    const al = a.length, bl = b.length;
    if (!al) return bl;
    if (!bl) return al;
    if (Math.abs(al - bl) > 2) return 3;
    let prev = new Array(bl + 1);
    let curr = new Array(bl + 1);
    for (let j = 0; j <= bl; j++) prev[j] = j;
    for (let i = 1; i <= al; i++) {
      curr[0] = i;
      let rowMin = curr[0];
      for (let j = 1; j <= bl; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        if (curr[j] < rowMin) rowMin = curr[j];
      }
      if (rowMin > 2) return 3;
      const tmp = prev; prev = curr; curr = tmp;
    }
    return prev[bl];
  }

  function normalizeQuery(rawText) {
    const raw = String(rawText || '').trim();
    const cleaned = raw
      .toLowerCase()
      .replace(/[’'`]/g, '')
      .replace(/[^\p{L}\p{N}\s?!.;,\-/%]/gu, ' ');
    const rawTokens = cleaned.split(/\s+/).filter(Boolean);
    const corrections = [];
    const tokens = rawTokens.map((tok) => {
      const bare = tok.replace(/^[?!.;,]+|[?!.;,]+$/g, '');
      if (!bare) return '';
      if (ABBR_MAP[bare]) {
        const rep = ABBR_MAP[bare];
        if (rep !== bare) corrections.push(`${bare}→${rep}`);
        return rep;
      }
      if (bare.length >= 4 && !/^\d+$/.test(bare) && !DOMAIN_VOCAB.includes(bare)) {
        let best = '';
        let bestDist = 3;
        for (let i = 0; i < DOMAIN_VOCAB.length; i++) {
          const cand = DOMAIN_VOCAB[i];
          if (Math.abs(cand.length - bare.length) > 2) continue;
          const d = levenshtein(bare, cand);
          const maxAllow = bare.length <= 5 ? 1 : 2;
          if (d <= maxAllow && d < bestDist) {
            bestDist = d;
            best = cand;
            if (d === 1) break;
          }
        }
        if (best) {
          corrections.push(`${bare}→${best}`);
          return best;
        }
      }
      return bare;
    }).filter(Boolean);

    return {
      raw,
      cleaned,
      tokens,
      normalized: tokens.join(' '),
      corrections: Array.from(new Set(corrections)).slice(0, 6)
    };
  }

  // ==================== 2. FULL-SPECTRUM KNOWLEDGE GRAPH (v6.3.8) ====================
  const KNOWLEDGE_GRAPH = {
    version: 'v6.3.8',
    coreSpa: {
      title: 'Core SPA (14 Rute & RBAC)',
      points: [
        '14 rute terintegrasi (termasuk rute mandiri portal): Dashboard, Activity Log, Kalkulator 5-Tier, Master Data (Paket/Alat/Freelance/Klien), Jadwal & Booking, Tugas, SOP & Antrean, Client Portal, Invoice, Analytics/Summary, Smart Assistant, Diagnostics, dan Settings.',
        'RBAC 2-Role ketat: **Owner** (penuh, dilindungi PIN) dan **Client** (hanya melihat katalog publik & status SOP miliknya sendiri — nol akses ke HPP, profit, modal, atau klien lain).',
        'Privacy Mode untuk menyamarkan nominal finansial saat layar dilihat klien, plus integrasi link Bio/portofolio.'
      ]
    },
    calculator5Tier: {
      title: 'Kalkulator 5-Tier & Penyusutan Alat',
      points: [
        'Menghitung biaya langsung (*direct cost*), penyusutan alat (*gear depreciation*) per jam, *overhead* operasional bulanan, target hidup/UMK, hingga margin aman.',
        'Menghasilkan 5 tingkat harga (*Floor / BEP*, *Standard*, *Healthy*, *Signature*, dan *Premium*) agar diskon tidak pernah menggerus modal.',
        'Rumus cepat diskon aman: **Batas Diskon = (Harga Jual − Total HPP & Overhead) / Harga Jual**.'
      ]
    },
    sopDrive: {
      title: 'SOP 5-Fase & 4 Alur Drive',
      points: [
        '5 Fase standar: (1) Booking & DP, (2) Briefing & Persiapan, (3) Pemotretan Lapangan, (4) Sortir & Editing (pantau batas SLA **30 jam**), (5) Proofing, Revisi, Pelunasan & Delivery.',
        '4 Alur Google Drive terstruktur: Folder Mentah/RAW, Seleksi/Sortir Klien, Revisi/Proofing Watermark, dan Final High-Res.'
      ]
    },
    syncStorage: {
      title: 'LWW 3-Way Sync & SmartLogStorageMeter',
      points: [
        'Offline-first dengan **LWW (Last-Write-Wins) 3-Way Sync** dan antrean sinkronisasi (`syncQueue`) ke Google Apps Script & Google Sheets.',
        'Jika offline atau koneksi terputus, perubahan tetap tersimpan di penyimpanan lokal dan dikirim otomatis saat online kembali.',
        '**SmartLogStorageMeter** memantau kuota `localStorage`/IndexedDB. Jika penuh atau aplikasi terasa lemot: bersihkan cache foto sementara, hapus sesi sortir kedaluwarsa (TTL), atau jalankan *Export Backup JSON* lalu reset cache SW.',
        'Keamanan & akses: gunakan **PIN Owner** untuk mencegah akses ke data HPP saat perangkat berpindah tangan; jika lupa sinkronisasi, cek indikator `CloudQueue` dan `Online` di Diagnostics.'
      ]
    },
    sortir: {
      title: 'Sortir Foto Cerdas (Culling Studio)',
      points: [
        'Arsitektur **3-Layer Deteksi**: (1) **Face** (ketajaman, mata terbuka/kedip, ekspresi), (2) **Group** (komposisi & jumlah orang), dan (3) **Object** (duplikat, burst, fokus/blur).',
        'Mendukung pembacaan sidecar **`.XMP`** (rating/label warna Lightroom/Photo Mechanic), **Clock-Sync** multi-kamera untuk menyamakan urutan waktu lintas bodi, serta **Kalibrasi JSON** untuk menyetel ambang batas seleksi.',
        'Dilengkapi **TTL Sesi** agar cache thumbnail sesi lama otomatis dibersihkan sehingga memori perangkat tetap ringan.'
      ]
    },
    studioLayout: {
      title: 'Studio Layout (`v6.3.8`) — Carousel & Magazine',
      points: [
        '**130 Template** adaptif (*Gutter-Safe* & *Panoramic* dengan penanda `isPanoramic: true` — termasuk 11 spread lintas lipatan yang sudah ditandai penuh).',
        '**50 Series Presets 10-Slide** untuk merangkai satu cerita utuh dalam 1 klik tanpa merusak rasio foto.',
        '**Arsitektur Cetak Dinamis**: kombinasi Output Size, Target Print Basis (`Closed` vs `Spread`), Safe Margin, dan **Bleed (`0/3/5 mm`)** yang terhubung langsung ke `getSpreadMetrics()` dan *automatic slot inset* `getAdaptedSlots(tpl, W, H, bleedMm)`.',
        '**Magnetic Smart Guides** & **Pasteboard** mempermudah perataan presisi; **Style Target Scope** 3-kolom simetris (`Hal. Ini / Pilih Hal. / Semua Hal.` dan `Slot Ini / Hal. Ini / Semua Hal.`).',
        'Toolbar kanvas minimalis berbasis ikon + tooltip (desktop), *scroll rail* 1 baris (tablet), dan menu popover `⋯` (`#stageMorePop`) dwibahasa ID/EN (mobile).'
      ]
    },
    studioTypography: {
      title: 'Tipografi Modular, Font Mixing & Lockup',
      points: [
        '**92 file font lokal `.woff2`** (termasuk Apfel Grotezk, Boska, Melodrama, Zodiak, Gambarino, PP Editorial New, Migra, Redaction, Basteleur, Le Murmure, Satoshi, Switzer, General Sans, Cabinet Grotesk, Clash Display, Telma, Aston Script, Photograph Signature).',
        '**Racik 3-Slot Font Mixing**: pisahkan font `Title`, `Accent`, dan `Sans/Body` dilengkapi penjaga anti-norak (`validateFontMix()`), tab `Preset 1-Klik | Racik 3 Slot`, serta *Live Preview*.',
        '**3 Mode Lockup Kanvas**: `Stack`, `Top Accent`, dan `Overlap` (miring `-5°` pada cover/hero/masthead) — kini aktif juga pada `quoteBottom` (`m_panoramic_quote`) dan ikut terekspor ke strip, PDF, PSD, serta ZIP.'
      ]
    },
    studioAssets: {
      title: 'Stiker, Bingkai Baroque Terkalibrasi & Tema',
      points: [
        '**78 Stiker/Ornamen `.webp`** terkurasi (Wax Seals, Minimal Tapes, Baroque/Gold Corners, Dark Envelopes, Analog Film, Line-Art) — seluruh 6 stiker legacy mati sudah dibersihkan.',
        '**12 Bingkai Baroque/Oval/PRESS Terkalibrasi** dengan rasio aspek (`asp`) eksak dari piksel asli `.webp` (`0.6132–1.0512`, bebas lompatan rasio 23–64%) dan *inner-hole bleed* presisi.',
        '**Geometri Bentuk Presisi**: `Arch` memakai kurva elips sejati agar tidak meluber di slot landscape; `Stamp` simetris proporsional ke `min(w, h)`; `Torn` mulus tanpa lompatan sudut; serta `hairline`/`double_rule`/`matte`/`overlapInset` mengikuti kontur bentuk aktif.',
        '**Theme Palette**: grid 2 kolom kompak dengan *trio color chip* (`bg` + `text` + `accent`), baris warna kustom 1 baris dengan **Eyedropper / Pipet** warna langsung dari kanvas.'
      ]
    },
    studioExport: {
      title: 'Pipeline Ekspor (`v6.3.8`) — WA Proofing, Print & PSD',
      points: [
        '**Proofing Watermark PDF**: ekspor pratinjau ber-watermark aman untuk dikirim ke **WhatsApp klien** sebelum pelunasan.',
        '**Panorama Split**: memotong kanvas *carousel* panjang menjadi slide-slide mulus siap unggah Instagram.',
        '**300 DPI Split Spread**: memecah bentangan majalah menjadi halaman kiri/kanan siap cetak beserta garis *trim/bleed* akurat.',
        '**Layered `.PSD`**: ekspor file Photoshop berlapis (Background, Slot Foto, Teks, Ornamen) untuk *finishing* lanjutan di desktop.'
      ]
    },
    photoBusiness: {
      title: 'Wawasan Bisnis & Pemecahan Masalah Fotografi',
      points: [
        '**Negosiasi Harga**: jangan langsung turunkan harga saat klien bilang mahal; tawarkan pengurangan *scope* (durasi jam/jumlah cetak) atau bonus nilai tambah (misal 10 foto edit cepat 48 jam) agar tarif per jam tidak jatuh.',
        '**Penanganan Revisi (*Scope Creep*)**: kunci batas kuota revisi sejak invoice DP (misal maks 2 ronde minor). Revisi di luar kuota atau ganti konsep dikenakan *add-on fee* transparan.',
        '**Efisiensi Alur Kerja**: pisahkan hari pemotretan dan hari sortir/edit; gunakan Clock-Sync + XMP di Sortir Foto Cerdas dan Series Presets 10-Slide di Studio Layout untuk memangkas waktu produksi hingga 40–60%.',
        '**Strategi Penjualan**: manfaatkan *Weekday Flash Slot* di hari sepi (Senin–Kamis), *upsell* album cetak/magazine spread dari sesi digital, dan follow-up lembut 2×24 jam setelah pengiriman *pricelist*.'
      ]
    }
  };

  // ==================== 3. MULTI-INTENT PARSER ====================
  const INTENT_RULES = [
    { id: 'profit_target',    ownerOnly: true,  keys: ['profit', 'omzet', 'target', 'defisit', 'turun', 'laba', 'rugi', 'cuan', 'pendapatan', 'umk', 'hidup'] },
    { id: 'pricing_discount', ownerOnly: true,  keys: ['diskon', 'hpp', 'modal', 'margin', 'tier', '5-tier', 'simulasi', 'bep', 'tarif'] },
    { id: 'audit_time_cost',  ownerOnly: true,  keys: ['waktu', 'jam', 'overhead', 'penyusutan', 'audit', 'overrun', 'alat', 'boros', 'biaya', 'efisien'] },
    { id: 'billing_schedule', ownerOnly: true,  keys: ['tagihan', 'invoice', 'draft', 'lunas', 'radar', 'jadwal', 'booking', 'tugas', 'telat', 'deadline'] },
    { id: 'client_comm',      ownerOnly: false, keys: ['wa', 'chat', 'tagih', 'nego', 'ghosting', 'komplain', 'balas', 'pesan', 'follow'] },
    { id: 'sop_status',       ownerOnly: false, keys: ['sop', 'fase', 'antrean', 'status', 'progres', 'drive', 'revisi', '30'] },
    { id: 'promo_sales',      ownerOnly: true,  keys: ['promo', 'sepi', 'bundling', 'jualan', 'closing', 'upsell', 'strategi', 'marketing'] },
    { id: 'sync_storage',     ownerOnly: false, keys: ['sinkron', 'lww', 'offline', 'penuh', 'storage', 'kuota', 'lemot', 'cache', 'error', 'bug', 'pin', 'backup', 'bio'] },
    { id: 'sortir_foto',      ownerOnly: false, keys: ['sortir', 'wajah', 'face', 'group', 'objek', 'xmp', 'raw', 'clock', 'kalibrasi', 'ttl', 'sesi'] },
    { id: 'studio_layout',    ownerOnly: false, keys: ['layout', 'template', 'carousel', 'magazine', 'gutter', 'panoramic', 'bleed', 'spine', 'trim', 'safe', 'spread', 'pasteboard', 'magnetic', 'guides', 'scope'] },
    { id: 'studio_typography',ownerOnly: false, keys: ['font', 'mix', 'racik', 'lockup', 'stack', 'accent', 'overlap', 'woff2', 'tipografi', 'apfel', 'boska'] },
    { id: 'studio_assets',    ownerOnly: false, keys: ['stiker', 'ornamen', 'wax', 'tape', 'webp', 'frame', 'bingkai', 'baroque', 'oval', 'arch', 'polaroid', 'stamp', 'torn', 'matte', 'eyedropper', 'tema'] },
    { id: 'studio_export',    ownerOnly: false, keys: ['ekspor', 'pdf', 'psd', 'zip', 'dpi', 'split', 'proofing', 'watermark', 'panorama', 'cetak'] },
    { id: 'photo_business',   ownerOnly: true,  keys: ['bisnis', 'fotografi', 'burnout', 'workflow', 'portofolio', 'branding', 'alur', 'susah'] },
    { id: 'client_packages',  ownerOnly: false, keys: ['paket', 'pricelist', 'katalog', 'layanan', 'harga'] },
    { id: 'app_overview',     ownerOnly: false, keys: ['fitur', 'menu', 'rute', 'arsitektur', 'versi', 'bantuan', 'panduan', '6.3.8'] }
  ];

  function detectIntents(normInfo) {
    const tokenSet = new Set(normInfo.tokens);
    const full = normInfo.normalized;
    // Split clauses to preserve order in multi-intent sentences
    const clauses = normInfo.cleaned
      .split(/\s*(?:\bdan\b|\bserta\b|\bjuga\b|\blalu\b|\bterus\b|\band\b|\bplus\b|[?;])\s*/i)
      .map((c) => c.trim())
      .filter(Boolean);

    const scored = new Map();
    INTENT_RULES.forEach((rule) => {
      let score = 0;
      let firstPos = 9999;
      rule.keys.forEach((k) => {
        if (tokenSet.has(k) || (k.length >= 4 && full.includes(k))) {
          score += 2;
          const idx = full.indexOf(k);
          if (idx >= 0 && idx < firstPos) firstPos = idx;
        }
      });
      // Boost multi-word phrases
      if (rule.id === 'studio_export' && (full.includes('proofing watermark') || full.includes('split spread') || full.includes('300 dpi'))) score += 3;
      if (rule.id === 'studio_typography' && (full.includes('3 slot') || full.includes('font mix') || full.includes('top accent'))) score += 3;
      if (rule.id === 'sync_storage' && (full.includes('storage penuh') || full.includes('tidak sinkron'))) score += 3;
      if (rule.id === 'profit_target' && (full.includes('profit') || full.includes('omzet')) && full.includes('turun')) score += 3;
      if (rule.id === 'pricing_discount' && full.includes('harga') && (full.includes('diskon') || full.includes('modal') || full.includes('hpp'))) score += 3;
      if (score > 0) {
        scored.set(rule.id, { id: rule.id, ownerOnly: rule.ownerOnly, score, firstPos });
      }
    });

    // If 'harga' is paired with owner pricing words, prefer pricing_discount over client_packages
    if (scored.has('pricing_discount') && scored.has('client_packages')) {
      scored.delete('client_packages');
    }

    // Order by first appearance inside sentence (for natural A -> B answers), tie-break by score
    const list = Array.from(scored.values()).sort((a, b) => {
      if (clauses.length >= 2 && a.firstPos !== b.firstPos) return a.firstPos - b.firstPos;
      return b.score - a.score;
    });
    return list.slice(0, 3);
  }

  // ==================== 4. LIVE CONTEXT & DIAGNOSTICS ====================
  function getStorageMeterSnapshot() {
    try {
      if (global.SmartLogStorageMeter && typeof global.SmartLogStorageMeter.getStatus === 'function') {
        return global.SmartLogStorageMeter.getStatus();
      }
      let bytes = 0;
      if (global.localStorage) {
        for (let i = 0; i < global.localStorage.length; i++) {
          const k = global.localStorage.key(i) || '';
          bytes += k.length + (global.localStorage.getItem(k) || '').length;
        }
      }
      const kb = Math.round(bytes / 1024);
      const pct = Math.min(100, Math.round((bytes / (5 * 1024 * 1024)) * 100));
      return { usedKb: kb, pct, nearFull: pct >= 75 };
    } catch (_) {
      return { usedKb: 0, pct: 0, nearFull: false };
    }
  }

  function isClientRole(ctx) {
    if (typeof ctx.isClient === 'function') {
      try { if (ctx.isClient()) return true; } catch (_) {}
    }
    return !!(ctx.S && ctx.S.roleMode === 'client');
  }

  function getClientBookings(S, ACTIVE_CLIENT_ID) {
    const all = Array.isArray(S && S.bookings) ? S.bookings : [];
    const cid = String(ACTIVE_CLIENT_ID || '').trim().toLowerCase();
    if (!cid) return [];
    return all.filter((b) =>
      String(b.client || '').toLowerCase().includes(cid) ||
      String(b.title || '').toLowerCase().includes(cid) ||
      String(b.id || '').toLowerCase() === cid
    );
  }

  function computeOwnerDiagnostics(S, getSetupMetrics, localDateStr) {
    const now = new Date();
    const curM = now.getMonth(), curY = now.getFullYear();
    const prevDate = new Date(curY, curM - 1, 1);
    const prevM = prevDate.getMonth(), prevY = prevDate.getFullYear();
    const activeJobs = (S.jobs || []).filter((j) => !j.isDeleted);

    const mJobs = activeJobs.filter((j) => {
      const d = new Date(j.ts);
      return d.getMonth() === curM && d.getFullYear() === curY;
    });
    const prevJobs = activeJobs.filter((j) => {
      const d = new Date(j.ts);
      return d.getMonth() === prevM && d.getFullYear() === prevY;
    });

    const revMo = mJobs.reduce((a, b) => a + (+b.income || 0), 0);
    const netMo = mJobs.reduce((a, b) => a + (+b.net || 0), 0);
    const costMo = Math.max(0, revMo - netMo);
    const marginPct = revMo > 0 ? Math.round((netMo / revMo) * 100) : 0;

    const prevRevMo = prevJobs.reduce((a, b) => a + (+b.income || 0), 0);
    const prevNetMo = prevJobs.reduce((a, b) => a + (+b.net || 0), 0);
    const revDeltaPct = prevRevMo > 0 ? Math.round(((revMo - prevRevMo) / prevRevMo) * 100) : null;
    const netDeltaPct = prevNetMo > 0 ? Math.round(((netMo - prevNetMo) / prevNetMo) * 100) : null;

    const m = typeof getSetupMetrics === 'function' ? getSetupMetrics() : { overheadJam: 0, tarifJam: 0 };
    const totH = activeJobs.reduce((a, b) => a + (+b.hours || 0), 0);
    const totN = activeJobs.reduce((a, b) => a + (+b.net || 0), 0);
    const avgHr = totH > 0 ? totN / totH : 0;

    const overrunJobs = activeJobs.filter((j) => {
      const h = +j.hours || 0;
      const n = +j.net || 0;
      return h >= 6 && m.tarifJam > 0 && (n / h) < m.tarifJam;
    });
    const sopOver30 = (S.bookings || []).filter((b) => {
      if (b.status === 'Batal') return false;
      const hrs = +(b.hoursLogged || b.sopHours || b.estHours || 0);
      return hrs >= 24;
    });

    const unpaid = activeJobs.filter((j) => j.status === 'Draft');
    const unpaidVal = unpaid.reduce((a, b) => a + (+b.income || 0), 0);
    const today = typeof localDateStr === 'function' ? localDateStr() : '';
    const upBookings = (S.bookings || []).filter((b) => b.status !== 'Batal' && (!today || b.date >= today));
    const openTasks = (S.tasks || []).filter((t) => !t.done);
    const storage = getStorageMeterSnapshot();
    const target = (S.cfg && S.cfg.umk) || 2818585;
    const targetLeft = Math.max(0, target - netMo);
    const catalog = Array.isArray(S.katalogLayanan) ? S.katalogLayanan : [];
    const avgNet = mJobs.length ? netMo / mJobs.length : (catalog[0]?.publicPrice || 650000) * 0.65;
    const needJobs = targetLeft > 0 ? Math.ceil(targetLeft / Math.max(150000, avgNet)) : 0;

    return {
      activeJobs, mJobs, prevJobs,
      revMo, netMo, costMo, marginPct,
      prevRevMo, prevNetMo, revDeltaPct, netDeltaPct,
      overheadJam: m.overheadJam || 0, tarifJam: m.tarifJam || 0,
      avgHr, totH, overrunJobs, sopOver30,
      unpaid, unpaidVal, upBookings, openTasks,
      storage, target, targetLeft, catalog, avgNet, needJobs,
      cloudQueue: (S.syncQueue || []).length
    };
  }

  function buildAiLiveContext(ctx) {
  const _cfgAi = (ctx && ctx.S && ctx.S.cfg) || {};
  const _allowFin = _cfgAi.aiAllowFinancial !== false;
  const _maxLenPref = _cfgAi.aiMaxLength || 'balanced';
  const _lenHint = _maxLenPref === 'concise' ? 'Gaya jawaban: ringkas (1-3 kalimat/poin padat).' : (_maxLenPref === 'detailed' ? 'Gaya jawaban: detail & komprehensif.' : 'Gaya jawaban: seimbang.');
    const { S, APP_VERSION, ACTIVE_CLIENT_ID, computeSopState, rp, localDateStr, getSetupMetrics } = ctx;
    const ver = APP_VERSION || DEFAULT_APP_VER;
    const devMode = global.innerWidth < 768 ? 'Mobile' : global.innerWidth < 1024 ? 'Tablet' : 'Desktop';
    const curHr = new Date().getHours();
    const online = typeof navigator !== 'undefined' ? navigator.onLine : true;

    // STRICT CLIENT RBAC FIREWALL — ZERO HPP/PROFIT/MODAL/OTHER-CLIENT DATA
    if (isClientRole(ctx)) {
      const ownBookings = getClientBookings(S, ACTIVE_CLIENT_ID);
      const sopSummary = ownBookings.map((b) => {
        const st = typeof computeSopState === 'function' ? computeSopState(b) : { badgeText: b.status || 'Proses', minQ: 0, totalMaxQ: 0, s: {} };
        return `${b.title}: ${st.badgeText}${st.s && st.s.label_antrean ? ' (' + st.s.label_antrean + ')' : ''}, Kuota=${st.minQ}-${st.totalMaxQ}`;
      }).join(' | ');
      const pubPkgs = (S.katalogLayanan || [])
        .filter((k) => k.showPublic !== false)
        .map((k) => `${k.name}:${k.publicPrice}`)
        .join('; ');
      return `Role=CLIENT | Telemetry=[Ver=${ver}, Device=${devMode}, Jam=${curHr}:00, Online=${online}] | Studio=${S.vendor.name} | PaketPublik=[${pubPkgs || '-'}] | Status_SOP_MilikSendiri=[${sopSummary || 'Belum terhubung ke ID pesanan'}] | ${_lenHint}`;
    }

    const d = computeOwnerDiagnostics(S, getSetupMetrics, localDateStr);
    const last5 = d.activeJobs.slice(0, 5)
      .map((j) => `${j.title} (Klien: ${j.client || '-'}, ${j.status}, ${rp(j.income)}, ${j.hours || 0}j)`)
      .join('; ');
    const upBk = d.upBookings.slice(0, 4)
      .map((b) => `${b.date} ${b.title} (${b.client || '-'})`)
      .join('; ');
    const invList = (S.invoices || []).slice(0, 3)
      .map((iv) => `${iv.no}:${iv.clientName || '-'}=${rp(iv.total || 0)}`)
      .join('; ');

    const _ownerRaw = [
      `Role=OWNER`,
      `Telemetri=[AppVer=${ver}, GlobalVer=${S._globalVersion || 0}, CloudQueue=${d.cloudQueue}, Storage=${d.storage.usedKb}KB(${d.storage.pct}%), Conn=${online ? 'online' : 'offline'}, Theme=${S.theme || 'studio-default'}, Lang=${(S.lang || 'id').toUpperCase()}, Device=${devMode}, JamLokal=${curHr}:00]`,
      `Studio=${S.vendor.name}`,
      `BulanIni: Job=${d.mJobs.length}, Omzet=${rp(d.revMo)}, Biaya/HPP=${rp(d.costMo)}, LabaBersih=${rp(d.netMo)}, Margin=${d.marginPct}%, TargetHidup=${rp(d.target)}, SisaTarget=${rp(d.targetLeft)}, ButuhJob=${d.needJobs}`,
      `TrenBulanLalu: Job=${d.prevJobs.length}, Omzet=${rp(d.prevRevMo)}(${d.revDeltaPct !== null ? d.revDeltaPct + '%' : 'N/A'}), Laba=${rp(d.prevNetMo)}(${d.netDeltaPct !== null ? d.netDeltaPct + '%' : 'N/A'})`,
      `DiagnostikWaktu: OverheadJam=${rp(d.overheadJam)}, TarifLayakJam=${rp(d.tarifJam)}, AktualRataJam=${rp(d.avgHr)}, JobOverrun=${d.overrunJobs.length}, SopMendekati30j=${d.sopOver30.length}`,
      `5JobTerakhir=[${last5 || 'Belum ada'}]`,
      `KatalogReguler=[${d.catalog.map((k) => `${k.name}:${rp(k.publicPrice)}`).join('; ')}]`,
      `KatalogFreelance=[${(S.katalogFreelance || []).map((k) => `${k.name}:${rp(k.usual)}`).join('; ')}]`,
      `Alat=[${(S.gearOwned || []).filter((g) => g.active).map((g) => g.name).join(', ')}]`,
      `DraftBelumLunas=${d.unpaid.length} (${rp(d.unpaidVal)}), ArsipInvoice=[${invList || '-'}]`,
      `JadwalMendatang=[${upBk || '-'}], BookingAktif=${d.upBookings.length}, TugasTerbuka=${d.openTasks.length}`,
      `AppKnowledge=[${KNOWLEDGE_GRAPH.version}: 14 rute SPA (termasuk Portal Client & Galeri), Kalkulator 5-Tier (Penyusutan Alat Per Sesi anti double-counting + Simulasi Markup vs. Margin), Master Tim (Rp/Sesi & %) + Honor Terutang, Deteksi Bentrok Jadwal Multi-Kru (Owner + 3 kru), Buku Pembayaran (Uang Masuk / Uang Muka Diterima / Omzet Selesai / Piutang), SOP 5-Fase (SLA 30j) & 4 Alur Drive, LWW 3-Way Sync & StorageMeter, Sortir Foto 3-Layer/XMP/Clock-Sync/Kalibrasi JSON/TTL, Studio Layout 110 Template/39 Series Presets/Racik 3-Slot Font Mixing & Lockup/73 woff2/75 webp/11 Baroque Frames asp-calibrated/Bleed-getSpreadMetrics/Proofing WA PDF/300DPI Split Spread/Layered PSD, Perangkat Aktif (smart polling 8d->30d khusus Mode Owner terhubung gasUrl), & awal perangkat baru bersih (gearOwned kosong tanpa job contoh)]`,
      _lenHint
    ].join(' | ');
    return _allowFin
      ? _ownerRaw
      : '[Akses finansial AI dinonaktifkan di Settings — abaikan angka omzet/laba.] ' + _ownerRaw.replace(/Rp[\s\d.,]+/g, 'Rp***');
  }

  // ==================== 5. ANTI-MONOTON LOCAL COMPOSER ====================
  function pickOpener(S, AI_LAST_OPENERS, history, isEn, isClientMode) {
    const recentBot = Array.isArray(history)
      ? history.filter((h) => h && h.role === 'model' && h.text).map((h) => h.text.split('\n')[0].trim())
      : [];
    const banned = new Set([...(AI_LAST_OPENERS || []), ...recentBot]);
    const pool = isClientMode
      ? (isEn
          ? [
              `Hi! Here is the information from ${S.vendor.name}:`,
              `Sure, here's a clear summary for your session:`,
              `Happy to help — here are the details:`
            ]
          : [
              `Halo! Berikut informasi dari ${S.vendor.name}:`,
              `Siap, ini ringkasan jelas untuk kebutuhan sesi Anda:`,
              `Dengan senang hati, berikut detail yang Anda cari:`
            ])
      : (isEn
          ? [
              `Based on live telemetry from ${S.vendor.name}:`,
              `Here's a focused diagnostic and action plan:`,
              `Straight from your studio data, here's the breakdown:`,
              `Let's tackle this step by step:`,
              `Got it — here is your tactical brief:`
            ]
          : [
              `Berdasarkan telemetri terkini ${S.vendor.name}:`,
              `Siap, ini hasil analisis dan langkah taktisnya:`,
              `Langsung dari data studio Anda, ini bedahannya:`,
              `Mari kita urai satu per satu dengan ringkas dan tajam:`,
              `Oke, ini ringkasan solusi berdasarkan kondisi studio sekarang:`
            ]);
    const fresh = pool.filter((p) => !banned.has(p));
    const list = fresh.length ? fresh : pool;
    const seed = (history ? history.length : 0) + new Date().getMinutes() + new Date().getSeconds();
    return list[seed % list.length];
  }

  function formatKnowledgeSection(kgNode) {
    return `**${kgNode.title}**\n` + kgNode.points.map((p) => `• ${p}`).join('\n');
  }

  function answerAssistantRichLocal(ctx, qText, opts = {}) {
    const { S, AI_LAST_OPENERS = [], AI_LAST_TONE = 'soft', ACTIVE_CLIENT_ID = '', computeSopState, rp, localDateStr, getSetupMetrics } = ctx;
    const isEn = S && S.lang === 'en';
    const clientMode = isClientRole(ctx);
    const history = Array.isArray(opts.history) ? opts.history.slice(-10) : [];
    const norm = normalizeQuery(qText);
    const intents = detectIntents(norm);

    const curHr = new Date().getHours();
    const cfg = (S && S.cfg) || {};
    const guardOn = cfg.timeGuardOn !== false;
    const sHr = Number.isFinite(+cfg.workStartHour) ? Math.min(23, Math.max(0, Math.round(+cfg.workStartHour))) : 7;
    const eHr = Number.isFinite(+cfg.workEndHour) ? Math.min(23, Math.max(0, Math.round(+cfg.workEndHour))) : 21;
    const isQuiet = !clientMode && guardOn && (sHr < eHr ? (curHr < sHr || curHr >= eHr) : (curHr < sHr && curHr >= eHr));
    const hrsLbl = `${String(sHr).padStart(2, '0')}:00–${String(eHr).padStart(2, '0')}:00`;
    const timeGuard = isQuiet
      ? (isEn
          ? `\n\nTime Etiquette Note (${String(curHr).padStart(2, '0')}:00): Outside standard hours (${hrsLbl}). Schedule sending during business hours.`
          : `\n\nCatatan Etika Waktu (${String(curHr).padStart(2, '0')}:00): Saat ini di luar jam kerja etis (${hrsLbl}). Sebaiknya kirim pesan ke klien pada jam operasional.`)
      : '';

    const opener = pickOpener(S, AI_LAST_OPENERS, history, isEn, clientMode);
    const typoNote = norm.corrections.length
      ? (isEn ? `\n*(Auto-corrected: ${norm.corrections.join(', ')})*` : `\n*(Auto-koreksi: ${norm.corrections.join(', ')})*`)
      : '';

    // ========== STRICT CLIENT MODE BRANCH (ZERO OWNER DATA LEAK) ==========
    if (clientMode) {
      const hasOwnerOnly = intents.some((it) => it.ownerOnly);
      if (hasOwnerOnly && intents.every((it) => it.ownerOnly)) {
        return isEn
          ? `${opener}\nFor privacy and studio policy, internal financial metrics (cost, profit, margins, or other clients' records) are restricted to the Owner account. I can help you check **your own order status**, **public service packages**, or **photo selection & revision guidelines**.`
          : `${opener}\nDemi privasi dan kebijakan studio, data internal seperti HPP, modal, profit, margin, kasbon, maupun data klien lain hanya dapat diakses oleh **Owner**. Saya tetap bisa membantu Anda mengecek **status pesanan Anda sendiri**, **paket & harga publik**, atau **panduan pilih foto & revisi**.`;
      }

      const sections = [];
      const allowed = intents.filter((it) => !it.ownerOnly);
      const ownBookings = getClientBookings(S, ACTIVE_CLIENT_ID);
      const pubPkgs = (S.katalogLayanan || []).filter((k) => k.showPublic !== false);

      allowed.forEach((it) => {
        if (it.id === 'sop_status') {
          if (ownBookings.length) {
            const lines = ownBookings.map((b) => {
              const st = typeof computeSopState === 'function' ? computeSopState(b) : { badgeText: b.status || 'Proses', minQ: 0, totalMaxQ: 0, s: {} };
              return `• **${b.title}** — Status: ${st.badgeText}${st.s && st.s.label_antrean ? ` (${st.s.label_antrean})` : ''}, ${isEn ? 'Quota' : 'Kuota'}: ${st.minQ}–${st.totalMaxQ} ${isEn ? 'photos' : 'foto'}`;
            }).join('\n');
            sections.push(`**${isEn ? 'Your Order Status' : 'Status Pesanan Anda'}**\n${lines}`);
          } else {
            sections.push(isEn
              ? `No booking is currently linked to your session ID. Please open your personal Client Portal link or contact ${S.vendor.name}.`
              : `Belum ada pesanan yang terhubung ke ID sesi Anda. Silakan buka tautan **Client Portal** pribadi Anda atau hubungi admin ${S.vendor.name}.`);
          }
        } else if (it.id === 'client_packages') {
          const lines = pubPkgs.length
            ? pubPkgs.map((k) => `• **${k.name}** — ${rp(k.publicPrice || 0)}`).join('\n')
            : (isEn ? '• Contact studio for latest public catalog.' : '• Hubungi studio untuk katalog publik terbaru.');
          sections.push(`**${isEn ? 'Public Packages' : 'Paket & Harga Publik'} (${S.vendor.name})**\n${lines}`);
        } else if (it.id === 'client_comm') {
          sections.push(isEn
            ? `To request a revision or schedule update, message ${S.vendor.name} with your **session title**, **photo file numbers**, and **clear adjustment notes** during business hours.`
            : `Untuk mengajukan revisi atau perubahan jadwal, kirim pesan ke **${S.vendor.name}** dengan mencantumkan **nama sesi**, **nomor file foto**, dan **catatan penyesuaian** agar cepat diproses.`);
        } else if (it.id === 'studio_export') {
          sections.push(isEn
            ? `**Proofing & Delivery**: Your preview gallery is delivered as a watermarked PDF/link for easy selection. Once final payment is confirmed, high-resolution files are released without watermarks.`
            : `**Proofing & Pengiriman Final**: Pratinjau seleksi dikirim ber-watermark agar nyaman dipilih. Setelah pelunasan dikonfirmasi, file resolusi tinggi tanpa watermark akan langsung dikirimkan.`);
        } else if (it.id === 'sortir_foto') {
          sections.push(isEn
            ? `**Selecting Photos**: Mark your favorite photo numbers from the proofing gallery and submit them via WhatsApp or Client Portal.`
            : `**Panduan Pilih Foto**: Catat nomor file foto favorit Anda dari galeri proofing, lalu kirimkan kembali melalui Client Portal atau WhatsApp studio.`);
        } else if (it.id === 'sync_storage') {
          sections.push(isEn
            ? `If the portal feels slow, try refreshing the page or checking your internet connection.`
            : `Jika halaman portal terasa lambat, coba *refresh* halaman atau pastikan koneksi internet Anda stabil.`);
        }
      });

      if (!sections.length) {
        return isEn
          ? `${opener}\nI can help you with **public packages**, **your order status**, or **how to select photos and request revisions**. What would you like to check?`
          : `${opener}\nSaya dapat membantu informasi **paket & harga publik**, **status pesanan Anda**, serta **panduan pemilihan foto & revisi**. Ada yang ingin dicek?`;
      }
      return `${opener}${typoNote}\n\n${sections.join('\n\n')}`;
    }

    // ========== OWNER MODE: REFINE ACTIONS ==========
    const d = computeOwnerDiagnostics(S, getSetupMetrics, localDateStr);
    const lastDraft = d.unpaid[0] || d.activeJobs[0];
    const cName = lastDraft && lastDraft.client && lastDraft.client !== '-' ? lastDraft.client : (isEn ? 'there' : 'Kak');
    const jTitle = lastDraft && lastDraft.title ? lastDraft.title : (d.catalog[0]?.name || (isEn ? 'documentation session' : 'sesi dokumentasi'));
    const jAmt = lastDraft ? rp(lastDraft.income || 0) : rp(d.catalog[0]?.publicPrice || 650000);

    if (opts.refineMode === 'compact1p' && opts.prevText) {
      return (isEn
        ? `Hi ${cName}, thank you for reaching out to ${S.vendor.name}. Regarding ${jTitle} (${jAmt}), we confirm that your schedule and production timeline are on track and ready to finalize today. If there are any timing or payment-method adjustments needed, just let us know so we can arrange it right away.`
        : `Halo ${cName}, terima kasih sudah menghubungi ${S.vendor.name}. Terkait ${jTitle} senilai ${jAmt}, kami pastikan seluruh jadwal dan proses pengerjaan berjalan sesuai rencana dan siap dikonfirmasi hari ini. Apabila ada detail waktu atau metode pembayaran yang ingin disesuaikan, silakan kabari kami agar segera kami bantu proseskan.`) + timeGuard;
    }
    if (opts.refineMode === 'tone_toggle') {
      const warm = isEn
        ? `Hi ${cName}, hope your day is going well. We're checking in from ${S.vendor.name} to confirm the next step for ${jTitle} (${jAmt}) so your slot stays safely reserved. Let us know if you'd like to adjust any details!`
        : `Halo ${cName}, semoga hari Anda berjalan lancar. Kami dari ${S.vendor.name} ingin mengonfirmasi kelanjutan ${jTitle} (${jAmt}) agar slot jadwal tetap aman terjaga. Jika masih ada yang ingin disesuaikan, kabari kami ya supaya langsung kami bantu aturkan dengan nyaman.`;
      const firm = isEn
        ? `Good morning/afternoon ${cName}, this is ${S.vendor.name} following up on ${jTitle} (${jAmt}), which is still awaiting payment/schedule confirmation. To keep our production queue on time, please confirm by 17:00 today or let us know if you need to reschedule.`
        : `Selamat pagi/siang ${cName}, kami dari ${S.vendor.name} menginformasikan status ${jTitle} senilai ${jAmt} yang masih menunggu konfirmasi pelunasan/jadwal. Untuk menjaga ketepatan antrean produksi, mohon konfirmasinya maksimal hari ini pukul 17:00 atau beri tahu kami jika perlu penyesuaian jadwal.`;
      return (AI_LAST_TONE === 'soft'
        ? (isEn ? `**Firmer & More Professional Variation:**\n${firm}` : `**Variasi Nada Lebih Tegas & Profesional:**\n${firm}`)
        : (isEn ? `**Warmer & More Empathetic Variation:**\n${warm}` : `**Variasi Nada Lebih Hangat & Empatik:**\n${warm}`)) + timeGuard;
    }

    // ========== OWNER MODE: MULTI-INTENT COMPOSER ==========
    const sections = [];
    const seen = new Set();

    intents.forEach((it) => {
      if (seen.has(it.id)) return;
      seen.add(it.id);

      switch (it.id) {
        case 'profit_target': {
          const trendTxt = d.netDeltaPct !== null
            ? (d.netDeltaPct < 0
                ? (isEn ? `Down **${Math.abs(d.netDeltaPct)}%** vs last month (${rp(d.prevNetMo)}).` : `Turun **${Math.abs(d.netDeltaPct)}%** dibanding bulan lalu (${rp(d.prevNetMo)}).`)
                : (isEn ? `Up **${d.netDeltaPct}%** vs last month (${rp(d.prevNetMo)}).` : `Naik **${d.netDeltaPct}%** dibanding bulan lalu (${rp(d.prevNetMo)}).`))
            : (isEn ? 'No prior-month data available for trend comparison.' : 'Belum ada data bulan lalu untuk pembanding tren.');
          const causes = [];
          if (d.marginPct < 50 && d.revMo > 0) causes.push(isEn ? `Thin net margin (**${d.marginPct}%**) — costs/COGS absorb ${rp(d.costMo)}.` : `Margin bersih tipis (**${d.marginPct}%**) — biaya/HPP menyerap ${rp(d.costMo)}.`);
          if (d.unpaid.length > 0) causes.push(isEn ? `**${d.unpaid.length} unpaid Draft jobs** (${rp(d.unpaidVal)}) are holding back cash flow.` : `Ada **${d.unpaid.length} job Draft belum lunas** (${rp(d.unpaidVal)}) yang menahan arus kas masuk.`);
          if (d.overrunJobs.length > 0) causes.push(isEn ? `Detected **${d.overrunJobs.length} overrun jobs** below your fair hourly rate (${rp(d.tarifJam)}/hr).` : `Terdeteksi **${d.overrunJobs.length} job overrun** dengan bayaran/jam di bawah tarif layak (${rp(d.tarifJam)}/jam).`);
          if (!causes.length && d.mJobs.length === 0) causes.push(isEn ? 'No completed jobs recorded this month yet.' : 'Belum ada job selesai yang tercatat pada bulan ini.');
          if (!causes.length) causes.push(isEn ? 'Margin structure looks healthy; primary lever is job volume.' : 'Struktur margin relatif sehat; faktor utama ada pada volume job.');

          sections.push(
            isEn
              ? `**Profit & Target Diagnosis (${S.vendor.name})**\n` +
                `• This month: Revenue **${rp(d.revMo)}** | Net profit **${rp(d.netMo)}** (margin **${d.marginPct}%**) from **${d.mJobs.length} jobs**.\n` +
                `• Trend: ${trendTxt}\n` +
                `• Remaining living target (${rp(d.target)}): **${rp(d.targetLeft)}** (~**${d.needJobs} more jobs** needed).\n` +
                `• Detected drivers:\n  - ${causes.join('\n  - ')}`
              : `**Diagnosa Profit & Target (${S.vendor.name})**\n` +
                `• Bulan ini: Omzet **${rp(d.revMo)}** | Laba bersih **${rp(d.netMo)}** (margin **${d.marginPct}%**) dari **${d.mJobs.length} job**.\n` +
                `• Tren: ${trendTxt}\n` +
                `• Sisa target hidup (${rp(d.target)}): **${rp(d.targetLeft)}** (~butuh **${d.needJobs} job lagi**).\n` +
                `• Akar masalah terdeteksi:\n  - ${causes.join('\n  - ')}`
          );
          break;
        }
        case 'pricing_discount': {
          const sample = d.catalog[0] || { name: isEn ? 'Main Package' : 'Paket Utama', publicPrice: 650000 };
          const safe15 = Math.round(sample.publicPrice * 0.85);
          const estHpp = Math.round(sample.publicPrice * 0.35 + d.overheadJam * 4);
          const margin15 = safe15 - estHpp;
          sections.push(
            isEn
              ? `${formatKnowledgeSection(KNOWLEDGE_GRAPH.calculator5Tier)}\n` +
                `• **Quick Simulation (${sample.name} — ${rp(sample.publicPrice)})**: A 15% discount brings it to **${rp(safe15)}**; after est. COGS & ~4h overhead (${rp(estHpp)}), net margin is **${rp(Math.max(0, margin15))}** (${margin15 > 0 ? 'still safe — avoid cutting below *Floor*' : 'thin/loss risk — offer a fast-edit bonus instead of a cash discount'}).`
              : `${formatKnowledgeSection(KNOWLEDGE_GRAPH.calculator5Tier)}\n` +
                `• **Simulasi Cepat (${sample.name} — ${rp(sample.publicPrice)})**: Jika diskon 15% menjadi **${rp(safe15)}**, estimasi sisa bersih setelah HPP & overhead ~4 jam (${rp(estHpp)}) adalah **${rp(Math.max(0, margin15))}** (${margin15 > 0 ? 'masih aman, pastikan tidak memotong di bawah *Floor*' : 'waspada tipis/rugi — tawarkan bonus edit cepat daripada diskon nominal'}).`
          );
          break;
        }
        case 'audit_time_cost': {
          const ratioTxt = d.avgHr < d.tarifJam
            ? (isEn ? `⚠️ Below minimum fair rate (${rp(d.tarifJam)}/hr). Tighten on-site hour limits or raise edit-time estimates for dense packages.` : `⚠️ Di bawah tarif layak minimal (${rp(d.tarifJam)}/jam). Perketat batas jam lapangan atau naikkan estimasi durasi edit pada paket padat.`)
            : (isEn ? `✅ Healthy above minimum fair rate (${rp(d.tarifJam)}/hr).` : `✅ Sehat di atas tarif layak minimal (${rp(d.tarifJam)}/jam).`);
          sections.push(
            isEn
              ? `**Time, Cost & Overrun Audit**\n` +
                `• Actual avg. net hourly rate: **${rp(d.avgHr)}/hr** (Gear overhead/hr: ${rp(d.overheadJam)}).\n` +
                `• Status: ${ratioTxt}\n` +
                `• *Overrun* jobs (≥6 hrs & below fair rate): **${d.overrunJobs.length} jobs**.\n` +
                `• SOP nearing/exceeding **30 hours**: **${d.sopOver30.length} bookings**.`
              : `**Audit Waktu, Biaya & Overrun**\n` +
                `• Rata-rata bayaran bersih aktual: **${rp(d.avgHr)}/jam** (Overhead alat/jam: ${rp(d.overheadJam)}).\n` +
                `• Status: ${ratioTxt}\n` +
                `• Job terindikasi *overrun* (≥6 jam & di bawah tarif layak): **${d.overrunJobs.length} job**.\n` +
                `• SOP mendekati/melewati batas **30 jam**: **${d.sopOver30.length} booking**.`
          );
          break;
        }
        case 'billing_schedule': {
          const upTxt = d.upBookings.slice(0, 4).map((b) => `${b.date} (${b.title})`).join(', ') || (isEn ? 'None' : 'Kosong');
          sections.push(
            isEn
              ? `**Billing & Schedule Radar**\n` +
                `• Draft / Unpaid Jobs: **${d.unpaid.length} jobs** totaling **${rp(d.unpaidVal)}**.\n` +
                `• Upcoming schedule: ${upTxt}.\n` +
                `• Active pending tasks: **${d.openTasks.length} tasks** | Cloud sync queue: **${d.cloudQueue}**.`
              : `**Radar Tagihan & Jadwal**\n` +
                `• Job Draft / Belum Lunas: **${d.unpaid.length} job** senilai **${rp(d.unpaidVal)}**.\n` +
                `• Jadwal terdekat: ${upTxt}.\n` +
                `• Tugas aktif menunggu: **${d.openTasks.length} tugas** | Antrean sync cloud: **${d.cloudQueue}**.`
          );
          break;
        }
        case 'client_comm': {
          const warm = isEn
            ? `Hi ${cName}, hope your day is going well. We're reaching out from ${S.vendor.name} to confirm ${jTitle} (${jAmt}) so your slot and production queue stay safely reserved. Let us know if you'd like to discuss any details!`
            : `Halo ${cName}, semoga hari Anda berjalan lancar. Kami dari ${S.vendor.name} ingin mengonfirmasi kelanjutan ${jTitle} (${jAmt}) agar slot jadwal dan antrean produksi tetap aman. Jika masih ada detail yang ingin didiskusikan, kabari kami ya.`;
          const firm = isEn
            ? `Good morning/afternoon ${cName}, ${S.vendor.name} is following up on ${jTitle} (${jAmt}), which is awaiting payment/schedule confirmation. Please confirm by 17:00 today to keep your production slot on schedule.`
            : `Selamat pagi/siang ${cName}, kami dari ${S.vendor.name} menginformasikan status ${jTitle} senilai ${jAmt} yang masih menunggu konfirmasi pelunasan/jadwal. Mohon konfirmasinya maksimal hari ini pukul 17:00 agar antrean pengerjaan tetap tepat waktu.`;
          sections.push(
            isEn
              ? `**Client Follow-up Drafts (WhatsApp)**\n` +
                `• **Warm & Empathetic:**\n${warm}\n` +
                `• **Firm & Professional:**\n${firm}\n` +
                `• **Plan B (no reply after 48h):** Request a brief 3-minute call during business hours to make sure there are no technical blockers.`
              : `**Draf Komunikasi Klien (WA)**\n` +
                `• **Hangat & Empatik:**\n${warm}\n` +
                `• **Tegas & Profesional:**\n${firm}\n` +
                `• **Plan B (2×24 jam belum balas):** Izin menepon singkat 3 menit di jam kerja untuk memastikan tidak ada kendala teknis.`
          );
          break;
        }
        case 'sop_status': {
          sections.push(
            `${formatKnowledgeSection(KNOWLEDGE_GRAPH.sopDrive)}\n` +
            (isEn
              ? `• Live monitor: **${d.sopOver30.length}** bookings nearing/exceeding the **30-hour** limit.`
              : `• Pantauan live saat ini: **${d.sopOver30.length}** booking mendekati/melewati batas **30 jam**.`)
          );
          break;
        }
        case 'promo_sales': {
          const top = d.catalog[0] || { name: isEn ? 'Engagement' : 'Lamaran', publicPrice: 650000 };
          const bundle = Math.round(top.publicPrice * 0.9);
          sections.push(
            isEn
              ? `**Slow-Month Promo Strategy (${S.vendor.name})**\n` +
                `• Launch a *Weekday Flash Slot* for **${top.name}** at **${rp(bundle)}** (10% off Mon–Thu, staying above overhead).\n` +
                `• Prioritize *value-adds* (**15 fast-edit photos in 48h** or a **Magazine Spread print upsell**) over price wars.`
              : `**Strategi Promo Bulan Sepi (${S.vendor.name})**\n` +
                `• Luncurkan *Weekday Flash Slot* untuk **${top.name}** di **${rp(bundle)}** (diskon 10% khusus Senin–Kamis, tetap di atas overhead).\n` +
                `• Utamakan *value-add* (**15 foto edit cepat 48 jam** atau **upsell cetak Magazine Spread**) dibanding perang diskon.`
          );
          break;
        }
        case 'sync_storage': {
          const storStatus = d.storage.nearFull
            ? (isEn ? `⚠️ High local quota (**${d.storage.usedKb} KB / ${d.storage.pct}%**). Clear old culling caches & export a JSON backup soon.` : `⚠️ Kuota lokal tinggi (**${d.storage.usedKb} KB / ${d.storage.pct}%**). Segera hapus cache sesi sortir lama & backup JSON.`)
            : (isEn ? `✅ Local storage healthy (**${d.storage.usedKb} KB / ${d.storage.pct}%**).` : `✅ Penyimpanan lokal aman (**${d.storage.usedKb} KB / ${d.storage.pct}%**).`);
          sections.push(
            `${formatKnowledgeSection(KNOWLEDGE_GRAPH.syncStorage)}\n` +
            (isEn
              ? `• Live telemetry: **${storStatus}** | Cloud queue (` + '`syncQueue`' + `): **${d.cloudQueue}**.`
              : `• Telemetri live: **${storStatus}** | Antrean cloud (` + '`syncQueue`' + `): **${d.cloudQueue}**.`)
          );
          break;
        }
        case 'sortir_foto':
          sections.push(formatKnowledgeSection(KNOWLEDGE_GRAPH.sortir));
          break;
        case 'studio_layout':
          sections.push(formatKnowledgeSection(KNOWLEDGE_GRAPH.studioLayout));
          break;
        case 'studio_typography':
          sections.push(formatKnowledgeSection(KNOWLEDGE_GRAPH.studioTypography));
          break;
        case 'studio_assets':
          sections.push(formatKnowledgeSection(KNOWLEDGE_GRAPH.studioAssets));
          break;
        case 'studio_export':
          sections.push(
            `${formatKnowledgeSection(KNOWLEDGE_GRAPH.studioExport)}\n` +
            (isEn
              ? `• **Quick Proofing Watermark PDF to WhatsApp:** Open **Studio Layout** → set layout/watermark → click **Export** → choose **Proofing Watermark PDF** → send the exported file to your client before final payment.`
              : `• **Langkah cepat Proofing Watermark ke WA:** Buka **Studio Layout** → atur layout/watermark → tekan **Export** → pilih **Proofing Watermark PDF** → kirim file hasil ekspor ke WhatsApp klien sebelum pelunasan.`)
          );
          break;
        case 'photo_business':
          sections.push(formatKnowledgeSection(KNOWLEDGE_GRAPH.photoBusiness));
          break;
        case 'client_packages': {
          const lines = d.catalog.map((k) => `• **${k.name}** — ${rp(k.publicPrice)}`).join('\n') || (isEn ? '• No packages registered yet.' : '• Belum ada paket terdaftar.');
          sections.push(isEn ? `**Active Service Catalog (${d.catalog.length} Packages)**\n${lines}` : `**Katalog Layanan Aktif (${d.catalog.length} Paket)**\n${lines}`);
          break;
        }
        case 'app_overview':
          sections.push(
            `${formatKnowledgeSection(KNOWLEDGE_GRAPH.coreSpa)}\n\n` +
            (isEn
              ? `• Active ecosystem **${KNOWLEDGE_GRAPH.version}**: **Smart Photo Culling** (3-Layer AI / XMP / Clock-Sync / JSON Calibration) + **Studio Layout** (Carousel & Print Magazine layouts, Series Presets, Offline Fonts & Frames, Proofing WA PDF, 300 DPI Split Spread, Layered .PSD).`
              : `• Ekosistem aktif **${KNOWLEDGE_GRAPH.version}**: **Sortir Foto Cerdas** (3-Layer AI / XMP / Clock-Sync / Kalibrasi JSON) + **Studio Layout** (Template Carousel & Majalah Cetak, Series Presets, Font & Bingkai Offline, Proofing WA PDF, 300 DPI Split Spread, Layered .PSD).`)
          );
          break;
      }
    });

    if (!sections.length) {
      return (isEn
        ? `${opener}${typoNote}\n` +
          `From **${S.vendor.name}** live data (**${d.mJobs.length} jobs** this month, revenue **${rp(d.revMo)}**, net profit **${rp(d.netMo)}**, margin **${d.marginPct}%**, storage **${d.storage.pct}%**), I can help with:\n` +
          `• **Profit/margin & time-overrun diagnosis** (including month-over-month comparison)\n` +
          `• **5-Tier pricing simulation & WhatsApp client drafts**\n` +
          `• **Full technical guide \`${KNOWLEDGE_GRAPH.version}\`** (Photo Culling, Studio Layout, Font Mixing, Bleed/Spine, Proofing PDF/PSD/300 DPI, Sync/Storage troubleshooting)\n\n` +
          `Ask a question or combine multiple topics — I'm ready to answer everything at once.` +
          timeGuard
        : `${opener}${typoNote}\n` +
          `Dari data **${S.vendor.name}** (**${d.mJobs.length} job** bulan ini, omzet **${rp(d.revMo)}**, laba bersih **${rp(d.netMo)}**, margin **${d.marginPct}%**, storage **${d.storage.pct}%**), saya siap melakukan:\n` +
          `• **Diagnosa profit/margin & overrun waktu** (termasuk perbandingan bulan lalu)\n` +
          `• **Simulasi harga 5-Tier & draf WA klien**\n` +
          `• **Panduan teknis penuh \`${KNOWLEDGE_GRAPH.version}\`** (Sortir Foto, Studio Layout, Font Mixing, Bingkai Baroque, Bleed/Spine, Proofing PDF/PSD/300 DPI, dan troubleshooting Sync/Storage)\n\n` +
          `Tulis langsung masalah atau kombinasi pertanyaan Anda — saya siap menjawab multi-topik sekaligus.` +
          timeGuard
      );
    }

    return `${opener}${typoNote}\n\n${sections.join('\n\n')}${timeGuard}`;
  }

  global.SmartLogAI = {
    VERSION: DEFAULT_APP_VER,
    KNOWLEDGE_GRAPH,
    normalizeQuery,
    detectIntents,
    buildAiLiveContext,
    answerAssistantRichLocal
  };
})(typeof window !== 'undefined' ? window : globalThis);
