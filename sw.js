const OFFLINE_CACHE = 'smartlog-offline-v5.0.1';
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
  './studio/js/layout-engine.js',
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
  './studio/assets/stickers/heart-stamp.webp',
  './studio/assets/stickers/floral-peony.webp',
  './studio/assets/stickers/wax-seal.webp',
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
  './studio/assets/stickers/heart-var-4.webp',
  './studio/assets/stickers/heart-var-5.webp',
  './studio/assets/stickers/kraft-parcel.webp',
  './studio/assets/stickers/pack-sage-1.webp',
  './studio/assets/stickers/pack-sage-2.webp',
  './studio/assets/stickers/pack-sage-3.webp',
  './studio/assets/stickers/pack-sage-4.webp',
  './studio/assets/stickers/pack-sage-5.webp',
  './studio/assets/stickers/pack-vintage-1.webp',
  './studio/assets/stickers/pack-vintage-2.webp',
  './studio/assets/stickers/pack-vintage-3.webp',
  './studio/assets/stickers/pack-vintage-4.webp',
  './studio/assets/stickers/pack-vintage-5.webp',
  './studio/assets/stickers/pack-vintage-6.webp',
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
  './css/app.css',
  './js/device-profiler.js',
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
const FALLBACK_HTML = '<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline — Smart Log</title><body style="margin:0;min-height:100dvh;display:grid;place-items:center;font-family:system-ui,sans-serif;text-align:center;padding:32px;background:#121218;color:#f4f4f8"><div><h1 style="margin:0 0 8px">Ooops! Koneksi Terputus</h1><p style="color:#9898ad;margin:0 0 20px">Periksa Wi-Fi atau data seluler Anda, lalu coba muat ulang.</p><button onclick="location.reload()" style="padding:12px 28px;border-radius:99px;border:0;background:#6a47e0;color:#fff;font-weight:700;cursor:pointer">Coba Lagi</button></div><script>window.addEventListener("online",()=>location.reload());</script></body></html>';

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