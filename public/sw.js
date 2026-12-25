const CACHE_NAME = 'resence-study-v12';
const PDF_CACHE = 'resence-pdfs-v2';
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
      .then(() => self.skipWaiting())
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

  // Network-first for HTML navigation: always update cached SPA shell '/' so reopening offline works
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put('/', copy))
              .catch(() => {});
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

  // Cache-first with background revalidation for full PDFs (/resources/ & /syllabus/)
  // Ensures offline reopening serves saved PDFs reliably with zero network dependency
  if (
    !request.headers.has('range') &&
    (url.pathname.startsWith('/resources/') || url.pathname.startsWith('/syllabus/'))
  ) {
    event.respondWith(
      caches.open(PDF_CACHE).then(async (cache) => {
        const cacheKey = new Request(url.pathname, { method: 'GET' });
        const cached = (await cache.match(request)) || (await cache.match(cacheKey));
        if (cached) {
          // Non-blocking background refresh when online
          fetch(request)
            .then((res) => {
              if (res && res.status === 200) {
                return cache.put(cacheKey, res.clone()).catch(() => {});
              }
            })
            .catch(() => {});
          return cached;
        }
        try {
          const res = await fetch(request);
          if (res && res.status === 200) {
            cache.put(cacheKey, res.clone()).catch(() => {});
          }
          return res;
        } catch {
          return new Response('This PDF is not saved offline yet. Connect to the internet once to save it.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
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
          cache.put(request, res.clone()).catch(() => {});
        }
        return res;
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});
