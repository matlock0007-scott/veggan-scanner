// Verified Vegan: cache only the static app shell; all API and auth traffic stays network-only.
const CACHE = 'verified-vegan-shell-v2';
const SHELL = new URL('index.html', self.registration.scope).href;
const ROOT = new URL(self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.add(new Request(SHELL, {cache: 'reload'}));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('verified-vegan-shell-') && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  const url = new URL(req.url);
  // Never intercept auth callback URLs, arbitrary pages, assets or external services.
  if (url.search || url.hash || (url.href !== ROOT && url.href !== SHELL)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let response;
    try {
      response = await fetch(req, {cache: 'no-store'});
    } catch (err) {
      return (await cache.match(SHELL)) || Response.error();
    }
    if (response.ok && !response.redirected && /text\/html/i.test(response.headers.get('content-type') || '')) {
      // A cache-storage failure must not prevent an otherwise successful live response.
      try { await cache.put(SHELL, response.clone()); } catch (err) { /* network response remains usable */ }
    }
    return response;
  })());
});
