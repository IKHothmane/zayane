// Application d'administration, installable séparément du site (portée /zayane).
// (La convention manifest.ts n'est prise en charge qu'à la racine de app/.)
export const dynamic = 'force-static'

export function GET() {
  return Response.json(
    {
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
        {
          src: '/icons/maskable-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    { headers: { 'Content-Type': 'application/manifest+json' } },
  )
}
