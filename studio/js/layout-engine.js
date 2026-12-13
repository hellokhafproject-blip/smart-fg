/**
 * studio/js/layout-engine.js (v3.2.0)
 * Smart Log Studio Layout Engine — Magazine Cetak & Carousel Sosmed (4:5 & 3:4)
 * 100% Client-Side, Offline-Ready (Procedural Frames, Textures, Editorial Typography, Custom PNG Stickers, ZIP & PDF)
 */
(function (global) {
  'use strict';

  const THEMES = {
    velvet:     { id: 'velvet',     name: 'Velvet Maroon',   bg: '#440D15', card: '#5A141E', text: '#FAF5EE', muted: '#D9C3B8', accent: '#D9B77A', border: '#6E1E2A' },
    navy:       { id: 'navy',       name: 'Midnight Navy',   bg: '#101726', card: '#182238', text: '#F3F4F6', muted: '#9CA3AF', accent: '#DFBE7A', border: '#273554' },
    espresso:   { id: 'espresso',   name: 'Swarna Espresso', bg: '#332119', card: '#462E23', text: '#F7EFE6', muted: '#CBB8A6', accent: '#D4A373', border: '#5B3D2F' },
    sage:       { id: 'sage',       name: 'Sage Emerald',    bg: '#1D372B', card: '#264738', text: '#F4F1EA', muted: '#B8C9BF', accent: '#D4B483', border: '#365E4C' },
    terracotta: { id: 'terracotta', name: 'Terracotta Clay', bg: '#7A3828', card: '#914634', text: '#FDF6F0', muted: '#E8CBB8', accent: '#E6B88A', border: '#A35440' },
    dusty_blue: { id: 'dusty_blue', name: 'Dusty Blue',      bg: '#2C3E4C', card: '#384F60', text: '#F4F7F9', muted: '#B8C7D4', accent: '#D8C3A5', border: '#4A6579' },
    champagne:  { id: 'champagne',  name: 'Champagne Silk',  bg: '#E7DDD0', card: '#F5EFE6', text: '#2B241E', muted: '#7A6E62', accent: '#9A7B4F', border: '#D4C7B6' },
    ivory:      { id: 'ivory',      name: 'Ivory Cream',     bg: '#F4EFE6', card: '#FFFDF9', text: '#26201A', muted: '#786B5E', accent: '#8C6239', border: '#E3DACB' },
    newsprint:  { id: 'newsprint',  name: 'Newspaper Zine',  bg: '#EBE7DE', card: '#F7F5EF', text: '#161616', muted: '#5C5A55', accent: '#B83A2D', border: '#CFC9BC' },
    minimal:    { id: 'minimal',    name: 'Gallery White',   bg: '#F8F7F4', card: '#FFFFFF', text: '#18181B', muted: '#71717A', accent: '#18181B', border: '#E4E4E7' },
    slate:      { id: 'slate',      name: 'Editorial Slate', bg: '#23252A', card: '#2E3138', text: '#F4F4F5', muted: '#A1A1AA', accent: '#C8B69A', border: '#3B3F48' },
    dark:       { id: 'dark',       name: 'Obsidian Gold',   bg: '#111114', card: '#1A1A20', text: '#F4F4F5', muted: '#A1A1AA', accent: '#D4AF37', border: '#27272F' }
  };

  const TEXTURES = {
    solid:         { id: 'solid',         labelId: 'Polos Bersih',        labelEn: 'Clean Solid' },
    velvet:        { id: 'velvet',        labelId: 'Velvet Bergaris',     labelEn: 'Ribbed Velvet' },
    grain:         { id: 'grain',         labelId: 'Tekstur Kertas',      labelEn: 'Paper Grain' },
    linen:         { id: 'linen',         labelId: 'Kain Linen',          labelEn: 'Canvas Linen' },
    gradient:      { id: 'gradient',      labelId: 'Gradasi Halus',       labelEn: 'Soft Gradient' },
    duotone_wash:  { id: 'duotone_wash',  labelId: 'Vignette Editorial',  labelEn: 'Editorial Vignette' },
    split_horizon: { id: 'split_horizon', labelId: 'Split Foto Blur',     labelEn: 'Split Blur Horizon' }
  };

  const FRAMES = {
    clean:       { id: 'clean',       labelId: 'Tanpa Bingkai',     labelEn: 'Clean' },
    rounded:     { id: 'rounded',     labelId: 'Sudut Halus',       labelEn: 'Rounded' },
    border:      { id: 'border',      labelId: 'Garis Galeri',      labelEn: 'Gallery Border' },
    double_rule: { id: 'double_rule', labelId: 'Garis Ganda Emas',  labelEn: 'Double Gold Rule' },
    polaroid:    { id: 'polaroid',    labelId: 'Polaroid',          labelEn: 'Polaroid' },
    matte:       { id: 'matte',       labelId: 'Matte Tebal',       labelEn: 'Thick Matte' },
    stamp:       { id: 'stamp',       labelId: 'Perangko (Stamp)',  labelEn: 'Postage Stamp' },
    torn:        { id: 'torn',        labelId: 'Kertas Sobek',      labelEn: 'Torn Paper' },
    film35:      { id: 'film35',      labelId: 'Roll Film 35mm',    labelEn: '35mm Film Strip' },
    arch:        { id: 'arch',        labelId: 'Arch / Kubah',      labelEn: 'Arch' },
    oval:        { id: 'oval',        labelId: 'Oval Klasik',       labelEn: 'Oval' }
  };

  const FONT_PAIRINGS = {
    editorial: { id: 'editorial', name: 'Editorial Serif',   title: '"Playfair Display", Georgia, serif',      script: '"Dancing Script", Georgia, serif', sans: '"Plus Jakarta Sans", Inter, system-ui, sans-serif' },
    classic:   { id: 'classic',   name: 'Classic Heritage',  title: '"Cormorant Garamond", Georgia, serif',    script: '"Dancing Script", Georgia, serif', sans: '"Plus Jakarta Sans", Inter, system-ui, sans-serif' },
    luxury:    { id: 'luxury',    name: 'Luxury Display',    title: '"Cinzel", Georgia, serif',                script: '"Cormorant Garamond", Georgia, serif', sans: 'Inter, system-ui, sans-serif' },
    romantic:  { id: 'romantic',  name: 'Romantic Script',   title: '"Dancing Script", Georgia, serif',        script: '"Dancing Script", Georgia, serif', sans: '"Plus Jakarta Sans", Inter, system-ui, sans-serif' },
    modern:    { id: 'modern',    name: 'Modern Sans',       title: '"Plus Jakarta Sans", Inter, sans-serif',  script: '"Playfair Display", Georgia, serif', sans: '"Plus Jakarta Sans", Inter, system-ui, sans-serif' }
  };

  const STICKERS = {
    none:           { id: 'none',           labelId: 'Tanpa Ornamen',         labelEn: 'None' },
    wax_seal:       { id: 'wax_seal',       labelId: 'Stempel Lilin Emas',    labelEn: 'Gold Wax Seal' },
    washi_tape:     { id: 'washi_tape',     labelId: 'Washi Tape (Selotip)',  labelEn: 'Washi Tape' },
    monogram_crest: { id: 'monogram_crest', labelId: 'Lencana Monogram',      labelEn: 'Monogram Crest' },
    stamp_heart:    { id: 'stamp_heart',    labelId: 'Perangko Hati',         labelEn: 'Heart Stamp' },
    floral_corner:  { id: 'floral_corner',  labelId: 'Garis Botanical',       labelEn: 'Botanical Line' },
    editorial_rule: { id: 'editorial_rule', labelId: 'Garis & Bintang',       labelEn: 'Editorial Rule' },
    date_badge:     { id: 'date_badge',     labelId: 'Kartu Tanggal',         labelEn: 'Date Stack Card' },
    custom_png:     { id: 'custom_png',     labelId: 'Stiker / Logo PNG',     labelEn: 'Custom PNG Sticker' }
  };

  const PHOTO_FILTERS = {
    color:  { id: 'color',  labelId: 'Warna Asli',           labelEn: 'Original Color' },
    bw:     { id: 'bw',     labelId: 'Hitam Putih Editorial',labelEn: 'Editorial B&W' },
    noir:   { id: 'noir',   labelId: 'Noir Kontras Tinggi',  labelEn: 'High-Contrast Noir' },
    warm:   { id: 'warm',   labelId: 'Warm Film',            labelEn: 'Warm Film' },
    sepia:  { id: 'sepia',  labelId: 'Sepia Klasik',         labelEn: 'Classic Sepia' },
    fade:   { id: 'fade',   labelId: 'Matte Fade',           labelEn: 'Matte Fade' }
  };

  const PRESETS = {
    carousel_45: { mode: 'carousel', id: 'carousel_45', label: 'Feed 4:5 (1080×1350)', w: 1080, h: 1350, cmW: 9.14, cmH: 11.43, isSpread: false },
    carousel_34: { mode: 'carousel', id: 'carousel_34', label: 'Feed 3:4 (1080×1440)', w: 1080, h: 1440, cmW: 9.14, cmH: 12.19, isSpread: false },
    mag_20x30:   { mode: 'magazine', id: 'mag_20x30',   label: 'Album 20×30 Spread (40×30 cm)', w: 4724, h: 3543, cmW: 40, cmH: 30, isSpread: true },
    mag_30x30:   { mode: 'magazine', id: 'mag_30x30',   label: 'Album 30×30 Spread (60×30 cm)', w: 4800, h: 2400, cmW: 60, cmH: 30, isSpread: true },
    mag_30x40:   { mode: 'magazine', id: 'mag_30x40',   label: 'Album 30×40 Spread (60×40 cm)', w: 4800, h: 3200, cmW: 60, cmH: 40, isSpread: true }
  };

  // Normalized slots [x, y, w, h, rotDeg?]
  const TEMPLATES = {
    carousel: [
      { id: 'c_cover_stamp',    name: 'Sampul Editorial',  slots: [[0.20, 0.22, 0.60, 0.56]], hasTitle: true, footer3: true },
      { id: 'c_magazine_cover', name: 'Sampul Majalah',    slots: [[0.06, 0.16, 0.88, 0.74]], hasTitle: true, magMasthead: true, footer3: true },
      { id: 'c_hero_1',         name: '1 Foto Utama',      slots: [[0.08, 0.16, 0.84, 0.70]], hasTitle: true },
      { id: 'c_full_1',         name: '1 Foto Penuh',      slots: [[0.04, 0.04, 0.92, 0.92]], hasTitle: false },
      { id: 'c_matte_1',        name: 'Matte Passpartout', slots: [[0.14, 0.14, 0.72, 0.68]], hasTitle: true, matteBg: true },
      { id: 'c_quote_slide',    name: 'Slide Kutipan/Bab', slots: [[0.26, 0.15, 0.48, 0.34]], hasTitle: true, hasQuote: true, quoteHero: true },
      { id: 'c_story_split',    name: 'Foto + Narasi',     slots: [[0.08, 0.11, 0.84, 0.48]], hasTitle: true, hasQuote: true, quoteBottom: true },
      { id: 'c_split_2v',       name: '2 Foto Atas-Bawah', slots: [[0.09, 0.07, 0.82, 0.41], [0.09, 0.51, 0.82, 0.41]], hasTitle: false },
      { id: 'c_split_2h',       name: '2 Foto Kiri-Kanan', slots: [[0.06, 0.15, 0.42, 0.70], [0.52, 0.15, 0.42, 0.70]], hasTitle: true },
      { id: 'c_overlap_2',      name: 'Tumpuk Diagonal',   slots: [[0.36, 0.10, 0.54, 0.44], [0.10, 0.44, 0.54, 0.44]], hasTitle: true, microCorners: true },
      { id: 'c_polaroid_2',     name: 'Polaroid Scatter',  slots: [[0.10, 0.14, 0.52, 0.44, -5], [0.38, 0.44, 0.52, 0.44, 4]], hasTitle: true, forceFrame: 'polaroid' },
      { id: 'c_scrapbook_3',    name: 'Scrapbook Kolase',  slots: [[0.08, 0.14, 0.48, 0.39, -4], [0.44, 0.23, 0.48, 0.39, 3.5], [0.22, 0.52, 0.54, 0.35, -1.5]], hasTitle: true, microCorners: true },
      { id: 'c_filmstrip_3',    name: '35mm Filmstrip 3',  slots: [[0.14, 0.12, 0.72, 0.25], [0.14, 0.40, 0.72, 0.25], [0.14, 0.68, 0.72, 0.25]], hasTitle: true, forceFrame: 'film35' },
      { id: 'c_vstrip_3',       name: 'Strip 3 Detail',    slots: [[0.33, 0.11, 0.34, 0.24], [0.33, 0.38, 0.34, 0.24], [0.33, 0.65, 0.34, 0.24]], hasTitle: true },
      { id: 'c_trio_3',         name: '3 Foto Editorial',  slots: [[0.06, 0.07, 0.55, 0.84], [0.64, 0.07, 0.30, 0.405], [0.64, 0.505, 0.30, 0.405]], hasTitle: false },
      { id: 'c_cinema_4',       name: 'Cinema 4-Strip',    slots: [[0.04, 0.04, 0.92, 0.215], [0.04, 0.27, 0.92, 0.215], [0.04, 0.50, 0.92, 0.215], [0.04, 0.73, 0.92, 0.215]], hasTitle: false },
      { id: 'c_grid_4',         name: '4 Foto Grid 2×2',   slots: [[0.06, 0.08, 0.42, 0.39], [0.52, 0.08, 0.42, 0.39], [0.06, 0.50, 0.42, 0.39], [0.52, 0.50, 0.42, 0.39]], hasTitle: false },
      { id: 'c_grid_6',         name: '6 Foto Kolase 3×2', slots: [[0.07, 0.09, 0.27, 0.28], [0.365, 0.09, 0.27, 0.28], [0.66, 0.09, 0.27, 0.28], [0.07, 0.40, 0.27, 0.28], [0.365, 0.40, 0.27, 0.28], [0.66, 0.40, 0.27, 0.28]], hasTitle: true, bottomTitle: true }
    ],
    magazine: [
      { id: 'm_cover_2',        name: 'Sampul + Judul',     slots: [[0.53, 0.08, 0.43, 0.84]], hasTitle: true, titleLeft: true },
      { id: 'm_chapter_2',      name: 'Pembuka Bab + Teks', slots: [[0.53, 0.10, 0.42, 0.80]], hasTitle: true, titleLeft: true, hasQuote: true },
      { id: 'm_pano_1',         name: '1 Foto Panoramik',   slots: [[0.03, 0.05, 0.94, 0.90]], hasTitle: false },
      { id: 'm_panoramic_quote',name: 'Panoramik + Narasi', slots: [[0.04, 0.06, 0.92, 0.64]], hasTitle: true, hasQuote: true, quoteBottom: true },
      { id: 'm_split_2',        name: '2 Halaman Seimbang', slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.84]], hasTitle: false },
      { id: 'm_heritage_2',     name: 'Heritage Lookbook',  slots: [[0.06, 0.14, 0.38, 0.64], [0.56, 0.14, 0.38, 0.64]], hasTitle: true, footer3: true },
      { id: 'm_asym_3',         name: '3 Foto Asimetris',   slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false },
      { id: 'm_scrapbook_4',    name: 'Scrapbook Kolase 4', slots: [[0.05, 0.10, 0.22, 0.42, -3], [0.24, 0.46, 0.22, 0.42, 3], [0.54, 0.10, 0.40, 0.38, 1.5], [0.54, 0.52, 0.40, 0.38, -2]], hasTitle: true },
      { id: 'm_cinema_4',       name: 'Cinema 4-Strip',     slots: [[0.04, 0.06, 0.92, 0.20], [0.04, 0.28, 0.92, 0.20], [0.04, 0.50, 0.92, 0.20], [0.04, 0.72, 0.92, 0.20]], hasTitle: false },
      { id: 'm_grid_4',         name: '4 Foto Spread 2×2',  slots: [[0.04, 0.08, 0.205, 0.84], [0.265, 0.08, 0.205, 0.84], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false },
      { id: 'm_filmstrip_6',    name: 'Galeri Film 6',      slots: [[0.05, 0.12, 0.27, 0.36], [0.365, 0.12, 0.27, 0.36], [0.68, 0.12, 0.27, 0.36], [0.05, 0.54, 0.27, 0.36], [0.365, 0.54, 0.27, 0.36], [0.68, 0.54, 0.27, 0.36]], hasTitle: true, forceFrame: 'film35' },
      { id: 'm_grid_6',         name: '6 Foto Galeri',      slots: [[0.04, 0.08, 0.205, 0.40], [0.265, 0.08, 0.205, 0.40], [0.04, 0.52, 0.205, 0.40], [0.265, 0.52, 0.205, 0.40], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false }
    ]
  };

  const SERIES_PRESETS = [
    {
      id: 'velvet_editorial',
      nameId: 'Velvet Editorial',
      nameEn: 'Velvet Editorial',
      descId: 'Maroon velvet, sampul perangko, split horizon & grid 3×2',
      descEn: 'Velvet maroon, stamp cover, split horizon & 3×2 grid',
      themeId: 'velvet', textureId: 'velvet', fontId: 'editorial',
      carouselSeq: [
        { tplId: 'c_cover_stamp', frameId: 'stamp', stickerId: 'none', textureId: 'velvet' },
        { tplId: 'c_hero_1',      frameId: 'clean', stickerId: 'wax_seal', textureId: 'split_horizon' },
        { tplId: 'c_overlap_2',   frameId: 'border', stickerId: 'date_badge', textureId: 'grain' },
        { tplId: 'c_story_split', frameId: 'torn', stickerId: 'floral_corner', textureId: 'solid' },
        { tplId: 'c_split_2v',    frameId: 'border', stickerId: 'none', textureId: 'solid' },
        { tplId: 'c_grid_6',      frameId: 'border', stickerId: 'none', textureId: 'velvet' }
      ],
      magazineSeq: [
        { tplId: 'm_cover_2', frameId: 'stamp', stickerId: 'none', textureId: 'velvet' },
        { tplId: 'm_heritage_2', frameId: 'matte', stickerId: 'wax_seal', textureId: 'velvet' },
        { tplId: 'm_asym_3', frameId: 'border', stickerId: 'none', textureId: 'grain' },
        { tplId: 'm_grid_6', frameId: 'clean', stickerId: 'none', textureId: 'velvet' }
      ]
    },
    {
      id: 'midnight_classic',
      nameId: 'Midnight Classic',
      nameEn: 'Midnight Classic',
      descId: 'Navy bertekstur, oval klasik, strip 3 detail & perangko',
      descEn: 'Textured navy, classic oval, 3-square strip & stamp',
      themeId: 'navy', textureId: 'grain', fontId: 'classic',
      carouselSeq: [
        { tplId: 'c_cover_stamp', frameId: 'oval', stickerId: 'monogram_crest', textureId: 'grain' },
        { tplId: 'c_hero_1',      frameId: 'stamp', stickerId: 'wax_seal', textureId: 'grain' },
        { tplId: 'c_vstrip_3',    frameId: 'clean', stickerId: 'none', textureId: 'grain' },
        { tplId: 'c_split_2h',    frameId: 'stamp', stickerId: 'wax_seal', textureId: 'grain' },
        { tplId: 'c_grid_4',      frameId: 'border', stickerId: 'none', textureId: 'grain' }
      ],
      magazineSeq: [
        { tplId: 'm_cover_2', frameId: 'oval', stickerId: 'monogram_crest', textureId: 'grain' },
        { tplId: 'm_split_2', frameId: 'stamp', stickerId: 'wax_seal', textureId: 'grain' },
        { tplId: 'm_grid_4', frameId: 'border', stickerId: 'none', textureId: 'grain' }
      ]
    },
    {
      id: 'swarna_heritage',
      nameId: 'Swarna Heritage',
      nameEn: 'Swarna Heritage',
      descId: 'Espresso hangat, bingkai matte & gaya lookbook elegan',
      descEn: 'Warm espresso, matte frames & heritage lookbook',
      themeId: 'espresso', textureId: 'grain', fontId: 'luxury',
      carouselSeq: [
        { tplId: 'c_cover_stamp', frameId: 'oval', stickerId: 'floral_corner', textureId: 'grain' },
        { tplId: 'c_matte_1',     frameId: 'matte', stickerId: 'none', textureId: 'grain' },
        { tplId: 'c_overlap_2',   frameId: 'double_rule', stickerId: 'wax_seal', textureId: 'grain' },
        { tplId: 'c_grid_4',      frameId: 'border', stickerId: 'none', textureId: 'linen' }
      ],
      magazineSeq: [
        { tplId: 'm_heritage_2', frameId: 'matte', stickerId: 'none', textureId: 'grain' },
        { tplId: 'm_split_2', frameId: 'double_rule', stickerId: 'none', textureId: 'grain' },
        { tplId: 'm_asym_3', frameId: 'clean', stickerId: 'none', textureId: 'linen' }
      ]
    },
    {
      id: 'terracotta_boho',
      nameId: 'Terracotta Scrapbook',
      nameEn: 'Terracotta Scrapbook',
      descId: 'Terracotta hangat, washi tape, kertas sobek & kolase miring',
      descEn: 'Warm terracotta, washi tape, torn paper & tilted collage',
      themeId: 'terracotta', textureId: 'linen', fontId: 'editorial',
      carouselSeq: [
        { tplId: 'c_cover_stamp', frameId: 'torn', stickerId: 'washi_tape', textureId: 'linen' },
        { tplId: 'c_scrapbook_3', frameId: 'polaroid', stickerId: 'washi_tape', textureId: 'grain' },
        { tplId: 'c_quote_slide', frameId: 'torn', stickerId: 'floral_corner', textureId: 'linen' },
        { tplId: 'c_polaroid_2',  frameId: 'polaroid', stickerId: 'stamp_heart', textureId: 'grain' }
      ],
      magazineSeq: [
        { tplId: 'm_chapter_2',   frameId: 'torn', stickerId: 'washi_tape', textureId: 'linen' },
        { tplId: 'm_scrapbook_4', frameId: 'polaroid', stickerId: 'washi_tape', textureId: 'grain' },
        { tplId: 'm_panoramic_quote', frameId: 'clean', stickerId: 'editorial_rule', textureId: 'linen' }
      ]
    },
    {
      id: 'dusty_romance',
      nameId: 'Dusty Blue Romance',
      nameEn: 'Dusty Blue Romance',
      descId: 'Biru lembut, bingkai kubah arch, lencana monogram & narasi',
      descEn: 'Soft dusty blue, arch frames, monogram crest & narrative',
      themeId: 'dusty_blue', textureId: 'duotone_wash', fontId: 'classic',
      carouselSeq: [
        { tplId: 'c_cover_stamp', frameId: 'arch', stickerId: 'monogram_crest', textureId: 'duotone_wash' },
        { tplId: 'c_story_split', frameId: 'double_rule', stickerId: 'editorial_rule', textureId: 'duotone_wash' },
        { tplId: 'c_split_2h',    frameId: 'arch', stickerId: 'none', textureId: 'grain' },
        { tplId: 'c_trio_3',      frameId: 'rounded', stickerId: 'none', textureId: 'duotone_wash' }
      ],
      magazineSeq: [
        { tplId: 'm_cover_2',   frameId: 'arch', stickerId: 'monogram_crest', textureId: 'duotone_wash' },
        { tplId: 'm_chapter_2', frameId: 'double_rule', stickerId: 'editorial_rule', textureId: 'grain' },
        { tplId: 'm_split_2',   frameId: 'arch', stickerId: 'none', textureId: 'duotone_wash' }
      ]
    },
    {
      id: 'ivory_minimal',
      nameId: 'Ivory Minimalist',
      nameEn: 'Ivory Minimalist',
      descId: 'Krem bersih, kertas sobek, script romantis & galeri lega',
      descEn: 'Clean cream, torn paper, romantic script & airy gallery',
      themeId: 'ivory', textureId: 'grain', fontId: 'romantic',
      carouselSeq: [
        { tplId: 'c_cover_stamp', frameId: 'arch', stickerId: 'stamp_heart', textureId: 'grain' },
        { tplId: 'c_hero_1',      frameId: 'torn', stickerId: 'floral_corner', textureId: 'solid' },
        { tplId: 'c_split_2v',    frameId: 'polaroid', stickerId: 'none', textureId: 'grain' },
        { tplId: 'c_trio_3',      frameId: 'rounded', stickerId: 'none', textureId: 'solid' }
      ],
      magazineSeq: [
        { tplId: 'm_cover_2', frameId: 'arch', stickerId: 'stamp_heart', textureId: 'grain' },
        { tplId: 'm_split_2', frameId: 'polaroid', stickerId: 'none', textureId: 'grain' },
        { tplId: 'm_pano_1',  frameId: 'clean', stickerId: 'none', textureId: 'solid' }
      ]
    },
    {
      id: 'zine_newsprint',
      nameId: 'Editorial Zine / Koran',
      nameEn: 'Editorial Zine',
      descId: 'Kertas zine, sampul majalah, roll film 35mm & garis editorial',
      descEn: 'Zine paper, magazine masthead, 35mm film & editorial rules',
      themeId: 'newsprint', textureId: 'grain', fontId: 'editorial',
      carouselSeq: [
        { tplId: 'c_magazine_cover', frameId: 'border', stickerId: 'editorial_rule', textureId: 'grain' },
        { tplId: 'c_quote_slide',    frameId: 'clean', stickerId: 'date_badge', textureId: 'grain' },
        { tplId: 'c_filmstrip_3',    frameId: 'film35', stickerId: 'none', textureId: 'grain' },
        { tplId: 'c_grid_6',         frameId: 'clean', stickerId: 'none', textureId: 'grain' }
      ],
      magazineSeq: [
        { tplId: 'm_chapter_2',   frameId: 'border', stickerId: 'editorial_rule', textureId: 'grain' },
        { tplId: 'm_filmstrip_6', frameId: 'film35', stickerId: 'none', textureId: 'grain' },
        { tplId: 'm_panoramic_quote', frameId: 'clean', stickerId: 'none', textureId: 'grain' }
      ]
    },
    {
      id: 'cinema_mono',
      nameId: 'Cinema Monochrome',
      nameEn: 'Cinema Monochrome',
      descId: 'Gelap sinematik, roll film 35mm, strip 4 & B&W kontras',
      descEn: 'Cinematic dark, 35mm film, 4-strip & high-contrast B&W',
      themeId: 'dark', textureId: 'solid', fontId: 'modern',
      carouselSeq: [
        { tplId: 'c_full_1',      frameId: 'clean', stickerId: 'none', textureId: 'solid' },
        { tplId: 'c_filmstrip_3', frameId: 'film35', stickerId: 'none', textureId: 'solid', bwPattern: 'alt' },
        { tplId: 'c_cinema_4',    frameId: 'clean', stickerId: 'none', textureId: 'solid', bwPattern: 'alt' },
        { tplId: 'c_split_2h',    frameId: 'border', stickerId: 'date_badge', textureId: 'solid' }
      ],
      magazineSeq: [
        { tplId: 'm_pano_1',      frameId: 'clean', stickerId: 'none', textureId: 'solid' },
        { tplId: 'm_filmstrip_6', frameId: 'film35', stickerId: 'none', textureId: 'solid', bwPattern: 'alt' },
        { tplId: 'm_cinema_4',    frameId: 'clean', stickerId: 'none', textureId: 'solid', bwPattern: 'alt' }
      ]
    }
  ];

  function getTemplate(mode, tplId) {
    const list = TEMPLATES[mode] || TEMPLATES.carousel;
    return list.find(t => t.id === tplId) || list[0];
  }

  function createEmptySlot(photoId = null, filter = 'color') {
    return { photoId, zoom: 1, panX: 0, panY: 0, filter };
  }

  function createPage(mode, tplId, title = '', subtitle = '', overrides = {}) {
    const tpl = getTemplate(mode, tplId);
    return {
      id: 'pg_' + Math.random().toString(36).slice(2, 9),
      tplId: tpl.id,
      frameId: overrides.frameId || tpl.forceFrame || null,
      textureId: overrides.textureId || null,
      stickerId: overrides.stickerId || 'none',
      customStickerId: overrides.customStickerId || null,
      stickerX: 0,
      stickerY: 0,
      stickerScale: 1,
      title,
      subtitle,
      quote: overrides.quote || '',
      edgeText: overrides.edgeText || '',
      titleScale: 1,
      titleOffsetX: 0,
      titleOffsetY: 0,
      titleColor: '',
      slots: tpl.slots.map((_, i) => createEmptySlot(null, overrides.bwPattern === 'alt' && i % 2 === 1 ? 'bw' : 'color'))
    };
  }

  function changePageTemplate(page, mode, newTplId) {
    const tpl = getTemplate(mode, newTplId);
    const oldSlots = (page.slots || []).filter(s => s && s.photoId);
    page.tplId = tpl.id;
    if (tpl.forceFrame) page.frameId = tpl.forceFrame;
    page.slots = tpl.slots.map((_, idx) => {
      const prev = oldSlots[idx];
      return prev ? { ...prev } : createEmptySlot(null);
    });
    return page;
  }

  function autoArrangePages(photos, mode, targetCount, titleText, subtitleText, seriesPreset = null) {
    const tpls = TEMPLATES[mode] || TEMPLATES.carousel;
    const count = Math.max(1, Math.min(mode === 'carousel' ? 15 : 40, Number(targetCount) || 1));
    const pool = [...photos];
    const pages = [];
    const seq = seriesPreset ? (mode === 'carousel' ? seriesPreset.carouselSeq : seriesPreset.magazineSeq) : null;
    const preset = mode === 'carousel' ? PRESETS.carousel_45 : PRESETS.mag_20x30;

    for (let i = 0; i < count; i++) {
      let tpl, ov = {};
      if (seq && seq.length) {
        ov = seq[Math.min(i, seq.length - 1)] || {};
        tpl = getTemplate(mode, ov.tplId);
      } else if (i === 0) {
        tpl = tpls[0];
      } else {
        const choices = tpls.slice(1);
        tpl = choices[(i - 1) % choices.length];
      }

      const pgTitle = i === 0 ? titleText : (tpl.hasQuote ? 'Chapter ' + (i + 1) : (i === count - 1 && tpl.bottomTitle ? 'Our New Beginning' : ''));
      const pgSub = i === 0 ? subtitleText : '';
      const page = createPage(mode, tpl.id, pgTitle, pgSub, ov);
      if (tpl.hasQuote && !page.quote) {
        page.quote = 'Every frame holds a quiet promise — moments gathered gently into one timeless story.';
      }

      page.slots = tpl.slots.map((rect, sIdx) => {
        if (!pool.length) return createEmptySlot(null, ov.bwPattern === 'alt' && sIdx % 2 === 1 ? 'bw' : 'color');
        const slotAspect = (rect[2] * preset.w) / (rect[3] * preset.h);
        const wantLandscape = slotAspect > 1.08;
        const wantPortrait = slotAspect < 0.92;
        let pickIdx = 0;
        if (wantLandscape) {
          const found = pool.findIndex(p => p.w >= p.h);
          if (found !== -1) pickIdx = found;
        } else if (wantPortrait) {
          const found = pool.findIndex(p => p.h >= p.w);
          if (found !== -1) pickIdx = found;
        }
        const picked = pool.splice(pickIdx, 1)[0];
        return createEmptySlot(picked ? picked.id : null, ov.bwPattern === 'alt' && sIdx % 2 === 1 ? 'bw' : 'color');
      });
      pages.push(page);
    }
    return pages;
  }

  // ==================== SVG Template Thumbnail Generator ====================
  function renderTemplateSvg(tpl, isSpread) {
    const vbW = isSpread ? 80 : 48;
    const vbH = isSpread ? 50 : 60;
    const rects = tpl.slots.map(r => {
      const x = r[0] * vbW, y = r[1] * vbH, w = r[2] * vbW, h = r[3] * vbH, rot = r[4] || 0;
      const cx = (x + w / 2).toFixed(1), cy = (y + h / 2).toFixed(1);
      const tf = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : '';
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="1"${tf}/>`;
    }).join('');
    let txt = '';
    if (tpl.hasTitle) {
      if (tpl.titleLeft) txt = `<line x1="8" y1="22" x2="32" y2="22" stroke="currentColor" stroke-width="2"/><line x1="11" y1="27" x2="29" y2="27" stroke="currentColor" stroke-width="1.2" opacity=".6"/>`;
      else if (tpl.bottomTitle) txt = `<line x1="14" y1="50" x2="34" y2="50" stroke="currentColor" stroke-width="1.8"/>`;
      else if (tpl.quoteHero || tpl.quoteBottom) txt = `<line x1="12" y1="38" x2="36" y2="38" stroke="currentColor" stroke-width="1.6"/><line x1="10" y1="43" x2="38" y2="43" stroke="currentColor" stroke-width="1" opacity=".6"/><line x1="14" y1="47" x2="34" y2="47" stroke="currentColor" stroke-width="1" opacity=".6"/>`;
      else txt = `<line x1="12" y1="6" x2="36" y2="6" stroke="currentColor" stroke-width="1.8"/>`;
    }
    const gutter = isSpread ? `<line x1="40" y1="2" x2="40" y2="48" stroke="currentColor" stroke-width="0.8" stroke-dasharray="2 2" opacity=".45"/>` : '';
    return `<svg viewBox="0 0 ${vbW} ${vbH}" width="${isSpread ? 44 : 30}" height="${isSpread ? 28 : 36}" style="display:block;flex:none">${rects}${txt}${gutter}</svg>`;
  }

  // ==================== Procedural Paths, Filters & Textures ====================
  function applyRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function applyArchPath(ctx, x, y, w, h) {
    const r = Math.min(w / 2, h * 0.45);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + w / 2, y + r, w / 2, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function applyOvalPath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
  }

  function applyTornPaperPath(ctx, x, y, w, h) {
    const amp = Math.max(2.5, Math.min(w, h) * 0.012);
    const step = Math.max(6, Math.min(w, h) * 0.032);
    ctx.beginPath();
    ctx.moveTo(x, y);
    let i = 0;
    for (let px = x; px <= x + w; px += step, i++) {
      const jit = Math.sin(i * 2.3 + 0.7) * amp + Math.cos(i * 4.1) * (amp * 0.45);
      ctx.lineTo(px, y + jit);
    }
    for (let py = y; py <= y + h; py += step, i++) {
      const jit = Math.sin(i * 2.7 + 1.2) * amp + Math.cos(i * 3.9) * (amp * 0.45);
      ctx.lineTo(x + w + jit, py);
    }
    for (let px = x + w; px >= x; px -= step, i++) {
      const jit = Math.sin(i * 2.1 + 2.4) * amp + Math.cos(i * 4.7) * (amp * 0.45);
      ctx.lineTo(px, y + h + jit);
    }
    for (let py = y + h; py >= y; py -= step, i++) {
      const jit = Math.sin(i * 2.9 + 0.3) * amp + Math.cos(i * 3.5) * (amp * 0.45);
      ctx.lineTo(x + jit, py);
    }
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, dx, dy, dw, dh, zoom = 1, panX = 0, panY = 0, filter = 'color') {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const baseScale = Math.max(dw / iw, dh / ih);
    const scale = baseScale * Math.max(1, Math.min(3, zoom || 1));
    const sw = iw * scale;
    const sh = ih * scale;
    const maxOffsetX = Math.max(0, (sw - dw) / 2);
    const maxOffsetY = Math.max(0, (sh - dh) / 2);
    const cx = dx + (dw - sw) / 2 + (panX || 0) * maxOffsetX;
    const cy = dy + (dh - sh) / 2 + (panY || 0) * maxOffsetY;

    ctx.save();
    if (filter === 'bw') ctx.filter = 'grayscale(100%) contrast(1.06)';
    else if (filter === 'noir') ctx.filter = 'grayscale(100%) contrast(1.28) brightness(0.95)';
    else if (filter === 'warm') ctx.filter = 'sepia(18%) saturate(1.08) contrast(1.03)';
    else if (filter === 'sepia') ctx.filter = 'sepia(58%) contrast(1.05) brightness(0.98)';
    else if (filter === 'fade') ctx.filter = 'contrast(0.88) brightness(1.06) saturate(0.85)';
    ctx.drawImage(img, cx, cy, sw, sh);
    ctx.restore();
  }

  let _grainPatternCanvas = null;
  function getGrainCanvas() {
    if (_grainPatternCanvas) return _grainPatternCanvas;
    const c = document.createElement('canvas');
    c.width = 120; c.height = 120;
    const g = c.getContext('2d');
    const imgData = g.createImageData(120, 120);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const shade = v > 0.5 ? 255 : 0;
      imgData.data[i] = shade;
      imgData.data[i + 1] = shade;
      imgData.data[i + 2] = shade;
      imgData.data[i + 3] = 10;
    }
    g.putImageData(imgData, 0, 0);
    _grainPatternCanvas = c;
    return c;
  }

  let _linenPatternCanvas = null;
  function getLinenCanvas() {
    if (_linenPatternCanvas) return _linenPatternCanvas;
    const c = document.createElement('canvas');
    c.width = 24; c.height = 24;
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(255,255,255,0.045)';
    g.lineWidth = 1;
    for (let p = 0; p < 24; p += 4) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 24); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(24, p); g.stroke();
    }
    g.strokeStyle = 'rgba(0,0,0,0.045)';
    for (let p = 2; p < 24; p += 4) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 24); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(24, p); g.stroke();
    }
    _linenPatternCanvas = c;
    return c;
  }

  function drawBackdrop(ctx, W, H, theme, textureId, page, photoMap) {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    if (textureId === 'gradient') {
      const grd = ctx.createRadialGradient(W * 0.25, H * 0.2, W * 0.05, W * 0.5, H * 0.5, W * 0.95);
      grd.addColorStop(0, theme.card);
      grd.addColorStop(1, theme.bg);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    } else if (textureId === 'velvet') {
      const stripeW = Math.max(4, Math.round(W * 0.0085));
      for (let x = 0; x < W; x += stripeW * 2) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(x, 0, stripeW, H);
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(x + stripeW, 0, Math.max(1, stripeW * 0.4), H);
      }
    } else if (textureId === 'grain') {
      const pat = ctx.createPattern(getGrainCanvas(), 'repeat');
      if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    } else if (textureId === 'linen') {
      const pat = ctx.createPattern(getLinenCanvas(), 'repeat');
      if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    } else if (textureId === 'duotone_wash') {
      const grd = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.15, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
      grd.addColorStop(0, theme.card);
      grd.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const pat = ctx.createPattern(getGrainCanvas(), 'repeat');
      if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    } else if (textureId === 'split_horizon') {
      const firstPhoto = (page.slots || []).map(s => s && s.photoId && photoMap[s.photoId]).find(Boolean);
      const splitY = H * 0.48;
      if (firstPhoto && firstPhoto.img && firstPhoto.img.complete) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, splitY);
        ctx.clip();
        ctx.filter = `blur(${Math.round(W * 0.018)}px) brightness(0.62)`;
        drawCoverImage(ctx, firstPhoto.img, -W * 0.05, -H * 0.05, W * 1.1, splitY * 1.15, 1.1, 0, 0, 'color');
        ctx.restore();
      }
      const stripeW = Math.max(4, Math.round(W * 0.0085));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, splitY, W, H - splitY);
      ctx.clip();
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, splitY, W, H - splitY);
      for (let x = 0; x < W; x += stripeW * 2) {
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(x, splitY, stripeW, H - splitY);
      }
      ctx.restore();
    }
  }

  function wrapTextLines(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    paragraphs.forEach(p => {
      const words = p.trim().split(/\s+/).filter(Boolean);
      if (!words.length) return;
      let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = cur + ' ' + words[i];
        if (ctx.measureText(test).width <= maxWidth) cur = test;
        else { lines.push(cur); cur = words[i]; }
      }
      lines.push(cur);
    });
    return lines;
  }

  function drawStickerOverlay(ctx, page, W, H, primaryRect, theme, fonts, customStickerMap) {
    const stickerId = page.stickerId || 'none';
    if (stickerId === 'none') return;
    const offX = (page.stickerX || 0) * W;
    const offY = (page.stickerY || 0) * H;
    const sc = Math.max(0.45, Math.min(2.2, page.stickerScale || 1));

    ctx.save();
    if (stickerId === 'custom_png') {
      const st = page.customStickerId && customStickerMap && customStickerMap[page.customStickerId];
      if (st && st.img && st.img.complete) {
        const baseW = W * 0.18 * sc;
        const aspect = (st.img.naturalHeight || 1) / (st.img.naturalWidth || 1);
        const drawW = baseW, drawH = baseW * aspect;
        const cx = W * 0.5 + offX - drawW / 2;
        const cy = H * 0.80 + offY - drawH / 2;
        ctx.drawImage(st.img, cx, cy, drawW, drawH);
      }
      ctx.restore();
      return;
    }

    if (stickerId === 'wax_seal' && primaryRect) {
      const cx = (primaryRect[0] + primaryRect[2] * 0.5) * W + offX;
      const cy = (primaryRect[1] + primaryRect[3]) * H + offY;
      const r = Math.max(18, W * 0.055 * sc);

      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = r * 0.35;
      ctx.shadowOffsetY = r * 0.15;

      ctx.beginPath();
      for (let a = 0; a <= 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        const rad = r * (1 + 0.07 * Math.sin(ang * 5) + 0.04 * Math.cos(ang * 3));
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r * 1.1);
      grad.addColorStop(0, '#F6E29B');
      grad.addColorStop(0.55, '#C99B3B');
      grad.addColorStop(1, '#8B651A');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.shadowColor = 'transparent';

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(110, 74, 14, 0.6)';
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 244, 200, 0.75)';
      ctx.lineWidth = Math.max(1.2, r * 0.06);
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.38);
      ctx.quadraticCurveTo(cx + r * 0.08, cy, cx, cy - r * 0.38);
      ctx.moveTo(cx, cy + r * 0.1);
      ctx.quadraticCurveTo(cx - r * 0.25, cy - r * 0.05, cx - r * 0.22, cy - r * 0.22);
      ctx.moveTo(cx, cy - r * 0.05);
      ctx.quadraticCurveTo(cx + r * 0.25, cy - r * 0.2, cx + r * 0.22, cy - r * 0.32);
      ctx.stroke();
    } else if (stickerId === 'washi_tape' && primaryRect) {
      const tw = W * 0.14 * sc, th = W * 0.036 * sc;
      const drawTape = (tx, ty, ang) => {
        ctx.save();
        ctx.translate(tx + offX, ty + offY);
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(244, 236, 218, 0.72)';
        ctx.shadowColor = 'rgba(0,0,0,0.14)';
        ctx.shadowBlur = 4;
        ctx.fillRect(-tw / 2, -th / 2, tw, th);
        ctx.strokeStyle = 'rgba(180, 165, 140, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-tw / 2, -th / 2, tw, th);
        ctx.restore();
      };
      drawTape(primaryRect[0] * W + tw * 0.18, primaryRect[1] * H, -0.52);
      drawTape((primaryRect[0] + primaryRect[2]) * W - tw * 0.18, primaryRect[1] * H, 0.52);
    } else if (stickerId === 'monogram_crest') {
      const cx = W * 0.5 + offX;
      const cy = H * 0.82 + offY;
      const r = W * 0.052 * sc;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(1.5, W * 0.0028);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = Math.max(1, W * 0.0014);
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2); ctx.stroke();

      const raw = (page.title || 'K P').trim();
      const initials = raw.split(/[\s&]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('·') || 'K·P';
      ctx.fillStyle = theme.accent;
      ctx.font = `700 ${Math.round(r * 0.62)}px ${fonts.title}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, cx, cy + r * 0.04);
    } else if (stickerId === 'editorial_rule') {
      const cx = W * 0.5 + offX;
      const cy = H * 0.84 + offY;
      const half = W * 0.16 * sc;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(1, W * 0.002);
      ctx.beginPath();
      ctx.moveTo(cx - half, cy); ctx.lineTo(cx - W * 0.02 * sc, cy);
      ctx.moveTo(cx + W * 0.02 * sc, cy); ctx.lineTo(cx + half, cy);
      ctx.stroke();
      ctx.fillStyle = theme.accent;
      ctx.font = `600 ${Math.round(W * 0.022 * sc)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', cx, cy + 1);
    } else if (stickerId === 'floral_corner' && primaryRect) {
      const cx = (primaryRect[0] + primaryRect[2]) * W + offX;
      const cy = primaryRect[1] * H + offY;
      const sz = W * 0.08 * sc;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(1.5, W * 0.0025);
      for (let k = 0; k < 5; k++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((-0.8 + k * 0.38));
        ctx.beginPath();
        ctx.ellipse(0, -sz * 0.55, sz * 0.22, sz * 0.55, 0, 0, Math.PI * 2);
        ctx.fillStyle = theme.accent + '33';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (stickerId === 'stamp_heart' && primaryRect) {
      const sx = primaryRect[0] * W - W * 0.02 + offX;
      const sy = (primaryRect[1] + primaryRect[3]) * H - W * 0.08 + offY;
      const sw = W * 0.12 * sc, sh = W * 0.14 * sc;
      ctx.fillStyle = '#F7F1E3';
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 8;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#B94A48';
      ctx.font = `700 ${Math.round(sw * 0.52)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♥', sx + sw / 2, sy + sh / 2);
    } else if (stickerId === 'date_badge') {
      const bx = W * 0.06 + offX, by = H * 0.66 + offY, bw = W * 0.24 * sc, bh = H * 0.28 * sc;
      const g = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      g.addColorStop(0, theme.muted);
      g.addColorStop(1, theme.bg);
      ctx.fillStyle = g;
      ctx.fillRect(bx, by, bw, bh);
      const parts = (page.subtitle || '12 • 12 • 26').replace(/[^0-9]/g, ' ').trim().split(/\s+/).slice(0, 3);
      const rows = parts.length === 3 ? parts : ['12', '12', '26'];
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(bh * 0.22)}px Georgia, serif`;
      ctx.textAlign = 'center';
      rows.forEach((rTxt, idx) => ctx.fillText(rTxt, bx + bw / 2, by + bh * (0.34 + idx * 0.26)));
    }
    ctx.restore();
  }

  /**
   * Renders a full page onto a 2D canvas
   */
  function renderPageToCanvas(canvas, page, opts) {
    const {
      preset, themeId, textureId = 'solid', frameId = 'clean', fontId = 'editorial',
      photoMap, customStickerMap = {}, brandTitle = '', showGuides = false, selectedSlotIdx = -1,
      pageNum = 1, totalPages = 1
    } = opts;

    const theme = THEMES[themeId] || THEMES.velvet;
    const fonts = FONT_PAIRINGS[fontId] || FONT_PAIRINGS.editorial;
    const tpl = getTemplate(preset.mode, page.tplId);
    const activeTex = page.textureId || textureId;
    const activeFrame = page.frameId || tpl.forceFrame || frameId;
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');

    // 1. Backdrop
    drawBackdrop(ctx, W, H, theme, activeTex, page, photoMap);

    if (tpl.matteBg) {
      const firstPhoto = (page.slots || []).map(s => s && s.photoId && photoMap[s.photoId]).find(Boolean);
      if (firstPhoto && firstPhoto.img && firstPhoto.img.complete) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        drawCoverImage(ctx, firstPhoto.img, 0, 0, W, H, 1.15, 0, 0, 'bw');
        ctx.restore();
      }
    }

    // 2. Render each photo slot (supports optional rotation r[4])
    tpl.slots.forEach((rect, idx) => {
      const slot = (page.slots && page.slots[idx]) || createEmptySlot(null);
      const x = rect[0] * W;
      const y = rect[1] * H;
      const w = rect[2] * W;
      const h = rect[3] * H;
      const rotRad = ((rect[4] || 0) * Math.PI) / 180;
      const photo = slot.photoId ? photoMap[slot.photoId] : null;

      ctx.save();
      if (rotRad) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(rotRad);
        ctx.translate(-(x + w / 2), -(y + h / 2));
      }

      let ix = x, iy = y, iw = w, ih = h;

      if (activeFrame === 'polaroid') {
        const pad = Math.min(w, h) * 0.045;
        const bot = Math.min(w, h) * 0.14;
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = Math.max(8, W * 0.018);
        ctx.shadowOffsetY = Math.max(3, W * 0.008);
        applyRoundedRectPath(ctx, x, y, w, h, Math.max(4, W * 0.008));
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad - bot;
      } else if (activeFrame === 'matte') {
        const pad = Math.min(w, h) * 0.08;
        ctx.fillStyle = theme.card;
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = Math.max(10, W * 0.02);
        ctx.fillRect(x, y, w, h);
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = Math.max(1, W * 0.002);
        ctx.strokeRect(x + pad * 0.5, y + pad * 0.5, w - pad, h - pad);
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (activeFrame === 'border') {
        const pad = Math.max(3, Math.min(w, h) * 0.018);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, w, h);
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (activeFrame === 'double_rule') {
        const pad = Math.min(w, h) * 0.035;
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = Math.max(1.5, W * 0.0025);
        ctx.strokeRect(x, y, w, h);
        ctx.lineWidth = Math.max(1, W * 0.0012);
        ctx.strokeRect(x + pad * 0.45, y + pad * 0.45, w - pad * 0.9, h - pad * 0.9);
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (activeFrame === 'film35') {
        const padX = Math.max(6, w * 0.045);
        const padY = Math.max(8, h * 0.085);
        ctx.fillStyle = '#121215';
        ctx.fillRect(x, y, w, h);
        // Sprocket holes along top & bottom
        const holeW = Math.max(3, w * 0.022), holeH = Math.max(3, padY * 0.48), step = holeW * 1.9;
        ctx.fillStyle = '#E5E7EB';
        for (let hx = x + step * 0.5; hx < x + w - holeW; hx += step) {
          applyRoundedRectPath(ctx, hx, y + (padY - holeH) / 2, holeW, holeH, 1.5); ctx.fill();
          applyRoundedRectPath(ctx, hx, y + h - padY + (padY - holeH) / 2, holeW, holeH, 1.5); ctx.fill();
        }
        ix = x + padX; iy = y + padY; iw = w - padX * 2; ih = h - padY * 2;
      } else if (activeFrame === 'stamp') {
        const pad = Math.min(w, h) * 0.055;
        const toothR = Math.max(3, Math.min(w, h) * 0.016);
        const step = toothR * 2.7;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.26)';
        ctx.shadowBlur = Math.max(8, W * 0.018);
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        for (let px = x + step * 0.6; px <= x + w - step * 0.5; px += step) {
          ctx.moveTo(px + toothR, y); ctx.arc(px, y, toothR, 0, Math.PI * 2, true);
          ctx.moveTo(px + toothR, y + h); ctx.arc(px, y + h, toothR, 0, Math.PI * 2, true);
        }
        for (let py = y + step * 0.6; py <= y + h - step * 0.5; py += step) {
          ctx.moveTo(x + toothR, py); ctx.arc(x, py, toothR, 0, Math.PI * 2, true);
          ctx.moveTo(x + w + toothR, py); ctx.arc(x + w, py, toothR, 0, Math.PI * 2, true);
        }
        ctx.fillStyle = '#F7F4EC';
        ctx.fill('evenodd');
        ctx.restore();
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      }

      // Clip path for photo
      if (activeFrame === 'rounded') applyRoundedRectPath(ctx, ix, iy, iw, ih, Math.min(iw, ih) * 0.05);
      else if (activeFrame === 'arch') applyArchPath(ctx, ix, iy, iw, ih);
      else if (activeFrame === 'oval') applyOvalPath(ctx, ix, iy, iw, ih);
      else if (activeFrame === 'torn') applyTornPaperPath(ctx, ix, iy, iw, ih);
      else { ctx.beginPath(); ctx.rect(ix, iy, iw, ih); }

      ctx.save();
      ctx.clip();
      if (photo && photo.img && photo.img.complete) {
        drawCoverImage(ctx, photo.img, ix, iy, iw, ih, slot.zoom, slot.panX, slot.panY, slot.filter || 'color');
      } else {
        ctx.fillStyle = theme.card;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.fillStyle = theme.muted;
        ctx.font = `600 ${Math.round(Math.min(iw, ih) * 0.08)}px ${fonts.sans}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Slot ${idx + 1}`, ix + iw / 2, iy + ih / 2);
      }
      ctx.restore();

      if (activeFrame === 'arch' || activeFrame === 'oval') {
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = Math.max(2, W * 0.004);
        ctx.stroke();
      }

      if (showGuides && idx === selectedSlotIdx) {
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = Math.max(3, W * 0.0045);
        ctx.strokeRect(x, y, w, h);
      }
      ctx.restore();
    });

    // 3. Title, Subtitle & Editorial Quote Copy (supports user offset, scale & color)
    const title = (page.title || '').trim();
    const sub = (page.subtitle || '').trim();
    const quote = (page.quote || '').trim();
    const tScale = Math.max(0.6, Math.min(1.8, page.titleScale || 1));
    const tOffX = (page.titleOffsetX || 0) * W;
    const tOffY = (page.titleOffsetY || 0) * H;
    const tColor = (page.titleColor || '').trim() || theme.text;

    if (title || sub) {
      ctx.save();
      ctx.fillStyle = tColor;
      if (tpl.titleLeft) {
        ctx.textAlign = 'center';
        const ts = Math.round(H * 0.044 * tScale);
        ctx.font = `700 ${ts}px ${fonts.title}`;
        const baseY = quote ? H * 0.34 : H * 0.45;
        ctx.fillText(title, W * 0.265 + tOffX, baseY + tOffY, W * 0.40);
        if (sub) {
          ctx.fillStyle = theme.muted;
          ctx.font = `500 ${Math.round(H * 0.019 * Math.min(1.3, tScale))}px ${fonts.sans}`;
          ctx.fillText(sub, W * 0.265 + tOffX, baseY + ts * 0.9 + tOffY, W * 0.38);
        }
      } else if (tpl.quoteHero) {
        ctx.textAlign = 'center';
        const ts = Math.round(H * 0.044 * tScale);
        ctx.font = `700 ${ts}px ${fonts.title}`;
        ctx.fillText(title, W / 2 + tOffX, H * 0.56 + tOffY, W * 0.84);
        if (sub) {
          ctx.fillStyle = theme.muted;
          ctx.font = `600 ${Math.round(H * 0.017)}px ${fonts.sans}`;
          ctx.fillText(sub, W / 2 + tOffX, H * 0.61 + tOffY, W * 0.80);
        }
      } else if (tpl.quoteBottom) {
        ctx.textAlign = 'center';
        const ts = Math.round(H * 0.038 * tScale);
        ctx.font = `700 ${ts}px ${fonts.title}`;
        ctx.fillText(title, W / 2 + tOffX, H * 0.72 + tOffY, W * 0.84);
      } else if (tpl.bottomTitle) {
        ctx.textAlign = 'right';
        ctx.font = `400 ${Math.round(H * 0.038 * tScale)}px ${fonts.script}`;
        ctx.fillText(title, W * 0.92 + tOffX, H * 0.82 + tOffY, W * 0.80);
      } else {
        ctx.textAlign = 'center';
        const ts = Math.round((tpl.magMasthead ? H * 0.056 : H * 0.042) * tScale);
        ctx.font = `700 ${ts}px ${fonts.title}`;
        ctx.fillText(title, W / 2 + tOffX, H * 0.095 + tOffY, W * 0.86);
        if (sub) {
          ctx.fillStyle = theme.muted;
          ctx.font = `500 ${Math.round(H * 0.018 * Math.min(1.3, tScale))}px ${fonts.sans}`;
          ctx.fillText(sub, W / 2 + tOffX, H * 0.132 + tOffY, W * 0.80);
        }
      }
      ctx.restore();
    }

    // Editorial Quote / Story Paragraph
    if (quote) {
      ctx.save();
      ctx.fillStyle = theme.muted;
      const qSize = Math.round(H * (tpl.quoteHero ? 0.022 : 0.0175));
      ctx.font = `italic 500 ${qSize}px ${fonts.title}`;
      ctx.textAlign = 'center';
      let qx = W / 2, qy = H * 0.88, qMaxW = W * 0.76;
      if (tpl.titleLeft) { qx = W * 0.265 + tOffX; qy = H * 0.52 + tOffY; qMaxW = W * 0.38; }
      else if (tpl.quoteHero) { qx = W / 2 + tOffX; qy = H * 0.68 + tOffY; qMaxW = W * 0.74; }
      else if (tpl.quoteBottom) { qx = W / 2 + tOffX; qy = H * 0.78 + tOffY; qMaxW = W * 0.78; }
      const lines = wrapTextLines(ctx, quote, qMaxW).slice(0, 5);
      lines.forEach((ln, idx) => ctx.fillText(ln, qx, qy + idx * qSize * 1.42));
      ctx.restore();
    }

    // Vertical Side-Edge Typography
    const edge = (page.edgeText || '').trim();
    if (edge) {
      ctx.save();
      ctx.translate(W * 0.032, H * 0.50);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = theme.muted;
      ctx.font = `600 ${Math.round(H * 0.012)}px ${fonts.sans}`;
      ctx.textAlign = 'center';
      ctx.fillText(edge.toUpperCase(), 0, 0);
      ctx.restore();
    }

    // 4. Micro-copy corners or 3-column editorial footer
    if (tpl.footer3) {
      ctx.save();
      const fy = H * 0.945;
      ctx.fillStyle = theme.muted;
      ctx.font = `italic 500 ${Math.round(H * 0.015)}px ${fonts.title}`;
      ctx.textAlign = 'left';
      ctx.fillText(sub || 'A Timeless Story', W * 0.07, fy, W * 0.26);

      ctx.fillStyle = tColor;
      ctx.font = `700 ${Math.round(H * 0.018)}px ${fonts.title}`;
      ctx.textAlign = 'center';
      ctx.fillText(title || 'OUR STORY', W * 0.50, fy, W * 0.30);

      ctx.fillStyle = theme.muted;
      ctx.font = `italic 500 ${Math.round(H * 0.015)}px ${fonts.title}`;
      ctx.textAlign = 'right';
      ctx.fillText(brandTitle ? `Shoot by ${brandTitle}` : '', W * 0.93, fy, W * 0.28);
      ctx.restore();
    } else if (tpl.microCorners) {
      ctx.save();
      ctx.fillStyle = theme.muted;
      ctx.font = `500 ${Math.round(H * 0.014)}px ${fonts.sans}`;
      ctx.textAlign = 'left';
      ctx.fillText('a story by ' + (brandTitle || 'Studio'), W * 0.08, H * 0.93);
      ctx.textAlign = 'right';
      ctx.fillText('the moment', W * 0.92, H * 0.93);
      ctx.restore();
    } else if (brandTitle) {
      ctx.save();
      ctx.fillStyle = theme.muted;
      ctx.font = `600 ${Math.round(H * 0.014)}px ${fonts.sans}`;
      ctx.textAlign = 'center';
      ctx.fillText(
        preset.mode === 'carousel' ? `${brandTitle}  •  ${pageNum}/${totalPages}` : brandTitle,
        W / 2, H * 0.968
      );
      ctx.restore();
    }

    // 5. Ornamental or Custom PNG Sticker
    drawStickerOverlay(ctx, page, W, H, tpl.slots[0], theme, fonts, customStickerMap);

    // 6. Guides (Preview only)
    if (showGuides) {
      ctx.save();
      if (preset.isSpread) {
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.78)';
        ctx.lineWidth = Math.max(2, W * 0.002);
        ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
        ctx.strokeRect(W * 0.03, H * 0.04, W * 0.94, H * 0.92);
      } else {
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.42)';
        ctx.lineWidth = Math.max(1.5, W * 0.002);
        ctx.strokeRect(W * 0.05, H * 0.05, W * 0.90, H * 0.90);
      }
      ctx.restore();
    }
  }

  function runPreFlight(pages, preset, photoMap) {
    const warnings = [];
    let emptySlots = 0, lowResCount = 0;
    pages.forEach(pg => {
      const tpl = getTemplate(preset.mode, pg.tplId);
      (pg.slots || []).forEach((sl, sIdx) => {
        if (!sl || !sl.photoId || !photoMap[sl.photoId]) emptySlots++;
        else if (tpl.slots[sIdx]) {
          const p = photoMap[sl.photoId];
          if (p.w < tpl.slots[sIdx][2] * preset.w * 0.6 || p.h < tpl.slots[sIdx][3] * preset.h * 0.6) lowResCount++;
        }
      });
    });
    if (emptySlots > 0) warnings.push({ type: 'empty', count: emptySlots });
    if (lowResCount > 0) warnings.push({ type: 'lowres', count: lowResCount });
    return warnings;
  }

  // Pure-JS ZIP & PDF Writers
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function buildZipBlob(entries) {
    const enc = new TextEncoder(), localParts = [], centralParts = [];
    let offset = 0;
    entries.forEach(({ name, data }) => {
      const nb = enc.encode(name), crc = crc32(data), sz = data.length;
      const lh = new Uint8Array(30 + nb.length), lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
      lv.setUint32(14, crc, true); lv.setUint32(18, sz, true); lv.setUint32(22, sz, true); lv.setUint16(26, nb.length, true);
      lh.set(nb, 30); localParts.push(lh, data);
      const ch = new Uint8Array(46 + nb.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, sz, true); cv.setUint32(24, sz, true); cv.setUint16(28, nb.length, true);
      cv.setUint32(42, offset, true); ch.set(nb, 46); centralParts.push(ch);
      offset += lh.length + sz;
    });
    const cs = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new Uint8Array(22), ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cs, true); ev.setUint32(16, offset, true);
    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }
  function buildPdfBlob(jpegPages, pageW_pt, pageH_pt) {
    const enc = new TextEncoder(), chunks = [], offsets = [0];
    let cursor = 0;
    const pushBytes = u8 => { chunks.push(u8); cursor += u8.length; };
    const pushStr = s => pushBytes(enc.encode(s));
    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');
    const total = jpegPages.length, pageObjIds = [];
    for (let i = 0; i < total; i++) pageObjIds.push(3 + i * 3);
    offsets[1] = cursor; pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    offsets[2] = cursor; pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(id => id + ' 0 R').join(' ')}] /Count ${total} >>\nendobj\n`);
    const wStr = pageW_pt.toFixed(2), hStr = pageH_pt.toFixed(2);
    jpegPages.forEach((pg, i) => {
      const pId = 3 + i * 3, cId = pId + 1, imId = pId + 2;
      offsets[pId] = cursor; pushStr(`${pId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wStr} ${hStr}] /Resources << /XObject << /Im0 ${imId} 0 R >> >> /Contents ${cId} 0 R >>\nendobj\n`);
      const sc = `q\n${wStr} 0 0 ${hStr} 0 0 cm\n/Im0 Do\nQ\n`;
      offsets[cId] = cursor; pushStr(`${cId} 0 obj\n<< /Length ${sc.length} >>\nstream\n${sc}endstream\nendobj\n`);
      offsets[imId] = cursor; pushStr(`${imId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.bytes.length} >>\nstream\n`);
      pushBytes(pg.bytes); pushStr('\nendstream\nendobj\n');
    });
    const xrefStart = cursor, objCount = 3 + total * 3;
    pushStr(`xref\n0 ${objCount}\n0000000000 65535 f \n`);
    for (let id = 1; id < objCount; id++) pushStr(String(offsets[id]).padStart(10, '0') + ' 00000 n \n');
    pushStr(`trailer\n<< /Size ${objCount} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);
    return new Blob(chunks, { type: 'application/pdf' });
  }

  global.SmartLogStudioEngine = {
    THEMES, TEXTURES, FRAMES, FONT_PAIRINGS, STICKERS, PHOTO_FILTERS, PRESETS, TEMPLATES, SERIES_PRESETS,
    getTemplate, createPage, changePageTemplate, autoArrangePages, renderTemplateSvg,
    renderPageToCanvas, runPreFlight, buildZipBlob, buildPdfBlob
  };
})(window);
