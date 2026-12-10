import type { MetadataRoute } from 'next'
import { products } from '@/lib/catalogue'
import { articles } from '@/lib/journal'
import { site } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    '/a-propos',
    '/savoir-faire',
    '/journal',
    '/faq',
    '/contact',
    '/livraison-retours',
    ...products.map((p) => `/collection/${p.slug}`),
    ...articles.map((a) => `/journal/${a.slug}`),
  ].map((path) => ({ url: site + path }))
}
