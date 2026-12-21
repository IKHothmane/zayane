// Service worker du site ZAYANE : fonctionne hors connexion pour les pages déjà vues.
const VERSION = 'zayane-v1'
const STATIC = `${VERSION}-static`
const PAGES = `${VERSION}-pages`
const OFFLINE = '/offline.html'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll([OFFLINE, '/icons/icon-192.png'])))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return
  // L'administration et l'API ne passent jamais par le cache.
  if (url.pathname.startsWith('/zayane') || url.pathname.startsWith('/api/')) return

  // Pages : réseau d'abord, copie en cache ou page hors ligne si le réseau échoue.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(PAGES).then((c) => c.put(req, copy))
          return res
        })
        .catch(async () => (await caches.match(req)) || (await caches.match(OFFLINE))),
    )
    return
  }

  // Fichiers statiques et images : cache d'abord, mis à jour en arrière-plan.
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/_next/image')
  ) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req)
        const update = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone())
            return res
          })
          .catch(() => hit)
        return hit || update
      }),
    )
  }
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const slug = event.notification.data?.slug
  const path =
    slug === 'install'
      ? '/'
      : typeof slug === 'string' && /^[a-z0-9-]+$/.test(slug)
        ? '/collection/' + slug
        : '/#collection'
  event.waitUntil(self.clients.openWindow(path))
})
