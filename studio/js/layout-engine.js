/**
 * studio/js/layout-engine.js (v4.4.1)
 * Smart Log Studio Layout Engine — Magazine Cetak & Carousel Sosmed (4:5 & 3:4)
 * 100% Client-Side, Offline-Ready (Procedural Frames, Textures, Editorial Typography, Custom PNG Stickers, ZIP & PDF)
 */
(function (global) {
  'use strict';

  const BUNDLED_ASSETS = {};
  const _frameMaskCache = Object.create(null);
  function getFrameInnerMask(key, fImg) {
    if (!key || !fImg || !fImg.complete || !fImg.naturalWidth || !fImg.naturalHeight) return null;
    if (_frameMaskCache[key] !== undefined) return _frameMaskCache[key];
    try {
      const maxDim = 256;
      const iw0 = fImg.naturalWidth, ih0 = fImg.naturalHeight;
      const sc = Math.min(1, maxDim / Math.max(iw0, ih0));
      const mw = Math.max(16, Math.round(iw0 * sc));
      const mh = Math.max(16, Math.round(ih0 * sc));
      const mc = document.createElement('canvas');
      mc.width = mw; mc.height = mh;
      const mctx = mc.getContext('2d', { willReadFrequently: true });
      if (!mctx || !mctx.getImageData || !mctx.createImageData) { _frameMaskCache[key] = null; return null; }
      mctx.drawImage(fImg, 0, 0, mw, mh);
      const idata = mctx.getImageData(0, 0, mw, mh);
      const data = idata.data;
      const total = mw * mh;
      // Find transparent seed near center
      let seed = -1;
      const cx = mw >> 1, cy = mh >> 1;
      outer: for (let r = 0; r < Math.min(mw, mh) >> 2; r++) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= mw || ny >= mh) continue;
            const p = ny * mw + nx;
            if (data[p * 4 + 3] < 160) { seed = p; break outer; }
          }
        }
      }
      if (seed < 0) { _frameMaskCache[key] = null; return null; }
      const vis = new Uint8Array(total);
      const q = new Int32Array(total);
      let qh = 0, qt = 0;
      vis[seed] = 1; q[qt++] = seed;
      while (qh < qt) {
        const cur = q[qh++];
        const x = cur % mw, y = (cur / mw) | 0;
        if (x > 0) { const n = cur - 1; if (!vis[n] && data[n * 4 + 3] < 180) { vis[n] = 1; q[qt++] = n; } }
        if (x < mw - 1) { const n = cur + 1; if (!vis[n] && data[n * 4 + 3] < 180) { vis[n] = 1; q[qt++] = n; } }
        if (y > 0) { const n = cur - mw; if (!vis[n] && data[n * 4 + 3] < 180) { vis[n] = 1; q[qt++] = n; } }
        if (y < mh - 1) { const n = cur + mw; if (!vis[n] && data[n * 4 + 3] < 180) { vis[n] = 1; q[qt++] = n; } }
      }
      // Build clean binary+soft mask canvas (white inside hole, transparent outside)
      const out = mctx.createImageData(mw, mh);
      const od = out.data;
      for (let i = 0; i < total; i++) {
        if (vis[i]) {
          const o = i * 4;
          od[o] = 255; od[o + 1] = 255; od[o + 2] = 255; od[o + 3] = 255;
        }
      }
      mctx.clearRect(0, 0, mw, mh);
      mctx.putImageData(out, 0, 0);
      _frameMaskCache[key] = mc;
      return mc;
    } catch (e) {
      _frameMaskCache[key] = null;
      return null;
    }
  }

  const _assetCallbacks = [];
  function getLazyAsset(relPath) {
    if (typeof Image === 'undefined') return null;
    if (BUNDLED_ASSETS[relPath]) return BUNDLED_ASSETS[relPath];
    const img = new Image();
    img.onload = () => { _assetCallbacks.forEach(fn => { try { fn(); } catch (e) {} }); };
    img.src = (BUNDLED_ASSETS._base || './assets/') + relPath;
    BUNDLED_ASSETS[relPath] = img;
    return img;
  }

  function onAssetsReady(cb) {
    if (typeof cb === 'function') _assetCallbacks.push(cb);
  }
  (function preloadBundledAssets() {
    if (typeof Image === 'undefined') return;
    const base = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src)
      ? document.currentScript.src.replace(/js\/layout-engine\.js.*$/, 'assets/')
      : './assets/';
    BUNDLED_ASSETS._base = base;
    const files = {
      wax_seal: 'stickers/wax-seal.webp',
      floral_peony: 'stickers/floral-peony.webp',
      heart_stamp: 'stickers/heart-stamp.webp',
      velvet_tex: 'velvet-texture.jpg'
    };
    Object.keys(files).forEach(key => {
      const img = new Image();
      img.onload = () => {
        BUNDLED_ASSETS[key] = img;
        _assetCallbacks.forEach(fn => { try { fn(); } catch (e) {} });
      };
      img.src = base + files[key];
    });
  })();

  const THEMES = {
    velvet:     { id: 'velvet',     name: 'Velvet Maroon',   isDark: true,  bg: '#440D15', card: '#5A141E', text: '#FAF5EE', muted: '#E2CFC5', accent: '#E4C488', border: '#7A2431' },
    navy:       { id: 'navy',       name: 'Midnight Navy',   isDark: true,  bg: '#101726', card: '#182238', text: '#F3F4F6', muted: '#B4BCC8', accent: '#DFBE7A', border: '#2D3D61' },
    espresso:   { id: 'espresso',   name: 'Swarna Espresso', isDark: true,  bg: '#332119', card: '#462E23', text: '#F7EFE6', muted: '#D4C2B2', accent: '#DDA978', border: '#664536' },
    sage:       { id: 'sage',       name: 'Sage Emerald',    isDark: true,  bg: '#1D372B', card: '#264738', text: '#F4F1EA', muted: '#C2D4C9', accent: '#D9BC8C', border: '#3D6955' },
    terracotta: { id: 'terracotta', name: 'Terracotta Clay', isDark: true,  bg: '#7A3828', card: '#914634', text: '#FDF6F0', muted: '#EDD2C2', accent: '#ECC296', border: '#AD5A45' },
    dusty_blue: { id: 'dusty_blue', name: 'Dusty Blue',      isDark: true,  bg: '#2C3E4C', card: '#384F60', text: '#F4F7F9', muted: '#C1D0DC', accent: '#DFC9AA', border: '#516E84' },
    champagne:  { id: 'champagne',  name: 'Champagne Silk',  isDark: false, bg: '#E7DDD0', card: '#F5EFE6', text: '#261F19', muted: '#6E6257', accent: '#8E6F43', border: '#CFC1AF' },
    ivory:      { id: 'ivory',      name: 'Ivory Cream',     isDark: false, bg: '#F4EFE6', card: '#FFFDF9', text: '#221C17', muted: '#6E6154', accent: '#845B33', border: '#DDD3C3' },
    newsprint:  { id: 'newsprint',  name: 'Newspaper Zine',  isDark: false, bg: '#EBE7DE', card: '#F7F5EF', text: '#161616', muted: '#54524D', accent: '#B83A2D', border: '#C7C0B2' },
    minimal:    { id: 'minimal',    name: 'Gallery White',   isDark: false, bg: '#FFFFFF', card: '#F1F2F4', text: '#18181B', muted: '#66666E', accent: '#18181B', border: '#DFDFE4' },
    slate:      { id: 'slate',      name: 'Editorial Slate', isDark: true,  bg: '#23252A', card: '#2E3138', text: '#F4F4F5', muted: '#B4B4BD', accent: '#D1BF9F', border: '#454A55' },
    dark:       { id: 'dark',       name: 'Obsidian Gold',   isDark: true,  bg: '#111114', card: '#1A1A20', text: '#F4F4F5', muted: '#B4B4BD', accent: '#DDB845', border: '#31313B' },
    kinfolk:    { id: 'kinfolk',    name: 'Kinfolk Warm Alabaster', isDark: false, bg: '#F4EFE8', card: '#FAF7F2', text: '#24201C', muted: '#6F675E', accent: '#8F6D4E', border: '#DFD6C8' },
    vogue_noir: { id: 'vogue_noir', name: 'Vogue High-Contrast Noir', isDark: true, bg: '#0B0B0D', card: '#151518', text: '#FAFAFA', muted: '#A3A3AD', accent: '#E5E5E5', border: '#2A2A32' },
    tuscan:     { id: 'tuscan',     name: 'Tuscan Clay & Olive', isDark: true, bg: '#4E3B2F', card: '#5E4739', text: '#FAF4EC', muted: '#DBC9B8', accent: '#B7B882', border: '#755A49' },
    kyoto:      { id: 'kyoto',      name: 'Kyoto Mist', isDark: false, bg: '#ECEEEB', card: '#F7F8F6', text: '#1F2421', muted: '#606B64', accent: '#5D7066', border: '#D2D7D2' },
    parisian:   { id: 'parisian',   name: 'Parisian Silk', isDark: false, bg: '#F1EAE4', card: '#FBF8F5', text: '#2B2320', muted: '#7A6C65', accent: '#A67C6E', border: '#DDD1C8' },
    velvet_gold:{ id: 'velvet_gold',name: 'Midnight Velvet Gold', isDark: true, bg: '#16131E', card: '#211D2D', text: '#F8F4EC', muted: '#C4BBD0', accent: '#D8B36A', border: '#37304A' },
    amalfi:     { id: 'amalfi',     name: 'Amalfi Sunlit Linen', isDark: false, bg: '#F5EFE2', card: '#FFFDF8', text: '#23282D', muted: '#6A7178', accent: '#C68B45', border: '#E2D7C3' },
    nordic:     { id: 'nordic',     name: 'Nordic Slate', isDark: true, bg: '#1E242B', card: '#283039', text: '#F1F5F8', muted: '#A6B4C0', accent: '#9AB2C4', border: '#3B4754' },
    kodachrome: { id: 'kodachrome', name: 'Cinematic Kodachrome', isDark: true, bg: '#1C1714', card: '#28211D', text: '#F7EFE4', muted: '#C8B9A8', accent: '#D97B43', border: '#42362E' },
    botanical:  { id: 'botanical',  name: 'Botanical Archive', isDark: false, bg: '#E9EDE6', card: '#F6F8F4', text: '#1D2921', muted: '#5B6B60', accent: '#4C6B53', border: '#CBD4C7' }
  };

  const TEXTURES = {
    solid:              { id: 'solid',              labelId: 'Polos Bersih',             labelEn: 'Clean Solid' },
    velvet:             { id: 'velvet',             labelId: 'Velvet Bergaris (Tema)',   labelEn: 'Ribbed Velvet' },
    grain:              { id: 'grain',              labelId: 'Tekstur Kertas Halus',     labelEn: 'Paper Grain' },
    linen:              { id: 'linen',              labelId: 'Tenun Linen Halus',        labelEn: 'Canvas Linen' },
    gradient:           { id: 'gradient',           labelId: 'Gradasi Halus',            labelEn: 'Soft Gradient' },
    duotone_wash:       { id: 'duotone_wash',       labelId: 'Vignette Editorial',       labelEn: 'Editorial Vignette' },
    split_horizon:      { id: 'split_horizon',      labelId: 'Split Foto Blur',          labelEn: 'Split Blur Horizon' },
    'img:corduroy-blue':    { id: 'img:corduroy-blue',    labelId: 'Korduroi Dusty Blue',      labelEn: 'Dusty Blue Corduroy' },
    'img:corduroy-green':   { id: 'img:corduroy-green',   labelId: 'Korduroi Sage Emerald',    labelEn: 'Sage Green Corduroy' },
    'img:corduroy-espresso':{ id: 'img:corduroy-espresso',labelId: 'Korduroi Espresso Gelap',  labelEn: 'Dark Espresso Corduroy' },
    'img:corduroy-navy':    { id: 'img:corduroy-navy',    labelId: 'Korduroi Midnight Navy',   labelEn: 'Midnight Navy Corduroy' },
    'img:linen-beige':      { id: 'img:linen-beige',      labelId: 'Kain Linen Natural Beige', labelEn: 'Natural Beige Linen' },
    'img:paper-cream':      { id: 'img:paper-cream',      labelId: 'Kertas Handmade Krem',     labelEn: 'Handmade Cream Paper' },
    'img:paper-cotton':     { id: 'img:paper-cotton',     labelId: 'Kertas Kapas Watercolor',  labelEn: 'Cotton Watercolor Paper' },
    'img:paper-plaster':    { id: 'img:paper-plaster',    labelId: 'Kertas Galeri Plaster',    labelEn: 'Matte Plaster Paper' },
    'img:cream-drape':      { id: 'img:cream-drape',      labelId: 'Kain Krem Gelombang',      labelEn: 'Cream Draped Fabric' },
    'img:charcoal-silk':    { id: 'img:charcoal-silk',    labelId: 'Sutra Hitam Arang',        labelEn: 'Charcoal Silk Satin' },
    'img:peach-gauze':      { id: 'img:peach-gauze',      labelId: 'Kain Peach Tenun',         labelEn: 'Peach Woven Gauze' },
    'img:white-drape':      { id: 'img:white-drape',      labelId: 'Kain Putih Lipat',         labelEn: 'White Draped Fabric' }
  };

  const FRAMES = {
    clean:             { id: 'clean',             labelId: 'Tanpa Bingkai',          labelEn: 'Clean' },
    rounded:           { id: 'rounded',           labelId: 'Sudut Halus',            labelEn: 'Rounded' },
    hairline:          { id: 'hairline',          labelId: 'Garis Tipis Galeri',     labelEn: 'Gallery Hairline' },
    border:            { id: 'border',            labelId: 'Bingkai Putih Galeri',   labelEn: 'White Gallery Border' },
    double_rule:       { id: 'double_rule',       labelId: 'Garis Ganda Emas',       labelEn: 'Double Gold Rule' },
    corner_brackets:   { id: 'corner_brackets',   labelId: 'Sudut Siku Editorial',   labelEn: 'Corner Brackets' },
    polaroid:          { id: 'polaroid',          labelId: 'Polaroid Klasik',        labelEn: 'Classic Polaroid' },
    polaroid_wide:     { id: 'polaroid_wide',     labelId: 'Polaroid Lebar',         labelEn: 'Wide Polaroid' },
    matte:             { id: 'matte',             labelId: 'Matte Passepartout',     labelEn: 'Thick Matte' },
    matte_dark:        { id: 'matte_dark',        labelId: 'Matte Bingkai Gelap',    labelEn: 'Dark Matte' },
    stamp:             { id: 'stamp',             labelId: 'Perangko (Stamp)',       labelEn: 'Postage Stamp' },
    torn:              { id: 'torn',              labelId: 'Kertas Sobek',           labelEn: 'Torn Paper' },
    film35:            { id: 'film35',            labelId: 'Roll Film 35mm',         labelEn: '35mm Film Strip' },
    arch:              { id: 'arch',              labelId: 'Arch / Kubah',           labelEn: 'Arch' },
    oval:              { id: 'oval',              labelId: 'Oval Klasik',            labelEn: 'Classic Oval' },
    circle:            { id: 'circle',            labelId: 'Lingkaran Medali',       labelEn: 'Circle Medallion' },
    oval_gold:         { id: 'oval_gold',         labelId: 'Baroque Emas I',         labelEn: 'Baroque Gold I',       png: 'oval-gold.webp',         box: [0.171, 0.193, 0.656, 0.631], asp: 0.648 },
    oval_gold_2:       { id: 'oval_gold_2',       labelId: 'Baroque Emas II',        labelEn: 'Baroque Gold II',      png: 'oval-gold-2.webp',       box: [0.175, 0.198, 0.646, 0.605], asp: 0.7543 },
    oval_crest:        { id: 'oval_crest',        labelId: 'Baroque Mahkota Emas',   labelEn: 'Baroque Gold Crest',   png: 'oval-crest.webp',        box: [0.245, 0.256, 0.486, 0.460], asp: 0.6132 },
    oval_bronze:       { id: 'oval_bronze',       labelId: 'Baroque Perunggu Antik', labelEn: 'Baroque Bronze',       png: 'oval-bronze.webp',       box: [0.158, 0.181, 0.682, 0.705], asp: 0.6787 },
    oval_silver:       { id: 'oval_silver',       labelId: 'Baroque Perak Klasik',   labelEn: 'Baroque Silver',       png: 'oval-silver.webp',       box: [0.171, 0.193, 0.656, 0.631], asp: 0.648 },
    oval_champagne:    { id: 'oval_champagne',    labelId: 'Baroque Champagne',      labelEn: 'Baroque Champagne',    png: 'oval-champagne.webp',    box: [0.175, 0.198, 0.646, 0.605], asp: 0.7543 },
    oval_rosegold:     { id: 'oval_rosegold',     labelId: 'Baroque Rose Gold',      labelEn: 'Baroque Rose Gold',    png: 'oval-rosegold.webp',     box: [0.245, 0.256, 0.486, 0.460], asp: 0.6132 },
    oval_ivory:        { id: 'oval_ivory',        labelId: 'Baroque Gading Ivory',   labelEn: 'Baroque Ivory',        png: 'oval-ivory.webp',        box: [0.175, 0.198, 0.646, 0.605], asp: 0.7543 },
    oval_floral_blue:  { id: 'oval_floral_blue',  labelId: 'Baroque Bunga Biru',     labelEn: 'Floral Blue Baroque',  png: 'oval-floral-blue.webp',  box: [0.280, 0.159, 0.441, 0.646], asp: 0.9669 },
    oval_floral_cream: { id: 'oval_floral_cream', labelId: 'Baroque Bunga Krem',     labelEn: 'Floral Cream Baroque', png: 'oval-floral-cream.webp', box: [0.223, 0.163, 0.527, 0.639], asp: 1.0102 },
    round_scrapbook:   { id: 'round_scrapbook',   labelId: 'Kolase Bulat Scrapbook', labelEn: 'Round Scrapbook',      png: 'round-scrapbook.webp',   box: [0.233, 0.213, 0.533, 0.560], isCircle: true, asp: 1.0512 }
    };

  const SLOT_SHAPES = {
    auto:    { id: 'auto',    labelId: 'Otomatis (Ikuti Bingkai)', labelEn: 'Auto (Follow Frame)' },
    rect:    { id: 'rect',    labelId: 'Persegi / Kotak',          labelEn: 'Rectangle' },
    rounded: { id: 'rounded', labelId: 'Sudut Halus',              labelEn: 'Rounded' },
    pill:    { id: 'pill',    labelId: 'Kapsul / Pill',            labelEn: 'Pill / Capsule' },
    circle:  { id: 'circle',  labelId: 'Lingkaran',                labelEn: 'Circle' },
    oval:    { id: 'oval',    labelId: 'Oval / Elips',             labelEn: 'Oval' },
    arch:    { id: 'arch',    labelId: 'Kubah / Arch',             labelEn: 'Arch' },
    diamond: { id: 'diamond', labelId: 'Berlian (Diamond)',        labelEn: 'Diamond' },
    hexagon: { id: 'hexagon', labelId: 'Segi Enam (Hexagon)',      labelEn: 'Hexagon' },
    torn:    { id: 'torn',    labelId: 'Kertas Sobek',             labelEn: 'Torn Paper' }
  };

  const FONT_PAIRINGS = {
    editorial: { id: 'editorial', name: 'Playfair Display Bold', title: '"Playfair Display", Georgia, serif', script: '"Dancing Script", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    playfair_reg: { id: 'playfair_reg', name: 'Playfair Display Classic', title: '"Playfair Display", Georgia, serif', script: '"Alex Brush", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    playfair_black: { id: 'playfair_black', name: 'Playfair Display Black', title: '"Playfair Display", Georgia, serif', script: '"Brittany Signature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    classic: { id: 'classic', name: 'Cormorant Garamond Heritage', title: '"Cormorant Garamond", Georgia, serif', script: '"Alex Brush", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    cormorant_light: { id: 'cormorant_light', name: 'Cormorant Garamond Airy', title: '"Cormorant Garamond", Georgia, serif', script: '"Cerita Senja", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    cormorant_bold: { id: 'cormorant_bold', name: 'Cormorant Garamond Bold', title: '"Cormorant Garamond", Georgia, serif', script: '"Dancing Script", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    luxury: { id: 'luxury', name: 'Cinzel Royal Gold', title: '"Cinzel", Georgia, serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    cinzel_reg: { id: 'cinzel_reg', name: 'Cinzel Fine Engraving', title: '"Cinzel", Georgia, serif', script: '"Alex Brush", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    cinzel_sig: { id: 'cinzel_sig', name: 'Cinzel + Brittany Signature', title: '"Cinzel", Georgia, serif', script: '"Brittany Signature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    signature: { id: 'signature', name: 'Brittany Signature', title: '"Brittany Signature", Georgia, serif', script: '"Playfair Display", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    thesignature: { id: 'thesignature', name: 'The Signature Script', title: '"Thesignature", Georgia, serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    auth_signature: { id: 'auth_signature', name: 'Authentic Signature', title: '"Authentic Signature", Georgia, serif', script: '"Playfair Display", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    senja: { id: 'senja', name: 'Cerita Senja Script', title: '"Cerita Senja", Georgia, serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    april_june: { id: 'april_june', name: 'April June Handwritten', title: '"April June", Georgia, serif', script: '"Playfair Display", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    aboutheart: { id: 'aboutheart', name: 'Aboutheart Calligraphy', title: '"Aboutheart", Georgia, serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    alex_brush: { id: 'alex_brush', name: 'Alex Brush Classic', title: '"Alex Brush", Georgia, serif', script: '"Cinzel", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    romantic: { id: 'romantic', name: 'Dancing Script Romantic', title: '"Dancing Script", Georgia, serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    modern: { id: 'modern', name: 'Montserrat Clean', title: '"Montserrat", Inter, sans-serif', script: '"Playfair Display", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    montserrat_sig: { id: 'montserrat_sig', name: 'Montserrat + Signature', title: '"Montserrat", Inter, sans-serif', script: '"Brittany Signature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    bold_zine: { id: 'bold_zine', name: 'Bebas Neue Masthead', title: '"Bebas Neue", Impact, sans-serif', script: '"Playfair Display", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    bebas_sig: { id: 'bebas_sig', name: 'Bebas Neue + Signature', title: '"Bebas Neue", Impact, sans-serif', script: '"Thesignature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    georgia_ed: { id: 'georgia_ed', name: 'Georgia Editorial', title: 'Georgia, "Times New Roman", serif', script: '"Dancing Script", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    didot_chic: { id: 'didot_chic', name: 'Didot / Bodoni Chic', title: '"Bodoni Moda", Didot, "Bodoni MT", Georgia, serif', script: '"Alex Brush", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    baskerville: { id: 'baskerville', name: 'Baskerville Heritage', title: '"Libre Baskerville", Baskerville, Georgia, serif', script: '"Cerita Senja", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    palatino: { id: 'palatino', name: 'Palatino Classic Book', title: '"EB Garamond", "Palatino Linotype", Palatino, serif', script: '"Brittany Signature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    garamond_pure: { id: 'garamond_pure', name: 'Garamond Pure Print', title: '"EB Garamond", Garamond, "Cormorant Garamond", serif', script: '"Alex Brush", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    playfair_cinzel: { id: 'playfair_cinzel', name: 'Playfair + Cinzel', title: '"Playfair Display", Georgia, serif', script: '"Cinzel", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    playfair_senja: { id: 'playfair_senja', name: 'Playfair + Cerita Senja', title: '"Playfair Display", Georgia, serif', script: '"Cerita Senja", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    playfair_april: { id: 'playfair_april', name: 'Playfair + April June', title: '"Playfair Display", Georgia, serif', script: '"April June", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    playfair_auth: { id: 'playfair_auth', name: 'Playfair + Authentic Sig', title: '"Playfair Display", Georgia, serif', script: '"Authentic Signature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    corm_brittany: { id: 'corm_brittany', name: 'Cormorant + Brittany', title: '"Cormorant Garamond", Georgia, serif', script: '"Brittany Signature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    corm_thesig: { id: 'corm_thesig', name: 'Cormorant + Thesignature', title: '"Cormorant Garamond", Georgia, serif', script: '"Thesignature", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    corm_about: { id: 'corm_about', name: 'Cormorant + Aboutheart', title: '"Cormorant Garamond", Georgia, serif', script: '"Aboutheart", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    cinzel_senja: { id: 'cinzel_senja', name: 'Cinzel + Cerita Senja', title: '"Cinzel", Georgia, serif', script: '"Cerita Senja", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    cinzel_about: { id: 'cinzel_about', name: 'Cinzel + Aboutheart', title: '"Cinzel", Georgia, serif', script: '"Aboutheart", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    mont_corm: { id: 'mont_corm', name: 'Montserrat + Cormorant', title: '"Montserrat", Inter, sans-serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    mont_cerita: { id: 'mont_cerita', name: 'Montserrat + Cerita Senja', title: '"Montserrat", Inter, sans-serif', script: '"Cerita Senja", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    mont_alex: { id: 'mont_alex', name: 'Montserrat + Alex Brush', title: '"Montserrat", Inter, sans-serif', script: '"Alex Brush", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    bebas_corm: { id: 'bebas_corm', name: 'Bebas Neue + Cormorant', title: '"Bebas Neue", Impact, sans-serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    bebas_alex: { id: 'bebas_alex', name: 'Bebas Neue + Alex Brush', title: '"Bebas Neue", Impact, sans-serif', script: '"Alex Brush", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    typewriter_zine: { id: 'typewriter_zine', name: 'Courier Typewriter Zine', title: '"Courier New", Courier, monospace', script: '"April June", Georgia, serif', sans: '"Montserrat", Inter, sans-serif' },
    minimal_sans: { id: 'minimal_sans', name: 'System Sans Minimal', title: 'system-ui, "Montserrat", sans-serif', script: '"Brittany Signature", Georgia, serif', sans: 'system-ui, sans-serif' },
    apfel_clean: { id: 'apfel_clean', name: 'Apfel Grotezk Clean', title: '"Apfel Grotezk", "Montserrat", sans-serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    apfel_brukt: { id: 'apfel_brukt', name: 'Apfel Grotezk Brukt', title: '"Apfel Grotezk Brukt", "Apfel Grotezk", sans-serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    apfel_sig: { id: 'apfel_sig', name: 'Apfel Grotezk + Signature', title: '"Apfel Grotezk", "Montserrat", sans-serif', script: '"Authentic Signature", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    playfair_apfel: { id: 'playfair_apfel', name: 'Playfair + Apfel Grotezk', title: '"Playfair Display", Georgia, serif', script: '"Alex Brush", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    corm_apfel: { id: 'corm_apfel', name: 'Cormorant + Apfel Grotezk', title: '"Cormorant Garamond", Georgia, serif', script: '"Cerita Senja", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    cinzel_apfel: { id: 'cinzel_apfel', name: 'Cinzel + Apfel Grotezk', title: '"Cinzel", Georgia, serif', script: '"Brittany Signature", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    boska_switzer: { id: 'boska_switzer', name: 'Boska Editorial', title: '"Boska", Georgia, serif', script: '"Boska", Georgia, serif', sans: '"Switzer", Inter, sans-serif' },
    melodrama_telma: { id: 'melodrama_telma', name: 'Melodrama Magazine', title: '"Melodrama", Georgia, serif', script: '"Telma", Georgia, serif', sans: '"General Sans", Inter, sans-serif' },
    zodiak_satoshi: { id: 'zodiak_satoshi', name: 'Zodiak Classic', title: '"Zodiak", Georgia, serif', script: '"Aston Script", Georgia, serif', sans: '"Satoshi", Inter, sans-serif' },
    gambarino_switzer: { id: 'gambarino_switzer', name: 'Gambarino Fatface', title: '"Gambarino", Georgia, serif', script: '"Telma", Georgia, serif', sans: '"Switzer", Inter, sans-serif' },
    editorial_new: { id: 'editorial_new', name: 'PP Editorial New', title: '"PP Editorial New", Georgia, serif', script: '"PP Editorial New", Georgia, serif', sans: '"Switzer", Inter, sans-serif' },
    migra_general: { id: 'migra_general', name: 'Migra Poetic Serif', title: '"Migra", Georgia, serif', script: '"Migra", Georgia, serif', sans: '"General Sans", Inter, sans-serif' },
    redaction_apfel: { id: 'redaction_apfel', name: 'Redaction Ink Art', title: '"Redaction", Georgia, serif', script: '"Redaction 35", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    redaction35_switzer: { id: 'redaction35_switzer', name: 'Redaction 35 Distressed', title: '"Redaction 35", Georgia, serif', script: '"Photograph Signature", Georgia, serif', sans: '"Switzer", Inter, sans-serif' },
    basteleur_satoshi: { id: 'basteleur_satoshi', name: 'Basteleur Expressive', title: '"Basteleur", Georgia, serif', script: '"Boska", Georgia, serif', sans: '"Satoshi", Inter, sans-serif' },
    murmure_apfel: { id: 'murmure_apfel', name: 'Le Murmure Monochrome', title: '"Le Murmure", Impact, sans-serif', script: '"Cormorant Garamond", Georgia, serif', sans: '"Apfel Grotezk", Inter, sans-serif' },
    satoshi_clean: { id: 'satoshi_clean', name: 'Satoshi Modern Sans', title: '"Satoshi", Inter, sans-serif', script: '"Photograph Signature", Georgia, serif', sans: '"Satoshi", Inter, sans-serif' },
    cabinet_clash: { id: 'cabinet_clash', name: 'Cabinet Grotesk Bold', title: '"Cabinet Grotesk", "Satoshi", sans-serif', script: '"Aston Script", Georgia, serif', sans: '"General Sans", Inter, sans-serif' },
    clash_satoshi: { id: 'clash_satoshi', name: 'Clash Display Wide', title: '"Clash Display", "Satoshi", sans-serif', script: '"Telma", Georgia, serif', sans: '"Satoshi", Inter, sans-serif' },
    switzer_swiss: { id: 'switzer_swiss', name: 'Switzer Swiss Minimal', title: '"Switzer", Inter, sans-serif', script: '"Boska", Georgia, serif', sans: '"Switzer", Inter, sans-serif' },
    telma_script: { id: 'telma_script', name: 'Telma Editorial Script', title: '"Telma", Georgia, serif', script: '"Telma", Georgia, serif', sans: '"General Sans", Inter, sans-serif' },
    aston_script: { id: 'aston_script', name: 'Aston Script Calligraphy', title: '"Aston Script", Georgia, serif', script: '"Boska", Georgia, serif', sans: '"Switzer", Inter, sans-serif' },
    photo_sig: { id: 'photo_sig', name: 'Photograph Signature', title: '"Photograph Signature", Georgia, serif', script: '"PP Editorial New", Georgia, serif', sans: '"Satoshi", Inter, sans-serif' }
  };


  const FONT_MIX_CATALOG = [
    // Serif — Editorial, Klasik, Mewah
    { id: 'boska',            name: 'Boska',                family: '"Boska", Georgia, serif',                cat: 'serif',   weight: 400, style: 'normal', moodId: 'Fashion Editorial', moodEn: 'Fashion Editorial' },
    { id: 'boska_italic',     name: 'Boska Italic',         family: '"Boska", Georgia, serif',                cat: 'serif',   weight: 400, style: 'italic', moodId: 'Puitis & Tajam',    moodEn: 'Poetic & Sharp' },
    { id: 'editorial_new',    name: 'PP Editorial New',     family: '"PP Editorial New", Georgia, serif',     cat: 'serif',   weight: 400, style: 'normal', moodId: 'Majalah Cetak',     moodEn: 'Print Magazine' },
    { id: 'editorial_italic', name: 'PP Editorial Italic',  family: '"PP Editorial New", Georgia, serif',     cat: 'serif',   weight: 400, style: 'italic', moodId: 'Aksen Halus',       moodEn: 'Soft Accent' },
    { id: 'melodrama',        name: 'Melodrama',            family: '"Melodrama", Georgia, serif',            cat: 'serif',   weight: 400, style: 'normal', moodId: 'Condensed Elegan',  moodEn: 'Condensed Elegant' },
    { id: 'zodiak',           name: 'Zodiak',               family: '"Zodiak", Georgia, serif',               cat: 'serif',   weight: 400, style: 'normal', moodId: 'Klasik Modern',     moodEn: 'Modern Classic' },
    { id: 'gambarino',        name: 'Gambarino',            family: '"Gambarino", Georgia, serif',            cat: 'serif',   weight: 400, style: 'normal', moodId: 'Fatface Berani',    moodEn: 'Bold Fatface' },
    { id: 'migra',            name: 'Migra',                family: '"Migra", Georgia, serif',                cat: 'serif',   weight: 200, style: 'normal', moodId: 'Tipis Puitis',      moodEn: 'Airy Poetic' },
    { id: 'migra_italic',     name: 'Migra Extrabold It',   family: '"Migra", Georgia, serif',                cat: 'serif',   weight: 800, style: 'italic', moodId: 'Kontras Dramatis',  moodEn: 'Dramatic Italic' },
    { id: 'playfair',         name: 'Playfair Display',     family: '"Playfair Display", Georgia, serif',     cat: 'serif',   weight: 700, style: 'normal', moodId: 'Editorial Klasik',  moodEn: 'Classic Editorial' },
    { id: 'cormorant',        name: 'Cormorant Garamond',   family: '"Cormorant Garamond", Georgia, serif',   cat: 'serif',   weight: 600, style: 'normal', moodId: 'Lembut & Timeless', moodEn: 'Soft & Timeless' },
    { id: 'cinzel',           name: 'Cinzel',               family: '"Cinzel", Georgia, serif',               cat: 'serif',   weight: 400, style: 'normal', moodId: 'Royal & Ukiran',    moodEn: 'Royal Engraved' },
    { id: 'redaction',        name: 'Redaction',            family: '"Redaction", Georgia, serif',            cat: 'serif',   weight: 400, style: 'normal', moodId: 'Artistik Tinta',    moodEn: 'Artistic Ink' },
    { id: 'redaction35',      name: 'Redaction 35',         family: '"Redaction 35", Georgia, serif',         cat: 'serif',   weight: 400, style: 'normal', moodId: 'Distressed Unik',   moodEn: 'Distressed Indie' },
    { id: 'basteleur',        name: 'Basteleur',            family: '"Basteleur", Georgia, serif',            cat: 'serif',   weight: 700, style: 'normal', moodId: 'Cover Artistik',    moodEn: 'Artistic Cover' },

    // Sans — Bersih, Modern, Folio & Caption
    { id: 'switzer',          name: 'Switzer',              family: '"Switzer", Inter, sans-serif',           cat: 'sans',    weight: 400, style: 'normal', moodId: 'Swiss Minimal',     moodEn: 'Swiss Minimal' },
    { id: 'satoshi',          name: 'Satoshi',              family: '"Satoshi", Inter, sans-serif',           cat: 'sans',    weight: 400, style: 'normal', moodId: 'Modern Netral',     moodEn: 'Modern Neutral' },
    { id: 'general_sans',     name: 'General Sans',         family: '"General Sans", Inter, sans-serif',      cat: 'sans',    weight: 400, style: 'normal', moodId: 'Humanis Halus',     moodEn: 'Soft Humanist' },
    { id: 'apfel',            name: 'Apfel Grotezk',        family: '"Apfel Grotezk", Inter, sans-serif',     cat: 'sans',    weight: 400, style: 'normal', moodId: 'Galeri Deadpan',    moodEn: 'Gallery Grotesque' },
    { id: 'montserrat',       name: 'Montserrat',           family: '"Montserrat", Inter, sans-serif',        cat: 'sans',    weight: 300, style: 'normal', moodId: 'Wide-Track Bersih', moodEn: 'Clean Wide-Track' },

    // Display — Tegas, Condensed, Kontras Tinggi
    { id: 'cabinet',          name: 'Cabinet Grotesk',      family: '"Cabinet Grotesk", "Satoshi", sans-serif', cat: 'display', weight: 700, style: 'normal', moodId: 'Bold Editorial',  moodEn: 'Bold Editorial' },
    { id: 'clash',            name: 'Clash Display',        family: '"Clash Display", "Satoshi", sans-serif', cat: 'display', weight: 500, style: 'normal', moodId: 'Geometris Lebar',   moodEn: 'Wide Geometric' },
    { id: 'le_murmure',       name: 'Le Murmure',           family: '"Le Murmure", Impact, sans-serif',       cat: 'display', weight: 400, style: 'normal', moodId: 'Tinggi Monokrom',   moodEn: 'Tall Monochrome' },
    { id: 'apfel_brukt',      name: 'Apfel Grotezk Brukt',  family: '"Apfel Grotezk Brukt", "Apfel Grotezk", sans-serif', cat: 'display', weight: 400, style: 'normal', moodId: 'Tinta Independen', moodEn: 'Indie Ink Display' },
    { id: 'bebas',            name: 'Bebas Neue',           family: '"Bebas Neue", Impact, sans-serif',       cat: 'display', weight: 400, style: 'normal', moodId: 'Masthead Ramping',  moodEn: 'Tall Masthead' },

    // Script — Personal, Romantis, Aksen 1–2 Kata
    { id: 'telma',            name: 'Telma',                family: '"Telma", Georgia, serif',                cat: 'script',  weight: 400, style: 'normal', moodId: 'Kaligrafi Modern',  moodEn: 'Modern Script' },
    { id: 'aston',            name: 'Aston Script',         family: '"Aston Script", Georgia, serif',         cat: 'script',  weight: 400, style: 'normal', moodId: 'Tipis Undangan',    moodEn: 'Fine Wedding' },
    { id: 'photo_sig',        name: 'Photograph Signature', family: '"Photograph Signature", Georgia, serif', cat: 'script',  weight: 400, style: 'normal', moodId: 'Tanda Tangan',      moodEn: 'Signature Mark' },
    { id: 'brittany',         name: 'Brittany Signature',   family: '"Brittany Signature", Georgia, serif',   cat: 'script',  weight: 400, style: 'normal', moodId: 'Anggun Natural',    moodEn: 'Graceful Natural' },
    { id: 'cerita_senja',     name: 'Cerita Senja',         family: '"Cerita Senja", Georgia, serif',         cat: 'script',  weight: 400, style: 'normal', moodId: 'Hangat Romantis',   moodEn: 'Warm Romantic' },
    { id: 'alex_brush',       name: 'Alex Brush',           family: '"Alex Brush", Georgia, serif',           cat: 'script',  weight: 400, style: 'normal', moodId: 'Klasik Mengalir',   moodEn: 'Classic Flowing' },
    { id: 'authentic_sig',    name: 'Authentic Signature',  family: '"Authentic Signature", Georgia, serif',  cat: 'script',  weight: 400, style: 'normal', moodId: 'Goresan Cepat',     moodEn: 'Quick Signature' },
    { id: 'thesignature',     name: 'Thesignature',         family: '"Thesignature", Georgia, serif',         cat: 'script',  weight: 400, style: 'normal', moodId: 'Minimalis Halus',   moodEn: 'Refined Minimal' }
  ];

  const FONT_MIX_QUICK_PAIRS = [
    { id: 'ed_lux',   labelId: 'Editorial Luxury',  labelEn: 'Editorial Luxury',  title: 'boska',         accent: 'boska_italic',  sans: 'switzer',      lockup: 'stack' },
    { id: 'mod_std',  labelId: 'Modern Studio',     labelEn: 'Modern Studio',     title: 'cabinet',       accent: 'photo_sig',     sans: 'satoshi',      lockup: 'top_accent' },
    { id: 'rom_scr',  labelId: 'Romantic Script',   labelEn: 'Romantic Script',   title: 'melodrama',     accent: 'telma',         sans: 'general_sans', lockup: 'overlap' },
    { id: 'mono_art', labelId: 'Monochrome Art',    labelEn: 'Monochrome Art',    title: 'le_murmure',    accent: 'migra_italic',  sans: 'apfel',        lockup: 'top_accent' }
  ];

  function getFontMixItem(id) {
    return FONT_MIX_CATALOG.find(f => f.id === id) || null;
  }

  function validateFontMix(titleId, accentId, sansId) {
    const t = getFontMixItem(titleId);
    const a = getFontMixItem(accentId);
    const s = getFontMixItem(sansId);
    if (!t || !s) return { level: 'ok', msgId: 'Harmonis & siap pakai', msgEn: 'Balanced & ready' };
    if (a && t.cat === 'script' && a.cat === 'script') {
      return { level: 'warn', msgId: 'Hindari Script + Script — mudah tabrakan & kurang terbaca', msgEn: 'Avoid Script + Script — clashes and reduces legibility' };
    }
    if (a && t.cat === 'display' && a.cat === 'display' && t.id !== a.id) {
      return { level: 'warn', msgId: '2 Display berat sekaligus terasa ramai — pakai italic serif/script', msgEn: 'Two heavy display fonts feel busy — pair with italic serif or script' };
    }
    if (s.cat === 'script') {
      return { level: 'warn', msgId: 'Body/Folio sebaiknya Sans bersih agar tanggal & nomor tajam', msgEn: 'Keep Body/Folio as a clean Sans for sharp legibility' };
    }
    if (t.cat === 'serif' && s.cat === 'sans') {
      return { level: 'ok', msgId: 'Harmonis (Serif + Sans klasik editorial)', msgEn: 'Balanced (Classic Serif + Sans editorial)' };
    }
    if (t.cat === 'display' && s.cat === 'sans') {
      return { level: 'ok', msgId: 'Harmonis (Display kontras + Sans bersih)', msgEn: 'Balanced (Contrasting Display + Clean Sans)' };
    }
    if (t.cat === 'sans' && s.cat === 'sans') {
      return { level: 'ok', msgId: 'Harmonis (Minimalis Swiss — jaga kontras ukuran)', msgEn: 'Balanced (Swiss minimal — keep strong size contrast)' };
    }
    return { level: 'ok', msgId: 'Kombinasi aman & proporsional', msgEn: 'Safe & balanced pairing' };
  }

  function resolveFontPair(fontId, fontMix) {
    if (fontMix && fontMix.enabled) {
      const t = getFontMixItem(fontMix.title) || getFontMixItem('boska');
      const a = fontMix.accent && fontMix.accent !== 'none' ? getFontMixItem(fontMix.accent) : t;
      const s = getFontMixItem(fontMix.sans) || getFontMixItem('switzer');
      return {
        id: 'custom_mix',
        name: `${t.name} Mix`,
        title: t.family,
        script: (a || t).family,
        sans: s.family,
        lockup: fontMix.lockup || 'stack'
      };
    }
    return FONT_PAIRINGS[fontId] || FONT_PAIRINGS.editorial;
  }

  const STICKERS = {
    none:                   { id: 'none',                   labelId: 'Tanpa Ornamen',               labelEn: 'None' },
    wax_seal:               { id: 'wax_seal',               labelId: 'Stempel Lilin Emas',          labelEn: 'Gold Wax Seal' },
    washi_tape:             { id: 'washi_tape',             labelId: 'Washi Tape Krem (Dual)',      labelEn: 'Cream Washi Tape' },
    'png:washi-red':        { id: 'png:washi-red',        labelId: 'Washi Tape Merah Kertas',     labelEn: 'Red Washi Tape',       anchor: 'top_center', scale: 0.16 },
    'png:paper-aged':       { id: 'png:paper-aged',       labelId: 'Kertas Sobek Vintage',        labelEn: 'Aged Torn Paper',      anchor: 'bot_left',   scale: 0.24 },
    'png:paper-white':      { id: 'png:paper-white',      labelId: 'Kertas Kapas Sobek Putih',    labelEn: 'White Cotton Scrap',   anchor: 'bot_right',  scale: 0.24 },
    'png:paper-post':       { id: 'png:paper-post',       labelId: 'Sobekan Kartu Pos Antik',     labelEn: 'Antique Post Scrap',   anchor: 'bot_left',   scale: 0.26 },
    'png:floral-peony':     { id: 'png:floral-peony',     labelId: 'Bunga Peony Cat Air',         labelEn: 'Watercolor Peony',     anchor: 'top_right',  scale: 0.22 },
    'png:floral-corner-blue':{ id: 'png:floral-corner-blue',labelId: 'Bunga Sudut Biru-Putih',     labelEn: 'Blue Floral Corner',   anchor: 'top_right',  scale: 0.24 },
    'png:floral-blush':     { id: 'png:floral-blush',     labelId: 'Buket Mawar Blush',           labelEn: 'Blush Rose Bouquet',   anchor: 'bot_left',   scale: 0.22 },
    'png:floral-blue':      { id: 'png:floral-blue',      labelId: 'Buket Hydrangea Biru',        labelEn: 'Blue Hydrangea',       anchor: 'bot_right',  scale: 0.22 },
    'png:floral-magnolia':  { id: 'png:floral-magnolia',  labelId: 'Bunga Magnolia Putih',        labelEn: 'White Magnolia',       anchor: 'top_right',  scale: 0.22 },
    'png:floral-blossom':   { id: 'png:floral-blossom',   labelId: 'Ranting Bunga Putih',         labelEn: 'Blossom Branch',       anchor: 'top_left',   scale: 0.20 },
    'png:floral-babybreath':{ id: 'png:floral-babybreath',labelId: 'Tangkai Baby\'s Breath',      labelEn: 'Baby\'s Breath',       anchor: 'bot_right',  scale: 0.19 },
    'png:floral-lavender':  { id: 'png:floral-lavender',  labelId: 'Buket Lavender Kering',       labelEn: 'Dried Lavender',       anchor: 'bot_left',   scale: 0.19 },
    'png:floral-dried':     { id: 'png:floral-dried',     labelId: 'Buket Bunga Kering Boho',     labelEn: 'Dried Boho Bouquet',   anchor: 'bot_left',   scale: 0.19 },
    'png:env-sage':         { id: 'png:env-sage',         labelId: 'Amplop Sage + Segel Lilin',   labelEn: 'Sage Envelope',        anchor: 'bot_right',  scale: 0.22 },
    'png:env-ivory':        { id: 'png:env-ivory',        labelId: 'Amplop Krem + Baby\'s Breath',labelEn: 'Ivory Envelope',      anchor: 'bot_right',  scale: 0.22 },
    'png:env-redwax':       { id: 'png:env-redwax',       labelId: 'Amplop Antik Segel Merah',    labelEn: 'Red Wax Envelope',     anchor: 'bot_left',   scale: 0.22 },
    'png:env-kraft':        { id: 'png:env-kraft',        labelId: 'Surat Kraft Vintage',         labelEn: 'Kraft Letter',         anchor: 'bot_right',  scale: 0.22 },
    'png:stamp-love':       { id: 'png:stamp-love',       labelId: 'Kartu Pos Hati Pink',         labelEn: 'Love Postcard Stamp',  anchor: 'bot_left',   scale: 0.20 },
    'png:stamp-wildflower': { id: 'png:stamp-wildflower', labelId: 'Perangko Wildflower 10c',     labelEn: 'Wildflower Stamp',     anchor: 'bot_right',  scale: 0.19 },
    'png:stamp-daisy':      { id: 'png:stamp-daisy',      labelId: 'Perangko Daisy 10c',          labelEn: 'Daisy Stamp',          anchor: 'bot_left',   scale: 0.19 },
    'png:stamp-rose':       { id: 'png:stamp-rose',       labelId: 'Perangko Mawar Antik',        labelEn: 'Antique Rose Stamp',   anchor: 'top_left',   scale: 0.17 },
    'png:stamp-red':        { id: 'png:stamp-red',        labelId: 'Perangko Cap Merah',          labelEn: 'Red Seal Stamp',       anchor: 'bot_right',  scale: 0.16 },
    'png:stamps-cluster':   { id: 'png:stamps-cluster',   labelId: 'Rangkaian Perangko Atas',     labelEn: 'Top Stamp Cluster',    anchor: 'top_edge',   scale: 0.36 },
    'png:quote-everything': { id: 'png:quote-everything', labelId: 'Kliping "You Are My Everything"',labelEn: 'Quote Clipping',      anchor: 'bot_right',  scale: 0.22 },
    'png:quote-loveable':   { id: 'png:quote-loveable',   labelId: 'Kliping Definisi "Love"',     labelEn: 'Love Definition Note', anchor: 'bot_left',   scale: 0.20 },
    'png:botanical-note-red':  { id: 'png:botanical-note-red',  labelId: 'Catatan Bunga Merah',       labelEn: 'Red Botanical Note',   anchor: 'bot_left',   scale: 0.20 },
    'png:botanical-note-snow': { id: 'png:botanical-note-snow', labelId: 'Catatan Bunga Putih',       labelEn: 'Snowdrop Note',        anchor: 'bot_right',  scale: 0.20 },
    'png:botanical-arch-yellow':{id: 'png:botanical-arch-yellow',labelId: 'Kliping Bunga Kuning',      labelEn: 'Yellow Arch Scrap',    anchor: 'bot_left',   scale: 0.22 },
    'png:kraft-parcel':        { id: 'png:kraft-parcel',        labelId: 'Paket Kraft Tali Rami',     labelEn: 'Kraft Twine Parcel',   anchor: 'bot_right',  scale: 0.22 },
    'png:botanical-weave':     { id: 'png:botanical-weave',     labelId: 'Kolase Anyaman & Surat',    labelEn: 'Woven Letter Collage', anchor: 'bot_left',   scale: 0.22 },
    'png:postmark-circle':     { id: 'png:postmark-circle',     labelId: 'Cap Pos Bulat Vintage',     labelEn: 'Vintage Circle Stamp', anchor: 'top_right',  scale: 0.18 },
    'png:pack-sage-1':         { id: 'png:pack-sage-1',         labelId: 'Set Sage: Washi & Pita 1',  labelEn: 'Sage Pack 1',          anchor: 'bot_right',  scale: 0.18 },
    'png:pack-sage-2':         { id: 'png:pack-sage-2',         labelId: 'Set Sage: Bunga & Daun 2',  labelEn: 'Sage Pack 2',          anchor: 'top_right',  scale: 0.18 },
    'png:pack-sage-3':         { id: 'png:pack-sage-3',         labelId: 'Set Sage: Segel Lilin 3',   labelEn: 'Sage Pack 3',          anchor: 'bot_left',   scale: 0.16 },
    'png:pack-vintage-1':      { id: 'png:pack-vintage-1',      labelId: 'Set Vintage: Renda Kertas', labelEn: 'Vintage Doily',        anchor: 'bot_left',   scale: 0.20 },
    'png:pack-vintage-2':      { id: 'png:pack-vintage-2',      labelId: 'Set Vintage: Catatan Sobek',labelEn: 'Vintage Torn Note',    anchor: 'bot_right',  scale: 0.20 },
    'png:pack-vintage-3':      { id: 'png:pack-vintage-3',      labelId: 'Set Vintage: Klip Emas',    labelEn: 'Vintage Gold Clip',    anchor: 'top_center', scale: 0.14 },
    'png:heart-var-1':         { id: 'png:heart-var-1',         labelId: 'Perangko Hati Bulat',       labelEn: 'Round Heart Stamp',    anchor: 'bot_left',   scale: 0.14 },
    'png:heart-var-2':         { id: 'png:heart-var-2',         labelId: 'Perangko Hati Pos',         labelEn: 'Wave Heart Stamp',     anchor: 'bot_right',  scale: 0.15 },
    'png:heart-var-3':         { id: 'png:heart-var-3',         labelId: 'Perangko Hati Vertikal',    labelEn: 'Tall Heart Stamp',     anchor: 'top_left',   scale: 0.14 },
    'png:wax-seal-sage':       { id: 'png:wax-seal-sage',       labelId: 'Segel Lilin Daun Sage',     labelEn: 'Sage Leaf Wax Seal',   anchor: 'bot_right',  scale: 0.16 },
    'png:tag-olive-twine':     { id: 'png:tag-olive-twine',     labelId: 'Label Kraft Olive & Tali',  labelEn: 'Olive Kraft Hangtag',  anchor: 'top_left',   scale: 0.18 },
    'png:pack-sage-4':         { id: 'png:pack-sage-4',         labelId: 'Set Sage: Ornamen 4',       labelEn: 'Sage Pack 4',          anchor: 'bot_right',  scale: 0.18 },
    'png:pack-sage-5':         { id: 'png:pack-sage-5',         labelId: 'Set Sage: Ornamen 5',       labelEn: 'Sage Pack 5',          anchor: 'top_left',   scale: 0.18 },
    'png:pack-vintage-5':      { id: 'png:pack-vintage-5',      labelId: 'Set Vintage: Ornamen 5',    labelEn: 'Vintage Pack 5',       anchor: 'bot_right',  scale: 0.18 },
    'png:pack-vintage-7':      { id: 'png:pack-vintage-7',      labelId: 'Set Vintage: Ornamen 7',    labelEn: 'Vintage Pack 7',       anchor: 'top_right',  scale: 0.18 },
    'png:pack-vintage-8':      { id: 'png:pack-vintage-8',      labelId: 'Set Vintage: Ornamen 8',    labelEn: 'Vintage Pack 8',       anchor: 'bot_left',   scale: 0.18 },
    'png:wax-black-heart': { id: 'png:wax-black-heart', labelId: 'Wax Seal Hitam (Hati)', labelEn: 'Black Heart Wax Seal', anchor: 'bot_right', scale: 0.14 },
    'png:wax-black-blank': { id: 'png:wax-black-blank', labelId: 'Wax Seal Hitam Matte', labelEn: 'Matte Black Wax Seal', anchor: 'bot_right', scale: 0.14 },
    'png:wax-emerald-gold': { id: 'png:wax-emerald-gold', labelId: 'Wax Seal Zamrud Emas', labelEn: 'Emerald Gold Wax Seal', anchor: 'bot_right', scale: 0.14 },
    'png:wax-navy-moon': { id: 'png:wax-navy-moon', labelId: 'Wax Seal Navy Bulan', labelEn: 'Navy Moon Wax Seal', anchor: 'bot_right', scale: 0.14 },
    'png:wax-burgundy-forest': { id: 'png:wax-burgundy-forest', labelId: 'Wax Seal Burgundy Rim', labelEn: 'Burgundy Botanical Seal', anchor: 'bot_right', scale: 0.14 },
    'png:wax-ivory-blossom': { id: 'png:wax-ivory-blossom', labelId: 'Wax Seal Ivory Bunga', labelEn: 'Ivory Blossom Wax Seal', anchor: 'bot_right', scale: 0.14 },
    'png:wax-cream-gold': { id: 'png:wax-cream-gold', labelId: 'Wax Seal Krem Emas', labelEn: 'Cream Gold Wax Seal', anchor: 'bot_right', scale: 0.14 },
    'png:wax-blush-rose': { id: 'png:wax-blush-rose', labelId: 'Wax Seal Blush Mawar', labelEn: 'Blush Rose Wax Seal', anchor: 'bot_right', scale: 0.14 },
    'png:tape-crimson': { id: 'png:tape-crimson', labelId: 'Tape Kertas Merah', labelEn: 'Crimson Masking Tape', anchor: 'top_center', scale: 0.18 },
    'png:tape-frosted-clear': { id: 'png:tape-frosted-clear', labelId: 'Tape Frosted Transparan', labelEn: 'Frosted Clear Tape', anchor: 'top_center', scale: 0.18 },
    'png:tape-cream-pair': { id: 'png:tape-cream-pair', labelId: 'Tape Krem Minimalis', labelEn: 'Minimal Cream Tape', anchor: 'top_center', scale: 0.19 },
    'png:tape-silver-crinkle': { id: 'png:tape-silver-crinkle', labelId: 'Tape Bening Kerut', labelEn: 'Crinkled Clear Tape', anchor: 'top_center', scale: 0.2 },
    'png:tape-gray-paper': { id: 'png:tape-gray-paper', labelId: 'Tape Abu Matte', labelEn: 'Matte Gray Tape', anchor: 'top_center', scale: 0.19 },
    'png:tape-beige-paper': { id: 'png:tape-beige-paper', labelId: 'Tape Beige Vintage', labelEn: 'Distressed Beige Tape', anchor: 'top_center', scale: 0.19 },
    'png:corner-baroque-teal': { id: 'png:corner-baroque-teal', labelId: 'Sudut Baroque Teal', labelEn: 'Teal Baroque Corner', anchor: 'top_left', scale: 0.22 },
    'png:corner-ivory-gold': { id: 'png:corner-ivory-gold', labelId: 'Sudut Mawar Ivory Emas', labelEn: 'Ivory Gold Corner', anchor: 'bot_left', scale: 0.22 },
    'png:corner-gold-classic': { id: 'png:corner-gold-classic', labelId: 'Sudut Ukiran Emas', labelEn: 'Classic Gold Corner', anchor: 'bot_left', scale: 0.22 },
    'png:corner-champagne': { id: 'png:corner-champagne', labelId: 'Sudut Baroque Champagne', labelEn: 'Champagne Baroque Corner', anchor: 'bot_left', scale: 0.22 },
    'png:corner-gold-slim': { id: 'png:corner-gold-slim', labelId: 'Sudut Emas Ramping', labelEn: 'Slim Antique Gold Corner', anchor: 'top_left', scale: 0.2 },
    'png:corner-navy-gold': { id: 'png:corner-navy-gold', labelId: 'Sudut Navy & Emas', labelEn: 'Navy Gold Corner', anchor: 'top_left', scale: 0.22 },
    'png:corner-emerald-crimson': { id: 'png:corner-emerald-crimson', labelId: 'Sudut Zamrud & Merah', labelEn: 'Emerald Crimson Corner', anchor: 'bot_left', scale: 0.22 },
    'png:corner-pearl-baroque': { id: 'png:corner-pearl-baroque', labelId: 'Sudut Pearl Baroque', labelEn: 'Pearl Baroque Corner', anchor: 'top_left', scale: 0.22 },
    'png:env-forest-wax': { id: 'png:env-forest-wax', labelId: 'Amplop Hijau Hutan', labelEn: 'Forest Green Envelope', anchor: 'bot_right', scale: 0.22 },
    'png:env-navy-wax': { id: 'png:env-navy-wax', labelId: 'Amplop Navy Segel Emas', labelEn: 'Navy Wax Envelope', anchor: 'bot_right', scale: 0.22 },
    'png:film-strip-vintage': { id: 'png:film-strip-vintage', labelId: 'Strip Film 35mm Sepia', labelEn: '35mm Vintage Film Strip', anchor: 'bot_center', scale: 0.3 },
    'png:film-reel-mono': { id: 'png:film-reel-mono', labelId: 'Rol Film Analog Mono', labelEn: 'Monochrome Film Reel', anchor: 'bot_right', scale: 0.24 },
    'png:lineart-deer': { id: 'png:lineart-deer', labelId: 'Line-Art Rusa Minimal', labelEn: 'Minimal Line-Art Deer', anchor: 'bot_right', scale: 0.18 },
    'png:lineart-dove': { id: 'png:lineart-dove', labelId: 'Line-Art Merpati Minimal', labelEn: 'Minimal Line-Art Dove', anchor: 'top_right', scale: 0.16 },
    stamp_heart:            { id: 'stamp_heart',            labelId: 'Perangko Hati Mini',          labelEn: 'Mini Heart Stamp' },
    floral_corner:          { id: 'floral_corner',          labelId: 'Bunga Sudut Peony',           labelEn: 'Peony Corner' },
    monogram_crest:         { id: 'monogram_crest',         labelId: 'Lencana Monogram',            labelEn: 'Monogram Crest' },
    editorial_rule:         { id: 'editorial_rule',         labelId: 'Garis & Bintang',             labelEn: 'Editorial Rule' },
    date_badge:             { id: 'date_badge',             labelId: 'Kartu Tanggal',               labelEn: 'Date Stack Card' },
    custom_png:             { id: 'custom_png',             labelId: 'Unggah Stiker / Logo PNG',    labelEn: 'Custom PNG Sticker' }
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
    carousel_45:  { mode: 'carousel', id: 'carousel_45',  label: 'Feed IG 4:5 (1080×1350)',   labelEn: 'IG Feed 4:5 (1080×1350)',   w: 1080, h: 1350, cmW: 9.14,  cmH: 11.43, isSpread: false },
    carousel_34:  { mode: 'carousel', id: 'carousel_34',  label: 'Feed 3:4 (1080×1440)',      labelEn: 'Feed 3:4 (1080×1440)',      w: 1080, h: 1440, cmW: 9.14,  cmH: 12.19, isSpread: false },
    carousel_11:  { mode: 'carousel', id: 'carousel_11',  label: 'Persegi 1:1 (1080×1080)',   labelEn: 'Square 1:1 (1080×1080)',    w: 1080, h: 1080, cmW: 9.14,  cmH: 9.14,  isSpread: false },
    carousel_916: { mode: 'carousel', id: 'carousel_916', label: 'Story / Reels 9:16 (1080×1920)', labelEn: 'Story / Reels 9:16 (1080×1920)', w: 1080, h: 1920, cmW: 9.14, cmH: 16.26, isSpread: false },
    carousel_169: { mode: 'carousel', id: 'carousel_169', label: 'Layar Lebar 16:9 (1920×1080)', labelEn: 'Widescreen 16:9 (1920×1080)', w: 1920, h: 1080, cmW: 16.26, cmH: 9.14, isSpread: false },
    mag_15x15:    { mode: 'magazine', id: 'mag_15x15',    label: '15 × 15 cm',                labelEn: '15 × 15 cm',                baseW: 15, baseH: 15, w: 3543, h: 1772, cmW: 30, cmH: 15, isSpread: true },
    mag_15x21:    { mode: 'magazine', id: 'mag_15x21',    label: '15 × 21 cm (A5)',           labelEn: '15 × 21 cm (A5)',           baseW: 15, baseH: 21, w: 3543, h: 2480, cmW: 30, cmH: 21, isSpread: true },
    mag_20x25:    { mode: 'magazine', id: 'mag_20x25',    label: '20 × 25 cm',                labelEn: '20 × 25 cm',                baseW: 20, baseH: 25, w: 4724, h: 2953, cmW: 40, cmH: 25, isSpread: true },
    mag_20x30:    { mode: 'magazine', id: 'mag_20x30',    label: '20 × 30 cm',                labelEn: '20 × 30 cm',                baseW: 20, baseH: 30, w: 4724, h: 3543, cmW: 40, cmH: 30, isSpread: true },
    mag_30x20:    { mode: 'magazine', id: 'mag_30x20',    label: '30 × 20 cm (Lanskap)',      labelEn: '30 × 20 cm (Landscape)',    baseW: 30, baseH: 20, w: 7087, h: 2362, cmW: 60, cmH: 20, isSpread: true },
    mag_25x30:    { mode: 'magazine', id: 'mag_25x30',    label: '25 × 30 cm',                labelEn: '25 × 30 cm',                baseW: 25, baseH: 30, w: 5906, h: 3543, cmW: 50, cmH: 30, isSpread: true },
    mag_30x30:    { mode: 'magazine', id: 'mag_30x30',    label: '30 × 30 cm',                labelEn: '30 × 30 cm',                baseW: 30, baseH: 30, w: 7087, h: 3543, cmW: 60, cmH: 30, isSpread: true },
    mag_30x40:    { mode: 'magazine', id: 'mag_30x40',    label: '30 × 40 cm',                labelEn: '30 × 40 cm',                baseW: 30, baseH: 40, w: 7087, h: 4724, cmW: 60, cmH: 40, isSpread: true },
    mag_20x50:    { mode: 'magazine', id: 'mag_20x50',    label: '20 × 50 cm (Bentang 50×20)', labelEn: '20 × 50 cm (Spread 50×20)', baseW: 50, baseH: 20, w: 5906, h: 2362, cmW: 50, cmH: 20, isSpread: true, wideSpread: true },
    mag_20x60:    { mode: 'magazine', id: 'mag_20x60',    label: '20 × 60 cm (Bentang 60×20)', labelEn: '20 × 60 cm (Spread 60×20)', baseW: 60, baseH: 20, w: 7087, h: 2362, cmW: 60, cmH: 20, isSpread: true, wideSpread: true },
    mag_25x60:    { mode: 'magazine', id: 'mag_25x60',    label: '25 × 60 cm (Bentang 60×25)', labelEn: '25 × 60 cm (Spread 60×25)', baseW: 60, baseH: 25, w: 7087, h: 2953, cmW: 60, cmH: 25, isSpread: true, wideSpread: true }
  };

  function resolvePreset(presetId, magBasis = 'closed', bleedMm = 0) {
    const p = PRESETS[presetId] || PRESETS.carousel_45;
    if (p.mode !== 'magazine') return { ...p, bleedCm: 0, bleedMm: 0, trimCmW: p.cmW, trimCmH: p.cmH };
    const bleedCm = Math.max(0, Number(bleedMm) || 0) / 10;
    const trimCmW = (magBasis === 'spread' || p.wideSpread) ? p.baseW : p.baseW * 2;
    const trimCmH = p.baseH;
    const totalCmW = trimCmW + bleedCm * 2;
    const totalCmH = trimCmH + bleedCm * 2;
    const dpi = 300;
    const rawW = Math.round(totalCmW * dpi / 2.54);
    const rawH = Math.round(totalCmH * dpi / 2.54);
    const maxEdge = 6400;
    const cap = Math.min(1, maxEdge / Math.max(rawW, rawH));
    return {
      ...p,
      trimCmW, trimCmH,
      cmW: totalCmW, cmH: totalCmH,
      bleedCm,
      bleedMm: Math.max(0, Number(bleedMm) || 0),
      w: Math.round(rawW * cap),
      h: Math.round(rawH * cap),
      dpi: Math.round(dpi * cap)
    };
  }

  // Normalized slots [x, y, w, h, rotDeg?]

  function getSpreadMetrics(preset, bleedMm = 0, safeMm = 8) {
    const isSpread = !!(preset && preset.isSpread);
    const cmW = Math.max(10, Number(preset && preset.cmW) || (isSpread ? 40 : 10));
    const cmH = Math.max(10, Number(preset && preset.cmH) || (isSpread ? 30 : 12));
    const bleedCm = Math.max(0, Number(bleedMm) || 0) / 10;
    const safeCm = Math.max(2, Number(safeMm) || 8) / 10;
    const totalW = cmW + bleedCm * 2;
    const totalH = cmH + bleedCm * 2;
    const bx = bleedCm / totalW;
    const by = bleedCm / totalH;
    const sx = (bleedCm + safeCm) / totalW;
    const sy = (bleedCm + safeCm) / totalH;
    // Dynamic gutter half-width (~0.5 cm each side on physical book, minimum 1.4% of spread)
    const gutterHalf = isSpread ? Math.max(0.014, Math.min(0.032, 0.55 / totalW)) : 0;
    return {
      isSpread,
      trimBox: [bx, by, 1 - bx * 2, 1 - by * 2],
      safeBox: [sx, sy, 1 - sx * 2, 1 - sy * 2],
      gutter: isSpread ? [0.5 - gutterHalf, 0.5 + gutterHalf] : null,
      gutterHalf
    };
  }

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
            "id": "plaster_gallery",
            "nameId": "Galeri Plaster Halus",
            "nameEn": "Plaster Art Gallery",
            "descId": "Tekstur dinding plaster putih, garis tipis & bersih",
            "descEn": "White plaster wall texture, hairline rules & clean gallery",
            "themeId": "minimal",
            "textureId": "img:paper-plaster",
            "fontId": "apfel_clean",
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
                        "frameId": "matte",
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
                        "tplId": "m_3_left2_right1",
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
            ]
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
                        "frameId": "polaroid",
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
                        "frameId": "border",
                        "stickerId": "none",
                        "textureId": "img:paper-cotton"
                  },
                  {
                        "tplId": "c_trio_3",
                        "frameId": "rounded",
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
                        "frameId": "hairline",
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
                        "tplId": "m_overlap_inset_2",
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
            ]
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
                        "frameId": "oval_gold_2",
                        "stickerId": "wax_seal",
                        "textureId": "split_horizon"
                  },
                  {
                        "tplId": "c_vstrip_3",
                        "frameId": "hairline",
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
                        "frameId": "oval_crest",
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
                        "frameId": "border",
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
                        "tplId": "m_3_left2_right1",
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
            ]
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
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "img:corduroy-navy"
                  },
                  {
                        "tplId": "c_asym_inset_3",
                        "frameId": "border",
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
                        "frameId": "double_rule",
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
                        "tplId": "m_split_2",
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
            ]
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
                        "frameId": "hairline",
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
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_breather_landscape",
                        "frameId": "double_rule",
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
                        "frameId": "border",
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
            ]
      },
      {
            "id": "baroque_ivory_crest",
            "nameId": "Baroque Gading Klasik",
            "nameEn": "Ivory Carved Baroque",
            "descId": "Krem gading, bingkai ukiran ivory & surat segel",
            "descEn": "Ivory cream linen, carved ivory frame & sealed envelope",
            "themeId": "ivory",
            "textureId": "img:linen-beige",
            "fontId": "gambarino_switzer",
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
                        "frameId": "hairline",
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
                        "frameId": "matte",
                        "stickerId": "none",
                        "textureId": "img:linen-beige"
                  },
                  {
                        "tplId": "c_scrapbook_3",
                        "frameId": "torn",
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
                        "frameId": "border",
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
                        "tplId": "m_pano_1",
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
            ]
      },
      {
            "id": "dusty_blue_corduroy",
            "nameId": "Korduroi Dusty Blue",
            "nameEn": "Dusty Blue Corduroy",
            "descId": "Korduroi biru lembut, bunga sudut & sudut siku",
            "descEn": "Soft blue corduroy, corner brackets & hydrangea florals",
            "themeId": "dusty_blue",
            "textureId": "img:corduroy-blue",
            "fontId": "classic",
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
                        "frameId": "hairline",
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
                        "frameId": "polaroid_wide",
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
                        "frameId": "border",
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
                        "tplId": "m_bleed_strip_1",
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
            ]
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
                        "frameId": "torn",
                        "stickerId": "png:pack-sage-1",
                        "textureId": "linen"
                  },
                  {
                        "tplId": "c_overlap_2",
                        "frameId": "hairline",
                        "stickerId": "png:pack-sage-2",
                        "textureId": "img:corduroy-green"
                  },
                  {
                        "tplId": "c_breather_portrait",
                        "frameId": "matte",
                        "stickerId": "png:tag-olive-twine",
                        "textureId": "img:corduroy-green",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_split_2h",
                        "frameId": "border",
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
                        "frameId": "double_rule",
                        "stickerId": "png:env-sage",
                        "textureId": "img:corduroy-green"
                  },
                  {
                        "tplId": "c_edge_full",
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
                        "tplId": "m_6_top3_bot3_asym",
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
            ]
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
                        "frameId": "matte_dark",
                        "stickerId": "none",
                        "textureId": "img:corduroy-espresso"
                  },
                  {
                        "tplId": "c_polaroid_2",
                        "frameId": "polaroid",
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
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "img:corduroy-espresso",
                        "bwPattern": "alt"
                  },
                  {
                        "tplId": "c_grid_6",
                        "frameId": "border",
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
                        "tplId": "m_7_top1_bot6",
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
            ]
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
                        "tplId": "c_scrapbook_3",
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
                        "frameId": "matte",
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
                        "frameId": "polaroid",
                        "stickerId": "png:botanical-weave",
                        "textureId": "linen"
                  },
                  {
                        "tplId": "c_mosaic_5",
                        "frameId": "rounded",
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
                        "tplId": "c_grid_4",
                        "frameId": "border",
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
                        "tplId": "m_wide_2stack_3",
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
            ]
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
                        "frameId": "polaroid",
                        "stickerId": "png:quote-everything",
                        "textureId": "img:paper-cream",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_vstrip_3",
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "img:paper-cotton"
                  },
                  {
                        "tplId": "c_breather_portrait",
                        "frameId": "oval_champagne",
                        "stickerId": "editorial_rule",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_split_2h",
                        "frameId": "matte",
                        "stickerId": "none",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_grid_6",
                        "frameId": "border",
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
            ]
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
                        "frameId": "oval_floral_blue",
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
                        "frameId": "matte",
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
                        "frameId": "clean",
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
                        "tplId": "m_breather_left_1",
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
            ]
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
                        "tplId": "m_6_top3_bot3_asym",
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
            ]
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
                        "frameId": "polaroid",
                        "stickerId": "png:stamp-wildflower",
                        "textureId": "img:linen-beige"
                  },
                  {
                        "tplId": "c_story_split",
                        "frameId": "double_rule",
                        "stickerId": "editorial_rule",
                        "textureId": "img:paper-cream",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_vstrip_3",
                        "frameId": "border",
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
                        "frameId": "rounded",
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
                        "tplId": "m_5_top2_bot3",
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
            ]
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
                        "tplId": "c_scrapbook_3",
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
                        "frameId": "polaroid",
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
                        "frameId": "polaroid_wide",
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
                        "tplId": "m_bleed_strip_1",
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
            ]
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
                        "frameId": "film35",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_polaroid_2",
                        "frameId": "polaroid",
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
                        "frameId": "border",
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
                        "tplId": "m_cols_3",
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
            ]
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
            ]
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
                        "frameId": "polaroid",
                        "stickerId": "png:heart-var-2",
                        "textureId": "img:paper-cotton",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_arch_hero",
                        "frameId": "arch",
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
                        "frameId": "matte",
                        "stickerId": "none",
                        "textureId": "img:linen-beige"
                  },
                  {
                        "tplId": "c_top1_3bot",
                        "frameId": "border",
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
                        "tplId": "m_breather_left_1",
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
            ]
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
                        "tplId": "c_overlap_duo_top",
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
            ]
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
                        "tplId": "c_filmstrip_3",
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
                        "filter": "bw"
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
                        "filter": "bw"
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
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_asym_inset_3",
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "solid",
                        "filter": "noir"
                  },
                  {
                        "tplId": "c_grid_8_clean",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "solid",
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_full_1",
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
                        "tplId": "m_4_2x2_wide",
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
            ]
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
                        "frameId": "film35",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_scrapbook_3",
                        "frameId": "torn",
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
                        "frameId": "polaroid",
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
                        "tplId": "m_5_hero_4strip",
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
            ]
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
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_breather_portrait",
                        "frameId": "oval_gold_2",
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
                        "frameId": "border",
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
            ]
      },
      {
            "id": "sage_botanical",
            "nameId": "Sage Botanical & Baroque",
            "nameEn": "Sage Botanical",
            "descId": "Hijau sage, bingkai oval perunggu, amplop lilin & bunga lembut",
            "descEn": "Sage green, bronze oval frame, wax envelope & soft florals",
            "themeId": "sage",
            "textureId": "linen",
            "fontId": "classic",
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
                        "frameId": "arch",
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
                        "frameId": "polaroid",
                        "stickerId": "png:pack-sage-5",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_breather_landscape",
                        "frameId": "matte",
                        "stickerId": "png:tag-olive-twine",
                        "textureId": "linen"
                  },
                  {
                        "tplId": "c_trio_3",
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "linen"
                  },
                  {
                        "tplId": "c_grid_4",
                        "frameId": "border",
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
            ]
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
                        "frameId": "oval_champagne",
                        "stickerId": "png:floral-peony",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_story_split",
                        "frameId": "hairline",
                        "stickerId": "editorial_rule",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_split_2h",
                        "frameId": "double_rule",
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
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_grid_6",
                        "frameId": "border",
                        "stickerId": "none",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_top_bleed_quote",
                        "frameId": "clean",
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
            ]
      },
      {
            "id": "clean_gallery_print",
            "nameId": "Galeri Putih Cetak (Clean)",
            "nameEn": "Clean Print Gallery",
            "descId": "Putih bersih tanpa ornamen, margin lega & variasi grid cetak 1–12 foto",
            "descEn": "Clean white print spread, zero ornaments, 1–12 photo grids",
            "themeId": "minimal",
            "textureId": "solid",
            "fontId": "editorial",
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
            ]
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
                        "frameId": "oval_gold",
                        "stickerId": "floral_corner",
                        "textureId": "velvet"
                  },
                  {
                        "tplId": "c_bleed_top1_bot2",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "velvet",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_quote_slide",
                        "frameId": "torn",
                        "stickerId": "wax_seal",
                        "textureId": "velvet"
                  },
                  {
                        "tplId": "c_asym_3_air",
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_hero1_3strip",
                        "frameId": "rounded",
                        "stickerId": "editorial_rule",
                        "textureId": "velvet"
                  },
                  {
                        "tplId": "c_grid_6",
                        "frameId": "matte",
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
            ]
      },
      {
            "id": "midnight_classic",
            "nameId": "Midnight Classic",
            "nameEn": "Midnight Classic",
            "descId": "Navy bertekstur, oval monogram, strip 3 vertikal & galeri malam elegan",
            "descEn": "Textured navy, classic monogram oval, 3-strip & evening gallery",
            "themeId": "navy",
            "textureId": "grain",
            "fontId": "classic",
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
                        "frameId": "border",
                        "stickerId": "none",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_story_split",
                        "frameId": "double_rule",
                        "stickerId": "wax_seal",
                        "textureId": "img:corduroy-navy"
                  },
                  {
                        "tplId": "c_cols_3_clean",
                        "frameId": "matte",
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
                        "frameId": "rounded",
                        "stickerId": "editorial_rule",
                        "textureId": "img:corduroy-navy"
                  },
                  {
                        "tplId": "c_bleed_grid_4",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_grid_6",
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_top_bleed_quote",
                        "frameId": "oval",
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
            ]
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
                        "frameId": "border",
                        "stickerId": "none",
                        "textureId": "img:corduroy-espresso"
                  },
                  {
                        "tplId": "c_trio_3",
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_story_split",
                        "frameId": "torn",
                        "stickerId": "png:pack-vintage-1",
                        "textureId": "img:corduroy-espresso"
                  },
                  {
                        "tplId": "c_hero_inset_3",
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_grid_4",
                        "frameId": "matte",
                        "stickerId": "none",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_quote_slide",
                        "frameId": "oval_gold",
                        "stickerId": "wax_seal",
                        "textureId": "img:corduroy-espresso"
                  },
                  {
                        "tplId": "c_arch_hero",
                        "frameId": "arch",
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
            ]
      },
      {
            "id": "terracotta_boho",
            "nameId": "Terracotta Scrapbook",
            "nameEn": "Terracotta Scrapbook",
            "descId": "Terracotta hangat, washi tape, polaroid miring & kolase scrapbook",
            "descEn": "Warm terracotta, washi tape, torn paper & bohemian scrapbook",
            "themeId": "terracotta",
            "textureId": "linen",
            "fontId": "editorial",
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
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_overlap_inset_1",
                        "frameId": "matte",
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
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "linen"
                  },
                  {
                        "tplId": "c_asym_inset_3",
                        "frameId": "hairline",
                        "stickerId": "png:floral-dried",
                        "textureId": "grain",
                        "filter": "bw"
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
            ]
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
                        "frameId": "oval_floral_blue",
                        "stickerId": "none",
                        "textureId": "duotone_wash"
                  },
                  {
                        "tplId": "c_breather_portrait",
                        "frameId": "border",
                        "stickerId": "png:floral-blue",
                        "textureId": "duotone_wash"
                  },
                  {
                        "tplId": "c_trio_3",
                        "frameId": "rounded",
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
                        "frameId": "torn",
                        "stickerId": "monogram_crest",
                        "textureId": "duotone_wash"
                  },
                  {
                        "tplId": "c_asym_3_air",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "duotone_wash",
                        "filter": "bw"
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
            ]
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
                        "frameId": "border",
                        "stickerId": "png:floral-babybreath",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_breather_portrait",
                        "frameId": "double_rule",
                        "stickerId": "floral_corner",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_cols_3_clean",
                        "frameId": "matte",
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
                        "frameId": "rounded",
                        "stickerId": "png:quote-loveable",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_bleed_trio",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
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
            ]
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
                        "frameId": "film35",
                        "stickerId": "date_badge",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_story_split",
                        "frameId": "double_rule",
                        "stickerId": "png:postmark-circle",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_split_2h",
                        "frameId": "matte",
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
                        "frameId": "torn",
                        "stickerId": "date_badge",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_bleed_grid_4",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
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
            ]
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
                        "filter": "bw"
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
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_letterbox_duo",
                        "frameId": "border",
                        "stickerId": "none",
                        "textureId": "solid",
                        "filter": "noir"
                  },
                  {
                        "tplId": "c_cinema_4",
                        "frameId": "film35",
                        "stickerId": "none",
                        "textureId": "solid",
                        "filter": "bw"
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
                        "frameId": "matte_dark",
                        "stickerId": "none",
                        "textureId": "solid",
                        "filter": "bw"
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
                        "frameId": "matte_dark",
                        "stickerId": "editorial_rule",
                        "textureId": "solid",
                        "filter": "bw"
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
            ]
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
                        "frameId": "border",
                        "stickerId": "none",
                        "textureId": "grain"
                  },
                  {
                        "tplId": "c_story_split",
                        "frameId": "double_rule",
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
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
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
            ]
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
                        "filter": "bw"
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
                        "frameId": "border",
                        "stickerId": "editorial_rule",
                        "textureId": "solid",
                        "filter": "bw"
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
                        "filter": "bw"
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
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_full_1",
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
            ]
      },
      {
            "id": "tuscan_olive_archive",
            "nameId": "Tuscan Clay & Olive",
            "nameEn": "Tuscan Clay & Olive",
            "descId": "Linen Mediterania, zaitun hangat, cap pos & komposisi berlapis",
            "descEn": "Warm Tuscan linen, olive accents, postmarks & layered spreads",
            "themeId": "tuscan",
            "textureId": "img:linen-beige",
            "fontId": "classic",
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
                        "frameId": "double_rule",
                        "stickerId": "date_badge",
                        "textureId": "img:linen-beige"
                  },
                  {
                        "tplId": "c_split_2h",
                        "frameId": "matte",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_trio_3",
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "img:linen-beige"
                  },
                  {
                        "tplId": "c_quote_slide",
                        "frameId": "torn",
                        "stickerId": "washi_tape",
                        "textureId": "img:linen-beige"
                  },
                  {
                        "tplId": "c_asym_3_air",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_grid_6",
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "img:linen-beige"
                  },
                  {
                        "tplId": "c_matte_1",
                        "frameId": "oval_champagne",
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
            ]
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
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_overlap_duo_top",
                        "frameId": "double_rule",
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
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_hero1_3strip",
                        "frameId": "matte",
                        "stickerId": "date_badge",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_asym_inset_3",
                        "frameId": "rounded",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_grid_8_clean",
                        "frameId": "hairline",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
                  },
                  {
                        "tplId": "c_full_1",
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
            ]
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
                        "frameId": "double_rule",
                        "stickerId": "png:pack-sage-1",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_split_2h",
                        "frameId": "matte",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "warm"
                  },
                  {
                        "tplId": "c_trio_3",
                        "frameId": "rounded",
                        "stickerId": "png:botanical-weave",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_quote_slide",
                        "frameId": "torn",
                        "stickerId": "png:floral-babybreath",
                        "textureId": "img:paper-cream"
                  },
                  {
                        "tplId": "c_asym_3_air",
                        "frameId": "clean",
                        "stickerId": "none",
                        "textureId": "grain",
                        "filter": "bw"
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
            ]
      }
];

  const DEFAULT_TEMPLATES = JSON.parse(JSON.stringify(TEMPLATES));
  const DEFAULT_SERIES_PRESETS = JSON.parse(JSON.stringify(SERIES_PRESETS));

  function getDefaultTemplates() {
    return JSON.parse(JSON.stringify(DEFAULT_TEMPLATES));
  }

  function getDefaultSeriesPresets() {
    return JSON.parse(JSON.stringify(DEFAULT_SERIES_PRESETS));
  }

  function applyPresetLibrary(lib) {
    if (!lib || typeof lib !== 'object') return false;
    if (lib.templates && typeof lib.templates === 'object') {
      if (Array.isArray(lib.templates.carousel)) {
        TEMPLATES.carousel.splice(0, TEMPLATES.carousel.length, ...JSON.parse(JSON.stringify(lib.templates.carousel)));
      }
      if (Array.isArray(lib.templates.magazine)) {
        TEMPLATES.magazine.splice(0, TEMPLATES.magazine.length, ...JSON.parse(JSON.stringify(lib.templates.magazine)));
      }
    }
    if (Array.isArray(lib.seriesPresets)) {
      const defaults = getDefaultSeriesPresets();
      const customOnly = lib.seriesPresets.filter(sp => sp && sp.isCustom).map(sp => JSON.parse(JSON.stringify(sp)));
      SERIES_PRESETS.splice(0, SERIES_PRESETS.length, ...customOnly, ...defaults);
    }
    return true;
  }

  // v5.2.13 Normalize all Magazine Series Presets: no ornaments/stickers, no photo frames, solid off-white background
  if (Array.isArray(SERIES_PRESETS)) {
    SERIES_PRESETS.forEach(sp => {
      if (!sp || !Array.isArray(sp.magazineSeq)) return;
      sp.magazineSeq.forEach(item => {
        if (!item) return;
        item.stickerId = 'none';
        item.frameId = 'clean';
        item.textureId = 'solid';
        const _GUTTER_SAFE_MAP = {
          m_pano_1: 'm_portrait_left_1',
          m_wide_band_1: 'm_breather_left_1',
          m_panoramic_quote: 'm_chapter_2',
          m_center_square_1: 'm_cover_2',
          m_bleed_strip_1: 'm_portrait_left_1',
          m_breather_float_1: 'm_breather_left_1',
          m_letterbox_239: 'm_cover_2',
          m_2_top_bottom_wide: 'm_split_2',
          m_overlap_inset_2: 'm_asym_2_wv',
          m_flank_3: 'm_asym_3',
          m_3_top1_bot2: 'm_wide_2stack_3',
          m_overlap_gallery_3: 'm_3_left2_right1',
          m_cinema_4: 'm_4_2x2_wide',
          m_4_hero_bot3: 'm_4_left1_stack3',
          m_5_center_flank4: 'm_hero1_grid4',
          m_center_flank6: 'm_hero1_grid6',
          m_7_top1_bot6: 'm_hero1_grid6'
        };
        if (item.tplId && _GUTTER_SAFE_MAP[item.tplId]) {
          item.tplId = _GUTTER_SAFE_MAP[item.tplId];
        }
      });
    });
  }

  function restoreDefaultPresets() {
    TEMPLATES.carousel.splice(0, TEMPLATES.carousel.length, ...getDefaultTemplates().carousel);
    TEMPLATES.magazine.splice(0, TEMPLATES.magazine.length, ...getDefaultTemplates().magazine);
    SERIES_PRESETS.splice(0, SERIES_PRESETS.length, ...getDefaultSeriesPresets());
    return true;
  }

  function inferMagCat(slotCount) {
    if (slotCount <= 1) return '1';
    if (slotCount === 2) return '2';
    if (slotCount <= 4) return '3-4';
    if (slotCount <= 6) return '5-6';
    return '7-12';
  }

  function extractTemplateFromPage(page, mode, name, existingId = null) {
    const m = mode === 'magazine' ? 'magazine' : 'carousel';
    const baseTpl = getTemplate(m, page && page.tplId);
    const cleanName = String(name || baseTpl.name || 'Custom Layout').trim().slice(0, 64) || 'Custom Layout';
    const baseSlots = Array.isArray(baseTpl.slots) ? baseTpl.slots : [];
    const boxKeys = (page && page.slotBoxes && typeof page.slotBoxes === 'object') ? Object.keys(page.slotBoxes).map(k => parseInt(k, 10)).filter(n => !isNaN(n)) : [];
    const maxBoxIdx = boxKeys.length ? Math.max(...boxKeys) + 1 : 0;
    const pgSlotsLen = Array.isArray(page && page.slots) ? page.slots.length : 0;
    const slotCount = (page && typeof page.slotCount === 'number')
      ? Math.max(0, page.slotCount)
      : Math.max(baseSlots.length, maxBoxIdx, pgSlotsLen);
    const slots = [];
    const slotMeta = [];
    for (let idx = 0; idx < slotCount; idx++) {
      const cb = page && page.slotBoxes && page.slotBoxes[idx];
      const def = baseSlots[idx];
      const sl = page && page.slots && page.slots[idx];
      const slRot = (sl && sl.rot) ? Number(sl.rot) : 0;
      if (Array.isArray(cb) && cb.length >= 4) {
        const boxArr = cb.slice(0, 5).map(n => Number(n) || 0);
        slots.push(boxArr);
      } else if (Array.isArray(def) && def.length >= 4) {
        slots.push(def.slice());
      } else {
        slots.push([0.15, 0.15, 0.5, 0.5]);
      }
      const meta = {};
      if (sl) {
        if (sl.shape && sl.shape !== 'auto') meta.shape = sl.shape;
        if (sl.rot) meta.rot = Number(sl.rot) || 0;
        if (sl.shadow && sl.shadow !== 'none') meta.shadow = sl.shadow;
        if (sl.flipX) meta.flipX = true;
        if (Number(sl.borderWidth) > 0) meta.borderWidth = Number(sl.borderWidth);
        if (sl.borderColor) meta.borderColor = sl.borderColor;
        if (sl.frameId) meta.frameId = sl.frameId;
      }
      slotMeta.push(meta);
    }
    const out = {
      id: existingId || ((m === 'magazine' ? 'm_custom_' : 'c_custom_') + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5)),
      name: cleanName,
      nameEn: cleanName,
      slots,
      hasTitle: Boolean((page && page.title && String(page.title).trim()) || baseTpl.hasTitle),
      isCustom: true
    };
    if (slotMeta.some(mObj => Object.keys(mObj).length > 0)) out.slotMeta = slotMeta;
    if (m === 'magazine') out.cat = inferMagCat(slots.length);
    const boolFlags = ['bottomTitle', 'bottomScrim', 'titleLeft', 'titleRight', 'hasQuote', 'quoteBottom', 'quoteHero', 'footer3', 'magMasthead', 'matteBg', 'microCorners', 'breather', 'overlapInset', 'letterbox', 'contactStrip'];
    boolFlags.forEach(k => { if (baseTpl[k]) out[k] = true; });
    if (page && page.quote && String(page.quote).trim()) out.hasQuote = true;
    if (m === 'magazine') {
      out.forceFrame = (page && page.frameId) ? page.frameId : 'clean';
    } else if (page && page.frameId) {
      out.forceFrame = page.frameId;
    } else if (baseTpl.forceFrame) {
      out.forceFrame = baseTpl.forceFrame;
    }
    return out;
  }

  function extractSeriesPresetFromState(stateObj, name, existingId = null) {
    const st = stateObj || {};
    const m = st.mode === 'magazine' ? 'magazine' : 'carousel';
    const existing = existingId ? SERIES_PRESETS.find(x => x.id === existingId) : null;
    const cleanName = String(name || (existing && existing.nameId) || 'Custom Series').trim().slice(0, 64) || 'Custom Series';
    const pages = Array.isArray(st.pages) ? st.pages : [];
    const buildSeq = (targetMode) => {
      if (!pages.length) {
        return [{ tplId: targetMode === 'magazine' ? 'm_pano_1' : 'c_hero_1', frameId: targetMode === 'magazine' ? 'clean' : (st.frameId || 'clean'), stickerId: 'none', textureId: st.textureId || 'solid' }];
      }
      return pages.slice(0, 10).map(pg => {
        const slot0Filter = (pg.slots && pg.slots[0] && pg.slots[0].filter && pg.slots[0].filter !== 'color')
          ? pg.slots[0].filter
          : null;
        const item = {
          tplId: pg.tplId || (targetMode === 'magazine' ? 'm_pano_1' : 'c_hero_1'),
          frameId: pg.frameId || (targetMode === 'magazine' ? 'clean' : (st.frameId || 'clean')),
          stickerId: pg.stickerId || 'none',
          textureId: pg.textureId || st.textureId || 'solid'
        };
        if (slot0Filter) item.filter = slot0Filter;
        return item;
      });
    };
    const fallbackOther = existing
      ? JSON.parse(JSON.stringify(m === 'carousel' ? existing.magazineSeq : existing.carouselSeq))
      : (m === 'carousel'
        ? [{ tplId: 'm_cover_2', frameId: 'clean', stickerId: 'none', textureId: 'solid' }, { tplId: 'm_split_2', frameId: 'clean', stickerId: 'none', textureId: 'solid' }]
        : [{ tplId: 'c_hero_1', frameId: st.frameId || 'clean', stickerId: 'none', textureId: st.textureId || 'solid' }, { tplId: 'c_split_2h', frameId: st.frameId || 'clean', stickerId: 'none', textureId: st.textureId || 'solid' }]);
    const desc = (existing && existing.descId) || (m === 'magazine' ? 'Preset cetak kustom pengguna' : 'Preset carousel kustom pengguna');
    return {
      id: existingId || ('sp_custom_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5)),
      nameId: cleanName,
      nameEn: cleanName,
      descId: desc,
      descEn: desc,
      themeId: st.themeId || 'velvet',
      textureId: st.textureId || 'solid',
      fontId: st.fontId || 'editorial',
      isCustom: true,
      carouselSeq: m === 'carousel' ? buildSeq('carousel') : fallbackOther,
      magazineSeq: m === 'magazine' ? buildSeq('magazine') : fallbackOther
    };
  }

  function getTemplate(mode, tplId) {
    const list = TEMPLATES[mode] || TEMPLATES.carousel;
    return list.find(t => t.id === tplId) || list[0] || { id: 'blank_fallback', name: 'Kanvas Kosong', nameEn: 'Blank Canvas', cat: '1', slots: [], hasTitle: false };
  }


  function getAdaptedSlots(tpl, canvasW, canvasH, bleedMm = 0) {
    const raw = (tpl && tpl.slots) || [];
    if (!raw.length) return raw;
    const ar = (canvasW && canvasH) ? (canvasW / Math.max(1, canvasH)) : (tpl.id && tpl.id.startsWith('m_') ? 1.45 : 0.8);
    const isMag = tpl.id && tpl.id.startsWith('m_');

    if (ar < 0.85) {
      if (isMag) {
        if (raw.length === 2 && Math.abs(raw[0][0] - raw[1][0]) > 0.25) {
          return [[0.06, 0.07, 0.88, 0.41], [0.06, 0.52, 0.88, 0.41]];
        }
        if (raw.length === 3 && raw.every(r => r[3] > 0.65)) {
          return [[0.06, 0.06, 0.88, 0.44], [0.06, 0.53, 0.42, 0.41], [0.52, 0.53, 0.42, 0.41]];
        }
        if (raw.length === 4 && raw.every(r => r[3] > 0.50)) {
          return [[0.06, 0.07, 0.42, 0.41], [0.52, 0.07, 0.42, 0.41], [0.06, 0.52, 0.42, 0.41], [0.52, 0.52, 0.42, 0.41]];
        }
      } else {
        if (ar < 0.65) {
          if (tpl.id === 'c_split_2h') return [[0.08, 0.14, 0.84, 0.35], [0.08, 0.52, 0.84, 0.35]];
          return raw.map(r => [r[0], 0.10 + r[1] * 0.80, r[2], r[3] * 0.80, r[4] || 0]);
        }
      }
    }

    if (!isMag && ar > 1.25) {
      if (tpl.id === 'c_split_2v') return [[0.05, 0.10, 0.43, 0.80], [0.52, 0.10, 0.43, 0.80]];
      if (tpl.id === 'c_filmstrip_3' || tpl.id === 'c_vstrip_3') {
        return [[0.05, 0.14, 0.28, 0.72], [0.36, 0.14, 0.28, 0.72], [0.67, 0.14, 0.28, 0.72]];
      }
      if (tpl.id === 'c_cinema_4') {
        return [[0.04, 0.14, 0.215, 0.72], [0.275, 0.14, 0.215, 0.72], [0.51, 0.14, 0.215, 0.72], [0.745, 0.14, 0.215, 0.72]];
      }
    }

    // v5.2.3 Extreme wide spread (e.g. 20x60 / 25x60) & bleed-aware gentle inset
    let out = raw;
    if (isMag && ar > 2.1 && !tpl.isPanoramic) {
      out = out.map(r => {
        const x = r[0], y = r[1], w = r[2], h = r[3], rot = r[4] || 0;
        if (x < 0.49 && x + w <= 0.50) {
          return [Math.max(0.025, x * 0.92 + 0.015), y, w * 0.96, h, rot];
        }
        if (x >= 0.50) {
          return [x + w * 0.02, y, w * 0.96, h, rot];
        }
        return r;
      });
    }
    if (isMag && bleedMm > 0 && !tpl.isPanoramic) {
      const bInset = Math.min(0.025, (Number(bleedMm) || 0) * 0.0022);
      out = out.map(r => {
        const [x, y, w, h, rot = 0] = r;
        const isEdgeBleed = (x <= 0.001 || y <= 0.001 || x + w >= 0.999 || y + h >= 0.999);
        if (isEdgeBleed) return r;
        return [x + bInset, y + bInset, Math.max(0.08, w - bInset * 2), Math.max(0.08, h - bInset * 2), rot];
      });
    }
    return out;
  }

  function createEmptySlot(photoId = null, filter = 'color') {
    return { photoId, zoom: 1, panX: 0, panY: 0, filter };
  }

  function createPage(mode, tplId, title = '', subtitle = '', overrides = {}) {
    const tpl = getTemplate(mode, tplId);
    return {
      id: 'pg_' + Math.random().toString(36).slice(2, 9),
      tplId: tpl.id,
      frameId: overrides.frameId || tpl.forceFrame || (mode === 'magazine' ? 'clean' : null),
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
      bgColor: overrides.bgColor || '',
      extraTexts: [],
      extraStickers: [],
      layers: null,
      slots: tpl.slots.map((_, i) => {
        const s = createEmptySlot(null, overrides.bwPattern === 'alt' && i % 2 === 1 ? 'bw' : 'color');
        const m = tpl.slotMeta && tpl.slotMeta[i];
        if (m) Object.assign(s, m);
        return s;
      })
    };
  }

  function changePageTemplate(page, mode, newTplId) {
    const tpl = getTemplate(mode, newTplId);
    const oldSlots = (page.slots || []).filter(s => s && s.photoId);
    page.tplId = tpl.id;
    if (tpl.forceFrame) page.frameId = tpl.forceFrame;
    delete page.slotCount;
    delete page.slotBoxes;
    delete page.hideMainText;
    delete page.hideFooter;
    delete page.hideQuote;
    page.slots = tpl.slots.map((_, idx) => {
      const prev = oldSlots[idx];
      const base = prev
        ? { ...prev, zoom: prev.zoom || 1, panX: prev.panX || 0, panY: prev.panY || 0, filter: prev.filter || 'color' }
        : createEmptySlot(null);
      const m = tpl.slotMeta && tpl.slotMeta[idx];
      if (m) Object.assign(base, m);
      return base;
    });
    ensurePageLayers(page, tpl);
    return page;
  }

  function ensurePageLayers(page, tpl) {
    if (!page) return [];
    if (!Array.isArray(page.extraTexts)) page.extraTexts = [];
    if (!Array.isArray(page.extraStickers)) page.extraStickers = [];
    if (!Array.isArray(page.slots)) page.slots = [];
    const tplSlotLen = (tpl && tpl.slots) ? tpl.slots.length : 0;
    const slotCount = typeof page.slotCount === 'number'
      ? Math.max(0, page.slotCount)
      : Math.max(tplSlotLen, page.slots.length);
    while (page.slots.length < slotCount) page.slots.push(createEmptySlot(null));
    const validMap = new Map();
    for (let i = 0; i < slotCount; i++) {
      validMap.set('slot:' + i, { uid: 'slot:' + i, kind: 'slot', idx: i, visible: true, locked: false, opacity: 1 });
    }
    if (page.stickerId && page.stickerId !== 'none') {
      validMap.set('sticker:main', { uid: 'sticker:main', kind: 'sticker', key: 'main', visible: true, locked: false, opacity: 1 });
    }
    page.extraStickers.forEach(xs => {
      if (xs && xs.id) validMap.set('xsticker:' + xs.id, { uid: 'xsticker:' + xs.id, kind: 'xsticker', refId: xs.id, visible: xs.visible !== false, locked: !!xs.locked, opacity: xs.opacity != null ? xs.opacity : 1 });
    });
    const hasMainText = !!((page.title && String(page.title).trim()) || (page.subtitle && String(page.subtitle).trim()));
    if (!page.hideMainText || hasMainText) {
      validMap.set('text:main', { uid: 'text:main', kind: 'text', key: 'main', visible: true, locked: false, opacity: 1 });
    }
    const hasQuote = !!(page.quote && String(page.quote).trim());
    if (hasQuote || (!page.hideQuote && tpl && (tpl.quoteHero || tpl.quoteBottom || tpl.titleLeft))) {
      validMap.set('quote:main', { uid: 'quote:main', kind: 'quote', key: 'main', visible: true, locked: false, opacity: 1 });
    }
    if (!page.hideFooter) {
      validMap.set('footer:main', { uid: 'footer:main', kind: 'footer', key: 'main', visible: true, locked: false, opacity: 1 });
    }
    page.extraTexts.forEach(xt => {
      if (xt && xt.id) validMap.set('xtext:' + xt.id, { uid: 'xtext:' + xt.id, kind: 'xtext', refId: xt.id, visible: xt.visible !== false, locked: !!xt.locked, opacity: xt.opacity != null ? xt.opacity : 1 });
    });

    const existing = Array.isArray(page.layers) ? page.layers : [];
    const next = [];
    const seen = new Set();
    existing.forEach(l => {
      if (l && validMap.has(l.uid) && !seen.has(l.uid)) {
        const base = validMap.get(l.uid);
        next.push({
          ...base,
          visible: l.visible !== false,
          locked: !!l.locked,
          opacity: typeof l.opacity === 'number' ? Math.max(0.05, Math.min(1, l.opacity)) : base.opacity
        });
        seen.add(l.uid);
      }
    });
    validMap.forEach((base, uid) => {
      if (!seen.has(uid)) {
        next.push(base);
        seen.add(uid);
      }
    });
    page.layers = next;
    return page.layers;
  }

  const MOMENT_TYPES = {
    wedding: {
      nameEn: 'Wedding',
      nameId: 'Pernikahan (Wedding)',
      chapters: ['The Beginning', 'Sacred Vows', 'Golden Hour', 'Warm Celebration', 'Ever After'],
      quotes: [
        'Two hearts, one quiet promise — gathered gently into a timeless story.',
        'In the softness of this light, every glance became a vow kept forever.',
        'Surrounded by love and laughter, a new chapter begins with grace.'
      ],
      closing: 'Our New Beginning'
    },
    prewedding: {
      nameEn: 'Prewedding',
      nameId: 'Prewedding',
      chapters: ['Before Forever', 'Quiet Moments', 'Chasing Light', 'Just Us'],
      quotes: [
        'Before the big day arrives, we pause to remember how effortless love feels.',
        'Every step side by side writes the prelude to our forever.'
      ],
      closing: 'Counting the Days'
    },
    family: {
      nameEn: 'Family',
      nameId: 'Keluarga (Family)',
      chapters: ['Together at Home', 'Little Laughs', 'Warmth & Kin', 'Heirloom Days'],
      quotes: [
        'Home is never just a place — it is the warmth we carry in each other.',
        'Years pass quickly, yet these small candid smiles stay timeless.'
      ],
      closing: 'Always Family'
    },
    graduation: {
      nameEn: 'Graduation',
      nameId: 'Wisuda (Graduation)',
      chapters: ['The Milestone', 'Late Nights Paid Off', 'Proud Moments', 'Next Horizon'],
      quotes: [
        'Every quiet effort and late night led to this proud, shining milestone.',
        'Here is to growth, gratitude, and every bold chapter ahead.'
      ],
      closing: 'Ready for Tomorrow'
    },
    travel: {
      nameEn: 'Travel & Holiday',
      nameId: 'Travel & Liburan',
      chapters: ['Departure', 'Wandering', 'Golden Coast', 'Postcards'],
      quotes: [
        'We left with light bags and returned with stories written in sunlight.',
        'Some places stay on the map; others stay in memory forever.'
      ],
      closing: 'Until Next Journey'
    },
    product: {
      nameEn: 'Product & Brand',
      nameId: 'Produk & Brand',
      chapters: ['Signature Craft', 'Details Matter', 'In Frame', 'The Collection'],
      quotes: [
        'Crafted with quiet precision — designed to elevate everyday rituals.',
        'Where clean form meets tactile detail in every single frame.'
      ],
      closing: 'Discover More'
    },
    general: {
      nameEn: 'General / Editorial',
      nameId: 'Umum / Editorial',
      chapters: ['Chapter I', 'Interlude', 'In Focus', 'Epilogue'],
      quotes: [
        'Every frame holds a quiet promise — moments gathered gently into one timeless story.',
        'Light, shadow, and fleeting stillness preserved for years to come.'
      ],
      closing: 'To Be Continued'
    }
  };

  function computeFaceAutoPan(photo, rect, canvasW, canvasH) {
    if (!photo || !rect) return { panX: 0, panY: 0 };
    const dw = Math.max(1, rect[2] * (canvasW || 1080));
    const dh = Math.max(1, rect[3] * (canvasH || 1350));
    const iw = photo.w || 1000;
    const ih = photo.h || 1000;
    const baseScale = Math.max(dw / iw, dh / ih);
    const sw = iw * baseScale;
    const sh = ih * baseScale;
    const maxOffsetX = Math.max(0, (sw - dw) / 2);
    const maxOffsetY = Math.max(0, (sh - dh) / 2);

    const faces = Array.isArray(photo.faceBoxes) ? photo.faceBoxes.filter(fb => fb && Number.isFinite(fb.x) && Number.isFinite(fb.y)) : [];
    let targetBox = (photo.primaryFaceBox && Number.isFinite(photo.primaryFaceBox.x)) ? photo.primaryFaceBox : (faces[0] || null);
    if (faces.length > 1) {
      let minX = 1, minY = 1, maxX = 0, maxY = 0;
      for (const f of faces) {
        minX = Math.min(minX, f.x);
        minY = Math.min(minY, f.y);
        maxX = Math.max(maxX, f.x + (f.w || 0.1));
        maxY = Math.max(maxY, f.y + (f.h || 0.1));
      }
      if ((maxX - minX) * sw <= dw * 0.92 && (maxY - minY) * sh <= dh * 0.92) {
        targetBox = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
      }
    }

    if (targetBox) {
      const fx = Math.max(0, Math.min(1, targetBox.x + (targetBox.w || 0.1) * 0.5));
      const fy = Math.max(0, Math.min(1, targetBox.y + (targetBox.h || 0.1) * 0.45));
      const panX = maxOffsetX > 0.5 ? Math.max(-1, Math.min(1, ((0.5 - fx) * sw) / maxOffsetX)) : 0;
      const panY = maxOffsetY > 0.5 ? Math.max(-1, Math.min(1, ((0.5 - fy) * sh - 0.05 * dh) / maxOffsetY)) : 0;
      return { panX: Number(panX.toFixed(3)), panY: Number(panY.toFixed(3)) };
    }

    const slotAspect = Math.max(0.15, dw / dh);
    const pAspect = iw / Math.max(1, ih);
    return { panX: 0, panY: slotAspect > pAspect * 1.15 ? 0.36 : 0 };
  }

  const MOMENT_ART_DIRECTIONS = {
    wedding: {
      frames: ['clean', 'hairline', 'double_rule', 'arch', 'matte'],
      textures: ['img:paper-cotton', 'img:paper-cream', 'velvet', 'linen'],
      stickers: ['wax_seal', 'png:floral-peony', 'png:floral-blush', 'png:env-ivory', 'png:wax-seal-sage', 'monogram_crest', 'editorial_rule'],
      filters: ['color', 'warm', 'fade', 'bw']
    },
    prewedding: {
      frames: ['clean', 'hairline', 'film35', 'arch', 'oval'],
      textures: ['img:paper-cream', 'img:linen-beige', 'grain', 'velvet'],
      stickers: ['png:floral-babybreath', 'png:floral-dried', 'editorial_rule', 'png:env-sage', 'monogram_crest'],
      filters: ['color', 'warm', 'bw', 'fade']
    },
    family: {
      frames: ['clean', 'border', 'polaroid', 'rounded', 'matte'],
      textures: ['img:paper-cotton', 'img:linen-beige', 'linen', 'img:paper-cream'],
      stickers: ['washi_tape', 'png:heart-var-1', 'png:pack-sage-1', 'png:stamp-daisy', 'date_badge'],
      filters: ['color', 'warm', 'fade']
    },
    graduation: {
      frames: ['clean', 'border', 'hairline', 'double_rule', 'matte'],
      textures: ['img:paper-plaster', 'solid', 'img:paper-cotton', 'linen'],
      stickers: ['monogram_crest', 'editorial_rule', 'date_badge', 'wax_seal'],
      filters: ['color', 'bw', 'warm']
    },
    travel: {
      frames: ['clean', 'film35', 'polaroid', 'polaroid_wide', 'stamp'],
      textures: ['img:paper-cream', 'img:linen-beige', 'grain', 'img:paper-plaster'],
      stickers: ['washi_tape', 'png:postmark-circle', 'png:paper-post', 'png:stamp-wildflower', 'png:kraft-parcel', 'date_badge'],
      filters: ['color', 'warm', 'fade', 'bw']
    },
    product: {
      frames: ['clean', 'hairline', 'matte', 'corner_brackets'],
      textures: ['solid', 'img:paper-plaster', 'img:paper-cotton', 'gradient'],
      stickers: ['editorial_rule', 'none'],
      filters: ['color', 'noir', 'fade']
    },
    general: {
      frames: ['clean', 'hairline', 'matte', 'border', 'film35'],
      textures: ['solid', 'img:paper-cream', 'grain', 'img:paper-cotton'],
      stickers: ['editorial_rule', 'washi_tape', 'png:botanical-weave', 'date_badge'],
      filters: ['color', 'bw', 'warm', 'fade']
    }
  };

  function rectsOverlapNorm(a, b) {
    return a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  }

  function getPageFaceRectsNorm(assignments, adaptedSlots) {
    const out = [];
    for (let i = 0; i < adaptedSlots.length; i++) {
      const p = assignments[i];
      const r = adaptedSlots[i];
      if (!p || !r) continue;
      const faces = Array.isArray(p.faceBoxes) ? p.faceBoxes.filter(fb => fb && Number.isFinite(fb.x) && Number.isFinite(fb.y)) : [];
      if (!faces.length && p.primaryFaceBox && Number.isFinite(p.primaryFaceBox.x)) faces.push(p.primaryFaceBox);
      for (const f of faces) {
        const pad = 0.025;
        const fx = Math.max(0, r[0] + f.x * r[2] - pad);
        const fy = Math.max(0, r[1] + f.y * r[3] - pad);
        const fw = Math.min(1 - fx, Math.max(0.06, (f.w || 0.14) * r[2]) + pad * 2);
        const fh = Math.min(1 - fy, Math.max(0.08, (f.h || 0.16) * r[3]) + pad * 2);
        out.push([fx, fy, fw, fh]);
      }
    }
    return out;
  }

  function getStickerBoundsNorm(stickerId, primaryRect, offX = 0, offY = 0, scale = 1) {
    if (!stickerId || stickerId === 'none') return [];
    const r = primaryRect || [0.15, 0.15, 0.70, 0.70];
    const sc = Math.max(0.15, Math.min(5.0, scale || 1));
    if (stickerId.startsWith('png:')) {
      const meta = STICKERS[stickerId] || {};
      const dw = (meta.scale || 0.20) * sc;
      const dh = dw;
      let ax = 0.5, ay = 0.82;
      if (meta.anchor === 'top_center') { ax = r[0] + r[2] * 0.5; ay = r[1]; }
      else if (meta.anchor === 'top_right') { ax = r[0] + r[2] - dw * 0.12; ay = r[1] + dh * 0.08; }
      else if (meta.anchor === 'top_left') { ax = r[0] + dw * 0.10; ay = r[1] + dh * 0.10; }
      else if (meta.anchor === 'bot_left') { ax = Math.max(dw * 0.55, r[0]); ay = Math.min(1 - dh * 0.55, r[1] + r[3]); }
      else if (meta.anchor === 'bot_right') { ax = Math.min(1 - dw * 0.55, r[0] + r[2]); ay = Math.min(1 - dh * 0.55, r[1] + r[3]); }
      else if (meta.anchor === 'top_edge') { ax = 0.5; ay = dh * 0.45; }
      return [[ax + offX - dw / 2, ay + offY - dh / 2, dw, dh]];
    }
    if (stickerId === 'wax_seal') {
      const sz = 0.136 * sc;
      return [[r[0] + r[2] * 0.5 + offX - sz / 2, r[1] + r[3] + offY - sz / 2, sz, sz]];
    }
    if (stickerId === 'floral_corner') {
      const sz = 0.22 * sc;
      return [[r[0] + r[2] + offX - sz * 0.52, r[1] + offY - sz * 0.45, sz, sz]];
    }
    if (stickerId === 'washi_tape') {
      const tw = 0.14 * sc, th = 0.05 * sc;
      return [
        [r[0] + offX - tw * 0.35, r[1] + offY - th * 0.5, tw, th],
        [r[0] + r[2] + offX - tw * 0.65, r[1] + offY - th * 0.5, tw, th]
      ];
    }
    if (stickerId === 'stamp_heart') {
      const sw = 0.13 * sc;
      return [[r[0] - 0.02 + offX, r[1] + r[3] - 0.08 + offY, sw, sw]];
    }
    if (stickerId === 'monogram_crest') {
      const sz = 0.104 * sc;
      return [[0.5 + offX - sz / 2, 0.82 + offY - sz / 2, sz, sz]];
    }
    if (stickerId === 'editorial_rule') {
      return [[0.5 + offX - 0.16 * sc, 0.81 + offY, 0.32 * sc, 0.06]];
    }
    if (stickerId === 'date_badge') {
      return [[0.06 + offX, 0.66 + offY, 0.24 * sc, 0.28 * sc]];
    }
    return [];
  }

  function pickFaceSafeSticker(candidates, primaryRect, faceRects, tpl, pageIdx) {
    const list = (candidates || []).filter(id => id && id !== 'none' && STICKERS[id]);
    if (!list.length) return { stickerId: 'none', stickerX: 0, stickerY: 0, stickerScale: 1 };
    const nudgeOffsets = [
      [0, 0],
      [0.05, 0.04],
      [-0.05, 0.04],
      [0.05, -0.04],
      [-0.05, -0.04],
      [0, 0.07]
    ];
    const startIdx = pageIdx % list.length;
    for (let i = 0; i < list.length; i++) {
      const stId = list[(startIdx + i) % list.length];
      if (tpl && tpl.hasTitle && pageIdx === 0 && (STICKERS[stId].anchor === 'top_edge' || STICKERS[stId].anchor === 'top_center')) {
        continue;
      }
      for (const [ox, oy] of nudgeOffsets) {
        const boxes = getStickerBoundsNorm(stId, primaryRect, ox, oy, 0.92);
        const outOfBounds = boxes.some(b => b[0] < 0.01 || b[1] < 0.01 || b[0] + b[2] > 0.99 || b[1] + b[3] > 0.99);
        if (outOfBounds) continue;
        const collides = boxes.some(b => faceRects.some(fr => rectsOverlapNorm(b, fr)));
        if (!collides) {
          return { stickerId: stId, stickerX: ox, stickerY: oy, stickerScale: 0.92 };
        }
      }
    }
    return { stickerId: 'none', stickerX: 0, stickerY: 0, stickerScale: 1 };
  }

  function analyzePhotoPalette(photos) {
    const list = (Array.isArray(photos) ? photos : []).filter(p => p && p.img && p.img.complete && p.img.naturalWidth > 0).slice(0, 8);
    if (!list.length || typeof document === 'undefined') {
      return { profile: 'default', avgLuma: 128, warmth: 0, greenScore: 0, themeId: 'velvet', themeName: THEMES.velvet.name };
    }
    let totalR = 0, totalG = 0, totalB = 0, count = 0;
    try {
      const c = document.createElement('canvas');
      c.width = 32; c.height = 32;
      const cx = c.getContext('2d', { willReadFrequently: true });
      for (const ph of list) {
        cx.clearRect(0, 0, 32, 32);
        cx.drawImage(ph.img, 0, 0, 32, 32);
        const data = cx.getImageData(0, 0, 32, 32).data;
        for (let i = 0; i < data.length; i += 16) {
          totalR += data[i];
          totalG += data[i + 1];
          totalB += data[i + 2];
          count++;
        }
      }
    } catch (e) {}
    if (!count) {
      return { profile: 'default', avgLuma: 128, warmth: 0, greenScore: 0, themeId: 'velvet', themeName: THEMES.velvet.name };
    }
    const r = totalR / count, g = totalG / count, b = totalB / count;
    const avgLuma = 0.299 * r + 0.587 * g + 0.114 * b;
    const warmth = r - b;
    const greenScore = g - (r + b) * 0.5;
    let profile = 'warm', themeId = 'kinfolk';
    if (avgLuma < 82) {
      profile = 'dark';
      themeId = Math.abs(warmth) < 10 ? 'vogue_noir' : 'velvet_gold';
    } else if (greenScore > 12) {
      profile = 'green';
      themeId = avgLuma < 120 ? 'sage' : 'botanical';
    } else if (warmth > 16) {
      profile = 'warm';
      themeId = avgLuma > 152 ? 'kinfolk' : (avgLuma > 115 ? 'champagne' : 'tuscan');
    } else if (warmth < -10) {
      profile = 'cool';
      themeId = avgLuma > 150 ? 'kyoto' : 'dusty_blue';
    } else if (avgLuma > 170) {
      profile = 'airy';
      themeId = 'ivory';
    } else {
      profile = 'editorial';
      themeId = 'velvet';
    }
    const th = THEMES[themeId] || THEMES.velvet;
    return { profile, avgLuma: Math.round(avgLuma), warmth: Math.round(warmth), greenScore: Math.round(greenScore), themeId: th.id, themeName: th.name };
  }

  function autoArrangePages(photos, mode, targetCount, titleText, subtitleText, seriesPreset = null, options = {}) {
    const tpls = TEMPLATES[mode] || TEMPLATES.carousel;
    const maxPages = mode === 'carousel' ? 15 : 40;
    const pool = [...photos];
    const pages = [];
    const seq = seriesPreset ? (mode === 'carousel' ? seriesPreset.carouselSeq : seriesPreset.magazineSeq) : null;
    const momentKey = MOMENT_TYPES[options.momentType] ? options.momentType : 'general';
    const artDir = MOMENT_ART_DIRECTIONS[momentKey] || MOMENT_ART_DIRECTIONS.general;
    const preset = resolvePreset(
      options.presetId || (mode === 'carousel' ? 'carousel_45' : 'mag_20x30'),
      options.magBasis || 'closed',
      options.bleedMm || 0
    );
    const canvasW = preset.trimCmW ? (preset.w * (preset.trimCmW / preset.cmW)) : preset.w;
    const canvasH = preset.trimCmH ? (preset.h * (preset.trimCmH / preset.cmH)) : preset.h;
    const autoCount = options.autoPageCount === true || targetCount == null;
    const fixedCount = autoCount ? null : Math.max(1, Math.min(maxPages, Number(targetCount) || 1));
    const hasLockedCover = options.hasLockedCover === true;
    const arrangeSeed = Math.max(0, Number(options.seed) || 0);
    const strictSeries = options.strictSeries !== false && !!(seq && seq.length);

    function evaluateTemplate(tpl, remaining, pageIdx, recentTplIds, consecutiveDense, pagesLeftBudget) {
      const adaptedSlots = getAdaptedSlots(tpl, canvasW, canvasH, Number(options.bleedMm) || 0);
      const k = adaptedSlots.length;
      if (k === 0) return null;
      if (k > remaining.length && remaining.length > 0 && k > 1) {
        const hasSmaller = tpls.some(t => t.slots.length > 0 && t.slots.length <= remaining.length);
        if (hasSmaller) return null;
      }

      const windowSize = Math.min(remaining.length, Math.max(k + 4, 8));
      const win = remaining.slice(0, windowSize);
      const used = new Set();
      const assignments = new Array(k).fill(null);
      let totalDistortion = 0;
      let heroMismatch = 0;

      const slotOrder = adaptedSlots
        .map((r, idx) => ({ idx, r, area: r[2] * r[3] }))
        .sort((a, b) => b.area - a.area);

      for (const s of slotOrder) {
        const slotAspect = Math.max(0.15, (s.r[2] * canvasW) / Math.max(1, s.r[3] * canvasH));
        let bestWinIdx = -1;
        let bestCost = Infinity;

        for (let wi = 0; wi < win.length; wi++) {
          if (used.has(wi)) continue;
          const p = win[wi];
          const pAspect = (p.w && p.h) ? (p.w / Math.max(1, p.h)) : 1;
          const logDiff = Math.abs(Math.log(slotAspect / pAspect));
          const flipPenalty = ((slotAspect > 1.12 && pAspect < 0.88) || (slotAspect < 0.88 && pAspect > 1.12)) ? 2.4 : 0;
          const orderPenalty = wi * 0.045;
          const faceCount = Array.isArray(p.faceBoxes) ? p.faceBoxes.length : (p.primaryFaceBox ? 1 : 0);
          let faceBonus = 0;
          if (s.area >= 0.30 && faceCount > 0) faceBonus = faceCount >= 2 ? -0.75 : -0.55;
          else if (s.area < 0.14 && faceCount >= 2) faceBonus = 0.45;
          const cost = logDiff + flipPenalty + orderPenalty + faceBonus;
          if (cost < bestCost) {
            bestCost = cost;
            bestWinIdx = wi;
          }
        }

        if (bestWinIdx !== -1) {
          used.add(bestWinIdx);
          assignments[s.idx] = win[bestWinIdx];
          totalDistortion += bestCost;
          if (s.area >= 0.30 && bestCost > 1.2) heroMismatch += 1.5;
        }
      }

      const avgDistortion = totalDistortion / Math.max(1, k);
      let score = -avgDistortion - heroMismatch;

      const rIdx = recentTplIds.lastIndexOf(tpl.id);
      if (rIdx !== -1) {
        const dist = recentTplIds.length - rIdx;
        score -= (dist === 1 ? 3.8 : (dist <= 2 ? 2.6 : 1.9));
      }

      const isCoverSlot = !hasLockedCover && pageIdx === 0;
      if (isCoverSlot) {
        if (tpl.hasTitle && k <= 2) score += 2.2;
        if (tpl.footer3 || tpl.magMasthead || tpl.titleLeft) score += 0.9;
        if (k >= 5) score -= 2.5;
      } else {
        if (tpl.magMasthead || tpl.id === 'c_cover_stamp' || tpl.id === 'm_cover_2') score -= 1.8;
      }

      const isLikelyLast = autoCount ? (remaining.length <= 2 && pageIdx > 0) : (pagesLeftBudget === 1 && pageIdx > 0);
      if (isLikelyLast && (tpl.hasQuote || tpl.bottomTitle || tpl.id === 'm_heritage_2' || tpl.id === 'm_panoramic_quote')) {
        score += 1.65;
      }

      if (consecutiveDense >= 2 && k <= 2 && remaining.length > 3) {
        score += (tpl.breather ? 2.4 : 1.9);
      } else if (consecutiveDense >= 2 && k >= 4) {
        score -= 1.45;
      } else if (consecutiveDense === 0 && pageIdx > 0 && remaining.length >= 12 && k >= 3 && k <= 6) {
        score += 0.75;
      }
      if (tpl.overlapInset && pageIdx > 0 && !recentTplIds.includes(tpl.id)) {
        score += 0.45;
      }

      if (pagesLeftBudget > 0) {
        const neededPerPage = remaining.length / pagesLeftBudget;
        if (neededPerPage > 3.5 && k >= Math.min(8, Math.ceil(neededPerPage))) score += 1.5;
        if (neededPerPage > 5.0 && k < 4) score -= 2.0;
      }

      if (seq && seq.length) {
        const seqIdx = hasLockedCover ? (pageIdx + 1) : pageIdx;
        const seqOv = seq[seqIdx % seq.length];
        if (seqOv && seqOv.tplId === tpl.id) {
          score += (strictSeries && arrangeSeed === 0) ? 4.6 : 2.1;
        }
      }

      return { tpl, assignments, score };
    }

    const recentTplIds = [];
    let consecutiveDense = 0;
    let pageIdx = 0;
    let quoteIdx = 0;

    while (autoCount ? (pool.length > 0 && pages.length < maxPages) : (pages.length < fixedCount)) {
      const effSeqIdx = hasLockedCover ? (pageIdx + 1) : pageIdx;
      const ov = (seq && seq.length) ? (seq[effSeqIdx % seq.length] || {}) : {};
      let chosenTpl = null;
      let assignments = null;

      if (pool.length > 0) {
        const budget = autoCount ? (maxPages - pages.length) : (fixedCount - pages.length);
        const candidates = [];
        for (const tpl of tpls) {
          const res = evaluateTemplate(tpl, pool, pageIdx, recentTplIds, consecutiveDense, budget);
          if (res) candidates.push(res);
        }
        if (candidates.length) {
          candidates.sort((a, b) => b.score - a.score);
          let pick = candidates[0];
          if (arrangeSeed > 0 && candidates.length > 1) {
            const poolTop = candidates.slice(0, Math.min(4, candidates.length));
            const topScore = poolTop[0].score;
            const viable = poolTop.filter(c => c.score >= topScore - 1.6);
            if (viable.length > 1) {
              const idxPick = (arrangeSeed + pageIdx * 3) % viable.length;
              pick = viable[idxPick];
            }
          }
          chosenTpl = pick.tpl;
          assignments = pick.assignments;
          const assignedIds = new Set(assignments.filter(Boolean).map(p => p.id));
          for (let j = pool.length - 1; j >= 0; j--) {
            if (assignedIds.has(pool[j].id)) pool.splice(j, 1);
          }
        }
      }

      if (!chosenTpl) {
        if (ov.tplId) chosenTpl = getTemplate(mode, ov.tplId);
        else if (pageIdx === 0) chosenTpl = tpls[0];
        else chosenTpl = tpls.slice(1)[(pageIdx - 1) % Math.max(1, tpls.length - 1)] || tpls[0];
        assignments = chosenTpl.slots.map(() => null);
      }

      const moment = MOMENT_TYPES[momentKey] || MOMENT_TYPES.general;
      const isCoverPage = !hasLockedCover && pageIdx === 0;
      const effIdx = hasLockedCover ? (pageIdx + 1) : pageIdx;
      const isFinalWithPhotos = autoCount ? (pool.length === 0 && effIdx > 0) : (pages.length === fixedCount - 1 && effIdx > 0);
      const chapTitle = moment.chapters[Math.max(0, effIdx - 1) % moment.chapters.length] || ('Chapter ' + (effIdx + 1));
      const folioNum = String(effIdx + 1).padStart(2, '0');
      const pgTitle = isCoverPage
        ? titleText
        : (chosenTpl.hasQuote
          ? chapTitle
          : (isFinalWithPhotos && (chosenTpl.bottomTitle || chosenTpl.hasTitle)
            ? moment.closing
            : (chosenTpl.breather && chosenTpl.hasTitle ? chapTitle : '')));
      const pgSub = isCoverPage
        ? subtitleText
        : (chosenTpl.footer3 && options.location
          ? options.location
          : (chosenTpl.breather && effIdx > 0 ? `${folioNum} / ${moment.label || ''}`.replace(/\s*\/\s*$/, '') : ''));

      const chosenAdapted = getAdaptedSlots(chosenTpl, canvasW, canvasH, Number(options.bleedMm) || 0);
      const faceRects = getPageFaceRectsNorm(assignments, chosenAdapted);
      const primaryRect = chosenAdapted[0] || [0.15, 0.15, 0.70, 0.70];

      const pageOv = { ...ov };
      const isNoirSeries = seriesPreset && (seriesPreset.id === 'vogue_noir_editorial' || seriesPreset.themeId === 'vogue_noir');
      if (mode === 'magazine') {
        pageOv.frameId = pageOv.frameId || 'clean';
        pageOv.textureId = pageOv.textureId || 'solid';
      } else {
        if (!pageOv.frameId && artDir.frames.length) {
          pageOv.frameId = artDir.frames[pageIdx % artDir.frames.length];
        }
        if (!pageOv.textureId && artDir.textures.length) {
          pageOv.textureId = artDir.textures[pageIdx % artDir.textures.length];
        }
      }

      const wantsAccentSticker = mode !== 'magazine' && (
        (pageOv.stickerId && pageOv.stickerId !== 'none') ||
        (!isNoirSeries && chosenAdapted.length <= 4 && (pageIdx === 0 || isFinalWithPhotos || chosenTpl.breather || pageIdx % 2 === 1))
      );

      let safeSticker = { stickerId: 'none', stickerX: 0, stickerY: 0, stickerScale: 1 };
      if (wantsAccentSticker) {
        const stickerPool = (pageOv.stickerId && pageOv.stickerId !== 'none')
          ? [pageOv.stickerId, ...artDir.stickers]
          : artDir.stickers;
        safeSticker = pickFaceSafeSticker(stickerPool, primaryRect, faceRects, chosenTpl, pageIdx);
      } else if (mode === 'magazine' && pageOv.stickerId && pageOv.stickerId !== 'none') {
        safeSticker = { stickerId: pageOv.stickerId, stickerX: 0, stickerY: 0, stickerScale: 1 };
      }
      pageOv.stickerId = safeSticker.stickerId;

      const page = createPage(mode, chosenTpl.id, pgTitle, pgSub, pageOv);
      page.stickerX = safeSticker.stickerX;
      page.stickerY = safeSticker.stickerY;
      page.stickerScale = safeSticker.stickerScale;

      if (chosenTpl.hasQuote && !page.quote) {
        page.quote = moment.quotes[quoteIdx % moment.quotes.length];
        quoteIdx++;
      }
      if (!page.edgeText) {
        if (isCoverPage && (options.location || subtitleText)) {
          page.edgeText = [subtitleText, options.location].filter(Boolean).join(' • ').toUpperCase();
        } else if (isFinalWithPhotos) {
          page.edgeText = [folioNum, moment.closing || 'END', options.location || subtitleText].filter(Boolean).join(' • ').toUpperCase();
        } else if (chosenTpl.hasQuote || chosenTpl.breather || effIdx % 2 === 1) {
          page.edgeText = [folioNum, options.location || chapTitle].filter(Boolean).join(' — ').toUpperCase();
        }
      }

      page.slots = chosenAdapted.map((rect, sIdx) => {
        const picked = assignments[sIdx];
        let filter = ov.filter || 'color';
        if (ov.bwPattern === 'alt' && sIdx % 2 === 1) filter = 'bw';
        else if (isNoirSeries) filter = sIdx % 2 === 0 ? 'noir' : 'bw';
        else if (chosenTpl.breather && pageIdx > 0 && artDir.filters.length > 1) {
          filter = artDir.filters[(pageIdx + sIdx) % artDir.filters.length];
        } else if (seriesPreset && seriesPreset.id === 'kodachrome_cinema') {
          filter = sIdx % 3 === 2 ? 'bw' : 'warm';
        }
        const slot = createEmptySlot(picked ? picked.id : null, filter);
        if (picked && picked.w && picked.h) {
          const autoPan = computeFaceAutoPan(picked, rect, canvasW, canvasH);
          slot.panX = autoPan.panX;
          slot.panY = autoPan.panY;
        }
        return slot;
      });

      pages.push(page);
      recentTplIds.push(chosenTpl.id);
      if (recentTplIds.length > 4) recentTplIds.shift();
      consecutiveDense = chosenTpl.slots.length >= 4 ? consecutiveDense + 1 : 0;
      pageIdx++;
    }

    if (!pages.length) {
      pages.push(createPage(mode, tpls[0].id, titleText, subtitleText, seq ? seq[0] : {}));
    }
    return pages;
  }

  // ==================== SVG Template Thumbnail Generator ====================
  function renderTemplateSvg(tpl, isSpread, aspectRatio, bleedMm = 0) {
    const ar = Math.max(0.45, Math.min(3.2, Number(aspectRatio) || (isSpread ? 1.6 : 0.8)));
    const vbW = isSpread ? 120 : 80;
    const vbH = Math.max(36, Math.round(vbW / ar));
    const frame = `<rect x="0.75" y="0.75" width="${(vbW - 1.5).toFixed(1)}" height="${(vbH - 1.5).toFixed(1)}" rx="2.5" fill="none" stroke="currentColor" stroke-opacity="0.26" stroke-width="1"/>`;
    const rects = getAdaptedSlots(tpl, vbW, vbH, bleedMm).map(r => {
      const x = r[0] * vbW, y = r[1] * vbH, w = r[2] * vbW, h = r[3] * vbH, rot = r[4] || 0;
      const cx = (x + w / 2).toFixed(1), cy = (y + h / 2).toFixed(1);
      const tf = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : '';
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-opacity="0.82" stroke-width="1.35"${tf}/>`;
    }).join('');
    let txt = '';
    if (tpl.hasTitle || tpl.hasQuote) {
      if (tpl.titleLeft) {
        const y1 = (vbH * 0.42).toFixed(1), y2 = (vbH * 0.54).toFixed(1), y3 = (vbH * 0.64).toFixed(1);
        txt = `<line x1="${(vbW * 0.08).toFixed(1)}" y1="${y1}" x2="${(vbW * 0.40).toFixed(1)}" y2="${y1}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="${(vbW * 0.11).toFixed(1)}" y1="${y2}" x2="${(vbW * 0.37).toFixed(1)}" y2="${y2}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".68"/>${tpl.hasQuote ? `<line x1="${(vbW * 0.14).toFixed(1)}" y1="${y3}" x2="${(vbW * 0.34).toFixed(1)}" y2="${y3}" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".48"/>` : ''}`;
      } else if (tpl.titleRight) {
        const y1 = (vbH * 0.42).toFixed(1), y2 = (vbH * 0.54).toFixed(1);
        txt = `<line x1="${(vbW * 0.58).toFixed(1)}" y1="${y1}" x2="${(vbW * 0.90).toFixed(1)}" y2="${y1}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="${(vbW * 0.61).toFixed(1)}" y1="${y2}" x2="${(vbW * 0.87).toFixed(1)}" y2="${y2}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".68"/>`;
      } else if (tpl.bottomTitle) {
        const y1 = (vbH * 0.86).toFixed(1);
        txt = `<line x1="${(vbW * 0.22).toFixed(1)}" y1="${y1}" x2="${(vbW * 0.78).toFixed(1)}" y2="${y1}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
      } else if (tpl.quoteHero) {
        const y1 = (vbH * 0.56).toFixed(1), y2 = (vbH * 0.66).toFixed(1), y3 = (vbH * 0.75).toFixed(1);
        txt = `<line x1="${(vbW * 0.20).toFixed(1)}" y1="${y1}" x2="${(vbW * 0.80).toFixed(1)}" y2="${y1}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><line x1="${(vbW * 0.16).toFixed(1)}" y1="${y2}" x2="${(vbW * 0.84).toFixed(1)}" y2="${y2}" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".68"/><line x1="${(vbW * 0.26).toFixed(1)}" y1="${y3}" x2="${(vbW * 0.74).toFixed(1)}" y2="${y3}" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".50"/>`;
      } else if (tpl.quoteBottom) {
        const y1 = (vbH * 0.74).toFixed(1), y2 = (vbH * 0.84).toFixed(1);
        txt = `<line x1="${(vbW * 0.22).toFixed(1)}" y1="${y1}" x2="${(vbW * 0.78).toFixed(1)}" y2="${y1}" stroke="currentColor" stroke-width="2.0" stroke-linecap="round"/><line x1="${(vbW * 0.18).toFixed(1)}" y1="${y2}" x2="${(vbW * 0.82).toFixed(1)}" y2="${y2}" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity=".62"/>`;
      } else {
        const y1 = (vbH * 0.085).toFixed(1);
        txt = `<line x1="${(vbW * 0.20).toFixed(1)}" y1="${y1}" x2="${(vbW * 0.80).toFixed(1)}" y2="${y1}" stroke="currentColor" stroke-width="${tpl.magMasthead ? '2.6' : '2.1'}" stroke-linecap="round"/>`;
      }
    }
    const gutter = isSpread ? `<line x1="${(vbW / 2).toFixed(1)}" y1="2" x2="${(vbW / 2).toFixed(1)}" y2="${(vbH - 2).toFixed(1)}" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.5 2" opacity="0.62"/>` : '';
    return `<svg viewBox="0 0 ${vbW} ${vbH}" width="${isSpread ? 76 : 52}" height="${isSpread ? 48 : 64}" style="display:block;flex:none">${frame}${rects}${txt}${gutter}</svg>`;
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
    const rx = Math.max(0.5, w / 2);
    const ry = Math.max(0.5, Math.min(rx, h * 0.50));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + ry);
    ctx.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function applyOvalPath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
  }

  function applyPillPath(ctx, x, y, w, h) {
    applyRoundedRectPath(ctx, x, y, w, h, Math.min(w, h) / 2);
  }

  function applyDiamondPath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w / 2, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
  }

  function applyHexagonPath(ctx, x, y, w, h) {
    const cx = x + w / 2, cy = y + h / 2;
    const rx = w / 2, ry = h / 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      const px = cx + rx * Math.cos(a);
      const py = cy + ry * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function applySlotShapePath(ctx, shape, x, y, w, h) {
    if (shape === 'circle') {
      const r = Math.min(w, h) / 2;
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2); ctx.closePath();
    } else if (shape === 'rounded') {
      applyRoundedRectPath(ctx, x, y, w, h, Math.min(w, h) * 0.08);
    } else if (shape === 'pill') {
      applyPillPath(ctx, x, y, w, h);
    } else if (shape === 'arch') {
      applyArchPath(ctx, x, y, w, h);
    } else if (shape === 'oval') {
      applyOvalPath(ctx, x, y, w, h);
    } else if (shape === 'diamond') {
      applyDiamondPath(ctx, x, y, w, h);
    } else if (shape === 'hexagon') {
      applyHexagonPath(ctx, x, y, w, h);
    } else if (shape === 'torn') {
      applyTornPaperPath(ctx, x, y, w, h);
    } else {
      ctx.beginPath(); ctx.rect(x, y, w, h);
    }
  }

  function applyTornPaperPath(ctx, x, y, w, h) {
    const m = Math.min(w, h);
    const amp = Math.max(1.5, Math.min(8, m * 0.011));
    const step = Math.max(6, m * 0.034);
    const nX = Math.max(6, Math.round(w / step));
    const nY = Math.max(6, Math.round(h / step));
    const j = (k, seed) => (Math.sin(k * 2.3 + seed) * 0.68 + Math.cos(k * 4.1 + seed * 1.7) * 0.32) * amp;
    ctx.beginPath();
    ctx.moveTo(x + j(0, 0.3), y + j(0, 0.7));
    for (let i = 1; i <= nX; i++) ctx.lineTo(x + (w * i) / nX, y + j(i, 0.7));
    for (let i = 1; i <= nY; i++) ctx.lineTo(x + w + j(i, 1.9), y + (h * i) / nY);
    for (let i = 1; i <= nX; i++) ctx.lineTo(x + w - (w * i) / nX, y + h + j(i, 3.1));
    for (let i = 1; i < nY; i++) ctx.lineTo(x + j(i, 4.3), y + h - (h * i) / nY);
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
    const activeBg = (page && page.bgColor) ? page.bgColor : theme.bg;
    ctx.fillStyle = activeBg;
    ctx.fillRect(0, 0, W, H);

    if (textureId === 'gradient') {
      const grd = ctx.createRadialGradient(W * 0.25, H * 0.2, W * 0.05, W * 0.5, H * 0.5, W * 0.95);
      grd.addColorStop(0, theme.card);
      grd.addColorStop(1, activeBg);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    } else if (textureId === 'velvet') {
      if (BUNDLED_ASSETS.velvet_tex && BUNDLED_ASSETS.velvet_tex.complete) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.85;
        drawCoverImage(ctx, BUNDLED_ASSETS.velvet_tex, 0, 0, W, H, 1, 0, 0, 'color');
        ctx.restore();
      } else {
        const stripeW = Math.max(4, Math.round(W * 0.0085));
        for (let x = 0; x < W; x += stripeW * 2) {
          const g = ctx.createLinearGradient(x, 0, x + stripeW * 2, 0);
          g.addColorStop(0, 'rgba(0,0,0,0.28)');
          g.addColorStop(0.5, 'rgba(255,255,255,0.05)');
          g.addColorStop(1, 'rgba(0,0,0,0.28)');
          ctx.fillStyle = g;
          ctx.fillRect(x, 0, stripeW * 2, H);
        }
      }
    } else if (textureId === 'grain') {
      const pat = ctx.createPattern(getGrainCanvas(), 'repeat');
      if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    } else if (textureId === 'linen') {
      const pat = ctx.createPattern(getLinenCanvas(), 'repeat');
      if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    } else if (textureId === 'duotone_wash') {
      const grd = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.15, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
      grd.addColorStop(0, (page && page.bgColor) ? activeBg : theme.card);
      grd.addColorStop(1, theme.isDark ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.08)');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      const pat = ctx.createPattern(getGrainCanvas(), 'repeat');
      if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    } else if (textureId && textureId.startsWith('img:')) {
      const tImg = getLazyAsset('textures/' + textureId.slice(4) + '.jpg');
      if (tImg && tImg.complete && tImg.naturalWidth > 0) {
        drawCoverImage(ctx, tImg, 0, 0, W, H, 1, 0, 0, 'color');
      }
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
      ctx.fillStyle = activeBg;
      ctx.fillRect(0, splitY, W, H - splitY);
      if (BUNDLED_ASSETS.velvet_tex && BUNDLED_ASSETS.velvet_tex.complete) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.85;
        drawCoverImage(ctx, BUNDLED_ASSETS.velvet_tex, 0, 0, W, H, 1, 0, 0, 'color');
        ctx.restore();
      } else {
        for (let x = 0; x < W; x += stripeW * 2) {
          ctx.fillStyle = 'rgba(0,0,0,0.20)';
          ctx.fillRect(x, splitY, stripeW, H - splitY);
        }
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

  function drawStickerBySpec(ctx, spec, W, H, primaryRect, theme, fonts, customStickerMap, page) {
    const stickerId = spec && spec.stickerId;
    if (!stickerId || stickerId === 'none') return null;
    const sc = Math.max(0.15, Math.min(5.0, spec.scale || 1));
    const offX = (spec.x || 0) * W;
    const offY = (spec.y || 0) * H;
    const rotDeg = Number(spec.rot) || 0;
    const rotRad = (rotDeg * Math.PI) / 180;
    const rRect = primaryRect || [0.15, 0.15, 0.70, 0.70];
    let hitRect = null;

    const flipX = !!spec.flipX;
    const flipY = !!spec.flipY;
    const applyLocalRotate = (cx, cy) => {
      if (rotRad || flipX || flipY) {
        ctx.translate(cx, cy);
        if (rotRad) ctx.rotate(rotRad);
        if (flipX || flipY) ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
        ctx.translate(-cx, -cy);
      }
    };

    ctx.save();
    if (stickerId === 'custom_png') {
      const st = customStickerMap && spec.customStickerId ? customStickerMap[spec.customStickerId] : null;
      if (st && st.img && st.img.complete && st.img.naturalWidth > 0) {
        const baseW = W * 0.18 * sc;
        const aspect = (st.img.naturalHeight || 1) / (st.img.naturalWidth || 1);
        const drawW = baseW, drawH = baseW * aspect;
        const cx = W * 0.5 + offX;
        const cy = (spec.isExtra ? H * 0.5 : H * 0.80) + offY;
        applyLocalRotate(cx, cy);
        ctx.drawImage(st.img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
        hitRect = [(cx - drawW / 2) / W, (cy - drawH / 2) / H, drawW / W, drawH / H, rotDeg];
      }
      ctx.restore();
      return hitRect;
    }
    if (stickerId.startsWith('png:')) {
      const file = stickerId.slice(4) + '.webp';
      const rel = 'stickers/' + file;
      const img = file === 'floral-peony.webp' ? (BUNDLED_ASSETS.floral_peony || getLazyAsset(rel)) : getLazyAsset(rel);
      const meta = STICKERS[stickerId] || {};
      if (img && img.complete && img.naturalWidth > 0) {
        const drawW = W * (meta.scale || 0.20) * sc;
        const drawH = drawW * (img.naturalHeight / img.naturalWidth);
        let ax = W * 0.5, ay = spec.isExtra ? H * 0.5 : H * 0.82;
        if (!spec.isExtra) {
          if (meta.anchor === 'top_center') { ax = (rRect[0] + rRect[2] * 0.5) * W; ay = rRect[1] * H; }
          else if (meta.anchor === 'top_right') { ax = (rRect[0] + rRect[2]) * W - drawW * 0.12; ay = rRect[1] * H + drawH * 0.08; }
          else if (meta.anchor === 'top_left') { ax = rRect[0] * W + drawW * 0.10; ay = rRect[1] * H + drawH * 0.10; }
          else if (meta.anchor === 'bot_left') { ax = Math.max(drawW * 0.55, rRect[0] * W); ay = Math.min(H - drawH * 0.55, (rRect[1] + rRect[3]) * H); }
          else if (meta.anchor === 'bot_right') { ax = Math.min(W - drawW * 0.55, (rRect[0] + rRect[2]) * W); ay = Math.min(H - drawH * 0.55, (rRect[1] + rRect[3]) * H); }
          else if (meta.anchor === 'top_edge') { ax = W * 0.5; ay = Math.max(drawH * 0.52, H * 0.06); }
        }
        const cx = ax + offX, cy = ay + offY;
        applyLocalRotate(cx, cy);
        ctx.shadowColor = 'rgba(0,0,0,0.24)';
        ctx.shadowBlur = Math.max(6, W * 0.012);
        ctx.shadowOffsetY = Math.max(2, W * 0.004);
        ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
        hitRect = [(cx - drawW / 2) / W, (cy - drawH / 2) / H, drawW / W, drawH / H, rotDeg];
      }
      ctx.restore();
      return hitRect;
    }

    if (stickerId === 'wax_seal') {
      const cx = (spec.isExtra ? W * 0.5 : (rRect[0] + rRect[2] * 0.5) * W) + offX;
      const cy = (spec.isExtra ? H * 0.5 : (rRect[1] + rRect[3]) * H) + offY;
      const r = Math.max(18, W * 0.068 * sc);
      applyLocalRotate(cx, cy);
      if (BUNDLED_ASSETS.wax_seal && BUNDLED_ASSETS.wax_seal.complete && BUNDLED_ASSETS.wax_seal.naturalWidth > 0) {
        const aspect = BUNDLED_ASSETS.wax_seal.naturalHeight / BUNDLED_ASSETS.wax_seal.naturalWidth;
        const dw = r * 2, dh = dw * aspect;
        ctx.shadowColor = 'rgba(0,0,0,0.38)';
        ctx.shadowBlur = r * 0.35;
        ctx.shadowOffsetY = r * 0.14;
        ctx.drawImage(BUNDLED_ASSETS.wax_seal, cx - dw / 2, cy - dh / 2, dw, dh);
        ctx.restore();
        return [(cx - dw / 2) / W, (cy - dh / 2) / H, dw / W, dh / H, rotDeg];
      }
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
      ctx.restore();
      return [(cx - r) / W, (cy - r) / H, (r * 2) / W, (r * 2) / H, rotDeg];
    } else if (stickerId === 'washi_tape') {
      const tw = W * 0.14 * sc, th = W * 0.036 * sc;
      const baseTop = spec.isExtra ? H * 0.5 : rRect[1] * H;
      const baseLeft = spec.isExtra ? W * 0.35 : rRect[0] * W;
      const baseRight = spec.isExtra ? W * 0.65 : (rRect[0] + rRect[2]) * W;
      const tx1 = baseLeft + tw * 0.18 + offX;
      const tx2 = baseRight - tw * 0.18 + offX;
      const ty = baseTop + offY;
      const midX = (tx1 + tx2) / 2;
      applyLocalRotate(midX, ty);
      const drawTape = (tx, tyy, ang) => {
        ctx.save();
        ctx.translate(tx, tyy);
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
      drawTape(tx1, ty, -0.52);
      drawTape(tx2, ty, 0.52);
      ctx.restore();
      const leftX = tx1 - tw * 0.55;
      const rightX = tx2 + tw * 0.55;
      const padH = Math.max(th * 1.4, H * 0.06);
      return [leftX / W, (ty - padH / 2) / H, Math.max(tw, rightX - leftX) / W, padH / H, rotDeg];
    } else if (stickerId === 'monogram_crest') {
      const cx = W * 0.5 + offX;
      const cy = (spec.isExtra ? H * 0.5 : H * 0.82) + offY;
      const r = W * 0.056 * sc;
      applyLocalRotate(cx, cy);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(1.5, W * 0.0028);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = Math.max(0.9, W * 0.0014);
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.83, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = theme.accent;
      const pip = Math.max(2, r * 0.09);
      [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(ang => {
        const px = cx + Math.cos(ang) * r * 0.915;
        const py = cy + Math.sin(ang) * r * 0.915;
        ctx.beginPath();
        ctx.moveTo(px, py - pip); ctx.lineTo(px + pip, py); ctx.lineTo(px, py + pip); ctx.lineTo(px - pip, py);
        ctx.closePath(); ctx.fill();
      });
      const raw = ((page && page.title) || 'S L').trim();
      const initials = raw.split(/[\s&]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('·') || 'S·L';
      ctx.font = `700 ${Math.round(r * 0.58)}px ${fonts.title}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, cx, cy + r * 0.04);
      ctx.restore();
      return [(cx - r) / W, (cy - r) / H, (r * 2) / W, (r * 2) / H, rotDeg];
    } else if (stickerId === 'editorial_rule') {
      const cx = W * 0.5 + offX;
      const cy = (spec.isExtra ? H * 0.5 : H * 0.84) + offY;
      const half = W * 0.18 * sc;
      const gap = W * 0.024 * sc;
      applyLocalRotate(cx, cy);
      ctx.fillStyle = theme.accent;
      // Symmetrical tapered editorial wings
      const wingH = Math.max(1.4, W * 0.0022 * sc);
      ctx.beginPath();
      ctx.moveTo(cx - gap, cy - wingH * 0.65);
      ctx.lineTo(cx - half, cy);
      ctx.lineTo(cx - gap, cy + wingH * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + gap, cy - wingH * 0.65);
      ctx.lineTo(cx + half, cy);
      ctx.lineTo(cx + gap, cy + wingH * 0.65);
      ctx.closePath();
      ctx.fill();
      // Center floret diamond + flanking micro-dots
      const dr = Math.max(4, W * 0.011 * sc);
      ctx.beginPath();
      ctx.moveTo(cx, cy - dr);
      ctx.quadraticCurveTo(cx + dr * 0.25, cy - dr * 0.25, cx + dr, cy);
      ctx.quadraticCurveTo(cx + dr * 0.25, cy + dr * 0.25, cx, cy + dr);
      ctx.quadraticCurveTo(cx - dr * 0.25, cy + dr * 0.25, cx - dr, cy);
      ctx.quadraticCurveTo(cx - dr * 0.25, cy - dr * 0.25, cx, cy - dr);
      ctx.closePath();
      ctx.fill();
      const dotR = Math.max(1.2, dr * 0.24);
      ctx.beginPath();
      ctx.arc(cx - gap * 0.65, cy, dotR, 0, Math.PI * 2);
      ctx.arc(cx + gap * 0.65, cy, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const bh = Math.max(H * 0.05, W * 0.04 * sc);
      return [(cx - half) / W, (cy - bh / 2) / H, (half * 2) / W, bh / H, rotDeg];
    } else if (stickerId === 'floral_corner') {
      const cx = (spec.isExtra ? W * 0.5 : (rRect[0] + rRect[2]) * W) + offX;
      const cy = (spec.isExtra ? H * 0.5 : rRect[1] * H) + offY;
      const sz = W * 0.11 * sc;
      applyLocalRotate(cx, cy);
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
      ctx.restore();
      return [(cx - sz) / W, (cy - sz) / H, (sz * 2) / W, (sz * 2) / H, rotDeg];
    } else if (stickerId === 'stamp_heart') {
      const sw = W * 0.13 * sc, sh = W * 0.13 * sc;
      const sx = (spec.isExtra ? W * 0.5 - sw / 2 : rRect[0] * W - W * 0.02) + offX;
      const sy = (spec.isExtra ? H * 0.5 - sh / 2 : (rRect[1] + rRect[3]) * H - W * 0.08) + offY;
      if (BUNDLED_ASSETS.heart_stamp && BUNDLED_ASSETS.heart_stamp.complete && BUNDLED_ASSETS.heart_stamp.naturalWidth > 0) {
        const aspect = BUNDLED_ASSETS.heart_stamp.naturalHeight / BUNDLED_ASSETS.heart_stamp.naturalWidth;
        const dh = sw * aspect;
        applyLocalRotate(sx + sw / 2, sy + dh / 2);
        ctx.shadowColor = 'rgba(0,0,0,0.25)';
        ctx.shadowBlur = 8;
        ctx.drawImage(BUNDLED_ASSETS.heart_stamp, sx, sy, sw, dh);
        ctx.restore();
        return [sx / W, sy / H, sw / W, dh / H, rotDeg];
      }
      applyLocalRotate(sx + sw / 2, sy + sh / 2);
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
      ctx.restore();
      return [sx / W, sy / H, sw / W, sh / H, rotDeg];
    } else if (stickerId === 'date_badge') {
      const bw = W * 0.19 * sc, bh = W * 0.24 * sc;
      const bx = (spec.isExtra ? W * 0.5 - bw / 2 : W * 0.06) + offX;
      const by = (spec.isExtra ? H * 0.5 - bh / 2 : H * 0.68) + offY;
      applyLocalRotate(bx + bw / 2, by + bh / 2);
      ctx.shadowColor = 'rgba(0,0,0,0.14)';
      ctx.shadowBlur = Math.max(6, bw * 0.08);
      ctx.shadowOffsetY = Math.max(2, bw * 0.03);
      ctx.fillStyle = theme.card || '#FBF9F5';
      ctx.fillRect(bx, by, bw, bh);
      ctx.shadowColor = 'transparent';
      // Hairline double border
      const lw = Math.max(1, W * 0.0014);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = lw;
      ctx.strokeRect(bx + lw * 0.5, by + lw * 0.5, bw - lw, bh - lw);
      const inset = Math.max(3.5, bw * 0.045);
      ctx.lineWidth = Math.max(0.8, lw * 0.72);
      ctx.strokeRect(bx + inset, by + inset, bw - inset * 2, bh - inset * 2);
      // Parse date tokens
      const rawSub = ((page && page.subtitle) || '').trim();
      const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const nums = rawSub.replace(/[^0-9]/g, ' ').trim().split(/\s+/).filter(Boolean);
      const wordMon = rawSub.match(/\b(jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)[a-z]*\b/i);
      const dayTxt = nums[0] ? nums[0].padStart(2, '0').slice(0, 2) : '15';
      const monIdx = nums[1] ? Math.max(0, Math.min(11, (parseInt(nums[1], 10) || 12) - 1)) : 11;
      const monTxt = wordMon ? wordMon[0].slice(0, 3).toUpperCase() : monthNames[monIdx];
      const yrTxt = (nums[2] && nums[2].length === 4) ? nums[2] : (nums[2] ? ('20' + nums[2].slice(-2)) : '2026');
      ctx.fillStyle = theme.accent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drawFittedText(ctx, monTxt, bx + bw / 2, by + bh * 0.24, bw * 0.72, '600', Math.round(bh * 0.115), fonts.sans, 0.24);
      ctx.beginPath();
      ctx.moveTo(bx + bw * 0.26, by + bh * 0.34);
      ctx.lineTo(bx + bw * 0.74, by + bh * 0.34);
      ctx.stroke();
      ctx.fillStyle = theme.text;
      drawFittedText(ctx, dayTxt, bx + bw / 2, by + bh * 0.58, bw * 0.76, '700', Math.round(bh * 0.34), fonts.title, 0.02);
      ctx.fillStyle = theme.muted;
      drawFittedText(ctx, yrTxt, bx + bw / 2, by + bh * 0.82, bw * 0.70, '500', Math.round(bh * 0.105), fonts.sans, 0.18);
      ctx.restore();
      return [bx / W, by / H, bw / W, bh / H, rotDeg];
    }
    ctx.restore();
    return null;
  }

  function drawStickerOverlay(ctx, page, W, H, primaryRect, theme, fonts, customStickerMap) {
    const stickerId = page && page.stickerId ? page.stickerId : 'none';
    if (stickerId === 'none') return null;
    return drawStickerBySpec(ctx, {
      stickerId,
      x: page.stickerX || 0,
      y: page.stickerY || 0,
      scale: page.stickerScale || 1,
      rot: page.stickerRot || 0,
      flipX: !!page.stickerFlipX,
      flipY: !!page.stickerFlipY,
      customStickerId: page.customStickerId,
      isExtra: false
    }, W, H, primaryRect, theme, fonts, customStickerMap, page);
  }

  function measureTrackedWidth(ctx, str, trackingPx) {
    if (!trackingPx) return ctx.measureText(str).width;
    let w = 0;
    for (let i = 0; i < str.length; i++) {
      w += ctx.measureText(str[i]).width + (i < str.length - 1 ? trackingPx : 0);
    }
    return w;
  }

  function drawFittedText(ctx, text, x, y, maxW, fontStylePrefix, basePx, fontFamily, letterSpacingEm = 0) {
    const str = String(text || '');
    if (!str) return 0;
    let px = Math.max(8, Math.round(basePx));
    const ls = Number(letterSpacingEm) || 0;
    ctx.font = `${fontStylePrefix} ${px}px ${fontFamily}`;
    if (maxW && maxW > 0) {
      const w = measureTrackedWidth(ctx, str, px * ls);
      if (w > maxW) {
        px = Math.max(8, Math.floor(px * (maxW / w)));
        ctx.font = `${fontStylePrefix} ${px}px ${fontFamily}`;
      }
    }
    const trackingPx = px * ls;
    if (!trackingPx || Math.abs(trackingPx) < 0.25) {
      ctx.fillText(str, x, y);
      return px;
    }
    const totalW = measureTrackedWidth(ctx, str, trackingPx);
    const prevAlign = ctx.textAlign;
    let curX = x;
    if (prevAlign === 'center') curX = x - totalW / 2;
    else if (prevAlign === 'right' || prevAlign === 'end') curX = x - totalW;
    ctx.textAlign = 'left';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      ctx.fillText(ch, curX, y);
      curX += ctx.measureText(ch).width + trackingPx;
    }
    ctx.textAlign = prevAlign;
    return px;
  }

  function drawExtraTextItem(ctx, xt, W, H, theme, fonts) {
    const txt = (xt && xt.text ? String(xt.text) : '').trim();
    if (!txt) return null;
    const fSize = Math.max(10, Math.round(H * (xt.fontSize || 0.036)));
    const fam = xt.fontStyle === 'script' ? fonts.script : (xt.fontStyle === 'sans' ? fonts.sans : fonts.title);
    const cx = (0.5 + (xt.x || 0)) * W;
    const cy = (0.5 + (xt.y || 0)) * H;
    const maxW = W * 0.82;
    const rotDeg = Number(xt.rot) || 0;
    const rotRad = (rotDeg * Math.PI) / 180;
    ctx.save();
    if (rotRad || xt.flipX || xt.flipY) {
      ctx.translate(cx, cy);
      if (rotRad) ctx.rotate(rotRad);
      if (xt.flipX || xt.flipY) ctx.scale(xt.flipX ? -1 : 1, xt.flipY ? -1 : 1);
      ctx.translate(-cx, -cy);
    }
    if (xt.shadow && xt.shadow !== 'none') {
      ctx.shadowColor = xt.shadow === 'editorial' ? 'rgba(0,0,0,0.48)' : 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = Math.max(4, W * (xt.shadow === 'editorial' ? 0.022 : 0.011));
      ctx.shadowOffsetY = Math.max(2, W * (xt.shadow === 'editorial' ? 0.009 : 0.004));
    }
    ctx.fillStyle = xt.color || theme.text;
    ctx.font = `${xt.fontStyle === 'sans' ? '600' : (xt.fontStyle === 'script' ? '400' : '700')} ${fSize}px ${fam}`;
    ctx.textAlign = xt.align || 'center';
    ctx.textBaseline = 'middle';
    const lines = wrapTextLines(ctx, txt, maxW).slice(0, 6);
    const lineH = fSize * 1.32;
    const totalH = lines.length * lineH;
    let maxLineW = 0;
    lines.forEach((ln, i) => {
      const m = ctx.measureText(ln);
      if (m.width > maxLineW) maxLineW = m.width;
      const ly = cy - totalH / 2 + (i + 0.5) * lineH;
      drawFittedText(ctx, ln, cx, ly, maxW, xt.fontStyle === 'sans' ? '600' : (xt.fontStyle === 'script' ? '400' : '700'), fSize, fam);
    });
    ctx.restore();
    const bw = Math.max(W * 0.12, Math.min(maxW, maxLineW + W * 0.04));
    const bh = Math.max(H * 0.04, totalH + H * 0.015);
    const bx = xt.align === 'left' ? cx : (xt.align === 'right' ? cx - bw : cx - bw / 2);
    return [bx / W, (cy - bh / 2) / H, bw / W, bh / H, rotDeg];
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
    const fonts = resolveFontPair(fontId, opts.fontMix);
    const tpl = getTemplate(preset.mode, page.tplId);
    const activeTex = page.textureId || textureId;
    const activeFrame = page.frameId || tpl.forceFrame || frameId;
    const W = canvas.width;
    const H = canvas.height;
    let ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    try { ctx.imageSmoothingQuality = 'high'; } catch (e) {}

    const captureLayers = Array.isArray(opts.captureLayers) ? opts.captureLayers : null;
    const makeLayerCanvas = () => {
      const lc = document.createElement('canvas');
      lc.width = W; lc.height = H;
      const lctx = lc.getContext('2d');
      lctx.imageSmoothingEnabled = true;
      try { lctx.imageSmoothingQuality = 'high'; } catch (e) {}
      return [lc, lctx];
    };

    // 1. Backdrop
    const bgTarget = captureLayers ? makeLayerCanvas() : [null, ctx];
    const mainCtx = ctx;
    if (captureLayers) ctx = bgTarget[1];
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
    if (captureLayers) {
      ctx = mainCtx;
      ctx.drawImage(bgTarget[0], 0, 0);
      captureLayers.push(extractPsdLayerData('Background', bgTarget[0], 255));
      bgTarget[0].width = 0; bgTarget[0].height = 0;
    }

    // 2. Build/Sync Z-ordered Layer Stack & HitBoxes
    const activeSlots = getAdaptedSlots(tpl, W, H, preset.bleedMm != null ? preset.bleedMm : (preset.bleedCm || 0) * 10);
    const layers = ensurePageLayers(page, tpl);
    const hitBoxes = [];
    let scrimDrawn = false;

    function drawSlotAt(idx) {
      if (typeof page.slotCount === 'number' && idx >= page.slotCount) return null;
      const customBox = page.slotBoxes && page.slotBoxes[idx];
      const rect = (Array.isArray(customBox) && customBox.length >= 4) ? customBox : activeSlots[idx];
      if (!rect) return null;
      const slot = (page.slots && page.slots[idx]) || createEmptySlot(null);
      const slotFrame = slot.frameId || activeFrame;
      const slotShape = slot.shape || 'auto';
      const x = rect[0] * W;
      const y = rect[1] * H;
      const w = rect[2] * W;
      const h = rect[3] * H;
      const totalRotDeg = (rect[4] || 0) + (slot.rot || 0);
      const rotRad = (totalRotDeg * Math.PI) / 180;
      const photo = slot.photoId ? photoMap[slot.photoId] : null;

      ctx.save();
      if (rotRad) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(rotRad);
        ctx.translate(-(x + w / 2), -(y + h / 2));
      }
      const _prePngMeta = FRAMES[slotFrame] && FRAMES[slotFrame].png ? FRAMES[slotFrame] : null;
      const _preShapeMap = { circle: 'circle', rounded: 'rounded', arch: 'arch', oval: 'oval', torn: 'torn' };
      const _preShape = (slotShape && slotShape !== 'auto')
        ? slotShape
        : (_prePngMeta ? (_prePngMeta.isCircle ? 'circle' : 'oval') : (_preShapeMap[slotFrame] || 'rect'));
      if (tpl.overlapInset && idx > 0 && !_prePngMeta) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = Math.max(12, W * 0.024);
        ctx.shadowOffsetY = Math.max(4, W * 0.01);
        ctx.fillStyle = theme.card || '#FFFFFF';
        const padOv = Math.max(3, Math.round(W * 0.005));
        applySlotShapePath(ctx, _preShape, x - padOv, y - padOv, w + padOv * 2, h + padOv * 2);
        ctx.fill();
        ctx.restore();
      }

      let ix = x, iy = y, iw = w, ih = h;

      if (slotFrame === 'polaroid' || slotFrame === 'polaroid_wide') {
        const pad = Math.min(w, h) * 0.045;
        const bot = Math.min(w, h) * (slotFrame === 'polaroid_wide' ? 0.18 : 0.14);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = Math.max(8, W * 0.018);
        ctx.shadowOffsetY = Math.max(3, W * 0.008);
        applyRoundedRectPath(ctx, x, y, w, h, Math.max(4, W * 0.008));
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad - bot;
      } else if (slotFrame === 'corner_brackets') {
        const pad = Math.min(w, h) * 0.035;
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (slotFrame === 'matte') {
        const pad = Math.min(w, h) * 0.085;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.16)';
        ctx.shadowBlur = Math.max(6, W * 0.014);
        ctx.shadowOffsetY = Math.max(2, W * 0.005);
        ctx.fillStyle = '#FBF9F5';
        ctx.fillRect(x, y, w, h);
        ctx.restore();
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (slotFrame === 'matte_dark') {
        const pad = Math.min(w, h) * 0.075;
        ctx.fillStyle = '#141418';
        ctx.fillRect(x, y, w, h);
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (slotFrame === 'border') {
        const pad = Math.min(w, h) * 0.035;
        ctx.fillStyle = theme.card;
        ctx.shadowColor = 'rgba(0,0,0,0.18)';
        ctx.shadowBlur = Math.max(6, W * 0.012);
        ctx.fillRect(x, y, w, h);
        ctx.shadowColor = 'transparent';
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (slotFrame === 'double_rule') {
        const pad = Math.min(w, h) * 0.032;
        ix = x + pad; iy = y + pad; iw = w - pad * 2; ih = h - pad * 2;
      } else if (slotFrame === 'film35') {
        const isLandscape = w >= h * 1.15;
        ctx.fillStyle = '#151518';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = (page && page.bgColor) || theme.bg || '#EAE5DC';
        if (isLandscape) {
          const band = h * 0.14;
          const holeW = Math.max(5, h * 0.055);
          const holeH = Math.max(4, band * 0.50);
          const step = holeW * 1.95;
          for (let hx = x + step * 0.4; hx < x + w - holeW; hx += step) {
            applyRoundedRectPath(ctx, hx, y + (band - holeH) / 2, holeW, holeH, 2); ctx.fill();
            applyRoundedRectPath(ctx, hx, y + h - band + (band - holeH) / 2, holeW, holeH, 2); ctx.fill();
          }
          ix = x + w * 0.015; iy = y + band; iw = w * 0.97; ih = h - band * 2;
        } else {
          const band = w * 0.13;
          const holeW = Math.max(4, band * 0.50);
          const holeH = Math.max(5, w * 0.052);
          const step = holeH * 1.95;
          for (let hy = y + step * 0.4; hy < y + h - holeH; hy += step) {
            applyRoundedRectPath(ctx, x + (band - holeW) / 2, hy, holeW, holeH, 2); ctx.fill();
            applyRoundedRectPath(ctx, x + w - band + (band - holeW) / 2, hy, holeW, holeH, 2); ctx.fill();
          }
          ix = x + band; iy = y + h * 0.015; iw = w - band * 2; ih = h * 0.97;
        }
      } else if (slotFrame === 'stamp') {
        const minDim = Math.min(w, h);
        const targetStep = Math.max(8, Math.round(minDim * 0.055));
        const nX = Math.max(5, Math.round(w / targetStep));
        const nY = Math.max(5, Math.round(h / targetStep));
        const sx = w / nX, sy = h / nY;
        const depth = Math.max(2.5, Math.min(sx, sy) * 0.30);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = Math.max(10, W * 0.02);
        ctx.shadowOffsetY = Math.max(4, W * 0.01);
        ctx.fillStyle = '#F7F4EC';
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let i = 0; i < nX; i++) {
          ctx.lineTo(x + (i + 0.5) * sx, y + depth);
          ctx.lineTo(x + (i + 1) * sx, y);
        }
        for (let i = 0; i < nY; i++) {
          ctx.lineTo(x + w - depth, y + (i + 0.5) * sy);
          ctx.lineTo(x + w, y + (i + 1) * sy);
        }
        for (let i = 0; i < nX; i++) {
          ctx.lineTo(x + w - (i + 0.5) * sx, y + h - depth);
          ctx.lineTo(x + w - (i + 1) * sx, y + h);
        }
        for (let i = 0; i < nY; i++) {
          ctx.lineTo(x + depth, y + h - (i + 0.5) * sy);
          ctx.lineTo(x, y + h - (i + 1) * sy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        const pad = Math.max(depth * 2.1, minDim * 0.045);
        ix = x + pad; iy = y + pad; iw = Math.max(10, w - pad * 2); ih = Math.max(10, h - pad * 2);
      }

      const pngFrameMeta = FRAMES[slotFrame] && FRAMES[slotFrame].png ? FRAMES[slotFrame] : null;
      const frameShapeMap = { circle: 'circle', rounded: 'rounded', arch: 'arch', oval: 'oval', torn: 'torn' };
      const effectiveShape = (slotShape && slotShape !== 'auto')
        ? slotShape
        : (pngFrameMeta ? (pngFrameMeta.isCircle ? 'circle' : 'oval') : (frameShapeMap[slotFrame] || 'rect'));
      let fBox = null;
      if (pngFrameMeta) {
        const fImg = getLazyAsset('frames/' + pngFrameMeta.png);
        const fAsp = (fImg && fImg.complete && fImg.naturalWidth > 0)
          ? (fImg.naturalWidth / fImg.naturalHeight)
          : (pngFrameMeta.asp || (pngFrameMeta.isCircle ? 1.05 : 0.65));
        let fw = w, fh = fw / fAsp;
        if (fh > h) { fh = h; fw = fh * fAsp; }
        const fx = x + (w - fw) / 2, fy = y + (h - fh) / 2;
        fBox = { fImg, fx, fy, fw, fh };
        const bx = pngFrameMeta.box || [0.11, 0.09, 0.78, 0.82];
        ix = fx + fw * bx[0]; iy = fy + fh * bx[1]; iw = fw * bx[2]; ih = fh * bx[3];
      }

      if (slot.shadow && slot.shadow !== 'none') {
        ctx.save();
        ctx.shadowColor = slot.shadow === 'editorial' ? 'rgba(0,0,0,0.38)' : 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = Math.max(10, W * (slot.shadow === 'editorial' ? 0.032 : 0.016));
        ctx.shadowOffsetY = Math.max(4, W * (slot.shadow === 'editorial' ? 0.014 : 0.007));
        ctx.fillStyle = theme.card || '#FFFFFF';
        applySlotShapePath(ctx, effectiveShape, ix, iy, iw, ih);
        ctx.fill();
        ctx.restore();
      }

      const innerMask = (pngFrameMeta && fBox) ? getFrameInnerMask(pngFrameMeta.png, fBox.fImg) : null;
      const drawSlotFill = (tctx, ox, oy) => {
        if (slot.flipX || slot.flipY) {
          tctx.translate(ix - ox + iw / 2, iy - oy + ih / 2);
          tctx.scale(slot.flipX ? -1 : 1, slot.flipY ? -1 : 1);
          tctx.translate(-(ix - ox + iw / 2), -(iy - oy + ih / 2));
        }
        if (photo && photo.img && photo.img.complete) {
          drawCoverImage(tctx, photo.img, ix - ox, iy - oy, iw, ih, slot.zoom, slot.panX, slot.panY, slot.filter || 'color');
        } else {
          tctx.fillStyle = theme.card;
          tctx.fillRect(ix - ox, iy - oy, iw, ih);
          tctx.fillStyle = theme.muted;
          tctx.font = `600 ${Math.round(Math.min(iw, ih) * 0.08)}px ${fonts.sans}`;
          tctx.textAlign = 'center';
          tctx.textBaseline = 'middle';
          tctx.fillText(`Slot ${idx + 1}`, ix - ox + iw / 2, iy - oy + ih / 2);
        }
      };
      if (innerMask && fBox && fBox.fw > 2 && fBox.fh > 2) {
        const sc = document.createElement('canvas');
        sc.width = Math.max(1, Math.ceil(fBox.fw));
        sc.height = Math.max(1, Math.ceil(fBox.fh));
        const sctx = sc.getContext('2d');
        sctx.save();
        drawSlotFill(sctx, fBox.fx, fBox.fy);
        sctx.restore();
        sctx.save();
        sctx.globalCompositeOperation = 'destination-in';
        sctx.drawImage(innerMask, 0, 0, sc.width, sc.height);
        sctx.restore();
        ctx.drawImage(sc, fBox.fx, fBox.fy, fBox.fw, fBox.fh);
        sc.width = 0; sc.height = 0;
      } else {
        applySlotShapePath(ctx, effectiveShape, ix, iy, iw, ih);
        ctx.save();
        ctx.clip();
        drawSlotFill(ctx, 0, 0);
        ctx.restore();
      }

      const customBw = Number(slot.borderWidth) || 0;
      if (customBw > 0) {
        ctx.save();
        applySlotShapePath(ctx, effectiveShape, ix, iy, iw, ih);
        ctx.strokeStyle = slot.borderColor || theme.accent || '#FFFFFF';
        ctx.lineWidth = Math.max(1, customBw * (W / 1080));
        ctx.stroke();
        ctx.restore();
      } else if (slotFrame === 'arch' || slotFrame === 'oval' || slotFrame === 'circle') {
        ctx.save();
        applySlotShapePath(ctx, effectiveShape, ix, iy, iw, ih);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = Math.max(2, W * 0.004);
        ctx.stroke();
        ctx.restore();
      } else if (slotFrame === 'hairline') {
        ctx.save();
        const lw = Math.max(1.2, W * 0.002);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = lw;
        applySlotShapePath(ctx, effectiveShape, x + lw * 0.5, y + lw * 0.5, w - lw, h - lw);
        ctx.stroke();
        ctx.restore();
      } else if (slotFrame === 'corner_brackets') {
        const bl = Math.min(w, h) * 0.10;
        ctx.save();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = Math.max(1.5, W * 0.0025);
        ctx.beginPath();
        ctx.moveTo(x, y + bl); ctx.lineTo(x, y); ctx.lineTo(x + bl, y);
        ctx.moveTo(x + w - bl, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + bl);
        ctx.moveTo(x, y + h - bl); ctx.lineTo(x, y + h); ctx.lineTo(x + bl, y + h);
        ctx.moveTo(x + w - bl, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - bl);
        ctx.stroke();
        ctx.restore();
      } else if (slotFrame === 'double_rule') {
        const pad = Math.min(w, h) * 0.032;
        ctx.save();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = Math.max(1.5, W * 0.0025);
        applySlotShapePath(ctx, effectiveShape, x, y, w, h);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, W * 0.0012);
        applySlotShapePath(ctx, effectiveShape, x + pad * 0.45, y + pad * 0.45, w - pad * 0.9, h - pad * 0.9);
        ctx.stroke();
        ctx.restore();
      } else if (slotFrame === 'matte') {
        ctx.save();
        ctx.strokeStyle = 'rgba(0,0,0,0.12)';
        ctx.lineWidth = Math.max(1, W * 0.0015);
        applySlotShapePath(ctx, effectiveShape, ix, iy, iw, ih);
        ctx.stroke();
        ctx.restore();
      }
      if (pngFrameMeta && fBox) {
        const fImg = fBox.fImg;
        if (fImg && fImg.complete && fImg.naturalWidth > 0) {
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.34)';
          ctx.shadowBlur = Math.max(8, W * 0.016);
          ctx.drawImage(fImg, fBox.fx, fBox.fy, fBox.fw, fBox.fh);
          ctx.restore();
        }
      }

      if ((showGuides || (opts.selectedSlotIdx === idx && (slot.zoom || 1) > 1.05)) && photo && photo.w && photo.h) {
        let lowLabel = '';
        if (preset.mode === 'magazine' && preset.cmW) {
          const inchW = Math.max(0.5, rect[2] * preset.cmW / 2.54);
          const inchH = Math.max(0.5, rect[3] * preset.cmH / 2.54);
          const effDpi = Math.round(Math.min(photo.w / inchW, photo.h / inchH) / Math.max(1, slot.zoom || 1));
          if (effDpi < 180) lowLabel = `! ${effDpi} dpi`;
        } else {
          const needW = Math.max(320, rect[2] * preset.w);
          const needH = Math.max(320, rect[3] * preset.h);
          if ((photo.w / Math.max(1, slot.zoom || 1)) < needW * 0.7 || (photo.h / Math.max(1, slot.zoom || 1)) < needH * 0.7) {
            lowLabel = '! Low-Res';
          }
        }
        if (lowLabel) {
          ctx.save();
          const fs = Math.max(10, Math.round(W * 0.013));
          ctx.font = `700 ${fs}px Inter, system-ui, sans-serif`;
          const tw = ctx.measureText(lowLabel).width + fs * 1.1;
          const bh = fs * 1.65;
          const bx = x + 6, by = Math.max(y + 4, y + h - bh - 6);
          ctx.fillStyle = 'rgba(220, 38, 38, 0.90)';
          applyRoundedRectPath(ctx, bx, by, tw, bh, 5);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(lowLabel, bx + fs * 0.55, by + bh / 2);
          ctx.restore();
        }
      }

      if (showGuides && opts.swapTargetIdx === idx) {
        ctx.save();
        ctx.strokeStyle = '#06B6D4';
        ctx.lineWidth = Math.max(4, W * 0.006);
        ctx.setLineDash([8, 5]);
        ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
        ctx.fillStyle = 'rgba(6, 182, 212, 0.16)';
        ctx.fillRect(x, y, w, h);
        ctx.restore();
      } else if (showGuides && idx === selectedSlotIdx && (!opts.selectedLayerUid || opts.selectedLayerUid === 'slot:' + idx)) {
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = Math.max(3, W * 0.0045);
        ctx.strokeRect(x, y, w, h);
      }
      if (tpl.contactStrip) {
        ctx.save();
        ctx.fillStyle = theme.muted || '#888888';
        ctx.font = `600 ${Math.max(9, Math.round(H * 0.013))}px ${fonts.sans}`;
        ctx.textAlign = 'left';
        const numLbl = String(idx + 1).padStart(2, '0') + 'A';
        ctx.fillText(numLbl, x, Math.min(H - 6, y + h + Math.max(12, Math.round(H * 0.018))));
        ctx.restore();
      }
      ctx.restore();
      return [rect[0], rect[1], rect[2], rect[3], totalRotDeg];
    }

    function drawLockupText(title, sub, ax, baseY, maxW, ts, subTs, tFontPack, tColor, subColor, tTrack, tLineH, lockup, allowOverlap) {
      const mode = (lockup === 'overlap' && !allowOverlap) ? 'stack' : (lockup || 'stack');
      if (mode === 'top_accent' && (sub || title.includes(' '))) {
        let acc = sub, main = title;
        if (!acc) {
          const sp = title.split(/\s+/);
          acc = sp[0];
          main = sp.slice(1).join(' ');
        }
        if (acc && main) {
          ctx.save();
          ctx.fillStyle = tColor;
          ctx.globalAlpha = 0.88;
          drawFittedText(ctx, acc, ax, baseY - ts * 0.72, maxW * 0.85, '400', Math.round(ts * 0.54), tFontPack.script, 0.01);
          ctx.restore();
          ctx.fillStyle = tColor;
          drawFittedText(ctx, main, ax, baseY + ts * 0.04, maxW, '700', ts, tFontPack.title, tTrack);
          return;
        }
      }
      if (mode === 'overlap' && sub && sub.length <= 30) {
        ctx.fillStyle = tColor;
        drawFittedText(ctx, title, ax, baseY, maxW, '700', ts, tFontPack.title, tTrack);
        const shiftX = ctx.textAlign === 'right' ? -ts * 0.35 : (ctx.textAlign === 'left' ? ts * 0.9 : ts * 0.55);
        ctx.save();
        ctx.translate(ax + shiftX, baseY + ts * 0.32);
        ctx.rotate(-5 * Math.PI / 180);
        ctx.fillStyle = tColor;
        ctx.globalAlpha = 0.94;
        ctx.textAlign = 'center';
        drawFittedText(ctx, sub, 0, 0, maxW * 0.78, '400', Math.round(ts * 0.72), tFontPack.script, 0.0);
        ctx.restore();
        return;
      }
      ctx.fillStyle = tColor;
      drawFittedText(ctx, title, ax, baseY, maxW, '700', ts, tFontPack.title, tTrack);
      if (sub) {
        ctx.fillStyle = subColor;
        drawFittedText(ctx, sub, ax, baseY + ts * (0.72 * tLineH), maxW * 0.92, '500', subTs, tFontPack.sans, Math.max(tTrack * 0.6, 0.06));
      }
    }

    function drawMainTextLayer() {
      if (tpl.bottomScrim && !scrimDrawn) {
        const grad = ctx.createLinearGradient(0, H * 0.68, 0, H);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.62)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, H * 0.68, W, H * 0.32);
        scrimDrawn = true;
      }

      const title = (page.title || '').trim();
      const sub = (page.subtitle || '').trim();
      const quote = (page.quote || '').trim();
      const tScale = Math.max(0.40, Math.min(4.0, page.titleScale || 1));
      const tOffX = (page.titleOffsetX || 0) * W;
      const tOffY = (page.titleOffsetY || 0) * H;
      const tLineH = Math.max(1.0, Math.min(2.0, page.titleLineHeight || 1.25));
      const tTrack = Math.max(-0.02, Math.min(0.30, page.titleLetterSpacing || 0));
      const tColor = (page.titleColor || '').trim() || (tpl.bottomScrim ? '#FFFFFF' : theme.text);
      const tFontPack = (page.titleFont && FONT_PAIRINGS[page.titleFont]) ? FONT_PAIRINGS[page.titleFont] : fonts;
      let box = null;

      if (title || sub) {
        ctx.save();
        ctx.fillStyle = tColor;
        const align = page.titleAlign || (tpl.bottomTitle ? 'right' : 'center');
        ctx.textAlign = align;
        const applyTextFlip = (px, py) => {
          if (page.titleFlipX || page.titleFlipY) {
            ctx.translate(px, py);
            ctx.scale(page.titleFlipX ? -1 : 1, page.titleFlipY ? -1 : 1);
            ctx.translate(-px, -py);
          }
        };
        if (tpl.titleLeft) {
          const ts = Math.round(H * 0.044 * tScale);
          const ax = align === 'left' ? W * 0.065 : (align === 'right' ? W * 0.465 : W * 0.265);
          const baseY = quote ? H * 0.34 : H * 0.45;
          applyTextFlip(W * 0.265 + tOffX, baseY + tOffY);
          drawLockupText(title, sub, ax + tOffX, baseY + tOffY, W * 0.40, ts, Math.round(H * 0.019 * Math.min(1.3, tScale)), tFontPack, tColor, theme.muted, tTrack, tLineH, tFontPack.lockup || 'stack', pageNum === 1 || !!tpl.quoteHero || !!tpl.magMasthead);
          box = [(W * 0.065 + tOffX) / W, (baseY - ts + tOffY) / H, 0.40, (ts * 2.1) / H];
        } else if (tpl.titleRight) {
          const ts = Math.round(H * 0.044 * tScale);
          const ax = align === 'left' ? W * 0.535 : (align === 'right' ? W * 0.935 : W * 0.735);
          const baseY = quote ? H * 0.34 : H * 0.45;
          applyTextFlip(W * 0.735 + tOffX, baseY + tOffY);
          drawLockupText(title, sub, ax + tOffX, baseY + tOffY, W * 0.40, ts, Math.round(H * 0.019 * Math.min(1.3, tScale)), tFontPack, tColor, theme.muted, tTrack, tLineH, tFontPack.lockup || 'stack', pageNum === 1 || !!tpl.quoteHero || !!tpl.magMasthead);
          box = [(W * 0.535 + tOffX) / W, (baseY - ts + tOffY) / H, 0.40, (ts * 2.1) / H];
        } else if (tpl.quoteHero) {
          const ts = Math.round(H * 0.044 * tScale);
          const ax = align === 'left' ? W * 0.08 : (align === 'right' ? W * 0.92 : W / 2);
          applyTextFlip(W / 2 + tOffX, H * 0.56 + tOffY);
          drawLockupText(title, sub, ax + tOffX, H * 0.56 + tOffY, W * 0.84, ts, Math.round(H * 0.017), tFontPack, tColor, theme.muted, tTrack, Math.max(tLineH, 1.15), tFontPack.lockup || 'stack', true);
          box = [(W * 0.15 + tOffX) / W, (H * 0.56 - ts + tOffY) / H, 0.70, (ts * 2.2) / H];
        } else if (tpl.quoteBottom) {
          const ts = Math.round(H * 0.038 * tScale);
          if (preset.isSpread) {
            ctx.textAlign = page.titleAlign || 'left';
            const ax = ctx.textAlign === 'right' ? W * 0.93 : (ctx.textAlign === 'center' ? W * 0.27 : W * 0.06);
            const maxW = W * 0.40;
            const by = H * 0.735 + tOffY;
            applyTextFlip(ax + tOffX, by);
            drawLockupText(title, '', ax + tOffX, by, maxW, ts, Math.round(H * 0.017 * Math.min(1.3, tScale)), tFontPack, tColor, theme.muted, tTrack, tLineH, tFontPack.lockup || 'stack', pageNum === 1 || !!tpl.quoteHero || !!tpl.magMasthead);
            box = [(Math.max(0.04, ax / W - (ctx.textAlign === 'center' ? 0.2 : 0)) + tOffX / W), (by - ts) / H, 0.40, (ts * 1.45) / H];
          } else {
            const ax = align === 'left' ? W * 0.08 : (align === 'right' ? W * 0.92 : W / 2);
            applyTextFlip(W / 2 + tOffX, H * 0.72 + tOffY);
            drawLockupText(title, '', ax + tOffX, H * 0.72 + tOffY, W * 0.84, ts, Math.round(H * 0.017 * Math.min(1.3, tScale)), tFontPack, tColor, theme.muted, tTrack, tLineH, tFontPack.lockup || 'stack', pageNum === 1 || !!tpl.quoteHero || !!tpl.magMasthead);
            box = [(W * 0.15 + tOffX) / W, (H * 0.72 - ts + tOffY) / H, 0.70, (ts * 1.4) / H];
          }
        } else if (tpl.bottomTitle) {
          const ts = Math.round(H * 0.038 * tScale);
          const ax = align === 'left' ? W * 0.08 : (align === 'center' ? W / 2 : W * 0.92);
          applyTextFlip(W / 2 + tOffX, H * 0.82 + tOffY);
          drawFittedText(ctx, title, ax + tOffX, H * 0.82 + tOffY, W * 0.80, '400', ts, tFontPack.script, tTrack * 0.4);
          box = [(W * 0.35 + tOffX) / W, (H * 0.82 - ts + tOffY) / H, 0.58, (ts * 1.4) / H];
        } else {
          const ts = Math.round((tpl.magMasthead ? H * 0.056 : H * 0.042) * tScale);
          const ax = align === 'left' ? W * 0.07 : (align === 'right' ? W * 0.93 : W / 2);
          applyTextFlip(W / 2 + tOffX, H * 0.095 + tOffY);
          drawLockupText(title, !tpl.footer3 ? sub : '', ax + tOffX, H * 0.095 + tOffY, W * 0.86, ts, Math.round(H * 0.018 * Math.min(1.3, tScale)), tFontPack, tColor, theme.muted, tTrack, tLineH, tFontPack.lockup || 'stack', pageNum === 1 || !!tpl.magMasthead);
          box = [(W * 0.12 + tOffX) / W, (H * 0.095 - ts + tOffY) / H, 0.76, (ts * 2.1) / H];
        }
        ctx.restore();
      }
      return box;
    }

    function drawQuoteLayer() {
      const quote = (page.quote || '').trim();
      if (!quote) return null;
      const qScale = Math.max(0.40, Math.min(4.0, page.quoteScale || 1));
      const qOffX = (page.quoteOffsetX != null ? page.quoteOffsetX : (page.titleOffsetX || 0)) * W;
      const qOffY = (page.quoteOffsetY != null ? page.quoteOffsetY : (page.titleOffsetY || 0)) * H;
      const qColor = (page.quoteColor || '').trim() || theme.muted;
      const qAlign = page.quoteAlign || 'center';
      ctx.save();
      ctx.fillStyle = qColor;
      const qSize = Math.round(H * (tpl.quoteHero ? 0.022 : 0.0175) * qScale);
      ctx.font = `italic 500 ${qSize}px ${fonts.title}`;
      ctx.textAlign = qAlign;
      let qx = W / 2 + qOffX, qy = H * 0.88 + qOffY, qMaxW = W * 0.76;
      if (tpl.titleLeft) { qx = W * 0.265 + qOffX; qy = H * 0.52 + qOffY; qMaxW = W * 0.38; }
      else if (tpl.titleRight) { qx = W * 0.735 + qOffX; qy = H * 0.52 + qOffY; qMaxW = W * 0.38; }
      else if (tpl.quoteHero) { qx = W / 2 + qOffX; qy = H * 0.68 + qOffY; qMaxW = W * 0.74; }
      else if (tpl.quoteBottom) { if (preset.isSpread) { qx = W * 0.06 + qOffX; qy = H * 0.805 + qOffY; qMaxW = W * 0.40; ctx.textAlign = page.quoteAlign || 'left'; } else { qx = W / 2 + qOffX; qy = H * 0.78 + qOffY; qMaxW = W * 0.78; } }
      if (qAlign === 'left') qx -= qMaxW / 2;
      else if (qAlign === 'right') qx += qMaxW / 2;
      const qLineH = Math.max(1.0, Math.min(2.0, page.titleLineHeight || 1.42));
      const qTrack = Math.max(-0.02, Math.min(0.30, page.titleLetterSpacing || 0)) * 0.5;
      const lines = wrapTextLines(ctx, quote, qMaxW).slice(0, 5);
      const bx = qAlign === 'left' ? qx : (qAlign === 'right' ? qx - qMaxW : qx - qMaxW / 2);
      const bh = lines.length * qSize * Math.max(1.3, qLineH);
      if (page.quoteFlipX || page.quoteFlipY) {
        const qcx = bx + qMaxW / 2, qcy = qy - qSize + bh / 2;
        ctx.translate(qcx, qcy);
        ctx.scale(page.quoteFlipX ? -1 : 1, page.quoteFlipY ? -1 : 1);
        ctx.translate(-qcx, -qcy);
      }
      lines.forEach((ln, idx) => drawFittedText(ctx, ln, qx, qy + idx * qSize * qLineH, qMaxW, 'italic 500', qSize, fonts.title, qTrack));
      ctx.restore();
      return [bx / W, (qy - qSize) / H, qMaxW / W, bh / H];
    }

    function drawFooterLayer() {
      const sub = (page.subtitle || '').trim();
      const tColor = (page.titleColor || '').trim() || (tpl.bottomScrim ? '#FFFFFF' : theme.text);
      const fColor = (page.footerColor || '').trim() || (preset.mode === 'magazine' && (theme.id === 'ivory' || theme.id === 'minimal' || theme.id === 'kinfolk' || theme.id === 'amalfi' || theme.id === 'parisian' || theme.id === 'kyoto' || theme.id === 'botanical') ? '#4A433C' : theme.muted);
      const fScale = Math.max(0.40, Math.min(4.0, page.footerScale || 1));
      const fOffX = (page.footerOffsetX || 0) * W;
      const fOffY = (page.footerOffsetY || 0) * H;
      const edge = (page.edgeText || '').trim();
      let box = null;

      if (edge) {
        ctx.save();
        ctx.translate((preset.isSpread ? W * 0.022 : W * 0.032) + fOffX, H * 0.50 + fOffY);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = fColor;
        ctx.font = `600 ${Math.round(H * 0.012 * fScale)}px ${fonts.sans}`;
        ctx.textAlign = 'center';
        ctx.fillText(edge.toUpperCase(), 0, 0);
        ctx.restore();
        const edgeBox = [Math.max(0, (W * 0.005 + fOffX) / W), Math.max(0, (H * 0.25 + fOffY) / H), 0.075, 0.50];
        box = edgeBox;
        hitBoxes.push({ uid: 'footer', kind: 'footer', isEdge: true, rect: edgeBox, rotDeg: 0, locked: false });
      }

      if (tpl.footer3) {
        const fL = page.footerLeft != null ? page.footerLeft : (sub || 'A Timeless Story');
        const fC = page.footerCenter != null ? page.footerCenter : '✦';
        const fR = page.footerRight != null ? page.footerRight : (brandTitle ? `Shoot by ${brandTitle}` : '');
        ctx.save();
        const fy = H * 0.945 + fOffY;
        ctx.fillStyle = fColor;
        ctx.textAlign = 'left';
        if (fL) drawFittedText(ctx, fL, W * 0.07 + fOffX, fy, W * 0.26, 'italic 500', Math.round(H * 0.015 * fScale), fonts.title);
        ctx.fillStyle = (page.footerColor || '').trim() || tColor;
        ctx.textAlign = 'center';
        if (fC) drawFittedText(ctx, fC, W * 0.50 + fOffX, fy, W * 0.30, '700', Math.round(H * 0.018 * fScale), fonts.title);
        ctx.fillStyle = fColor;
        ctx.textAlign = 'right';
        if (fR) drawFittedText(ctx, fR, W * 0.93 + fOffX, fy, W * 0.28, 'italic 500', Math.round(H * 0.015 * fScale), fonts.title);
        ctx.restore();
        box = [(W * 0.06 + fOffX) / W, (fy - H * 0.025) / H, 0.88, 0.045];
      } else if (tpl.microCorners) {
        const fL = page.footerLeft != null ? page.footerLeft : ('a story by ' + (brandTitle || 'Studio'));
        const fR = page.footerRight != null ? page.footerRight : 'the moment';
        ctx.save();
        const fy = H * 0.93 + fOffY;
        ctx.fillStyle = fColor;
        ctx.font = `500 ${Math.round(H * 0.014 * fScale)}px ${fonts.sans}`;
        ctx.textAlign = 'left';
        if (fL) ctx.fillText(fL, W * 0.08 + fOffX, fy);
        ctx.textAlign = 'right';
        if (fR) ctx.fillText(fR, W * 0.92 + fOffX, fy);
        ctx.restore();
        box = [(W * 0.07 + fOffX) / W, (fy - H * 0.025) / H, 0.86, 0.045];
      } else if (brandTitle || page.footerCenter) {
        const fC = page.footerCenter != null ? page.footerCenter : (preset.mode === 'carousel' ? `${brandTitle}  •  ${pageNum}/${totalPages}` : brandTitle);
        if (fC) {
          ctx.save();
          const fy = (preset.isSpread ? H * 0.958 : H * 0.968) + fOffY;
          ctx.fillStyle = fColor;
          ctx.font = `600 ${Math.round(H * 0.014 * fScale)}px ${fonts.sans}`;
          if (preset.isSpread || preset.mode === 'magazine') {
            ctx.textAlign = 'right';
            ctx.fillText(fC, W * 0.945 + fOffX, fy);
            box = [(W * 0.72 + fOffX) / W, (fy - H * 0.025) / H, 0.24, 0.045];
          } else {
            ctx.textAlign = 'center';
            ctx.fillText(fC, W / 2 + fOffX, fy);
            box = [(W * 0.15 + fOffX) / W, (fy - H * 0.025) / H, 0.70, 0.045];
          }
          ctx.restore();
        }
      }
      return box;
    }

    layers.forEach(layer => {
      if (!layer || layer.visible === false) return;
      let layerPair = null;
      if (captureLayers) {
        layerPair = makeLayerCanvas();
        ctx = layerPair[1];
      }
      ctx.save();
      const lAlpha = layer.opacity != null ? layer.opacity : 1;
      if (!captureLayers) ctx.globalAlpha = lAlpha;
      let box = null;
      if (layer.kind === 'slot') {
        box = drawSlotAt(layer.idx);
      } else if (layer.kind === 'text') {
        box = drawMainTextLayer();
      } else if (layer.kind === 'quote') {
        box = drawQuoteLayer();
      } else if (layer.kind === 'footer') {
        box = drawFooterLayer();
      } else if (layer.kind === 'sticker') {
        box = drawStickerOverlay(ctx, page, W, H, activeSlots[0] || tpl.slots[0], theme, fonts, customStickerMap);
      } else if (layer.kind === 'xtext') {
        const xt = (page.extraTexts || []).find(t => t.id === layer.refId);
        if (xt) box = drawExtraTextItem(ctx, xt, W, H, theme, fonts);
      } else if (layer.kind === 'xsticker') {
        const xs = (page.extraStickers || []).find(s => s.id === layer.refId);
        if (xs) box = drawStickerBySpec(ctx, { ...xs, isExtra: true }, W, H, activeSlots[0] || tpl.slots[0], theme, fonts, customStickerMap, page);
      }
      ctx.restore();
      if (captureLayers) {
        ctx = mainCtx;
        if (box) {
          ctx.save();
          ctx.globalAlpha = lAlpha;
          ctx.drawImage(layerPair[0], 0, 0);
          ctx.restore();
          const lblMap = { slot: `Slot ${(layer.idx || 0) + 1}`, text: 'Title', quote: 'Quote', footer: 'Footer', sticker: 'Sticker', xtext: 'Extra Text', xsticker: 'Extra Sticker' };
          captureLayers.push(extractPsdLayerData(layer.label || lblMap[layer.kind] || layer.kind, layerPair[0], Math.round(lAlpha * 255)));
        }
        layerPair[0].width = 0; layerPair[0].height = 0;
      }
      if (box) hitBoxes.push({ uid: layer.uid, kind: layer.kind, idx: layer.idx, refId: layer.refId, rect: box.slice(0, 4), rotDeg: box[4] || 0, locked: !!layer.locked });
    });

    canvas._hitBoxes = hitBoxes;
    canvas._resizeHandle = null;

    const multiSet = (showGuides && Array.isArray(opts.multiSelectUids) && opts.multiSelectUids.length >= 2)
      ? new Set(opts.multiSelectUids)
      : null;
    if (multiSet) {
      hitBoxes.forEach(mBox => {
        if (!mBox || !mBox.rect || !multiSet.has(mBox.uid) || mBox.uid === opts.selectedLayerUid) return;
        const [rx, ry, rw, rh] = mBox.rect;
        const sx = rx * W, sy = ry * H, sw = rw * W, sh = rh * H;
        const rotDeg = mBox.rotDeg || 0;
        const rad = (rotDeg * Math.PI) / 180;
        const cx = sx + sw / 2, cy = sy + sh / 2;
        ctx.save();
        if (rad) { ctx.translate(cx, cy); ctx.rotate(rad); ctx.translate(-cx, -cy); }
        ctx.strokeStyle = mBox.locked ? '#F59E0B' : '#0EA5E9';
        ctx.lineWidth = Math.max(1.8, W * 0.0026);
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(sx, sy, sw, sh);
        ctx.restore();
      });
    }

    if (showGuides && opts.selectedLayerUid) {
      const selBox = hitBoxes.find(h => h.uid === opts.selectedLayerUid);
      if (selBox && selBox.rect) {
        const [rx, ry, rw, rh] = selBox.rect;
        const sx = rx * W, sy = ry * H, sw = rw * W, sh = rh * H;
        const rotDeg = selBox.rotDeg || 0;
        const rad = (rotDeg * Math.PI) / 180;
        const cx = sx + sw / 2, cy = sy + sh / 2;
        ctx.save();
        if (rad) {
          ctx.translate(cx, cy);
          ctx.rotate(rad);
          ctx.translate(-cx, -cy);
        }
        ctx.strokeStyle = selBox.locked ? '#F59E0B' : '#3B82F6';
        ctx.lineWidth = Math.max(2, W * 0.003);
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(sx, sy, sw, sh);
        if (!selBox.locked && !multiSet) {
          const hs = Math.max(12, W * 0.022);
          ctx.setLineDash([]);
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#3B82F6';
          ctx.lineWidth = Math.max(2, W * 0.0025);
          ctx.fillRect(sx + sw - hs / 2, sy + sh - hs / 2, hs, hs);
          ctx.strokeRect(sx + sw - hs / 2, sy + sh - hs / 2, hs, hs);
          const wx = cx + (sw / 2) * Math.cos(rad) - (sh / 2) * Math.sin(rad);
          const wy = cy + (sw / 2) * Math.sin(rad) + (sh / 2) * Math.cos(rad);
          canvas._resizeHandle = { uid: selBox.uid, kind: selBox.kind, idx: selBox.idx, refId: selBox.refId, rotDeg, rect: [(wx - hs / 2) / W, (wy - hs / 2) / H, hs / W, hs / H] };
        }
        ctx.restore();
      }
    }

    // 6. Guides: Bleed/Trim Line, Safe Margin & Center Fold Spine (Preview only)
    if (showGuides) {
      ctx.save();
      const sm = getSpreadMetrics(preset, preset.bleedMm != null ? preset.bleedMm : (preset.bleedCm || 0) * 10, 8);
      const bx = sm.trimBox[0] * W;
      const by = sm.trimBox[1] * H;
      if (bx > 0 && by > 0) {
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.88)';
        ctx.lineWidth = Math.max(1.5, W * 0.002);
        ctx.strokeRect(bx, by, sm.trimBox[2] * W, sm.trimBox[3] * H);
      }
      if (preset.isSpread) {
        // Gutter fold shadow (preview-only)
        const gHalf = Math.max(18, W * (sm.gutterHalf * 2.2));
        const gGrad = ctx.createLinearGradient(W / 2 - gHalf, 0, W / 2 + gHalf, 0);
        gGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
        gGrad.addColorStop(0.38, 'rgba(15, 23, 42, 0.09)');
        gGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.24)');
        gGrad.addColorStop(0.62, 'rgba(15, 23, 42, 0.09)');
        gGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = gGrad;
        ctx.fillRect(W / 2 - gHalf, 0, gHalf * 2, H);
        // Subtle danger zone strip around spine (from getSpreadMetrics)
        const dzHalf = Math.max(6, W * sm.gutterHalf);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.06)';
        ctx.fillRect(W / 2 - dzHalf, 0, dzHalf * 2, H);
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.lineWidth = Math.max(2, W * 0.002);
        ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
        ctx.strokeRect(sm.safeBox[0] * W, sm.safeBox[1] * H, sm.safeBox[2] * W, sm.safeBox[3] * H);
      } else {
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.42)';
        ctx.lineWidth = Math.max(1.5, W * 0.002);
        ctx.strokeRect(W * 0.05, H * 0.05, W * 0.90, H * 0.90);
      }
      if (opts.snapGuides) {
        const sg = opts.snapGuides;
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = Math.max(1, W * 0.0014);
        if (Array.isArray(sg.x)) {
          sg.x.forEach(nx => {
            const px = nx * W;
            ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
          });
        }
        if (Array.isArray(sg.y)) {
          sg.y.forEach(ny => {
            const py = ny * H;
            ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke();
          });
        }
      }
      ctx.restore();
    }
  }

  function runPreFlight(pages, preset, photoMap) {
    const warnings = [];
    const emptyItems = [];
    const lowResItems = [];
    pages.forEach((pg, pageIdx) => {
      const tpl = getTemplate(preset.mode, pg.tplId);
      const aSlots = getAdaptedSlots(tpl, preset.w, preset.h, preset.bleedMm != null ? preset.bleedMm : (preset.bleedCm || 0) * 10);
      const maxSlots = typeof pg.slotCount === 'number' ? Math.max(0, pg.slotCount) : (pg.slots || []).length;
      (pg.slots || []).forEach((sl, sIdx) => {
        if (sIdx >= maxSlots) return;
        const box = (pg.slotBoxes && pg.slotBoxes[sIdx]) || aSlots[sIdx];
        if (!sl || !sl.photoId || !photoMap[sl.photoId]) {
          emptyItems.push({ pageIdx, slotIdx: sIdx, type: 'empty', dpi: 0 });
        } else if (box) {
          const p = photoMap[sl.photoId];
          const zoom = Math.max(1, sl.zoom || 1);
          if (preset.mode === 'magazine' && preset.cmW) {
            const inchW = Math.max(0.5, box[2] * preset.cmW / 2.54);
            const inchH = Math.max(0.5, box[3] * preset.cmH / 2.54);
            const effDpi = Math.round(Math.min((p.w || 0) / inchW, (p.h || 0) / inchH) / zoom);
            if (effDpi < 180) lowResItems.push({ pageIdx, slotIdx: sIdx, type: 'lowres', dpi: effDpi });
          } else {
            const needW = Math.max(320, box[2] * preset.w);
            const needH = Math.max(320, box[3] * preset.h);
            const ratio = Math.min((p.w || 0) / (needW * zoom), (p.h || 0) / (needH * zoom));
            if (ratio < 0.7) {
              const effDpi = Math.max(40, Math.round(ratio * 150));
              lowResItems.push({ pageIdx, slotIdx: sIdx, type: 'lowres', dpi: effDpi });
            }
          }
        }
      });
    });
    if (emptyItems.length > 0) {
      warnings.push({
        type: 'empty',
        count: emptyItems.length,
        pageIdx: emptyItems[0].pageIdx,
        slotIdx: emptyItems[0].slotIdx,
        items: emptyItems
      });
    }
    if (lowResItems.length > 0) {
      warnings.push({
        type: 'lowres',
        count: lowResItems.length,
        pageIdx: lowResItems[0].pageIdx,
        slotIdx: lowResItems[0].slotIdx,
        items: lowResItems
      });
    }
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

  function extractPsdLayerData(name, layerCanvas, opacityVal) {
    const enc = new TextEncoder();
    const lw = layerCanvas.width | 0, lh = layerCanvas.height | 0;
    const rgba = layerCanvas.getContext('2d').getImageData(0, 0, lw, lh).data;
    let minX = lw, minY = lh, maxX = -1, maxY = -1;
    for (let y = 0; y < lh; y++) {
      const rowOff = y * lw * 4;
      for (let x = 0; x < lw; x++) {
        if (rgba[rowOff + x * 4 + 3] > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) { minX = 0; minY = 0; maxX = 0; maxY = 0; }
    const bw = (maxX - minX + 1), bh = (maxY - minY + 1), pxCount = bw * bh;
    const chA = new Uint8Array(pxCount), chR = new Uint8Array(pxCount), chG = new Uint8Array(pxCount), chB = new Uint8Array(pxCount);
    let p = 0;
    for (let y = minY; y <= maxY; y++) {
      const rowOff = y * lw * 4;
      for (let x = minX; x <= maxX; x++) {
        const o = rowOff + x * 4;
        chR[p] = rgba[o]; chG[p] = rgba[o + 1]; chB[p] = rgba[o + 2]; chA[p] = rgba[o + 3];
        p++;
      }
    }
    const rawName = String(name || 'Layer').replace(/[^\x20-\x7E]/g, '').slice(0, 60) || 'Layer';
    const nameBytes = enc.encode(rawName);
    const paddedLen = (1 + nameBytes.length + 3) & ~3;
    const pascal = new Uint8Array(paddedLen);
    pascal[0] = nameBytes.length;
    pascal.set(nameBytes, 1);
    return {
      top: minY, left: minX, bottom: maxY + 1, right: maxX + 1,
      opacity: opacityVal != null ? Math.max(0, Math.min(255, opacityVal | 0)) : 255,
      chLen: 2 + pxCount, chA, chR, chG, chB, pascal
    };
  }

  function ensureAssetsForPages(pages, globalOpts) {
    const g = globalOpts || {};
    const rels = new Set();
    const addFrame = (fid) => {
      const f = fid && FRAMES[fid];
      if (f && f.png) rels.add('frames/' + f.png);
    };
    const addTex = (tid) => {
      if (tid && String(tid).startsWith('img:')) rels.add('textures/' + String(tid).slice(4) + '.jpg');
    };
    const addStk = (sid) => {
      if (sid && String(sid).startsWith('png:')) rels.add('stickers/' + String(sid).slice(4) + '.webp');
    };
    addTex(g.textureId);
    addFrame(g.frameId);
    (pages || []).forEach(pg => {
      if (!pg) return;
      addTex(pg.textureId);
      addFrame(pg.frameId);
      (pg.slots || []).forEach(sl => { if (sl && sl.frameId) addFrame(sl.frameId); });
      addStk(pg.stickerId);
      (pg.extraStickers || []).forEach(xs => { if (xs && xs.stickerId) addStk(xs.stickerId); });
    });
    const waitList = [];
    rels.forEach(rel => {
      const img = getLazyAsset(rel);
      if (img && !img.complete) {
        waitList.push(new Promise(res => {
          const t = setTimeout(res, 3000);
          img.addEventListener('load', () => { clearTimeout(t); res(); }, { once: true });
          img.addEventListener('error', () => { clearTimeout(t); res(); }, { once: true });
        }));
      }
    });
    return waitList.length ? Promise.all(waitList) : Promise.resolve();
  }

  function buildPsdBlob(layeredItems, compositeCanvas) {
    const W = compositeCanvas.width | 0;
    const H = compositeCanvas.height | 0;
    const items = (layeredItems || []).filter(it => it && (it.chA || it.canvas));

    const prepared = items.map((it, idx) => {
      if (it.chA && it.chR && it.chG && it.chB && it.pascal) return it;
      return extractPsdLayerData(it.name || `Layer ${idx + 1}`, it.canvas, it.opacity);
    });

    const parts = [];
    const hdr = new Uint8Array(26), hv = new DataView(hdr.buffer);
    hdr.set([0x38, 0x42, 0x50, 0x53], 0);
    hv.setUint16(4, 1, false);
    hv.setUint16(12, 3, false);
    hv.setUint32(14, H, false);
    hv.setUint32(18, W, false);
    hv.setUint16(22, 8, false);
    hv.setUint16(24, 3, false);
    parts.push(hdr);

    parts.push(new Uint8Array(8));

    const layerRecs = [];
    let layerRecsBytes = 2;
    let chDataBytes = 0;
    prepared.forEach(ly => {
      const extraLen = 8 + ly.pascal.length;
      const recLen = 16 + 2 + 24 + 12 + 4 + extraLen;
      const rec = new Uint8Array(recLen), rv = new DataView(rec.buffer);
      rv.setInt32(0, ly.top, false);
      rv.setInt32(4, ly.left, false);
      rv.setInt32(8, ly.bottom, false);
      rv.setInt32(12, ly.right, false);
      rv.setUint16(16, 4, false);
      [-1, 0, 1, 2].forEach((cid, ci) => {
        rv.setInt16(18 + ci * 6, cid, false);
        rv.setUint32(18 + ci * 6 + 2, ly.chLen, false);
      });
      rec.set([0x38, 0x42, 0x49, 0x4D, 0x6E, 0x6F, 0x72, 0x6D], 42);
      rec[50] = ly.opacity; rec[51] = 0; rec[52] = 0; rec[53] = 0;
      rv.setUint32(54, extraLen, false);
      rec.set(ly.pascal, 66);
      layerRecs.push(rec);
      layerRecsBytes += recLen;
      chDataBytes += ly.chLen * 4;
    });

    const rawLayerInfoLen = layerRecsBytes + chDataBytes;
    const layerInfoPad = rawLayerInfoLen & 1 ? 1 : 0;
    const layerInfoLen = rawLayerInfoLen + layerInfoPad;
    const lmTotalLen = 4 + layerInfoLen + 4;

    const lmHdr = new Uint8Array(10), lmv = new DataView(lmHdr.buffer);
    lmv.setUint32(0, lmTotalLen, false);
    lmv.setUint32(4, layerInfoLen, false);
    lmv.setInt16(8, prepared.length, false);
    parts.push(lmHdr);
    layerRecs.forEach(r => parts.push(r));
    const rawCompHdr = new Uint8Array([0, 0]);
    prepared.forEach(ly => {
      parts.push(rawCompHdr, ly.chA, rawCompHdr, ly.chR, rawCompHdr, ly.chG, rawCompHdr, ly.chB);
    });
    if (layerInfoPad) parts.push(new Uint8Array(1));
    parts.push(new Uint8Array(4));

    const compData = compositeCanvas.getContext('2d').getImageData(0, 0, W, H).data;
    const totalPx = W * H;
    const cR = new Uint8Array(totalPx), cG = new Uint8Array(totalPx), cB = new Uint8Array(totalPx);
    for (let i = 0, o = 0; i < totalPx; i++, o += 4) {
      cR[i] = compData[o]; cG[i] = compData[o + 1]; cB[i] = compData[o + 2];
    }
    parts.push(rawCompHdr, cR, cG, cB);
    return new Blob(parts, { type: 'image/vnd.adobe.photoshop' });
  }

  function alignCanvasElement(page, uid, axis, alignMode, preset, hitBoxes) {
    if (!page || !uid) return false;
    const ax = (axis === 'h' || axis === 'v') ? axis : ((['left', 'center', 'right'].includes(axis)) ? 'h' : 'v');
    const md = alignMode || axis;
    const modeName = (preset && preset.mode) || (String(page.tplId || '').startsWith('m_') ? 'magazine' : 'carousel');
    const tpl = getTemplate(modeName, page.tplId);
    const W = (preset && preset.w) || 1000;
    const H = (preset && preset.h) || 1000;
    const aSlots = getAdaptedSlots(tpl, W, H, (preset && (preset.bleedMm != null ? preset.bleedMm : (preset.bleedCm || 0) * 10)) || 0);
    let rect = Array.isArray(hitBoxes) ? (hitBoxes.find(h => h && h.uid === uid && Array.isArray(h.rect)) || {}).rect : null;

    if (!rect) {
      if (uid.startsWith('slot:')) {
        const idx = parseInt(uid.split(':')[1], 10) || 0;
        rect = (page.slotBoxes && page.slotBoxes[idx]) || aSlots[idx];
      } else if (uid === 'sticker:main' || uid === 'sticker') {
        rect = getStickerBoundsNorm(page.stickerId, aSlots[0], page.stickerX || 0, page.stickerY || 0, page.stickerScale || 1)[0];
      } else if (uid.startsWith('xsticker:')) {
        const xs = (page.extraStickers || []).find(s => ('xsticker:' + s.id) === uid);
        if (xs) rect = getStickerBoundsNorm(xs.stickerId, [0.5, 0.5, 0, 0], xs.x || 0, xs.y || 0, xs.scale || 1)[0];
      } else if (uid.startsWith('xtext:')) {
        const xt = (page.extraTexts || []).find(t => ('xtext:' + t.id) === uid);
        if (xt) rect = [0.5 + (xt.x || 0) - 0.18, 0.5 + (xt.y || 0) - 0.04, 0.36, 0.08];
      } else if (uid === 'text:main' || uid === 'text') {
        rect = [0.12 + (page.titleOffsetX || 0), 0.08 + (page.titleOffsetY || 0), 0.76, 0.12];
      } else if (uid === 'quote:main' || uid === 'quote') {
        const qx = page.quoteOffsetX != null ? page.quoteOffsetX : (page.titleOffsetX || 0);
        const qy = page.quoteOffsetY != null ? page.quoteOffsetY : (page.titleOffsetY || 0);
        rect = [0.12 + qx, 0.78 + qy, 0.76, 0.12];
      } else if (uid === 'footer:main' || uid === 'footer') {
        rect = [0.06 + (page.footerOffsetX || 0), 0.93 + (page.footerOffsetY || 0), 0.88, 0.05];
      }
    }
    if (!rect || rect.length < 4) return false;
    const [rx, ry, rw, rh] = rect;
    let dx = 0, dy = 0;
    if (ax === 'h') {
      if (md === 'left') dx = 0 - rx;
      else if (md === 'center') dx = ((1 - rw) / 2) - rx;
      else if (md === 'right') dx = (1 - rw) - rx;
    } else {
      if (md === 'top') dy = 0 - ry;
      else if (md === 'middle' || md === 'center') dy = ((1 - rh) / 2) - ry;
      else if (md === 'bottom') dy = (1 - rh) - ry;
    }

    if (uid.startsWith('slot:')) {
      const idx = parseInt(uid.split(':')[1], 10) || 0;
      const cur = (page.slotBoxes && page.slotBoxes[idx]) || aSlots[idx];
      if (!cur) return false;
      page.slotBoxes = page.slotBoxes || {};
      page.slotBoxes[idx] = [
        Math.max(-1.5, Math.min(2.5, cur[0] + dx)),
        Math.max(-1.5, Math.min(2.5, cur[1] + dy)),
        cur[2], cur[3]
      ];
      return true;
    }
    if (uid === 'text:main' || uid === 'text') {
      page.titleOffsetX = Math.max(-1.5, Math.min(1.5, (page.titleOffsetX || 0) + dx));
      page.titleOffsetY = Math.max(-1.5, Math.min(1.5, (page.titleOffsetY || 0) + dy));
      return true;
    }
    if (uid === 'quote:main' || uid === 'quote') {
      const qx = page.quoteOffsetX != null ? page.quoteOffsetX : (page.titleOffsetX || 0);
      const qy = page.quoteOffsetY != null ? page.quoteOffsetY : (page.titleOffsetY || 0);
      page.quoteOffsetX = Math.max(-1.5, Math.min(1.5, qx + dx));
      page.quoteOffsetY = Math.max(-1.5, Math.min(1.5, qy + dy));
      return true;
    }
    if (uid === 'footer:main' || uid === 'footer') {
      page.footerOffsetX = Math.max(-1.5, Math.min(1.5, (page.footerOffsetX || 0) + dx));
      page.footerOffsetY = Math.max(-1.5, Math.min(1.5, (page.footerOffsetY || 0) + dy));
      return true;
    }
    if (uid === 'sticker:main' || uid === 'sticker') {
      page.stickerX = Math.max(-1.5, Math.min(1.5, (page.stickerX || 0) + dx));
      page.stickerY = Math.max(-1.5, Math.min(1.5, (page.stickerY || 0) + dy));
      return true;
    }
    if (uid.startsWith('xtext:')) {
      const xt = (page.extraTexts || []).find(t => ('xtext:' + t.id) === uid);
      if (!xt) return false;
      xt.x = Math.max(-1.5, Math.min(1.5, (xt.x || 0) + dx));
      xt.y = Math.max(-1.5, Math.min(1.5, (xt.y || 0) + dy));
      return true;
    }
    if (uid.startsWith('xsticker:')) {
      const xs = (page.extraStickers || []).find(s => ('xsticker:' + s.id) === uid);
      if (!xs) return false;
      xs.x = Math.max(-1.5, Math.min(1.5, (xs.x || 0) + dx));
      xs.y = Math.max(-1.5, Math.min(1.5, (xs.y || 0) + dy));
      return true;
    }
    return false;
  }

  function centerCanvasElement(page, uid, preset, hitBoxes) {
    const hOk = alignCanvasElement(page, uid, 'h', 'center', preset, hitBoxes);
    const vOk = alignCanvasElement(page, uid, 'v', 'middle', preset, hitBoxes);
    return hOk || vOk;
  }

  global.SmartLogStudioEngine = {
    THEMES, TEXTURES, FRAMES, SLOT_SHAPES, FONT_PAIRINGS, FONT_MIX_CATALOG, FONT_MIX_QUICK_PAIRS, getFontMixItem, validateFontMix, resolveFontPair, STICKERS, PHOTO_FILTERS, MOMENT_TYPES, PRESETS, TEMPLATES, SERIES_PRESETS,
    getDefaultTemplates, getDefaultSeriesPresets, applyPresetLibrary, restoreDefaultPresets, extractTemplateFromPage, extractSeriesPresetFromState,
    getTemplate, getAdaptedSlots, resolvePreset, getSpreadMetrics, createEmptySlot, createPage, changePageTemplate, analyzePhotoPalette, computeFaceAutoPan, autoArrangePages, renderTemplateSvg,
    ensurePageLayers, alignCanvasElement, centerCanvasElement, renderPageToCanvas, ensureAssetsForPages, runPreFlight, buildZipBlob, buildPdfBlob, buildPsdBlob, onAssetsReady
  };
})(window);