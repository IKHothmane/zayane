import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'ZAYANE — Sacs de voyage en cuir',
    short_name: 'ZAYANE',
    description: 'Sacs de voyage en cuir au Maroc. Livraison gratuite, paiement à la livraison.',
    lang: 'fr-MA',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#14110E',
    theme_color: '#14110E',
    categories: ['shopping', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [{ name: 'Voir la collection', url: '/#collection' }],
  }
}
