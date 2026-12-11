import type { MetadataRoute } from 'next'
import { products } from '@/lib/catalogue'
import { articles } from '@/lib/journal'
import { site } from '@/lib/seo'
import { business } from '@/lib/config'
import { productPath, returnPath } from '@/lib/merchant'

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
  ].map((path) => ({ url: site + path }))
}
