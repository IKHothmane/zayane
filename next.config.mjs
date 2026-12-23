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

/** Photos produits renommées : [ancien chemin, nouveau chemin] dans public/images/produits. */
const renamedPhotos = [
  ['vintage/sac.webp', 'vintage/sac-voyage-homme-cuir-vintage-zayane.webp'],
  ['vintage/detail-1.webp', 'vintage/sac-voyage-cuir-vintage-ouvert.webp'],
  ['vintage/detail-2.webp', 'vintage/sac-voyage-cuir-vintage-brun.webp'],
  ['vintage/detail-3.webp', 'vintage/sac-voyage-cuir-vintage-brun-chocolat.webp'],
  ['vintage/detail-4.webp', 'vintage/sac-voyage-cuir-vintage-details.webp'],
  ['vintage/detail-5.webp', 'vintage/sac-voyage-cuir-vintage-collage.webp'],
  ['heritage/sac.webp', 'heritage/sac-voyage-cuir-tissage-marocain-heritage-zayane.webp'],
  ['heritage/detail-1.webp', 'heritage/sac-voyage-cuir-heritage-trois-quarts.webp'],
  ['heritage/detail-2.webp', 'heritage/sac-voyage-cuir-heritage-face.webp'],
  ['heritage/detail-3.webp', 'heritage/sac-voyage-cuir-heritage-interieur.webp'],
  ['heritage/detail-collage.webp', 'heritage/sac-voyage-cuir-heritage-textile-rouge.webp'],
  ['atlas/sac.webp', 'atlas/sac-voyage-cuir-tissu-berbere-atlas-zayane.webp'],
  ['atlas/detail-1-sans-fond.webp', 'atlas/sac-voyage-cuir-atlas-tissu-berbere.webp'],
  ['atlas/detail-2-sans-fond.webp', 'atlas/sac-voyage-cuir-atlas-detail-tissu.webp'],
  ['atlas/detail-3-sans-fond.webp', 'atlas/sac-voyage-cuir-atlas-camel.webp'],
  ['atlas/detail-4-sans-fond.webp', 'atlas/sac-voyage-cuir-atlas-motifs-amazighs.webp'],
  ['atlas/detail-5.webp', 'atlas/sac-voyage-cuir-atlas-collage.webp'],
  ['cognac/sac.webp', 'cognac/sac-voyage-homme-cuir-chevre-cognac-zayane.webp'],
  ['cognac/detail-1-sans-fond.webp', 'cognac/sac-voyage-cuir-cognac-bandouliere.webp'],
  ['cognac/detail-2-sans-fond.webp', 'cognac/sac-voyage-cuir-cognac-face.webp'],
  ['cognac/detail-3-sans-fond.webp', 'cognac/sac-voyage-cuir-cognac-profil.webp'],
  ['cognac/detail-4-sans-fond.webp', 'cognac/sac-voyage-cuir-cognac-interieur.webp'],
]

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
  // NEXT_PUBLIC_GA_ID est lu au build : l'identifiant GA4 (public, non secret) sert de valeur par défaut.
  env: {
    HOME_IMAGES: homeImages.join(','),
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID || 'G-GEMCTHVDTM',
    // Microsoft Clarity (projet ZAYANE) : identifiant public, comme celui de GA.
    NEXT_PUBLIC_CLARITY_ID: process.env.NEXT_PUBLIC_CLARITY_ID || 'zxm911km15',
  },
  // Anciennes adresses des fiches (encore indexées par Google avec l'ancien contenu) : redirection 301.
  async redirects() {
    const pages = [
      ['heritage', 'sac-voyage-cuir-vintage'],
      ['black-edition', 'sac-voyage-cuir-heritage'],
      ['atlas', 'sac-voyage-cuir-atlas'],
      ['travel-sport', 'sac-voyage-cuir-cognac'],
    ].map(([from, to]) => ({
      source: `/collection/${from}`,
      destination: `/collection/${to}`,
      permanent: true,
    }))
    // Anciens noms des photos produits (déjà vus par Google Images) vers les noms descriptifs.
    const photos = renamedPhotos.map(([from, to]) => ({
      source: `/images/produits/${from}`,
      destination: `/images/produits/${to}`,
      permanent: true,
    }))
    // www répond aussi : une seule adresse pour Google.
    const www = {
      source: '/:path*',
      has: [{ type: 'host', value: 'www.zayane.ma' }],
      destination: 'https://zayane.ma/:path*',
      permanent: true,
    }
    return [www, ...pages, ...photos]
  },
}

export default config
