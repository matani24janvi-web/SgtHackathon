const CACHE = 'easycare-pwa-shell-v2';
const CORE = ['/', '/manifest.json', '/icon.svg', '/icon-192.png', '/icon-512.png'];

// Cache the built app shell and its entry assets for offline startup.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    const html = await (await cache.match('/')).text();
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1]);
    await cache.addAll(assets);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('easycare-pwa-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Patient records, uploaded documents and API responses stay out of Cache Storage.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/demo-reports/') ||
      url.pathname.startsWith('/uploads/')) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && url.pathname === '/' && !url.search) {
          const cache = await caches.open(CACHE);
          await cache.put('/', response.clone());
        }
        return response;
      } catch {
        return (await caches.match('/')) || Response.error();
      }
    })());
    return;
  }
  // Only application assets and explicitly listed public images are cacheable.
  const publicImage = /^\/(avatar-[\w-]+|pill[\w-]*|bottle-3d|caregiver-hero|welcome-bg)\.jpg$/.test(url.pathname);
  if (!url.pathname.startsWith('/assets/') && !CORE.includes(url.pathname) && !publicImage) return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
