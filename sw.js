const OFFLINE_CACHE = 'smartlog-offline-v5.8.5';
const OFFLINE_URL = './offline.html';
const APP_SHELL_URL = './index.html';
const SORTIR_SHELL_URL = './sortir/index.html';
const CORE_ASSETS = [
  OFFLINE_URL,
  APP_SHELL_URL,
  SORTIR_SHELL_URL,
  './vendor/chart.umd.min.js',
  './vendor/fflate.browser.js',
  './sortir/js/culling-worker.js',
  './sortir/js/db-session.js',
  './sortir/js/file-adapter.js',
  './sortir/js/lru-cache.js',
  './sortir/js/raw-extractor.js',
  './sortir/js/studio-ui.js',
  './sortir/js/worker-pool.js',
  './studio/index.html',
  './studio/css/studio.css',
  './studio/js/studio-db.js',
  './studio/js/studio-io.js',
  './studio/js/studio-canvas.js',
  './studio/js/studio-ui.js',
  './studio/js/layout-templates.js',
  './studio/js/layout-engine.js',
  './studio/js/motion-engine.js',
  './studio/js/bg-remover.js',
  './studio/js/reference-cloner.js',
  './studio/js/studio-app.js',
  './studio/js/qr-mini.js',
  './studio/assets/velvet-texture.jpg',
  './studio/assets/textures/paper-plaster.jpg',
  './studio/assets/textures/cream-drape.jpg',
  './studio/assets/textures/charcoal-silk.jpg',
  './studio/assets/textures/peach-gauze.jpg',
  './studio/assets/textures/white-drape.jpg',
  './studio/assets/textures/paper-cream.jpg',
  './studio/assets/textures/paper-cotton.jpg',
  './studio/assets/textures/linen-beige.jpg',
  './studio/assets/textures/corduroy-navy.jpg',
  './studio/assets/textures/corduroy-green.jpg',
  './studio/assets/textures/corduroy-espresso.jpg',
  './studio/assets/textures/corduroy-blue.jpg',
  './studio/assets/frames/round-scrapbook.webp',
  './studio/assets/frames/oval-silver.webp',
  './studio/assets/frames/oval-rosegold.webp',
  './studio/assets/frames/oval-ivory.webp',
  './studio/assets/frames/oval-gold-2.webp',
  './studio/assets/frames/oval-floral-cream.webp',
  './studio/assets/frames/oval-floral-blue.webp',
  './studio/assets/frames/oval-crest.webp',
  './studio/assets/frames/oval-champagne.webp',
  './studio/assets/fonts/Thesignature.woff2',
  './studio/assets/fonts/PlayfairDisplay-Regular.woff2',
  './studio/assets/fonts/PlayfairDisplay-Black.woff2',
  './studio/assets/fonts/Montserrat-Light.woff2',
  './studio/assets/fonts/CormorantGaramond-Light.woff2',
  './studio/assets/fonts/CormorantGaramond-Bold.woff2',
  './studio/assets/fonts/Cinzel-Regular.woff2',
  './studio/assets/fonts/AuthenticSignature.woff2',
  './studio/assets/fonts/AprilJune.woff2',
  './studio/assets/fonts/Aboutheart.woff2',
  './studio/assets/frames/oval-gold.webp',
  './studio/assets/frames/oval-bronze.webp',
  './studio/assets/fonts/PlayfairDisplay-Italic.woff2',
  './studio/assets/fonts/PlayfairDisplay-Bold.woff2',
  './studio/assets/fonts/Montserrat-Medium.woff2',
  './studio/assets/fonts/Montserrat-Bold.woff2',
  './studio/assets/fonts/DancingScript-Bold.woff2',
  './studio/assets/fonts/CormorantGaramond-SemiBold.woff2',
  './studio/assets/fonts/CormorantGaramond-Italic.woff2',
  './studio/assets/fonts/Cinzel-Bold.woff2',
  './studio/assets/fonts/CeritaSenjaFREE.woff2',
  './studio/assets/fonts/BrittanySignature.woff2',
  './studio/assets/fonts/BebasNeue-Regular.woff2',
  './studio/assets/fonts/AlexBrush-Regular.woff2',
  './studio/assets/fonts/ApfelGrotezk-Regular.woff2',
  './studio/assets/fonts/ApfelGrotezk-Mittel.woff2',
  './studio/assets/fonts/ApfelGrotezk-Fett.woff2',
  './studio/assets/fonts/ApfelGrotezk-Satt.woff2',
  './studio/assets/fonts/ApfelGrotezk-Brukt.woff2',
  './studio/assets/fonts/Boska-Regular.woff2',
  './studio/assets/fonts/Boska-Italic.woff2',
  './studio/assets/fonts/Boska-Bold.woff2',
  './studio/assets/fonts/Boska-BoldItalic.woff2',
  './studio/assets/fonts/Melodrama-Light.woff2',
  './studio/assets/fonts/Melodrama-Regular.woff2',
  './studio/assets/fonts/Melodrama-Bold.woff2',
  './studio/assets/fonts/Zodiak-Regular.woff2',
  './studio/assets/fonts/Zodiak-Italic.woff2',
  './studio/assets/fonts/Zodiak-Bold.woff2',
  './studio/assets/fonts/Gambarino-Regular.woff2',
  './studio/assets/fonts/PPEditorialNew-Ultralight.woff2',
  './studio/assets/fonts/PPEditorialNew-Regular.woff2',
  './studio/assets/fonts/PPEditorialNew-Italic.woff2',
  './studio/assets/fonts/PPEditorialNew-Ultrabold.woff2',
  './studio/assets/fonts/Migra-Extralight.woff2',
  './studio/assets/fonts/Migra-Extrabold.woff2',
  './studio/assets/fonts/Migra-ExtraboldItalic.woff2',
  './studio/assets/fonts/Redaction-Regular.woff2',
  './studio/assets/fonts/Redaction-Italic.woff2',
  './studio/assets/fonts/Redaction-Bold.woff2',
  './studio/assets/fonts/Redaction35-Regular.woff2',
  './studio/assets/fonts/Basteleur-Moonlight.woff2',
  './studio/assets/fonts/Basteleur-Bold.woff2',
  './studio/assets/fonts/LeMurmure-Regular.woff2',
  './studio/assets/fonts/Satoshi-Light.woff2',
  './studio/assets/fonts/Satoshi-Regular.woff2',
  './studio/assets/fonts/Satoshi-Italic.woff2',
  './studio/assets/fonts/Satoshi-Bold.woff2',
  './studio/assets/fonts/Switzer-Light.woff2',
  './studio/assets/fonts/Switzer-Regular.woff2',
  './studio/assets/fonts/Switzer-Medium.woff2',
  './studio/assets/fonts/Switzer-Bold.woff2',
  './studio/assets/fonts/GeneralSans-Regular.woff2',
  './studio/assets/fonts/GeneralSans-Medium.woff2',
  './studio/assets/fonts/GeneralSans-Bold.woff2',
  './studio/assets/fonts/CabinetGrotesk-Regular.woff2',
  './studio/assets/fonts/CabinetGrotesk-Bold.woff2',
  './studio/assets/fonts/CabinetGrotesk-Black.woff2',
  './studio/assets/fonts/ClashDisplay-Regular.woff2',
  './studio/assets/fonts/ClashDisplay-Medium.woff2',
  './studio/assets/fonts/ClashDisplay-Bold.woff2',
  './studio/assets/fonts/Telma-Regular.woff2',
  './studio/assets/fonts/Telma-Bold.woff2',
  './studio/assets/fonts/AstonScript-Regular.woff2',
  './studio/assets/fonts/PhotographSignature-Regular.woff2',
  './studio/assets/fonts/Soligant.woff2',
  './studio/assets/fonts/TanPearl.woff2',
  './studio/assets/fonts/TheSeasons-Regular.woff2',
  './studio/assets/fonts/TheSeasons-Italic.woff2',
  './studio/assets/fonts/TheSeasons-Bold.woff2',
  './studio/assets/fonts/Recoleta-Regular.woff2',
  './studio/assets/fonts/BentleyFloyd-Regular.woff2',
  './studio/assets/fonts/BentleyFloyd-Bold.woff2',
  './studio/assets/fonts/SpaceGrotesk-Regular.woff2',
  './studio/assets/fonts/SpaceGrotesk-Medium.woff2',
  './studio/assets/fonts/SpaceGrotesk-Bold.woff2',
  './studio/assets/fonts/BDSans-Regular.woff2',
  './studio/assets/fonts/BDSans-Bold.woff2',
  './studio/assets/fonts/Robinson-Regular.woff2',
  './studio/assets/fonts/Robinson-Outline.woff2',
  './studio/assets/fonts/Makcasa-Regular.woff2',
  './studio/assets/fonts/Eternalo.woff2',
  './studio/assets/fonts/AntroVectra.woff2',
  './studio/assets/fonts/BDScript-Regular.woff2',
  './studio/assets/stickers/floral-peony.webp',
  './studio/assets/stickers/botanical-arch-yellow.webp',
  './studio/assets/stickers/botanical-note-red.webp',
  './studio/assets/stickers/botanical-note-snow.webp',
  './studio/assets/stickers/botanical-weave.webp',
  './studio/assets/stickers/env-ivory.webp',
  './studio/assets/stickers/env-kraft.webp',
  './studio/assets/stickers/env-redwax.webp',
  './studio/assets/stickers/env-sage.webp',
  './studio/assets/stickers/floral-babybreath.webp',
  './studio/assets/stickers/floral-blossom.webp',
  './studio/assets/stickers/floral-blue.webp',
  './studio/assets/stickers/floral-blush.webp',
  './studio/assets/stickers/floral-corner-blue.webp',
  './studio/assets/stickers/floral-dried.webp',
  './studio/assets/stickers/floral-lavender.webp',
  './studio/assets/stickers/floral-magnolia.webp',
  './studio/assets/stickers/heart-var-1.webp',
  './studio/assets/stickers/heart-var-2.webp',
  './studio/assets/stickers/heart-var-3.webp',
  './studio/assets/stickers/kraft-parcel.webp',
  './studio/assets/stickers/pack-sage-1.webp',
  './studio/assets/stickers/pack-sage-2.webp',
  './studio/assets/stickers/pack-sage-3.webp',
  './studio/assets/stickers/pack-sage-4.webp',
  './studio/assets/stickers/pack-sage-5.webp',
  './studio/assets/stickers/pack-vintage-1.webp',
  './studio/assets/stickers/pack-vintage-2.webp',
  './studio/assets/stickers/pack-vintage-3.webp',
  './studio/assets/stickers/pack-vintage-5.webp',
  './studio/assets/stickers/pack-vintage-7.webp',
  './studio/assets/stickers/pack-vintage-8.webp',
  './studio/assets/stickers/paper-aged.webp',
  './studio/assets/stickers/paper-post.webp',
  './studio/assets/stickers/paper-white.webp',
  './studio/assets/stickers/postmark-circle.webp',
  './studio/assets/stickers/quote-everything.webp',
  './studio/assets/stickers/quote-loveable.webp',
  './studio/assets/stickers/stamp-daisy.webp',
  './studio/assets/stickers/stamp-love.webp',
  './studio/assets/stickers/stamp-red.webp',
  './studio/assets/stickers/stamp-rose.webp',
  './studio/assets/stickers/stamp-wildflower.webp',
  './studio/assets/stickers/stamps-cluster.webp',
  './studio/assets/stickers/tag-olive-twine.webp',
  './studio/assets/stickers/washi-red.webp',
  './studio/assets/stickers/wax-seal-sage.webp',
  './studio/assets/stickers/wax-black-heart.webp',
  './studio/assets/stickers/wax-black-blank.webp',
  './studio/assets/stickers/wax-emerald-gold.webp',
  './studio/assets/stickers/wax-navy-moon.webp',
  './studio/assets/stickers/wax-burgundy-forest.webp',
  './studio/assets/stickers/wax-ivory-blossom.webp',
  './studio/assets/stickers/wax-cream-gold.webp',
  './studio/assets/stickers/wax-blush-rose.webp',
  './studio/assets/stickers/tape-crimson.webp',
  './studio/assets/stickers/tape-frosted-clear.webp',
  './studio/assets/stickers/tape-cream-pair.webp',
  './studio/assets/stickers/tape-silver-crinkle.webp',
  './studio/assets/stickers/tape-gray-paper.webp',
  './studio/assets/stickers/tape-beige-paper.webp',
  './studio/assets/stickers/corner-baroque-teal.webp',
  './studio/assets/stickers/corner-ivory-gold.webp',
  './studio/assets/stickers/corner-gold-classic.webp',
  './studio/assets/stickers/corner-champagne.webp',
  './studio/assets/stickers/corner-gold-slim.webp',
  './studio/assets/stickers/corner-navy-gold.webp',
  './studio/assets/stickers/corner-emerald-crimson.webp',
  './studio/assets/stickers/corner-pearl-baroque.webp',
  './studio/assets/stickers/env-forest-wax.webp',
  './studio/assets/stickers/env-navy-wax.webp',
  './studio/assets/stickers/film-strip-vintage.webp',
  './studio/assets/stickers/film-reel-mono.webp',
  './studio/assets/stickers/lineart-deer.webp',
  './studio/assets/stickers/lineart-dove.webp',
  './css/app.css',
  './js/device-profiler.js',
  './js/storage-meter.js',
  './js/defaults.js',
  './js/calc-engine.js',
  './js/canvas-export.js',
  './js/ai-assistant.js',
  './js/app-sync.js',
  './js/app-views-core.js',
  './js/app-views-tools.js',
  './js/app-events.js',
  './js/app-diag.js'
];
const FALLBACK_HTML = '<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — Smart FG</title><body style="margin:0;min-height:100dvh;display:grid;place-items:center;font-family:system-ui,sans-serif;text-align:center;padding:32px;background:#121218;color:#f4f4f8"><div><h1 style="margin:0 0 8px">Ooops! Koneksi Terputus</h1><p style="color:#9898ad;margin:0 0 20px">Periksa Wi-Fi atau data seluler Anda, lalu coba muat ulang.</p><button onclick="location.reload()" style="padding:12px 28px;border-radius:99px;border:0;background:#6a47e0;color:#fff;font-weight:700;cursor:pointer">Coba Lagi</button></div><script>window.addEventListener("online",()=>location.reload());</script></body></html>';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(OFFLINE_CACHE);
      await Promise.allSettled(
        CORE_ASSETS.map(url => cache.add(new Request(url, { cache: 'reload' })))
      );
    } catch (e) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== OFFLINE_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin === self.location.origin && /\/studio\/assets\/.*\.(png|jpg|jpeg|webp|woff2|ttf|otf)$/i.test(reqUrl.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(OFFLINE_CACHE);
      const cached = await cache.match(event.request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const netRes = await fetch(event.request);
        if (netRes && netRes.ok) cache.put(event.request, netRes.clone());
        return netRes;
      } catch (e) {
        return new Response('', { status: 503, statusText: 'Offline' });
      }
    })());
    return;
  }

  if (reqUrl.origin === self.location.origin && /(\/js\/[a-z0-9\-_]+\.js|\/css\/[a-z0-9\-_]+\.css)$/i.test(reqUrl.pathname)) {
    event.respondWith((async () => {
      try {
        const netRes = await fetch(event.request, { cache: 'no-cache' });
        if (netRes && netRes.ok) {
          try {
            const cache = await caches.open(OFFLINE_CACHE);
            cache.put(event.request, netRes.clone());
          } catch (ce) {}
        }
        return netRes;
      } catch (err) {
        const cache = await caches.open(OFFLINE_CACHE);
        const cached = await cache.match(event.request, { ignoreSearch: true });
        if (cached) return cached;
        return new Response('', { status: 503, statusText: 'Offline' });
      }
    })());
    return;
  }

  if (event.request.mode !== 'navigate') return;
  event.respondWith((async () => {
    const scopePath = new URL('./', self.location.href).pathname;
    const isSortirShell = reqUrl.pathname === scopePath + 'sortir/' || reqUrl.pathname === scopePath + 'sortir/index.html';
    const isStudioShell = reqUrl.pathname === scopePath + 'studio/' || reqUrl.pathname === scopePath + 'studio/index.html';
    const isRootShell = !isSortirShell && (
      reqUrl.pathname === scopePath ||
      reqUrl.pathname === scopePath + 'index.html' ||
      false
    );
    try {
      const netRes = await fetch(event.request, { cache: 'no-cache' });
      if (netRes && netRes.ok) {
        try {
          const cache = await caches.open(OFFLINE_CACHE);
          if (isSortirShell) cache.put(SORTIR_SHELL_URL, netRes.clone());
          else if (isStudioShell) cache.put('./studio/index.html', netRes.clone());
          else if (isRootShell) cache.put(APP_SHELL_URL, netRes.clone());
        } catch (ce) {}
      }
      return netRes;
    } catch (err) {
      try {
        const cache = await caches.open(OFFLINE_CACHE);
        if (isSortirShell) {
          const cachedSortir = await cache.match(SORTIR_SHELL_URL, { ignoreSearch: true });
          if (cachedSortir) return cachedSortir;
        }
        if (isStudioShell) {
          const cachedStudio = await cache.match('./studio/index.html', { ignoreSearch: true });
          if (cachedStudio) return cachedStudio;
        }
        if (reqUrl.searchParams.get('offline') === '1') {
          const cachedShell = await cache.match(APP_SHELL_URL, { ignoreSearch: true });
          if (cachedShell) return cachedShell;
        }
        const cachedOffline = await cache.match(OFFLINE_URL, { ignoreSearch: true });
        if (cachedOffline) return cachedOffline;
      } catch (ce) {}
      return new Response(FALLBACK_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
  })());
});