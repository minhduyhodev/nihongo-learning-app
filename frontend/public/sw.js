const CACHE_NAME = 'nihonup-shell-v1';
const APP_SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
];

function isCacheableStaticResponse(response) {
  if (!response || !response.ok || response.type !== 'basic') {
    return false;
  }
  const cacheControl = (response.headers.get('Cache-Control') || '').toLowerCase();
  if (cacheControl.includes('no-store') || cacheControl.includes('private')) {
    return false;
  }
  return true;
}

function isPersonalApiPath(pathname) {
  return pathname === '/api' || pathname.startsWith('/api/');
}

function extractAssetUrls(htmlText) {
  const matches = htmlText.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g);
  const urls = [];
  for (const m of matches) {
    if (m[1] && !urls.includes(m[1])) {
      urls.push(m[1]);
    }
  }
  return urls;
}

async function precacheAppShell() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(APP_SHELL_URLS);
  try {
    const indexRes = await cache.match('/index.html');
    if (indexRes) {
      const html = await indexRes.clone().text();
      const assets = extractAssetUrls(html);
      if (assets.length > 0) {
        await cache.addAll(assets);
      }
    }
  } catch {
    // Keep base app shell cached even if asset discovery fails
  }
}

async function offlineShellFallback() {
  const cached =
    (await caches.match('/index.html', { ignoreVary: true })) ||
    (await caches.match('/', { ignoreVary: true }));
  return (
    cached ||
    new Response('Bạn đang ngoại tuyến. Hãy kết nối lại mạng để tiếp tục đồng bộ.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheAppShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never intercept or cache personal API requests
  if (isPersonalApiPath(url.pathname)) {
    return;
  }

  // Navigation requests: network-first with cached app shell fallback for offline reload
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status >= 500) {
            return offlineShellFallback();
          }
          if (isCacheableStaticResponse(response)) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => offlineShellFallback()),
    );
    return;
  }

  // Same-origin static assets: cache-first (ignoring Vary header differences) with network backfill
  event.respondWith(
    caches
      .match(request, { ignoreVary: true })
      .then((cached) => cached || caches.match(url.pathname, { ignoreVary: true }))
      .then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(request).then((response) => {
          if (isCacheableStaticResponse(response)) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        });
      }),
  );
});
