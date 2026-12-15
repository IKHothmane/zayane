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
  images: { formats: ['image/avif', 'image/webp'] },
  env: { HOME_IMAGES: homeImages.join(',') },
}

export default config
