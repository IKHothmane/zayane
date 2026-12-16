import type { MetadataRoute } from 'next'
import { products } from '@/lib/catalogue'
import { articles } from '@/lib/journal'
import { site } from '@/lib/seo'
import { business } from '@/lib/config'
import { productPath, returnPath } from '@/lib/merchant'
import { image } from '@/lib/images'

// Date du dernier build : change à chaque mise en ligne.
const built = new Date()

/** URLs absolues des images présentes au build (sitemap d’images pour Google Images). */
const urls = (files: string[]) =>
  files
    .map(image)
    .filter((src): src is string => Boolean(src))
    .map((src) => site + src)

const productImages = (p: (typeof products)[number]) =>
  urls([p.photo, ...p.gallery.map((g) => g.file)])

/** Images de chaque page : la page d’accueil montre les quatre sacs, chaque fiche sa galerie. */
const images: Record<string, string[]> = {
  '/': urls(['og-home.webp', ...products.map((p) => p.photo)]),
  ...Object.fromEntries(products.map((p) => [productPath(p.slug), productImages(p)])),
  ...Object.fromEntries(articles.map((a) => [`/journal/${a.slug}`, urls([a.image])])),
}

/** Articles : date de mise à jour de l’article ; autres pages : date du build. */
function lastModified(path: string) {
  const article = articles.find((a) => `/journal/${a.slug}` === path)
  return article ? new Date(article.updated ?? article.date) : built
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    '/a-propos',
    '/savoir-faire',
    '/journal',
    '/faq',
    '/contact',
    '/livraison-retours',
    ...(business.returns ? [returnPath] : []),
    ...(business.legalName && business.address && business.returns ? ['/cgv'] : []),
    ...(business.legalName && business.address && business.legalIdentifiers
      ? ['/mentions-legales']
      : []),
    ...products.map((p) => productPath(p.slug)),
    ...articles.map((a) => `/journal/${a.slug}`),
  ].map((path) => ({
    url: site + path,
    lastModified: lastModified(path),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path.startsWith('/collection') ? 0.9 : 0.6,
    ...(images[path]?.length ? { images: images[path] } : {}),
  }))
}
