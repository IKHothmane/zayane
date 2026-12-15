import { readdirSync } from 'node:fs'
import path from 'node:path'

// Liste établie au démarrage et au build (Cloudflare n’a pas accès au dossier public).
// Après avoir ajouté ou renommé une image, redémarrer `npm run dev`.
// Dossiers : `home` = images fixes du site, `produits` = photos des sacs.
// `produits` contient un sous-dossier par modèle (vintage, heritage, cognac, atlas).
const homeImages = ['home', 'produits'].flatMap((dir) =>
  readdirSync(new URL(`./public/images/${dir}/`, import.meta.url), {
    withFileTypes: true,
    recursive: true,
  })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.webp'))
    .map((entry) => {
      const sub = path.relative(`./public/images/${dir}`, entry.parentPath ?? entry.path)
      return [dir, sub.split(path.sep).join('/'), entry.name].filter(Boolean).join('/')
    }),
)

/** @type {import('next').NextConfig} */
const config = {
  // Dossier de build alternatif (ex. NEXT_DIST_DIR=.next-perf) pour tester sans toucher au serveur de dev.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    formats: ['image/avif', 'image/webp'],
    // q=60 pour les fonds photographiques ; q=75 (défaut) pour les sacs. Les noms de fichiers changent à chaque nouvelle photo.
    qualities: [60, 75],
    minimumCacheTTL: 31536000,
  },
  env: { HOME_IMAGES: homeImages.join(',') },
  // Anciennes adresses des fiches (encore indexées par Google avec l'ancien contenu) : redirection 301.
  async redirects() {
    return [
      ['heritage', 'sac-voyage-cuir-vintage'],
      ['black-edition', 'sac-voyage-cuir-heritage'],
      ['atlas', 'sac-voyage-cuir-atlas'],
      ['travel-sport', 'sac-voyage-cuir-cognac'],
    ].map(([from, to]) => ({
      source: `/collection/${from}`,
      destination: `/collection/${to}`,
      permanent: true,
    }))
  },
}

export default config
