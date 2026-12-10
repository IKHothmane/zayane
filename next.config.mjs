import { readdirSync } from 'node:fs'

// Liste établie au build : sur Cloudflare, le serveur n'a pas accès au dossier public.
const homeImages = readdirSync(new URL('./public/images/home/', import.meta.url)).filter((file) =>
  file.endsWith('.webp'),
)

/** @type {import('next').NextConfig} */
const config = {
  images: { formats: ['image/avif', 'image/webp'] },
  env: { HOME_IMAGES: homeImages.join(',') },
}

export default config
