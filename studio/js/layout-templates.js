/**
 * studio/js/layout-templates.js — Data statis TEMPLATES & SERIES_PRESETS (dipisahkan dari layout-engine.js pada v5.3.17)
 */
(function (global) {
  'use strict';
  const TEMPLATES = {
    carousel: [
      // 0–1 Foto (Sampul, Full-Bleed, Editorial)
      { id: 'c_edge_full',      name: '1 Penuh Tanpa Tepi',     nameEn: 'Full Bleed (Zero Border)', slots: [[0.00, 0.00, 1.00, 1.00]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_edge_title_bot', name: 'Penuh + Judul Bawah',    nameEn: 'Full Bleed + Title',       slots: [[0.00, 0.00, 1.00, 1.00]], hasTitle: true, bottomTitle: true, bottomScrim: true, forceFrame: 'clean' },
      { id: 'c_top_bleed_quote',name: 'Bleed Atas + Narasi',    nameEn: 'Top Bleed + Story',        slots: [[0.00, 0.00, 1.00, 0.62]], hasTitle: true, hasQuote: true, quoteBottom: true, forceFrame: 'clean' },
      { id: 'c_cover_stamp',    name: 'Sampul Editorial',       nameEn: 'Editorial Cover',          slots: [[0.20, 0.22, 0.60, 0.56]], hasTitle: true, footer3: true },
      { id: 'c_magazine_cover', name: 'Sampul Majalah',         nameEn: 'Magazine Cover',           slots: [[0.06, 0.16, 0.88, 0.74]], hasTitle: true, magMasthead: true, footer3: true },
      { id: 'c_hero_1',         name: '1 Foto Utama',           nameEn: '1 Hero Photo',             slots: [[0.08, 0.16, 0.84, 0.70]], hasTitle: true },
      { id: 'c_full_1',         name: '1 Foto Margin Tipis',    nameEn: '1 Thin Margin',            slots: [[0.04, 0.04, 0.92, 0.92]], hasTitle: false },
      { id: 'c_matte_1',        name: 'Matte Passpartout',      nameEn: 'Matte Passpartout',        slots: [[0.14, 0.14, 0.72, 0.68]], hasTitle: true, matteBg: true },
      { id: 'c_arch_hero',      name: 'Kubah Arch Editorial',   nameEn: 'Editorial Arch',           slots: [[0.15, 0.17, 0.70, 0.73]], hasTitle: true, forceFrame: 'arch' },
      { id: 'c_asym_float_1',   name: '1 Mengambang Asimetris', nameEn: 'Asymmetric Float',         slots: [[0.18, 0.13, 0.74, 0.62]], hasTitle: true, bottomTitle: true },
      { id: 'c_quote_slide',    name: 'Slide Kutipan / Bab',    nameEn: 'Quote / Chapter',          slots: [[0.26, 0.15, 0.48, 0.34]], hasTitle: true, hasQuote: true, quoteHero: true },
      { id: 'c_story_split',    name: 'Foto + Narasi',          nameEn: 'Photo + Story',            slots: [[0.08, 0.11, 0.84, 0.48]], hasTitle: true, hasQuote: true, quoteBottom: true },
      // 2 Foto (Full-Bleed Split, PIP, Offset, Polaroid)
      { id: 'c_bleed_split_v',  name: '2 Bleed Atas-Bawah',     nameEn: '2 Full Bleed V-Split',     slots: [[0.00, 0.00, 1.00, 0.496], [0.00, 0.504, 1.00, 0.496]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_bleed_split_h',  name: '2 Bleed Kiri-Kanan',     nameEn: '2 Full Bleed H-Split',     slots: [[0.00, 0.00, 0.496, 1.00], [0.504, 0.00, 0.496, 1.00]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_edge_pip',       name: 'Penuh + Inset Pojok',    nameEn: 'Full Bleed + Corner PIP',  slots: [[0.00, 0.00, 1.00, 1.00], [0.56, 0.58, 0.37, 0.34]], hasTitle: false },
      { id: 'c_split_2v',       name: '2 Foto Atas-Bawah',      nameEn: '2 Stacked Vertical',       slots: [[0.09, 0.07, 0.82, 0.41], [0.09, 0.51, 0.82, 0.41]], hasTitle: false },
      { id: 'c_split_2h',       name: '2 Foto Kiri-Kanan',      nameEn: '2 Side-by-Side',           slots: [[0.06, 0.15, 0.42, 0.70], [0.52, 0.15, 0.42, 0.70]], hasTitle: true },
      { id: 'c_asym_2_tall',    name: '1 Besar + 1 Samping',    nameEn: '1 Hero + 1 Side',          slots: [[0.06, 0.08, 0.58, 0.84], [0.67, 0.24, 0.27, 0.52]], hasTitle: false },
      { id: 'c_wide_top_bot',   name: '2 Pita Sinematik',       nameEn: '2 Cinema Bands',           slots: [[0.06, 0.15, 0.88, 0.34], [0.06, 0.53, 0.88, 0.34]], hasTitle: true },
      { id: 'c_diag_duo_clean', name: '2 Offset Bersih',        nameEn: '2 Clean Offset',           slots: [[0.06, 0.08, 0.52, 0.50], [0.42, 0.42, 0.52, 0.50]], hasTitle: false },
      { id: 'c_overlap_2',      name: 'Tumpuk Diagonal',        nameEn: 'Diagonal Overlap',         slots: [[0.36, 0.15, 0.54, 0.41], [0.10, 0.48, 0.54, 0.42]], hasTitle: true, microCorners: true },
      { id: 'c_polaroid_2',     name: 'Polaroid Scatter',       nameEn: 'Polaroid Scatter',         slots: [[0.10, 0.14, 0.52, 0.44, -5], [0.38, 0.44, 0.52, 0.44, 4]], hasTitle: true, forceFrame: 'polaroid' },
      // 3 Foto (Full-Bleed Editorial, Kolom, Trio, Filmstrip)
      { id: 'c_bleed_trio',     name: '3 Bleed Editorial',      nameEn: '3 Full Bleed Trio',        slots: [[0.00, 0.00, 0.594, 1.00], [0.602, 0.00, 0.398, 0.496], [0.602, 0.504, 0.398, 0.496]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_bleed_top1_bot2',name: '1 Bleed Atas + 2 Bawah', nameEn: '1 Top Bleed + 2 Bot',      slots: [[0.00, 0.00, 1.00, 0.56], [0.00, 0.568, 0.496, 0.432], [0.504, 0.568, 0.496, 0.432]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_hero_inset_3',   name: '1 Penuh + 2 Strip Bawah',nameEn: '1 Full + 2 Bottom Strips', slots: [[0.00, 0.00, 1.00, 0.68], [0.06, 0.72, 0.42, 0.22], [0.52, 0.72, 0.42, 0.22]], hasTitle: false },
      { id: 'c_cols_3_clean',   name: '3 Kolom Vertikal',       nameEn: '3 Vertical Columns',       slots: [[0.04, 0.08, 0.29, 0.84], [0.355, 0.08, 0.29, 0.84], [0.67, 0.08, 0.29, 0.84]], hasTitle: false },
      { id: 'c_asym_3_air',     name: '3 Galeri Asimetris',     nameEn: '3 Asymmetric Gallery',     slots: [[0.08, 0.08, 0.58, 0.44], [0.08, 0.56, 0.36, 0.36], [0.48, 0.56, 0.44, 0.36]], hasTitle: false },
      { id: 'c_trio_3',         name: '3 Foto Editorial',       nameEn: '3 Editorial Trio',         slots: [[0.06, 0.07, 0.55, 0.84], [0.64, 0.07, 0.30, 0.405], [0.64, 0.505, 0.30, 0.405]], hasTitle: false },
      { id: 'c_scrapbook_3',    name: 'Scrapbook Kolase',       nameEn: 'Scrapbook Collage',        slots: [[0.08, 0.14, 0.48, 0.39, -4], [0.44, 0.23, 0.48, 0.39, 3.5], [0.22, 0.52, 0.54, 0.35, -1.5]], hasTitle: true, microCorners: true },
      { id: 'c_filmstrip_3',    name: '35mm Filmstrip 3',       nameEn: '35mm Filmstrip 3',         slots: [[0.22, 0.13, 0.56, 0.25], [0.22, 0.40, 0.56, 0.25], [0.22, 0.67, 0.56, 0.25]], hasTitle: true, forceFrame: 'film35' },
      { id: 'c_vstrip_3',       name: 'Strip 3 Detail',         nameEn: '3 Detail Strip',           slots: [[0.33, 0.16, 0.34, 0.23], [0.33, 0.42, 0.34, 0.23], [0.33, 0.68, 0.34, 0.23]], hasTitle: true },
      // 4–9 Foto (Grid Bleed, Mosaik, Kolase Editorial)
      { id: 'c_bleed_grid_4',   name: '4 Bleed Grid 2×2',       nameEn: '4 Full Bleed 2×2',         slots: [[0.00, 0.00, 0.496, 0.496], [0.504, 0.00, 0.496, 0.496], [0.00, 0.504, 0.496, 0.496], [0.504, 0.504, 0.496, 0.496]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_grid_4',         name: '4 Foto Grid 2×2',        nameEn: '4 Grid 2×2',               slots: [[0.06, 0.08, 0.42, 0.39], [0.52, 0.08, 0.42, 0.39], [0.06, 0.50, 0.42, 0.39], [0.52, 0.50, 0.42, 0.39]], hasTitle: false },
      { id: 'c_hero1_3strip',   name: '1 Besar + 3 Strip Kanan',nameEn: '1 Hero + 3 Right Strips',  slots: [[0.04, 0.06, 0.58, 0.88], [0.65, 0.06, 0.31, 0.275], [0.65, 0.362, 0.31, 0.275], [0.65, 0.665, 0.31, 0.275]], hasTitle: false },
      { id: 'c_top1_3bot',      name: '1 Besar Atas + 3 Bawah', nameEn: '1 Top Hero + 3 Bottom',    slots: [[0.04, 0.06, 0.92, 0.54], [0.04, 0.63, 0.293, 0.31], [0.353, 0.63, 0.293, 0.31], [0.666, 0.63, 0.293, 0.31]], hasTitle: false },
      { id: 'c_cinema_4',       name: 'Cinema 4-Strip',         nameEn: 'Cinema 4-Strip',           slots: [[0.04, 0.04, 0.92, 0.215], [0.04, 0.27, 0.92, 0.215], [0.04, 0.50, 0.92, 0.215], [0.04, 0.73, 0.92, 0.215]], hasTitle: false },
      { id: 'c_mosaic_5',       name: '5 Mosaik Editorial',     nameEn: '5 Editorial Mosaic',       slots: [[0.04, 0.06, 0.445, 0.52], [0.515, 0.06, 0.445, 0.25], [0.515, 0.33, 0.445, 0.25], [0.04, 0.61, 0.445, 0.33], [0.515, 0.61, 0.445, 0.33]], hasTitle: false },
      { id: 'c_bleed_grid_6',   name: '6 Bleed Grid 2×3',       nameEn: '6 Full Bleed 2×3',         slots: [[0.00, 0.00, 0.496, 0.328], [0.504, 0.00, 0.496, 0.328], [0.00, 0.336, 0.496, 0.328], [0.504, 0.336, 0.496, 0.328], [0.00, 0.672, 0.496, 0.328], [0.504, 0.672, 0.496, 0.328]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_hero1_5grid',    name: '1 Besar + 5 Galeri (6)', nameEn: '1 Hero + 5 Gallery (6)',   slots: [[0.04, 0.06, 0.60, 0.58], [0.67, 0.06, 0.29, 0.28], [0.67, 0.36, 0.29, 0.28], [0.04, 0.67, 0.293, 0.27], [0.353, 0.67, 0.293, 0.27], [0.666, 0.67, 0.293, 0.27]], hasTitle: false },
      { id: 'c_grid_6',         name: '6 Foto Kolase 3×2',      nameEn: '6 Collage 3×2',            slots: [[0.07, 0.09, 0.27, 0.28], [0.365, 0.09, 0.27, 0.28], [0.66, 0.09, 0.27, 0.28], [0.07, 0.40, 0.27, 0.28], [0.365, 0.40, 0.27, 0.28], [0.66, 0.40, 0.27, 0.28]], hasTitle: true, bottomTitle: true },
      { id: 'c_grid_8_clean',   name: '8 Foto Galeri 2×4',      nameEn: '8 Gallery 2×4',            slots: [[0.04, 0.06, 0.445, 0.205], [0.515, 0.06, 0.445, 0.205], [0.04, 0.285, 0.445, 0.205], [0.515, 0.285, 0.445, 0.205], [0.04, 0.51, 0.445, 0.205], [0.515, 0.51, 0.445, 0.205], [0.04, 0.735, 0.445, 0.205], [0.515, 0.735, 0.445, 0.205]], hasTitle: false },
      { id: 'c_grid_9_clean',   name: '9 Foto Grid 3×3',        nameEn: '9 Grid 3×3',               slots: [[0.04, 0.08, 0.293, 0.26], [0.353, 0.08, 0.293, 0.26], [0.666, 0.08, 0.293, 0.26], [0.04, 0.37, 0.293, 0.26], [0.353, 0.37, 0.293, 0.26], [0.666, 0.37, 0.293, 0.26], [0.04, 0.66, 0.293, 0.26], [0.353, 0.66, 0.293, 0.26], [0.666, 0.66, 0.293, 0.26]], hasTitle: false },
      // v5.5.3 Reference-Grounded Carousel Layouts (REF 01–10)
      { id: 'c_book_card_2',    name: '2 Kartu Editorial Buku', nameEn: '2 Editorial Book Card',    slots: [[0.09, 0.24, 0.39, 0.50], [0.52, 0.24, 0.39, 0.50]], hasTitle: true, bottomTitle: true },
      { id: 'c_vstrip_center_3',name: '3 Strip Tengah Minimal', nameEn: '3 Center Vertical Strip',  slots: [[0.32, 0.07, 0.36, 0.265], [0.32, 0.365, 0.36, 0.265], [0.32, 0.66, 0.36, 0.265]], hasTitle: false },
      { id: 'c_split_panel_4',  name: '1 Besar + 3 Panel Kanan',nameEn: '1 Hero + 3 Right Panel',   slots: [[0.04, 0.08, 0.58, 0.84], [0.66, 0.08, 0.30, 0.26], [0.66, 0.37, 0.30, 0.26], [0.66, 0.66, 0.30, 0.26]], hasTitle: false },
      { id: 'c_stair_4',        name: '4 Tangga Asimetris',     nameEn: '4 Asymmetric Staircase',   slots: [[0.06, 0.08, 0.28, 0.24], [0.18, 0.36, 0.28, 0.26], [0.50, 0.36, 0.28, 0.26], [0.44, 0.66, 0.50, 0.25]], hasTitle: false },
      { id: 'c_cinema_stack_4', name: '4 Strip Sinematik Penuh',nameEn: '4 Full Cinema Strips',     slots: [[0.00, 0.00, 1.00, 0.246], [0.00, 0.251, 1.00, 0.246], [0.00, 0.502, 1.00, 0.246], [0.00, 0.753, 1.00, 0.247]], hasTitle: false, forceFrame: 'clean' },
      { id: 'c_top1_3mini_4',   name: '1 Lanskap + 3 Mini (4)', nameEn: '1 Wide + 3 Mini Row (4)',  slots: [[0.04, 0.06, 0.92, 0.46], [0.08, 0.59, 0.26, 0.26], [0.37, 0.59, 0.26, 0.26], [0.66, 0.59, 0.26, 0.26]], hasTitle: true, bottomTitle: true },
      { id: 'c_grid_7_checker', name: '7 Checkerboard Editorial',nameEn: '7 Checkerboard Grid',     slots: [[0.353, 0.08, 0.293, 0.26], [0.666, 0.08, 0.293, 0.26], [0.04, 0.37, 0.293, 0.26], [0.353, 0.37, 0.293, 0.26], [0.04, 0.66, 0.293, 0.26], [0.353, 0.66, 0.293, 0.26], [0.666, 0.66, 0.293, 0.26]], hasTitle: true, hasQuote: true, quoteBottom: false },
      // v5.5.5 Reference-Grounded Carousel Layouts (REF 11–20)
      { id: 'c_stamp_pair_2',   name: '2 Prangko Atas-Bawah',   nameEn: '2 Stacked Stamp Pair',     slots: [[0.09, 0.06, 0.82, 0.39], [0.09, 0.55, 0.82, 0.39]], hasTitle: true, bottomTitle: false },
      { id: 'c_strip_float_3',  name: '3 Strip Mengambang',     nameEn: '3 Floating Cinema Strip',  slots: [[0.06, 0.36, 0.28, 0.28], [0.36, 0.36, 0.28, 0.28], [0.66, 0.36, 0.28, 0.28]], hasTitle: true, hasQuote: true, quoteBottom: true },
      { id: 'c_sidebar_thumb_4',name: '1 Besar + 3 Mini Pojok', nameEn: '1 Hero + 3 Corner Thumbs', slots: [[0.04, 0.06, 0.68, 0.88], [0.76, 0.06, 0.20, 0.19], [0.76, 0.27, 0.20, 0.19], [0.76, 0.48, 0.20, 0.19]], hasTitle: false },
      { id: 'c_scatter_5',      name: '5 Galeri Melayang',      nameEn: '5 Scattered Gallery',      slots: [[0.06, 0.08, 0.28, 0.23], [0.62, 0.10, 0.30, 0.21], [0.34, 0.36, 0.32, 0.26], [0.08, 0.65, 0.26, 0.23], [0.64, 0.67, 0.28, 0.24]], hasTitle: false },
      { id: 'c_grid_8_monogram',name: '8 Grid + Monogram Tengah',nameEn: '8 Grid + Center Monogram',slots: [[0.04, 0.08, 0.293, 0.26], [0.353, 0.08, 0.293, 0.26], [0.666, 0.08, 0.293, 0.26], [0.04, 0.37, 0.293, 0.26], [0.666, 0.37, 0.293, 0.26], [0.04, 0.66, 0.293, 0.26], [0.353, 0.66, 0.293, 0.26], [0.666, 0.66, 0.293, 0.26]], hasTitle: true, hasQuote: false },
      { id: 'c_grid_12_contact',name: '12 Contact Sheet 3×4',   nameEn: '12 Contact Sheet 3×4',     slots: [[0.04, 0.05, 0.293, 0.212], [0.353, 0.05, 0.293, 0.212], [0.666, 0.05, 0.293, 0.212], [0.04, 0.278, 0.293, 0.212], [0.353, 0.278, 0.293, 0.212], [0.666, 0.278, 0.293, 0.212], [0.04, 0.506, 0.293, 0.212], [0.353, 0.506, 0.293, 0.212], [0.666, 0.506, 0.293, 0.212], [0.04, 0.734, 0.293, 0.212], [0.353, 0.734, 0.293, 0.212], [0.666, 0.734, 0.293, 0.212]], hasTitle: false },
      // Non-Boxy Artistic Compositions (Overlap, Negative Space, Letterbox 2.39:1, Contact Strip)
      { id: 'c_overlap_inset_1',   name: 'Tumpuk Inset Pojok',    nameEn: 'Layered Overlap Inset',    slots: [[0.04, 0.05, 0.76, 0.72], [0.54, 0.42, 0.42, 0.36]], hasTitle: true, bottomTitle: true, overlapInset: true },
      { id: 'c_overlap_duo_top',   name: 'Tumpuk Editorial 2',    nameEn: 'Editorial Duo Overlap',    slots: [[0.06, 0.08, 0.62, 0.76], [0.48, 0.22, 0.46, 0.56]], hasTitle: false, overlapInset: true },
      { id: 'c_breather_portrait', name: 'Ruang Kosong Potret',   nameEn: 'Negative Space Portrait',  slots: [[0.32, 0.12, 0.58, 0.62]], hasTitle: true, bottomTitle: true, breather: true },
      { id: 'c_breather_landscape',name: 'Ruang Kosong Lanskap',  nameEn: 'Negative Space Landscape', slots: [[0.10, 0.14, 0.80, 0.42]], hasTitle: true, hasQuote: true, quoteBottom: true, breather: true },
      { id: 'c_letterbox_239',     name: 'Sinematik 2.39:1',      nameEn: 'Cinematic Letterbox 2.39', slots: [[0.04, 0.31, 0.92, 0.31]], hasTitle: true, hasQuote: true, quoteBottom: true, letterbox: true, forceFrame: 'clean' },
      { id: 'c_letterbox_duo',     name: '2 Pita Sinematik 2.39', nameEn: 'Dual Letterbox 2.39:1',    slots: [[0.04, 0.16, 0.92, 0.31], [0.04, 0.53, 0.92, 0.31]], hasTitle: false, letterbox: true, contactStrip: true, forceFrame: 'clean' },
      { id: 'c_contact_strip_3',   name: 'Contact Strip 3 Frame', nameEn: '3-Frame Contact Strip',    slots: [[0.06, 0.18, 0.27, 0.62], [0.365, 0.18, 0.27, 0.62], [0.67, 0.18, 0.27, 0.62]], hasTitle: true, bottomTitle: true, contactStrip: true, forceFrame: 'clean' },
      { id: 'c_asym_inset_3',      name: '1 Utama + 2 Inset',     nameEn: '1 Hero + 2 Stacked Inset', slots: [[0.04, 0.06, 0.72, 0.88], [0.56, 0.14, 0.38, 0.32], [0.60, 0.52, 0.34, 0.34]], hasTitle: false, overlapInset: true }
    ],
    magazine: [
      // 0–1 Foto & Pembuka
      { id: 'm_cover_2',         name: 'Sampul + Judul', nameEn: 'Cover + Title',        cat: '1',    slots: [[0.53, 0.08, 0.43, 0.84]], hasTitle: true, titleLeft: true },
      { id: 'm_chapter_2',       name: 'Pembuka Bab + Teks', nameEn: 'Chapter + Story',    cat: '1',    slots: [[0.53, 0.10, 0.42, 0.80]], hasTitle: true, titleLeft: true, hasQuote: true },
      { id: 'm_pano_1',          name: '1 Foto Panoramik', nameEn: '1 Panoramic',      cat: '1',    slots: [[0.03, 0.05, 0.94, 0.90]], hasTitle: false, isPanoramic: true },
      { id: 'm_wide_band_1',     name: '1 Pita Lebar Tengah', nameEn: '1 Wide Band',   cat: '1',    slots: [[0.04, 0.22, 0.92, 0.56]], hasTitle: false, isPanoramic: true },
      { id: 'm_panoramic_quote', name: 'Panoramik + Narasi', nameEn: 'Panoramic + Quote',    cat: '1',    slots: [[0.04, 0.06, 0.92, 0.56]], hasTitle: true, hasQuote: true, quoteBottom: true, isPanoramic: true },
      { id: 'm_text_only',       name: 'Halaman Narasi Murni', nameEn: 'Pure Story Page',  cat: '1',    slots: [], hasTitle: true, hasQuote: true, quoteHero: true },
      // 2 Foto
      { id: 'm_split_2',         name: '2 Halaman Seimbang', nameEn: '2 Balanced Spread',    cat: '2',    slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.84]], hasTitle: false },
      { id: 'm_heritage_2',      name: '2 Foto Margin Lega', nameEn: '2 Wide Margin',    cat: '2',    slots: [[0.06, 0.14, 0.38, 0.64], [0.56, 0.14, 0.38, 0.64]], hasTitle: true, footer3: true },
      { id: 'm_asym_2_wv',       name: '2 Foto Lebar + Potret', nameEn: '2 Wide + Portrait', cat: '2',    slots: [[0.04, 0.08, 0.43, 0.84], [0.54, 0.14, 0.40, 0.72]], hasTitle: false, gutterSafe: true },
      { id: 'm_center_duo_2',    name: '2 Foto Fokus Tengah', nameEn: '2 Center Focus',   cat: '2',    slots: [[0.18, 0.14, 0.30, 0.72], [0.52, 0.14, 0.30, 0.72]], hasTitle: false },
      // 3–4 Foto
      { id: 'm_cols_3',          name: '3 Kolom Editorial', nameEn: '3 Editorial Cols',     cat: '3-4',  slots: [[0.04, 0.10, 0.43, 0.80], [0.53, 0.10, 0.205, 0.80], [0.755, 0.10, 0.205, 0.80]], hasTitle: false },
      { id: 'm_asym_3',          name: '3 Foto Asimetris', nameEn: '3 Asymmetric',      cat: '3-4',  slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false },
      { id: 'm_wide_2stack_3',   name: '1 Lebar + 2 Susun', nameEn: '1 Wide + 2 Stack',     cat: '3-4',  slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false, gutterSafe: true },
      { id: 'm_flank_3',         name: '1 Tengah + 2 Samping', nameEn: '1 Center + 2 Flank',  cat: '3-4',  slots: [[0.04, 0.10, 0.20, 0.80], [0.27, 0.10, 0.46, 0.80], [0.76, 0.10, 0.20, 0.80]], hasTitle: false, isPanoramic: true },
      { id: 'm_cols_4',          name: '4 Kolom Vertikal', nameEn: '4 Vertical Cols',      cat: '3-4',  slots: [[0.04, 0.10, 0.215, 0.80], [0.275, 0.10, 0.215, 0.80], [0.51, 0.10, 0.215, 0.80], [0.745, 0.10, 0.215, 0.80]], hasTitle: false },
      { id: 'm_hstrip_4',        name: '4 Strip Horizontal', nameEn: '4 Horizontal Strips',    cat: '3-4',  slots: [[0.04, 0.20, 0.215, 0.60], [0.275, 0.20, 0.215, 0.60], [0.51, 0.20, 0.215, 0.60], [0.745, 0.20, 0.215, 0.60]], hasTitle: false },
      { id: 'm_cinema_4',        name: 'Cinema 4-Strip', nameEn: 'Cinema 4-Strip',        cat: '3-4',  slots: [[0.04, 0.06, 0.92, 0.20], [0.04, 0.28, 0.92, 0.20], [0.04, 0.50, 0.92, 0.20], [0.04, 0.72, 0.92, 0.20]], hasTitle: false, isPanoramic: true },
      { id: 'm_grid_4',          name: '4 Foto Spread 2+2', nameEn: '4 Spread 2+2',     cat: '3-4',  slots: [[0.04, 0.08, 0.205, 0.84], [0.265, 0.08, 0.205, 0.84], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false },
      { id: 'm_scrapbook_4',     name: 'Scrapbook Kolase 4', nameEn: 'Scrapbook 4',    cat: '3-4',  slots: [[0.05, 0.16, 0.20, 0.38, -3], [0.26, 0.48, 0.20, 0.40, 3], [0.54, 0.16, 0.40, 0.35, 1.5], [0.54, 0.54, 0.40, 0.36, -2]], hasTitle: true },
      // 5–6 Foto
      { id: 'm_hero1_grid4',     name: '1 Besar + 4 Grid', nameEn: '1 Hero + 4 Grid',      cat: '5-6',  slots: [[0.53, 0.08, 0.43, 0.84], [0.04, 0.08, 0.205, 0.40], [0.265, 0.08, 0.205, 0.40], [0.04, 0.52, 0.205, 0.40], [0.265, 0.52, 0.205, 0.40]], hasTitle: false },
      { id: 'm_cols_5',          name: '5 Kolom Panorama', nameEn: '5 Panorama Cols',      cat: '5-6',  slots: [[0.04, 0.12, 0.205, 0.76], [0.265, 0.12, 0.205, 0.76], [0.53, 0.12, 0.133, 0.76], [0.678, 0.12, 0.133, 0.76], [0.826, 0.12, 0.133, 0.76]], hasTitle: false },
      { id: 'm_grid_3x2',        name: '6 Grid 3+3 Bersih', nameEn: '6 Clean 3+3 Grid',     cat: '5-6',  slots: [[0.04, 0.08, 0.21, 0.84], [0.27, 0.08, 0.20, 0.40], [0.27, 0.52, 0.20, 0.40], [0.53, 0.08, 0.21, 0.84], [0.76, 0.08, 0.20, 0.40], [0.76, 0.52, 0.20, 0.40]], hasTitle: false },
      { id: 'm_grid_6',          name: '6 Foto Galeri', nameEn: '6 Gallery Grid',         cat: '5-6',  slots: [[0.04, 0.08, 0.205, 0.40], [0.265, 0.08, 0.205, 0.40], [0.04, 0.52, 0.205, 0.40], [0.265, 0.52, 0.205, 0.40], [0.53, 0.08, 0.43, 0.40], [0.53, 0.52, 0.43, 0.40]], hasTitle: false },
      { id: 'm_filmstrip_6',     name: 'Galeri Film 6', nameEn: '6 Film Gallery',         cat: '5-6',  slots: [[0.04, 0.16, 0.205, 0.34], [0.265, 0.16, 0.205, 0.34], [0.04, 0.55, 0.43, 0.34], [0.53, 0.16, 0.43, 0.34], [0.53, 0.55, 0.205, 0.34], [0.755, 0.55, 0.205, 0.34]], hasTitle: true, forceFrame: 'clean' },
      // 7–12 Foto (Momen Ramai / Resepsi / Keluarga)
      { id: 'm_hero1_grid6',     name: '1 Besar + 6 Grid (7)', nameEn: '1 Hero + 6 Grid (7)',  cat: '7-12', slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.133, 0.40], [0.678, 0.08, 0.133, 0.40], [0.826, 0.08, 0.133, 0.40], [0.53, 0.52, 0.133, 0.40], [0.678, 0.52, 0.133, 0.40], [0.826, 0.52, 0.133, 0.40]], hasTitle: false },
      { id: 'm_center_flank6',   name: '1 Tengah + 6 Sisi (7)', nameEn: '1 Center + 6 Side (7)', cat: '7-12', slots: [[0.04, 0.08, 0.18, 0.26], [0.04, 0.37, 0.18, 0.26], [0.04, 0.66, 0.18, 0.26], [0.25, 0.08, 0.50, 0.84], [0.78, 0.08, 0.18, 0.26], [0.78, 0.37, 0.18, 0.26], [0.78, 0.66, 0.18, 0.26]], hasTitle: false, isPanoramic: true },
      { id: 'm_grid_8',          name: '8 Foto Grid 4×2', nameEn: '8 Grid 4×2',       cat: '7-12', slots: [[0.04, 0.08, 0.205, 0.40], [0.265, 0.08, 0.205, 0.40], [0.04, 0.52, 0.205, 0.40], [0.265, 0.52, 0.205, 0.40], [0.53, 0.08, 0.205, 0.40], [0.755, 0.08, 0.205, 0.40], [0.53, 0.52, 0.205, 0.40], [0.755, 0.52, 0.205, 0.40]], hasTitle: false },
      { id: 'm_grid_12',         name: '12 Foto Momen (6×2)', nameEn: '12 Moments (6×2)',   cat: '7-12', slots: [[0.04, 0.10, 0.135, 0.37], [0.19, 0.10, 0.135, 0.37], [0.34, 0.10, 0.135, 0.37], [0.525, 0.10, 0.135, 0.37], [0.675, 0.10, 0.135, 0.37], [0.825, 0.10, 0.135, 0.37], [0.04, 0.53, 0.135, 0.37], [0.19, 0.53, 0.135, 0.37], [0.34, 0.53, 0.135, 0.37], [0.525, 0.53, 0.135, 0.37], [0.675, 0.53, 0.135, 0.37], [0.825, 0.53, 0.135, 0.37]], hasTitle: false }
,
      // Tambahan Variasi Cetak Profesional (29–52)
      { id: 'm_portrait_left_1',  name: '1 Potret Kiri + Ruang Teks', nameEn: '1 Left Portrait + Text', cat: '1',    slots: [[0.04, 0.08, 0.43, 0.84]], hasTitle: true, titleRight: true, hasQuote: true },
      { id: 'm_center_square_1',  name: '1 Persegi Fokus Tengah', nameEn: '1 Center Square',     cat: '1',    slots: [[0.25, 0.10, 0.50, 0.80]], hasTitle: false, isPanoramic: true },
      { id: 'm_bleed_strip_1',    name: '1 Strip Sinematik Penuh', nameEn: '1 Full Bleed Strip',    cat: '1',    slots: [[0.00, 0.18, 1.00, 0.64]], hasTitle: false, isPanoramic: true },
      { id: 'm_2_vert_horiz',     name: '2 Foto Potret + Lanskap', nameEn: '2 Portrait + Landscape',    cat: '2',    slots: [[0.04, 0.08, 0.42, 0.84], [0.53, 0.24, 0.43, 0.52]], hasTitle: false, gutterSafe: true },
      { id: 'm_2_offset_diag',    name: '2 Foto Offset Editorial', nameEn: '2 Editorial Offset',    cat: '2',    slots: [[0.06, 0.08, 0.40, 0.68], [0.54, 0.24, 0.40, 0.68]], hasTitle: false },
      { id: 'm_2_top_bottom_wide',name: '2 Foto Atas-Bawah Lebar', nameEn: '2 Top-Bottom Wide',    cat: '2',    slots: [[0.04, 0.06, 0.92, 0.42], [0.04, 0.52, 0.92, 0.42]], hasTitle: false, isPanoramic: true },
      { id: 'm_3_top1_bot2',      name: '1 Lebar Atas + 2 Bawah', nameEn: '1 Top Wide + 2 Bot',     cat: '3-4',  slots: [[0.04, 0.06, 0.92, 0.46], [0.04, 0.55, 0.445, 0.39], [0.515, 0.55, 0.445, 0.39]], hasTitle: false, isPanoramic: true },
      { id: 'm_3_left2_right1',   name: '2 Susun Kiri + 1 Besar', nameEn: '2 Left + 1 Hero',     cat: '3-4',  slots: [[0.04, 0.08, 0.43, 0.40], [0.04, 0.52, 0.43, 0.40], [0.53, 0.08, 0.43, 0.84]], hasTitle: false, gutterSafe: true },
      { id: 'm_3_mosaic_gap',     name: '3 Foto Asimetris Lega', nameEn: '3 Airy Asymmetric',      cat: '3-4',  slots: [[0.04, 0.12, 0.44, 0.76], [0.52, 0.12, 0.20, 0.76], [0.75, 0.12, 0.21, 0.76]], hasTitle: false },
      { id: 'm_4_2x2_wide',       name: '4 Foto Grid 2×2 Seimbang', nameEn: '4 Balanced 2×2',   cat: '3-4',  slots: [[0.04, 0.08, 0.445, 0.40], [0.515, 0.08, 0.445, 0.40], [0.04, 0.52, 0.445, 0.40], [0.515, 0.52, 0.445, 0.40]], hasTitle: false },
      { id: 'm_4_hero_bot3',      name: '1 Besar + 3 Strip Bawah', nameEn: '1 Hero + 3 Bottom',    cat: '3-4',  slots: [[0.04, 0.06, 0.92, 0.52], [0.04, 0.61, 0.293, 0.33], [0.353, 0.61, 0.293, 0.33], [0.666, 0.61, 0.293, 0.33]], hasTitle: false, isPanoramic: true },
      { id: 'm_4_left1_stack3',   name: '1 Besar + 3 Susun Kanan', nameEn: '1 Hero + 3 Right',    cat: '3-4',  slots: [[0.04, 0.08, 0.43, 0.84], [0.53, 0.08, 0.43, 0.26], [0.53, 0.37, 0.43, 0.26], [0.53, 0.66, 0.43, 0.26]], hasTitle: false, gutterSafe: true },
      { id: 'm_5_hero_4strip',    name: '1 Besar + 4 Strip Kanan', nameEn: '1 Hero + 4 Strips',    cat: '5-6',  slots: [[0.04, 0.08, 0.44, 0.84], [0.52, 0.08, 0.44, 0.19], [0.52, 0.295, 0.44, 0.19], [0.52, 0.51, 0.44, 0.19], [0.52, 0.725, 0.44, 0.19]], hasTitle: false },
      { id: 'm_5_center_flank4',  name: '1 Tengah + 4 Sudut (5)', nameEn: '1 Center + 4 Corners',     cat: '5-6',  slots: [[0.04, 0.08, 0.20, 0.40], [0.04, 0.52, 0.20, 0.40], [0.27, 0.08, 0.46, 0.84], [0.76, 0.08, 0.20, 0.40], [0.76, 0.52, 0.20, 0.40]], hasTitle: false, isPanoramic: true },
      { id: 'm_5_top2_bot3',      name: '2 Atas + 3 Bawah (5)', nameEn: '2 Top + 3 Bottom',       cat: '5-6',  slots: [[0.04, 0.08, 0.43, 0.40], [0.53, 0.08, 0.43, 0.40], [0.04, 0.52, 0.43, 0.40], [0.53, 0.52, 0.205, 0.40], [0.755, 0.52, 0.205, 0.40]], hasTitle: false },
      { id: 'm_6_cols_6',         name: '6 Kolom Panorama', nameEn: '6 Panorama Cols',           cat: '5-6',  slots: [[0.04, 0.12, 0.14, 0.76], [0.196, 0.12, 0.14, 0.76], [0.352, 0.12, 0.14, 0.76], [0.508, 0.12, 0.14, 0.76], [0.664, 0.12, 0.14, 0.76], [0.82, 0.12, 0.14, 0.76]], hasTitle: false },
      { id: 'm_6_top3_bot3_asym', name: '6 Foto Asimetris Ganda', nameEn: '6 Dual Asymmetric',     cat: '5-6',  slots: [[0.04, 0.08, 0.29, 0.40], [0.35, 0.08, 0.14, 0.40], [0.51, 0.08, 0.45, 0.40], [0.04, 0.52, 0.45, 0.40], [0.51, 0.52, 0.14, 0.40], [0.67, 0.52, 0.29, 0.40]], hasTitle: false },
      { id: 'm_7_top1_bot6',      name: '1 Lebar + 6 Bawah (7)', nameEn: '1 Wide + 6 Bottom',      cat: '7-12', slots: [[0.04, 0.08, 0.92, 0.46], [0.04, 0.57, 0.135, 0.35], [0.197, 0.57, 0.135, 0.35], [0.354, 0.57, 0.135, 0.35], [0.511, 0.57, 0.135, 0.35], [0.668, 0.57, 0.135, 0.35], [0.825, 0.57, 0.135, 0.35]], hasTitle: false, isPanoramic: true },
      { id: 'm_8_asym_mix',       name: '2 Besar + 6 Mini (8)', nameEn: '2 Hero + 6 Mini (8)',       cat: '7-12', slots: [[0.04, 0.08, 0.205, 0.84], [0.265, 0.08, 0.205, 0.84], [0.53, 0.08, 0.205, 0.26], [0.755, 0.08, 0.205, 0.26], [0.53, 0.37, 0.205, 0.26], [0.755, 0.37, 0.205, 0.26], [0.53, 0.66, 0.205, 0.26], [0.755, 0.66, 0.205, 0.26]], hasTitle: false },
      { id: 'm_9_hero_8grid',     name: '1 Besar + 8 Grid (9)', nameEn: '1 Hero + 8 Grid (9)',       cat: '7-12', slots: [[0.04, 0.08, 0.43, 0.84], [0.525, 0.08, 0.205, 0.19], [0.755, 0.08, 0.205, 0.19], [0.525, 0.295, 0.205, 0.19], [0.755, 0.295, 0.205, 0.19], [0.525, 0.51, 0.205, 0.19], [0.755, 0.51, 0.205, 0.19], [0.525, 0.725, 0.205, 0.19], [0.755, 0.725, 0.205, 0.19]], hasTitle: false },
      { id: 'm_9_grid_3x3_wide',  name: '9 Foto Grid 4+5 Lega', nameEn: '9 Airy 4+5 Grid',       cat: '7-12', slots: [[0.04, 0.08, 0.205, 0.40], [0.265, 0.08, 0.205, 0.40], [0.04, 0.52, 0.205, 0.40], [0.265, 0.52, 0.205, 0.40], [0.53, 0.08, 0.43, 0.26], [0.53, 0.37, 0.205, 0.26], [0.755, 0.37, 0.205, 0.26], [0.53, 0.66, 0.205, 0.26], [0.755, 0.66, 0.205, 0.26]], hasTitle: false },
      { id: 'm_10_mosaic',        name: '10 Foto Momen (5+5)',        nameEn: '10 Moments (5+5)',        cat: '7-12', slots: [[0.04, 0.08, 0.205, 0.40], [0.265, 0.08, 0.205, 0.40], [0.04, 0.52, 0.133, 0.40], [0.188, 0.52, 0.133, 0.40], [0.336, 0.52, 0.133, 0.40], [0.53, 0.08, 0.133, 0.40], [0.678, 0.08, 0.133, 0.40], [0.826, 0.08, 0.133, 0.40], [0.53, 0.52, 0.205, 0.40], [0.755, 0.52, 0.205, 0.40]], hasTitle: false },
      { id: 'm_10_hero2_8mini',   name: '2 Besar + 8 Galeri (10)',    nameEn: '2 Hero + 8 Gallery (10)',    cat: '7-12', slots: [[0.04, 0.08, 0.21, 0.40], [0.27, 0.08, 0.21, 0.40], [0.04, 0.52, 0.21, 0.40], [0.27, 0.52, 0.21, 0.40], [0.515, 0.08, 0.445, 0.27], [0.515, 0.37, 0.215, 0.27], [0.745, 0.37, 0.215, 0.27], [0.515, 0.66, 0.14, 0.26], [0.668, 0.66, 0.14, 0.26], [0.82, 0.66, 0.14, 0.26]], hasTitle: false },
      { id: 'm_12_story_grid',    name: '12 Foto Resepsi 4×3',        nameEn: '12 Reception Grid 4×3',        cat: '7-12', slots: [[0.04, 0.08, 0.215, 0.26], [0.275, 0.08, 0.215, 0.26], [0.51, 0.08, 0.215, 0.26], [0.745, 0.08, 0.215, 0.26], [0.04, 0.37, 0.215, 0.26], [0.275, 0.37, 0.215, 0.26], [0.51, 0.37, 0.215, 0.26], [0.745, 0.37, 0.215, 0.26], [0.04, 0.66, 0.215, 0.26], [0.275, 0.66, 0.215, 0.26], [0.51, 0.66, 0.215, 0.26], [0.745, 0.66, 0.215, 0.26]], hasTitle: false },
      // Non-Boxy Artistic Magazine Spreads (Overlap, Negative Space, Letterbox 2.39:1, Contact Strip)
      { id: 'm_overlap_inset_2',  name: 'Penuh Kiri + Inset Lipatan', nameEn: 'Full Left + Fold Inset', cat: '2', slots: [[0.00, 0.00, 0.56, 1.00], [0.43, 0.20, 0.38, 0.60]], hasTitle: false, overlapInset: true, isPanoramic: true },
      { id: 'm_overlap_gallery_3',name: '2 Editorial + 1 Inset',      nameEn: '2 Editorial + 1 Inset',  cat: '3-4', slots: [[0.04, 0.08, 0.42, 0.84], [0.54, 0.08, 0.42, 0.84], [0.36, 0.26, 0.28, 0.48]], hasTitle: false, overlapInset: true, isPanoramic: true },
      { id: 'm_breather_left_1',  name: 'Ruang Kosong 50% + Kanan',  nameEn: '50% Negative Space',     cat: '1', slots: [[0.58, 0.14, 0.34, 0.72]], hasTitle: true, titleLeft: true, hasQuote: true, breather: true },
      { id: 'm_breather_float_1', name: '1 Mengambang Ruang Lega',   nameEn: 'Floating Breather Frame',cat: '1', slots: [[0.28, 0.16, 0.44, 0.56]], hasTitle: true, footer3: true, breather: true, isPanoramic: true },
      { id: 'm_letterbox_239',    name: 'Sinematik 2.39:1 Bentang',  nameEn: '2.39:1 Cinema Spread',   cat: '1', slots: [[0.04, 0.29, 0.92, 0.42]], hasTitle: true, hasQuote: true, quoteBottom: true, letterbox: true, forceFrame: 'clean', isPanoramic: true },
      { id: 'm_letterbox_twin',   name: '2 Frame Sinematik 2.39:1',  nameEn: 'Twin 2.39:1 Cinema',     cat: '2', slots: [[0.04, 0.30, 0.44, 0.40], [0.52, 0.30, 0.44, 0.40]], hasTitle: false, letterbox: true, contactStrip: true, forceFrame: 'clean' },
      { id: 'm_contact_strip_4',  name: 'Contact Strip 4 Frame',     nameEn: '4-Frame Contact Strip',  cat: '3-4', slots: [[0.04, 0.26, 0.215, 0.46], [0.275, 0.26, 0.215, 0.46], [0.51, 0.26, 0.215, 0.46], [0.745, 0.26, 0.215, 0.46]], hasTitle: true, contactStrip: true, forceFrame: 'clean' },
      { id: 'm_contact_sheet_6',  name: 'Contact Sheet 6 Darkroom',  nameEn: '6-Frame Contact Sheet',  cat: '5-6', slots: [[0.04, 0.10, 0.205, 0.37], [0.265, 0.10, 0.205, 0.37], [0.04, 0.53, 0.43, 0.37], [0.53, 0.10, 0.43, 0.37], [0.53, 0.53, 0.205, 0.37], [0.755, 0.53, 0.205, 0.37]], hasTitle: false, contactStrip: true, forceFrame: 'clean' }
    ]
  };

  const SERIES_PRESETS = [
        {
              "id": "minimal_wide_print",
              "nameId": "Minimalis Margin Lebar",
              "nameEn": "Wide Margin Minimal",
              "descId": "Putih bersih, ruang bernapas lega & tipografi klasik",
              "descEn": "Clean white, generous breathing room & classic typography",
              "themeId": "minimal",
              "textureId": "solid",
              "fontId": "switzer_swiss",
              "carouselSeq": [
                    {
                          "tplId": "c_matte_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster",
                          "filter": "bw"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_diag_duo_clean",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_cols_3_clean",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "matte",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "plaster_gallery",
              "nameId": "Galeri Plaster Halus",
              "nameEn": "Plaster Art Gallery",
              "descId": "Tekstur dinding plaster putih, garis tipis & bersih",
              "descEn": "White plaster wall texture, hairline rules & clean gallery",
              "themeId": "minimal",
              "textureId": "img:paper-plaster",
              "fontId": "eternalo_bd",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_edge_full",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton",
                          "filter": "bw"
                    },
                    {
                          "tplId": "c_bleed_trio",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_asym_float_1",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_wide_band_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_center_duo_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "cotton_watercolor",
              "nameId": "Kertas Kapas Watercolor",
              "nameEn": "Cotton Watercolor",
              "descId": "Kertas kapas bertekstur lembut, bingkai matte",
              "descEn": "Soft textured cotton paper, matte frames & botanical accent",
              "themeId": "ivory",
              "textureId": "img:paper-cotton",
              "fontId": "playfair_reg",
              "carouselSeq": [
                    {
                          "tplId": "c_story_split",
                          "frameId": "matte",
                          "stickerId": "png:floral-babybreath",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_arch_hero",
                          "frameId": "arch",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "torn",
                          "stickerId": "png:floral-blossom",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_hero_inset_3",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "matte",
                          "stickerId": "png:botanical-note-snow",
                          "textureId": "img:paper-cotton",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "torn",
                          "stickerId": "png:floral-peony",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "torn",
                          "stickerId": "png:floral-babybreath",
                          "textureId": "img:paper-cotton"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_center_duo_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_panoramic_quote",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_3_mosaic_gap",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_hero1_grid6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "royal_baroque_gold",
              "nameId": "Royal Baroque Emas",
              "nameEn": "Royal Baroque Gold",
              "descId": "Maroon velvet, bingkai ukiran emas & segel lilin",
              "descEn": "Maroon velvet, carved gold oval frames & wax seal",
              "themeId": "velvet",
              "textureId": "velvet",
              "fontId": "boska_switzer",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_gold",
                          "stickerId": "png:corner-gold-classic",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_hero_1",
                          "frameId": "double_rule",
                          "stickerId": "monogram_crest",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "split_horizon"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "velvet",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "double_rule",
                          "stickerId": "editorial_rule",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "oval_gold",
                          "stickerId": "monogram_crest",
                          "textureId": "velvet"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_9_hero_8grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "baroque_silver_navy",
              "nameId": "Baroque Perak & Navy",
              "nameEn": "Silver Baroque Navy",
              "descId": "Korduroi midnight navy, bingkai perak & monogram",
              "descEn": "Midnight navy corduroy, silver oval frames & monogram crest",
              "themeId": "navy",
              "textureId": "img:corduroy-navy",
              "fontId": "cinzel_apfel",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_silver",
                          "stickerId": "png:corner-navy-gold",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_letterbox_239",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:corduroy-navy",
                          "filter": "bw"
                    },
                    {
                          "tplId": "c_filmstrip_3",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "oval_silver",
                          "stickerId": "editorial_rule",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_asym_inset_3",
                          "frameId": "clean",
                          "stickerId": "date_badge",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_cinema_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "clean",
                          "stickerId": "monogram_crest",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_grid_8_clean",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "img:corduroy-navy"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_hstrip_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_left1_stack3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_letterbox_twin",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_12_story_grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "baroque_rosegold",
              "nameId": "Baroque Rose Gold",
              "nameEn": "Rose Gold Baroque",
              "descId": "Champagne lembut, mahkota rose gold & peony",
              "descEn": "Soft champagne, rose gold crown frame & blush peony",
              "themeId": "champagne",
              "textureId": "img:paper-cream",
              "fontId": "signature",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_rosegold",
                          "stickerId": "png:floral-blush",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "oval_champagne",
                          "stickerId": "png:floral-peony",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "polaroid",
                          "stickerId": "png:env-ivory",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_overlap_duo_top",
                          "frameId": "oval_champagne",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "oval_rosegold",
                          "stickerId": "png:floral-blush",
                          "textureId": "img:paper-cotton",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_hero_inset_3",
                          "frameId": "oval_champagne",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "oval_champagne",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "oval_champagne",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_mosaic_5",
                          "frameId": "oval_champagne",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "oval_rosegold",
                          "stickerId": "png:floral-peony",
                          "textureId": "img:paper-cream"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_cinema_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_5_center_flank4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_overlap_gallery_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_10_mosaic",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "baroque_ivory_crest",
              "nameId": "Baroque Gading Klasik",
              "nameEn": "Ivory Carved Baroque",
              "descId": "Krem gading, bingkai ukiran ivory & surat segel",
              "descEn": "Ivory cream linen, carved ivory frame & sealed envelope",
              "themeId": "ivory",
              "textureId": "img:linen-beige",
              "fontId": "tanpearl_bd",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "oval_ivory",
                          "stickerId": "png:wax-ivory-blossom",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_crest",
                          "stickerId": "monogram_crest",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "double_rule",
                          "stickerId": "png:wax-seal-sage",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "oval_ivory",
                          "stickerId": "png:floral-magnolia",
                          "textureId": "img:linen-beige",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_wide_top_bot",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "double_rule",
                          "stickerId": "png:paper-white",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "oval_ivory",
                          "stickerId": "editorial_rule",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_top1_3bot",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "double_rule",
                          "stickerId": "png:env-ivory",
                          "textureId": "img:linen-beige"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_3_left2_right1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_5_hero_4strip",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_grid_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_cols_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_center_flank6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "dusty_blue_corduroy",
              "nameId": "Korduroi Dusty Blue",
              "nameEn": "Dusty Blue Corduroy",
              "descId": "Korduroi biru lembut, bunga sudut & sudut siku",
              "descEn": "Soft blue corduroy, corner brackets & hydrangea florals",
              "themeId": "dusty_blue",
              "textureId": "img:corduroy-blue",
              "fontId": "bentley_bd",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_floral_blue",
                          "stickerId": "png:floral-blue",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "corner_brackets",
                          "stickerId": "png:floral-corner-blue",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "corner_brackets",
                          "stickerId": "none",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_bleed_split_v",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "corner_brackets",
                          "stickerId": "png:floral-blue",
                          "textureId": "img:corduroy-blue",
                          "filter": "fade"
                    },
                    {
                          "tplId": "c_cols_3_clean",
                          "frameId": "corner_brackets",
                          "stickerId": "none",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "oval_floral_blue",
                          "stickerId": "editorial_rule",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_hero1_3strip",
                          "frameId": "corner_brackets",
                          "stickerId": "none",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "corner_brackets",
                          "stickerId": "none",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "clean",
                          "stickerId": "png:floral-corner-blue",
                          "textureId": "img:corduroy-blue"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_duo_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_scrapbook_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_3x2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_10_hero2_8mini",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "sage_corduroy_bot",
              "nameId": "Korduroi Sage Botanical",
              "nameEn": "Sage Corduroy Botanical",
              "descId": "Korduroi hijau sage, amplop lilin & bunga putih",
              "descEn": "Sage green corduroy, wax envelope & white florals",
              "themeId": "sage",
              "textureId": "img:corduroy-green",
              "fontId": "migra_general",
              "carouselSeq": [
                    {
                          "tplId": "c_story_split",
                          "frameId": "corner_brackets",
                          "stickerId": "png:wax-emerald-gold",
                          "textureId": "img:corduroy-green"
                    },
                    {
                          "tplId": "c_arch_hero",
                          "frameId": "arch",
                          "stickerId": "png:wax-seal-sage",
                          "textureId": "img:corduroy-green"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "clean",
                          "stickerId": "png:pack-sage-1",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "clean",
                          "stickerId": "png:pack-sage-2",
                          "textureId": "img:corduroy-green"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "clean",
                          "stickerId": "png:tag-olive-twine",
                          "textureId": "img:corduroy-green",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "corner_brackets",
                          "stickerId": "png:pack-sage-3",
                          "textureId": "img:corduroy-green"
                    },
                    {
                          "tplId": "c_hero1_5grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:corduroy-green"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "clean",
                          "stickerId": "png:env-sage",
                          "textureId": "img:corduroy-green"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "clean",
                          "stickerId": "png:wax-seal-sage",
                          "textureId": "img:corduroy-green"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_3_top1_bot2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_8_asym_mix",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "espresso_corduroy",
              "nameId": "Korduroi Espresso Hangat",
              "nameEn": "Espresso Corduroy",
              "descId": "Korduroi cokelat tua, garis ganda emas & wax seal",
              "descEn": "Dark espresso corduroy, gold double rules & wax seal",
              "themeId": "espresso",
              "textureId": "img:corduroy-espresso",
              "fontId": "luxury",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_bronze",
                          "stickerId": "png:kraft-parcel",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_filmstrip_3",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "oval_bronze",
                          "stickerId": "none",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "oval_bronze",
                          "stickerId": "png:env-kraft",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "double_rule",
                          "stickerId": "editorial_rule",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_cinema_4",
                          "frameId": "oval_bronze",
                          "stickerId": "none",
                          "textureId": "img:corduroy-espresso",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "oval_bronze",
                          "stickerId": "none",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "img:corduroy-espresso"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_top_bottom_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_left1_stack3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_flank6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "linen_natural_boho",
              "nameId": "Linen Natural & Lavender",
              "nameEn": "Natural Linen Boho",
              "descId": "Kain linen krem alami, kertas sobek & lavender",
              "descEn": "Natural cream linen, torn paper & dried lavender",
              "themeId": "champagne",
              "textureId": "img:linen-beige",
              "fontId": "senja",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "torn",
                          "stickerId": "png:floral-lavender",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "polaroid_wide",
                          "stickerId": "png:floral-dried",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "torn",
                          "stickerId": "washi_tape",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "round_scrapbook",
                          "stickerId": "png:paper-aged",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "polaroid_wide",
                          "stickerId": "png:floral-lavender",
                          "textureId": "img:paper-cream",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_hero_inset_3",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "polaroid_wide",
                          "stickerId": "png:botanical-weave",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_mosaic_5",
                          "frameId": "polaroid_wide",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "torn",
                          "stickerId": "png:floral-dried",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "polaroid_wide",
                          "stickerId": "washi_tape",
                          "textureId": "img:linen-beige"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_center_square_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_overlap_inset_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_9_grid_3x3_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "ivory_peony_romance",
              "nameId": "Ivory Peony Romance",
              "nameEn": "Ivory Peony Romance",
              "descId": "Kertas krem handmade, peony cat air & tanda tangan",
              "descEn": "Handmade cream paper, watercolor peony & signature script",
              "themeId": "ivory",
              "textureId": "img:paper-cream",
              "fontId": "auth_signature",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_floral_cream",
                          "stickerId": "png:floral-peony",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_arch_hero",
                          "frameId": "arch",
                          "stickerId": "png:env-ivory",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "oval_floral_cream",
                          "stickerId": "png:floral-blush",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "hairline",
                          "stickerId": "png:floral-peony",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "arch",
                          "stickerId": "png:quote-everything",
                          "textureId": "img:paper-cream",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "arch",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "arch",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "arch",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "arch",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "oval_floral_cream",
                          "stickerId": "png:floral-peony",
                          "textureId": "img:paper-cream"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_3_left2_right1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_cols_5",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_12_story_grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "hydrangea_garden",
              "nameId": "Taman Hydrangea Biru",
              "nameEn": "Blue Hydrangea Garden",
              "descId": "Biru lembut, buket hydrangea & bingkai garis ganda",
              "descEn": "Soft blue wash, hydrangea bouquet & double-rule frames",
              "themeId": "dusty_blue",
              "textureId": "duotone_wash",
              "fontId": "alex_brush",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "double_rule",
                          "stickerId": "png:floral-corner-blue",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "hairline",
                          "stickerId": "png:floral-blue",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "double_rule",
                          "stickerId": "png:floral-corner-blue",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "hairline",
                          "stickerId": "png:floral-blue",
                          "textureId": "duotone_wash",
                          "filter": "fade"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "double_rule",
                          "stickerId": "editorial_rule",
                          "textureId": "img:corduroy-blue"
                    },
                    {
                          "tplId": "c_top1_3bot",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "hairline",
                          "stickerId": "png:floral-corner-blue",
                          "textureId": "duotone_wash"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_duo_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_top_bottom_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "magnolia_minimal",
              "nameId": "Magnolia Editorial",
              "nameEn": "Magnolia Minimalist",
              "descId": "Galeri putih bersih dengan aksen magnolia lembut",
              "descEn": "Clean white plaster gallery with soft magnolia accents",
              "themeId": "minimal",
              "textureId": "img:paper-plaster",
              "fontId": "playfair_senja",
              "carouselSeq": [
                    {
                          "tplId": "c_story_split",
                          "frameId": "hairline",
                          "stickerId": "png:floral-magnolia",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "hairline",
                          "stickerId": "png:floral-blossom",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "matte",
                          "stickerId": "png:floral-magnolia",
                          "textureId": "solid",
                          "filter": "fade"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_diag_duo_clean",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_cols_3_clean",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "matte",
                          "stickerId": "png:floral-magnolia",
                          "textureId": "img:paper-plaster"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_3_top1_bot2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_overlap_inset_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_3_mosaic_gap",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-plaster"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "cerita_senja_warm",
              "nameId": "Cerita Senja Hangat",
              "nameEn": "Warm Sunset Story",
              "descId": "Terracotta hangat, tipografi Cerita Senja & kraft",
              "descEn": "Warm terracotta, Cerita Senja script & kraft envelope",
              "themeId": "terracotta",
              "textureId": "img:paper-cream",
              "fontId": "senja",
              "carouselSeq": [
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "polaroid_wide",
                          "stickerId": "png:env-kraft",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "torn",
                          "stickerId": "png:kraft-parcel",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "clean",
                          "stickerId": "png:stamp-wildflower",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-cream",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "torn",
                          "stickerId": "png:env-kraft",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "polaroid_wide",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_mosaic_5",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "clean",
                          "stickerId": "png:kraft-parcel",
                          "textureId": "img:paper-cream"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "washi_torn_journal",
              "nameId": "Jurnal Washi & Kertas Sobek",
              "nameEn": "Washi & Torn Journal",
              "descId": "Kolase scrapbook kertas sobek & washi tape merah",
              "descEn": "Scrapbook torn paper collage & red washi tape",
              "themeId": "ivory",
              "textureId": "img:paper-cotton",
              "fontId": "april_june",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "round_scrapbook",
                          "stickerId": "png:washi-red",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "torn",
                          "stickerId": "png:paper-aged",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "stamp",
                          "stickerId": "png:stamps-cluster",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "torn",
                          "stickerId": "png:washi-red",
                          "textureId": "img:paper-cotton",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "torn",
                          "stickerId": "png:pack-vintage-2",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_hero_inset_3",
                          "frameId": "round_scrapbook",
                          "stickerId": "png:stamp-red",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "torn",
                          "stickerId": "png:paper-post",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_mosaic_5",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "torn",
                          "stickerId": "png:washi-red",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "stamp",
                          "stickerId": "png:pack-vintage-1",
                          "textureId": "img:paper-cotton"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_5_center_flank4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_overlap_gallery_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_5_center_flank4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_10_mosaic",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "postcard_wax_vintage",
              "nameId": "Kartu Pos & Segel Antik",
              "nameEn": "Vintage Postcard Seal",
              "descId": "Kertas antik, amplop segel merah & perangko pos",
              "descEn": "Antique cream paper, red wax envelope & vintage stamps",
              "themeId": "espresso",
              "textureId": "img:paper-cream",
              "fontId": "thesignature",
              "carouselSeq": [
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "stamp",
                          "stickerId": "png:env-redwax",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "torn",
                          "stickerId": "png:postmark-circle",
                          "textureId": "img:paper-cream",
                          "filter": "sepia"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "stamp",
                          "stickerId": "png:stamp-rose",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "double_rule",
                          "stickerId": "png:paper-post",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_filmstrip_3",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "sepia"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "torn",
                          "stickerId": "png:stamp-red",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "stamp",
                          "stickerId": "png:env-redwax",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "stamp",
                          "stickerId": "png:postmark-circle",
                          "textureId": "img:paper-cream"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_3_left2_right1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_6_cols_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_7_top1_bot6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_12_story_grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "polaroid_memory",
              "nameId": "Memori Polaroid Klasik",
              "nameEn": "Classic Polaroid Story",
              "descId": "Susunan polaroid miring dengan kliping kutipan",
              "descEn": "Tilted polaroid arrangements with quote clippings",
              "themeId": "slate",
              "textureId": "grain",
              "fontId": "aboutheart",
              "carouselSeq": [
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "polaroid",
                          "stickerId": "png:quote-everything",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "polaroid_wide",
                          "stickerId": "washi_tape",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "polaroid",
                          "stickerId": "png:quote-loveable",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "polaroid_wide",
                          "stickerId": "date_badge",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "polaroid",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "polaroid_wide",
                          "stickerId": "png:quote-everything",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_hero_inset_3",
                          "frameId": "polaroid",
                          "stickerId": "washi_tape",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_mosaic_5",
                          "frameId": "rounded",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "polaroid",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "polaroid_wide",
                          "stickerId": "date_badge",
                          "textureId": "grain"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_duo_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_overlap_inset_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "antique_love_letter",
              "nameId": "Surat Cinta Antik",
              "nameEn": "Antique Love Letter",
              "descId": "Kartu pos hati pink, kertas sobek & kaligrafi",
              "descEn": "Pink heart postcard, torn paper & romantic calligraphy",
              "themeId": "champagne",
              "textureId": "img:linen-beige",
              "fontId": "corm_brittany",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "stamp",
                          "stickerId": "png:stamp-love",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "torn",
                          "stickerId": "png:heart-var-1",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "oval_rosegold",
                          "stickerId": "png:env-ivory",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "torn",
                          "stickerId": "png:heart-var-2",
                          "textureId": "img:paper-cotton",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_arch_hero",
                          "frameId": "torn",
                          "stickerId": "png:floral-blush",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "stamp",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "torn",
                          "stickerId": "png:heart-var-3",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_top1_3bot",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "stamp",
                          "stickerId": "png:stamp-love",
                          "textureId": "img:linen-beige"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_hero1_grid4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_overlap_gallery_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_3_left2_right1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_9_hero_8grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "bold_magazine_cover",
              "nameId": "Sampul Majalah Modern",
              "nameEn": "Modern Magazine Cover",
              "descId": "Judul besar Bebas Neue, garis tipis & foto penuh",
              "descEn": "Bold Bebas Neue masthead, hairline rules & full-bleed photos",
              "themeId": "newsprint",
              "textureId": "grain",
              "fontId": "cabinet_clash",
              "carouselSeq": [
                    {
                          "tplId": "c_magazine_cover",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_edge_full",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_bleed_split_v",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_bleed_split_h",
                          "frameId": "hairline",
                          "stickerId": "date_badge",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_letterbox_239",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_bleed_trio",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_edge_pip",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_bleed_grid_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "c_bleed_grid_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_4_left1_stack3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_7_top1_bot6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_10_hero2_8mini",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "noir_high_contrast",
              "nameId": "Noir Hitam-Putih Tajam",
              "nameEn": "High-Contrast Noir",
              "descId": "Gelap obsidian, roll film 35mm & B&W kontras tinggi",
              "descEn": "Deep obsidian, 35mm film strips & high-contrast B&W",
              "themeId": "dark",
              "textureId": "solid",
              "fontId": "murmure_apfel",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "film35",
                          "stickerId": "png:wax-black-blank",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_letterbox_239",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "matte_dark",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_letterbox_duo",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "c_contact_strip_3",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_cinema_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_asym_inset_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_grid_8_clean",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_breather_float_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_letterbox_twin",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_contact_sheet_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_12_story_grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "typewriter_zine_log",
              "nameId": "Zine Mesin Tik Klasik",
              "nameEn": "Typewriter Editorial Zine",
              "descId": "Kertas koran, font mesin tik & cap pos bulat",
              "descEn": "Newsprint zine, typewriter font & vintage circle postmark",
              "themeId": "newsprint",
              "textureId": "img:paper-cotton",
              "fontId": "typewriter_zine",
              "carouselSeq": [
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "border",
                          "stickerId": "png:postmark-circle",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_magazine_cover",
                          "frameId": "hairline",
                          "stickerId": "date_badge",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_contact_strip_3",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "bw"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "hairline",
                          "stickerId": "png:paper-post",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "border",
                          "stickerId": "png:postmark-circle",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "hairline",
                          "stickerId": "png:stamp-wildflower",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_cinema_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "clean",
                          "stickerId": "date_badge",
                          "textureId": "img:paper-cotton"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_3_left2_right1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_letterbox_239",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_8_asym_mix",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "akad_heritage_gold",
              "nameId": "Akad & Ngunduh Heritage",
              "nameEn": "Heritage Ceremony",
              "descId": "Velvet maroon, mahkota emas, font Cinzel & footer 3-kolom",
              "descEn": "Maroon velvet, gold crest, Cinzel serif & 3-column footer",
              "themeId": "velvet",
              "textureId": "velvet",
              "fontId": "cinzel_sig",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_hero_1",
                          "frameId": "oval_gold",
                          "stickerId": "monogram_crest",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "split_horizon"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "oval_crest",
                          "stickerId": "editorial_rule",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "velvet",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "oval_gold",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "oval_gold",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "oval_gold",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "oval_gold",
                          "stickerId": "monogram_crest",
                          "textureId": "velvet"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_duo_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_9_grid_3x3_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "sage_botanical",
              "nameId": "Sage Botanical & Baroque",
              "nameEn": "Sage Botanical",
              "descId": "Hijau sage, bingkai oval perunggu, amplop lilin & bunga lembut",
              "descEn": "Sage green, bronze oval frame, wax envelope & soft florals",
              "themeId": "sage",
              "textureId": "linen",
              "fontId": "seasons_space",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_bronze",
                          "stickerId": "png:env-sage",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_hero_1",
                          "frameId": "double_rule",
                          "stickerId": "png:floral-blush",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "torn",
                          "stickerId": "png:floral-babybreath",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_arch_hero",
                          "frameId": "double_rule",
                          "stickerId": "png:wax-seal-sage",
                          "textureId": "img:corduroy-green"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "oval_bronze",
                          "stickerId": "png:pack-sage-4",
                          "textureId": "linen",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "double_rule",
                          "stickerId": "png:pack-sage-5",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "double_rule",
                          "stickerId": "png:tag-olive-twine",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "oval_bronze",
                          "stickerId": "png:env-sage",
                          "textureId": "linen"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_3_top1_bot2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_10_mosaic",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "champagne_signature",
              "nameId": "Champagne Signature",
              "nameEn": "Champagne Signature",
              "descId": "Champagne hangat, tanda tangan kaligrafi & amplop ivory",
              "descEn": "Warm champagne, signature calligraphy & ivory envelope",
              "themeId": "champagne",
              "textureId": "grain",
              "fontId": "signature",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_gold",
                          "stickerId": "png:env-ivory",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "matte",
                          "stickerId": "png:floral-magnolia",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "torn",
                          "stickerId": "png:quote-everything",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "matte",
                          "stickerId": "png:floral-peony",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "matte",
                          "stickerId": "editorial_rule",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "oval_gold",
                          "stickerId": "png:env-ivory",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "matte",
                          "stickerId": "editorial_rule",
                          "textureId": "grain"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_2_top_bottom_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_flank6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "clean_gallery_print",
              "nameId": "Galeri Putih Cetak (Clean)",
              "nameEn": "Clean Print Gallery",
              "descId": "Putih bersih tanpa ornamen, margin lega & variasi grid cetak 1–12 foto",
              "descEn": "Clean white print spread, zero ornaments, 1–12 photo grids",
              "themeId": "minimal",
              "textureId": "solid",
              "fontId": "soligant_space",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_diag_duo_clean",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "c_cols_3_clean",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_9_clean",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_3x2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_12_story_grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "velvet_editorial",
              "nameId": "Velvet Editorial",
              "nameEn": "Velvet Editorial",
              "descId": "Maroon velvet mewah, perangko klasik, kolase berlapis & grid editorial",
              "descEn": "Rich velvet maroon, stamp frames, layered overlap & editorial grids",
              "themeId": "velvet",
              "textureId": "velvet",
              "fontId": "editorial",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "stamp",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_hero_1",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "double_rule",
                          "stickerId": "floral_corner",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_bleed_top1_bot2",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "velvet",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_hero1_3strip",
                          "frameId": "double_rule",
                          "stickerId": "editorial_rule",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "double_rule",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "stamp",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_heritage_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_3_top1_bot2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "velvet"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "midnight_classic",
              "nameId": "Midnight Classic",
              "nameEn": "Midnight Classic",
              "descId": "Navy bertekstur, oval monogram, strip 3 vertikal & galeri malam elegan",
              "descEn": "Textured navy, classic monogram oval, 3-strip & evening gallery",
              "themeId": "navy",
              "textureId": "grain",
              "fontId": "robinson_space",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_silver",
                          "stickerId": "monogram_crest",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_edge_full",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_vstrip_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "clean",
                          "stickerId": "wax_seal",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_cols_3_clean",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "hairline",
                          "stickerId": "monogram_crest",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "img:corduroy-navy"
                    },
                    {
                          "tplId": "c_bleed_grid_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "clean",
                          "stickerId": "monogram_crest",
                          "textureId": "img:corduroy-navy"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_duo_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_5_center_flank4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_12_story_grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "swarna_heritage",
              "nameId": "Swarna Heritage",
              "nameEn": "Swarna Heritage",
              "descId": "Espresso hangat, bingkai oval perunggu, surat klasik & lookbook warisan",
              "descEn": "Warm espresso, bronze oval frames, wax seal & heritage lookbook",
              "themeId": "espresso",
              "textureId": "grain",
              "fontId": "luxury",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "oval_bronze",
                          "stickerId": "floral_corner",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_asym_2_tall",
                          "frameId": "double_rule",
                          "stickerId": "wax_seal",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_overlap_2",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "matte",
                          "stickerId": "png:pack-vintage-1",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_hero_inset_3",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "matte",
                          "stickerId": "wax_seal",
                          "textureId": "img:corduroy-espresso"
                    },
                    {
                          "tplId": "c_arch_hero",
                          "frameId": "matte",
                          "stickerId": "floral_corner",
                          "textureId": "grain"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_contact_strip_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_filmstrip_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_9_hero_8grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "terracotta_boho",
              "nameId": "Terracotta Scrapbook",
              "nameEn": "Terracotta Scrapbook",
              "descId": "Terracotta hangat, washi tape, polaroid miring & kolase scrapbook",
              "descEn": "Warm terracotta, washi tape, torn paper & bohemian scrapbook",
              "themeId": "terracotta",
              "textureId": "linen",
              "fontId": "makcasa_space",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "torn",
                          "stickerId": "washi_tape",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_polaroid_2",
                          "frameId": "polaroid",
                          "stickerId": "png:washi-red",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_scrapbook_3",
                          "frameId": "polaroid_wide",
                          "stickerId": "png:floral-dried",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "polaroid",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "polaroid",
                          "stickerId": "washi_tape",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "torn",
                          "stickerId": "png:kraft-parcel",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_mosaic_5",
                          "frameId": "polaroid",
                          "stickerId": "none",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_asym_inset_3",
                          "frameId": "polaroid",
                          "stickerId": "png:floral-dried",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "polaroid",
                          "stickerId": "washi_tape",
                          "textureId": "linen"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "torn",
                          "stickerId": "washi_tape",
                          "textureId": "linen"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_overlap_inset_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_3_mosaic_gap",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_breather_float_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_flank6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "dusty_romance",
              "nameId": "Dusty Blue Romance",
              "nameEn": "Dusty Blue Romance",
              "descId": "Biru lembut, kubah arch, floral biru & narasi romantis berbingkai",
              "descEn": "Soft dusty blue, arch frames, blue florals & romantic narrative",
              "themeId": "dusty_blue",
              "textureId": "duotone_wash",
              "fontId": "classic",
              "carouselSeq": [
                    {
                          "tplId": "c_arch_hero",
                          "frameId": "arch",
                          "stickerId": "png:floral-corner-blue",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "double_rule",
                          "stickerId": "monogram_crest",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "hairline",
                          "stickerId": "png:floral-blue",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "duotone_wash",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_overlap_duo_top",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "hairline",
                          "stickerId": "monogram_crest",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "duotone_wash",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "duotone_wash"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "arch",
                          "stickerId": "png:floral-corner-blue",
                          "textureId": "duotone_wash"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "wedding"
        },
        {
              "id": "ivory_minimal",
              "nameId": "Ivory Minimalist",
              "nameEn": "Ivory Minimalist",
              "descId": "Krem gading bersih, kertas sobek, cap hati & galeri napas lega",
              "descEn": "Clean ivory cream, torn paper, heart stamp & airy gallery",
              "themeId": "ivory",
              "textureId": "grain",
              "fontId": "romantic",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "arch",
                          "stickerId": "stamp_heart",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_hero_1",
                          "frameId": "torn",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "hairline",
                          "stickerId": "png:floral-babybreath",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "hairline",
                          "stickerId": "floral_corner",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_cols_3_clean",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-cream",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "hairline",
                          "stickerId": "stamp_heart",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "hairline",
                          "stickerId": "png:quote-loveable",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_bleed_trio",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_top_bleed_quote",
                          "frameId": "arch",
                          "stickerId": "floral_corner",
                          "textureId": "img:paper-cream"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_3_left2_right1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_breather_float_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "zine_newsprint",
              "nameId": "Editorial Zine / Koran",
              "nameEn": "Editorial Zine",
              "descId": "Kertas zine koran, masthead majalah, roll film 35mm & cap tanggal",
              "descEn": "Newsprint zine, magazine masthead, 35mm film & date stamps",
              "themeId": "newsprint",
              "textureId": "grain",
              "fontId": "redaction35_switzer",
              "carouselSeq": [
                    {
                          "tplId": "c_magazine_cover",
                          "frameId": "border",
                          "stickerId": "png:tape-gray-paper",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_edge_pip",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_filmstrip_3",
                          "frameId": "clean",
                          "stickerId": "date_badge",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "clean",
                          "stickerId": "png:postmark-circle",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_contact_strip_3",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "clean",
                          "stickerId": "date_badge",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_bleed_grid_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_8_clean",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "border",
                          "stickerId": "date_badge",
                          "textureId": "grain"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_split_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_5",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_hero1_grid6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_12",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "cinema_mono",
              "nameId": "Cinema Monochrome",
              "nameEn": "Cinema Monochrome",
              "descId": "Gelap sinematik, roll film 35mm, letterbox & monokrom kontras tinggi",
              "descEn": "Cinematic dark, 35mm film, letterbox & high-contrast noir",
              "themeId": "dark",
              "textureId": "solid",
              "fontId": "redaction_apfel",
              "carouselSeq": [
                    {
                          "tplId": "c_full_1",
                          "frameId": "clean",
                          "stickerId": "png:film-reel-mono",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_filmstrip_3",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_letterbox_239",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_overlap_duo_top",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_letterbox_duo",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_cinema_4",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_contact_strip_3",
                          "frameId": "clean",
                          "stickerId": "date_badge",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_asym_inset_3",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_grid_8_clean",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "film35",
                          "stickerId": "editorial_rule",
                          "textureId": "solid",
                          "filter": "noir"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_letterbox_239",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_contact_strip_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_filmstrip_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_9_hero_8grid",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_wide_band_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "kinfolk_alabaster",
              "nameId": "Kinfolk Warm Alabaster",
              "nameEn": "Kinfolk Warm Alabaster",
              "descId": "Kertas kapas alabaster, ruang napas editorial & ritme galeri tenang",
              "descEn": "Alabaster cotton paper, airy whitespace & calm gallery rhythm",
              "themeId": "kinfolk",
              "textureId": "img:paper-cotton",
              "fontId": "editorial_new",
              "carouselSeq": [
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "hairline",
                          "stickerId": "png:tape-frosted-clear",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_split_2v",
                          "frameId": "matte",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_4",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "matte",
                          "stickerId": "editorial_rule",
                          "textureId": "img:paper-cotton"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_overlap_inset_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_float_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_3_mosaic_gap",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_flank6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cotton"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "vogue_noir_editorial",
              "nameId": "Vogue High-Contrast Noir",
              "nameEn": "Vogue High-Contrast Noir",
              "descId": "Hitam pekat editorial, letterbox 2.39:1, kontras tajam & tipografi bold",
              "descEn": "Deep editorial noir, 2.39:1 letterbox & high-fashion typography",
              "themeId": "vogue_noir",
              "textureId": "solid",
              "fontId": "boska_switzer",
              "carouselSeq": [
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "png:wax-black-blank",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_letterbox_239",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_asym_inset_3",
                          "frameId": "matte_dark",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_overlap_duo_top",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_letterbox_duo",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_cinema_4",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_bleed_top1_bot2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_hero1_5grid",
                          "frameId": "matte_dark",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_grid_9_clean",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "solid",
                          "filter": "noir"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_2_top_bottom_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_letterbox_twin",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_overlap_gallery_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_4_left1_stack3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_contact_sheet_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_8_asym_mix",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "noir"
                    },
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "tuscan_olive_archive",
              "nameId": "Tuscan Clay & Olive",
              "nameEn": "Tuscan Clay & Olive",
              "descId": "Linen Mediterania, zaitun hangat, cap pos & komposisi berlapis",
              "descEn": "Warm Tuscan linen, olive accents, postmarks & layered spreads",
              "themeId": "tuscan",
              "textureId": "img:linen-beige",
              "fontId": "recoleta_space",
              "carouselSeq": [
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "clean",
                          "stickerId": "png:tag-olive-twine",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_overlap_duo_top",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "grain"
                    },
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "border",
                          "stickerId": "png:wax-seal-sage",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "hairline",
                          "stickerId": "date_badge",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "hairline",
                          "stickerId": "washi_tape",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "hairline",
                          "stickerId": "png:tag-olive-twine",
                          "textureId": "img:linen-beige"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_heritage_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_2_vert_horiz",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_3_left2_right1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_breather_float_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_4_hero_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_5_top2_bot3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_grid_8",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:linen-beige"
                    }
              ],
              "eventCat": "editorial"
        },
        {
              "id": "kodachrome_cinema",
              "nameId": "Cinematic Kodachrome",
              "nameEn": "Cinematic Kodachrome",
              "descId": "Contact strip analog, frame sinema 2.39:1 & grain film hangat",
              "descEn": "Analog contact strips, 2.39:1 cinema frames & warm film grain",
              "themeId": "kodachrome",
              "textureId": "grain",
              "fontId": "clash_satoshi",
              "carouselSeq": [
                    {
                          "tplId": "c_letterbox_239",
                          "frameId": "clean",
                          "stickerId": "png:film-strip-vintage",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_contact_strip_3",
                          "frameId": "film35",
                          "stickerId": "date_badge",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_letterbox_duo",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_overlap_duo_top",
                          "frameId": "film35",
                          "stickerId": "editorial_rule",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_bleed_split_v",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_cinema_4",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_hero1_3strip",
                          "frameId": "film35",
                          "stickerId": "date_badge",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_asym_inset_3",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_8_clean",
                          "frameId": "film35",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "grain",
                          "filter": "warm"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_chapter_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "warm"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "warm"
                    },
                    {
                          "tplId": "m_letterbox_twin",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_flank_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "warm"
                    },
                    {
                          "tplId": "m_contact_strip_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "warm"
                    },
                    {
                          "tplId": "m_5_hero_4strip",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_filmstrip_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "warm"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "warm"
                    },
                    {
                          "tplId": "m_7_top1_bot6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "bw"
                    },
                    {
                          "tplId": "m_10_hero2_8mini",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "filter": "warm"
                    }
              ],
              "eventCat": "event"
        },
        {
              "id": "botanical_press",
              "nameId": "Botanical Archive",
              "nameEn": "Botanical Archive",
              "descId": "Kertas krem botani, segel lilin sage, bunga kering & arsip serif",
              "descEn": "Botanical cream paper, sage wax seal, dried florals & serif archive",
              "themeId": "botanical",
              "textureId": "img:paper-cream",
              "fontId": "zodiak_satoshi",
              "carouselSeq": [
                    {
                          "tplId": "c_breather_portrait",
                          "frameId": "hairline",
                          "stickerId": "png:wax-cream-gold",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_overlap_inset_1",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_breather_landscape",
                          "frameId": "oval_ivory",
                          "stickerId": "png:floral-babybreath",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_story_split",
                          "frameId": "border",
                          "stickerId": "png:pack-sage-1",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_split_2h",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_trio_3",
                          "frameId": "border",
                          "stickerId": "png:botanical-weave",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "border",
                          "stickerId": "png:floral-babybreath",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_asym_3_air",
                          "frameId": "border",
                          "stickerId": "none",
                          "textureId": "grain",
                          "filter": "warm"
                    },
                    {
                          "tplId": "c_grid_6",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "hairline",
                          "stickerId": "png:wax-seal-sage",
                          "textureId": "img:paper-cream"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_portrait_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_2_offset_diag",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_center_square_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_asym_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_6_cols_6",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_9_grid_3x3_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "img:paper-cream"
                    }
              ],
              "eventCat": "graduation"
        },
        {
              "id": "batik_stamp_heritage",
              "nameId": "Batik Stamp Heritage",
              "nameEn": "Batik Stamp Heritage",
              "descId": "Maroon gelap klasik, bingkai prangko atas-bawah & nuansa akad",
              "descEn": "Deep maroon heritage, stacked stamp frames & ceremony warmth",
              "eventCat": "wedding",
              "themeId": "velvet",
              "textureId": "velvet",
              "fontId": "boska_switzer",
              "carouselSeq": [
                    {
                          "tplId": "c_cover_stamp",
                          "frameId": "stamp",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_stamp_pair_2",
                          "frameId": "stamp",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_stamp_pair_2",
                          "frameId": "stamp",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_book_card_2",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "velvet",
                          "filter": "bw"
                    },
                    {
                          "tplId": "c_stamp_pair_2",
                          "frameId": "stamp",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_cinema_stack_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_stamp_pair_2",
                          "frameId": "stamp",
                          "stickerId": "none",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_grid_8_monogram",
                          "frameId": "hairline",
                          "stickerId": "monogram_crest",
                          "textureId": "velvet"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "stamp",
                          "stickerId": "wax_seal",
                          "textureId": "velvet"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ]
        },
        {
              "id": "editorial_white_gallery",
              "nameId": "Editorial White Gallery",
              "nameEn": "Editorial White Gallery",
              "descId": "Putih gading bersih, galeri melayang asimetris & rekap 12 foto",
              "descEn": "Clean alabaster gallery, floating scatter & 12-photo contact sheet",
              "eventCat": "editorial",
              "themeId": "minimal",
              "textureId": "solid",
              "fontId": "switzer_swiss",
              "carouselSeq": [
                    {
                          "tplId": "c_hero_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_scatter_5",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_book_card_2",
                          "frameId": "clean",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_strip_float_3",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_sidebar_thumb_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_vstrip_center_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_8_monogram",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_split_panel_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_12_contact",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_quote_slide",
                          "frameId": "matte",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ]
        },
        {
              "id": "bold_engagement_mag",
              "nameId": "Bold Engagement Magazine",
              "nameEn": "Bold Engagement Magazine",
              "descId": "Kontras editorial tegas ala sampul majalah modern & ritme cepat",
              "descEn": "High-contrast modern magazine cover vibe & punchy pacing",
              "eventCat": "wedding",
              "themeId": "dark",
              "textureId": "solid",
              "fontId": "cabinet_clash",
              "carouselSeq": [
                    {
                          "tplId": "c_magazine_cover",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_edge_title_bot",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_cinema_stack_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_book_card_2",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_stair_4",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_top1_3mini_4",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_7_checker",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_8_monogram",
                          "frameId": "hairline",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_grid_12_contact",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "c_matte_1",
                          "frameId": "hairline",
                          "stickerId": "editorial_rule",
                          "textureId": "solid"
                    }
              ],
              "magazineSeq": [
                    {
                          "tplId": "m_cover_2",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_pano_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_asym_2_wv",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_breather_left_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_wide_2stack_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid",
                          "bwPattern": "alt"
                    },
                    {
                          "tplId": "m_4_2x2_wide",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_cols_3",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_bleed_strip_1",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_6_top3_bot3_asym",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    },
                    {
                          "tplId": "m_text_only",
                          "frameId": "clean",
                          "stickerId": "none",
                          "textureId": "solid"
                    }
              ]
        }
  ];


  global.SmartLogStudioTemplates = { TEMPLATES, SERIES_PRESETS };
})(typeof window !== 'undefined' ? window : globalThis);
