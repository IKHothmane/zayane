// Service worker de l’administration : application installable et notifications de commandes.
// Aucune donnée n'est mise en cache : les commandes sont toujours lues en direct.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})

// Notification « nouvelle commande » envoyée par le serveur (lib/push.ts).
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'Nouvelle commande', {
      body: data.body,
      tag: data.tag,
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png', // silhouette : Android n'affiche que la forme (barre d'état)
      vibrate: [200, 100, 200],
    }),
  )
})

// Un clic ouvre la liste des commandes, à jour.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (windows) => {
      const open = windows.find((w) => new URL(w.url).pathname === '/zayane')
      if (!open) return self.clients.openWindow('/zayane')
      await open.focus()
      return open.navigate('/zayane').catch(() => {})
    }),
  )
})
