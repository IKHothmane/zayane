// Service worker de l'administration : sert uniquement à rendre l'application installable.
// Aucune donnée n'est mise en cache : les commandes sont toujours lues en direct.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
