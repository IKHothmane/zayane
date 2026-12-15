import type { MetadataRoute } from 'next'
import { products } from '@/lib/catalogue'
import { articles } from '@/lib/journal'
import { site } from '@/lib/seo'
import { business } from '@/lib/config'
import { productPath, returnPath } from '@/lib/merchant'

// Date du dernier build : change à chaque mise en ligne.
const built = new Date()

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
    lastModified: built,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path.startsWith('/collection') ? 0.9 : 0.6,
  }))
}
