const CACHE_NAME = 'resence-study-v10';
const PDF_CACHE = 'resence-pdfs-v1';
const APP_SHELL = ['/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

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
        background: #edf1f8;
        color: #111827;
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
        background: #4f46e5;
        color: #ffffff;
        font-weight: 600;
        cursor: pointer;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <h2 style="margin:0 0 8px;font-size:1.15rem;">Resence Study</h2>
      <p style="margin:0;font-size:0.9rem;color:#4b5563;">Connection appears slow or offline. Check your network and retry.</p>
      <button type="button" onclick="window.location.reload()">Retry</button>
    </div>
  </body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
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

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Never intercept cross-origin or auth/API requests
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML navigation, always returning a valid Response
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match('/');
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

  // Stale-while-revalidate caching for full PDFs (/resources/ & /syllabus/) so repeat reads are instant
  // Skip Range requests so PDF.js byte-range streaming falls back directly to network cleanly
  if (
    !request.headers.has('range') &&
    (url.pathname.startsWith('/resources/') || url.pathname.startsWith('/syllabus/'))
  ) {
    event.respondWith(
      caches.open(PDF_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) {
          // Background refresh without risking an undefined Response
          fetch(request)
            .then((res) => {
              if (res && res.status === 200) {
                return cache.put(request, res.clone());
              }
            })
            .catch(() => {});
          return cached;
        }
        try {
          const res = await fetch(request);
          if (res && res.status === 200) {
            void cache.put(request, res.clone());
          }
          return res;
        } catch {
          return new Response('PDF temporarily unavailable offline.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res && res.ok && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/'))) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
        }
        return res;
      });
    })
  );
});
