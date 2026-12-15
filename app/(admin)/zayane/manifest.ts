import type { MetadataRoute } from 'next'

// Application d'administration, installable séparément du site (portée /zayane).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/zayane',
    name: 'ZAYANE Admin — Commandes',
    short_name: 'ZAYANE Admin',
    description: 'Gestion des commandes ZAYANE.',
    lang: 'fr',
    start_url: '/zayane',
    scope: '/zayane',
    display: 'standalone',
    background_color: '#f6f3ed',
    theme_color: '#4B2918',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
