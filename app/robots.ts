import { site } from '@/lib/catalogue'
import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/panier'] }],
    sitemap: site + '/sitemap.xml',
  }
}
