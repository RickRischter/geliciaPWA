const cacheName = 'gelicia-v1'
const assets = ['./', './index.html', './style.css', './app.js', './cartaz.png',
  './icon-192.png', './icon-512.png', './manifest.webmanifest']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return
  event.respondWith(load(event.request))
})

async function load(request) {
  const cache = await caches.open(cacheName)
  try {
    const response = await fetch(request, {cache:'no-cache'})
    if (response.ok) await cache.put(request, response.clone()).catch(() => {})
    return response
  } catch {
    return await cache.match(request) || Response.error()
  }
}
