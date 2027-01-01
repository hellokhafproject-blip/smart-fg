const OFFLINE_CACHE = 'smartlog-offline-v6.3.9';
const AI_MODEL_CACHE = 'smartlog-ai-models-v1';
const OFFLINE_URL = './offline.html';
const APP_SHELL_URL = './index.html';
const SORTIR_SHELL_URL = './sortir/index.html';
const STUDIO_SHELL_URL = './studio/index.html';

// Streamlined critical app-shell precache (fonts/stickers/textures under /studio/assets/* cache lazily on demand)
const CORE_ASSETS = [
  OFFLINE_URL,
  APP_SHELL_URL,
  SORTIR_SHELL_URL,
  STUDIO_SHELL_URL,
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-192.png',
  './assets/icon-maskable-512.png',
  './css/app.css',
  './studio/css/studio.css',
  './vendor/chart.umd.min.js',
  './vendor/fflate.browser.js',
  './js/ai-assistant.js',
  './js/app-diag.js',
  './js/app-events.js',
  './js/app-sync.js',
  './js/app-views-core.js',
  './js/app-views-tools.js',
  './js/calc-engine.js',
  './js/canvas-export.js',
  './js/defaults.js',
  './js/device-profiler.js',
  './js/storage-meter.js',
  './sortir/js/culling-worker.js',
  './sortir/js/db-session.js',
  './sortir/js/file-adapter.js',
  './sortir/js/lru-cache.js',
  './sortir/js/raw-extractor.js',
  './sortir/js/studio-ui.js',
  './sortir/js/clip-grouping.js',
  './sortir/js/worker-pool.js',
  './studio/js/bg-remover.js',
  './studio/js/layout-engine.js',
  './studio/js/layout-templates.js',
  './studio/js/motion-engine.js',
  './studio/js/qr-mini.js',
  './studio/js/reference-cloner.js',
  './studio/js/studio-app.js',
  './studio/js/studio-canvas.js',
  './studio/js/studio-db.js',
  './studio/js/studio-io.js',
  './studio/js/studio-ui.js'
];

const FALLBACK_HTML = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline - Smart FG</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#121216;color:#f3f4f6;font-family:system-ui,sans-serif;padding:24px;text-align:center}.card{max-width:400px;background:#1c1c24;border:1px solid #2e2e3a;border-radius:16px;padding:24px}h1{font-size:18px;margin:0 0 8px}p{font-size:13px;color:#9ca3af;line-height:1.5;margin:0 0 16px}a{display:inline-block;padding:10px 18px;border-radius:10px;background:#6a47e0;color:#fff;text-decoration:none;font-size:13px;font-weight:600}</style></head><body><div class="card"><h1>Sedang Offline</h1><p>Koneksi terputus. Pastikan internet aktif lalu muat ulang halaman.</p><a href="./index.html">Coba Muat Ulang</a></div></body></html>';

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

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
    await Promise.all(keys.filter(k => k !== OFFLINE_CACHE && k !== AI_MODEL_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
    try {
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clients) {
        client.postMessage({ type: 'SW_UPDATED', version: OFFLINE_CACHE });
      }
    } catch (e) {}
  })());
});

self.addEventListener('fetch', event => {
  const reqUrl = new URL(event.request.url);
  if (
    (reqUrl.hostname === 'cdn.jsdelivr.net' && reqUrl.pathname.indexOf('/@mediapipe/tasks-vision') !== -1) ||
    (reqUrl.hostname === 'storage.googleapis.com' && reqUrl.pathname.indexOf('/mediapipe-models/face_landmarker/') !== -1)
  ) {
    event.respondWith((async () => {
      const mCache = await caches.open(AI_MODEL_CACHE);
      const hit = await mCache.match(event.request);
      if (hit) return hit;
      const netRes = await fetch(event.request);
      if (netRes && (netRes.ok || netRes.type === 'opaque')) {
        try { mCache.put(event.request, netRes.clone()); } catch (ce) {}
      }
      return netRes;
    })());
    return;
  }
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
    const isRootShell = !isSortirShell && !isStudioShell && (
      reqUrl.pathname === scopePath ||
      reqUrl.pathname === scopePath + 'index.html'
    );
    try {
      const netRes = await fetch(event.request, { cache: 'no-cache' });
      if (netRes && netRes.ok) {
        try {
          const cache = await caches.open(OFFLINE_CACHE);
          if (isSortirShell) cache.put(SORTIR_SHELL_URL, netRes.clone());
          else if (isStudioShell) cache.put(STUDIO_SHELL_URL, netRes.clone());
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
          const cachedStudio = await cache.match(STUDIO_SHELL_URL, { ignoreSearch: true });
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
