import { site } from '@/lib/seo'
import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/zayane'] }],
    sitemap: site + '/sitemap.xml',
  }
}
