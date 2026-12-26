const CACHE_NAME = 'resence-study-v13';
const PDF_CACHE = 'resence-pdfs-v2';
const MAX_PASSIVE_PDFS = 25;
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Resence Study — Offline</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #FAFAFC;
        color: #171717;
        padding: 24px;
        text-align: center;
      }
      .card {
        max-width: 360px;
        background: #ffffff;
        border: 1px solid rgba(15, 23, 42, 0.1);
        border-radius: 14px;
        padding: 24px;
      }
      button {
        margin-top: 14px;
        padding: 10px 18px;
        border-radius: 8px;
        border: none;
        background: #5746E8;
        color: #ffffff;
        font-weight: 600;
        cursor: pointer;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <h2 style="margin:0 0 8px;font-size:1.15rem;">Resence Study</h2>
      <p style="margin:0;font-size:0.9rem;color:#52525B;">You appear to be offline and this page has not been cached yet. Reconnect once to cache the app shell and your study PDFs.</p>
      <button type="button" onclick="window.location.reload()">Retry</button>
    </div>
  </body>
</html>`;

async function trimPdfCache(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length > MAX_PASSIVE_PDFS) {
      const excess = keys.slice(0, keys.length - MAX_PASSIVE_PDFS);
      await Promise.all(excess.map((k) => cache.delete(k)));
    }
  } catch {
    // Ignore cache trim errors
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          APP_SHELL.map((asset) =>
            cache.add(new Request(asset, { cache: 'reload' })).catch(() => {})
          )
        )
      )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== PDF_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Never intercept cross-origin or auth/API requests
  if (url.origin !== self.location.origin) return;

  const isPdfPath =
    url.pathname.startsWith('/resources/') || url.pathname.startsWith('/syllabus/');

  // Cache-first for full PDFs (/resources/ & /syllabus/) — avoids re-downloading multi-MB PDFs on mobile data
  if (!request.headers.has('range') && isPdfPath) {
    event.respondWith(
      caches.open(PDF_CACHE).then(async (cache) => {
        const cacheKey = new Request(url.pathname, { method: 'GET' });
        const cached = (await cache.match(request)) || (await cache.match(cacheKey));
        if (cached) {
          return cached;
        }
        try {
          const res = await fetch(request);
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res && res.status === 200 && ct.includes('pdf')) {
            event.waitUntil(
              cache
                .put(cacheKey, res.clone())
                .then(() => trimPdfCache(cache))
                .catch(() => {})
            );
          }
          return res;
        } catch {
          return new Response(
            'This PDF is not saved offline yet. Connect to the internet once to save it.',
            {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            }
          );
        }
      })
    );
    return;
  }

  // Network-first for HTML SPA navigations: cache ONLY verified HTML responses under '/'
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res && res.ok && ct.includes('text/html')) {
            const copy = res.clone();
            event.waitUntil(
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put('/', copy))
                .catch(() => {})
            );
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cached =
            (await cache.match('/')) ||
            (await cache.match('/index.html')) ||
            (await caches.match('/'));
          return (
            cached ||
            new Response(OFFLINE_HTML, {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            })
          );
        })
    );
    return;
  }

  // Cache-first for hashed Vite assets & icons (guarantees JS chunks + pdf.worker work offline)
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res && res.ok) {
          event.waitUntil(cache.put(request, res.clone()).catch(() => {}));
        }
        return res;
      })
    );
    return;
  }

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
