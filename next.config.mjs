import { readdirSync } from 'node:fs'

// Liste établie au démarrage et au build (Cloudflare n’a pas accès au dossier public).
// Après avoir ajouté ou renommé une image, redémarrer `npm run dev`.
const homeImages = readdirSync(new URL('./public/images/home/', import.meta.url)).filter((file) =>
  file.endsWith('.webp'),
)

/** @type {import('next').NextConfig} */
const config = {
  images: { formats: ['image/avif', 'image/webp'] },
  env: { HOME_IMAGES: homeImages.join(',') },
}

export default config
