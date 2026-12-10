import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import AnnouncementBar from '@/components/home/AnnouncementBar'
import Footer from '@/components/home/Footer'
import Header from '@/components/home/Header'
import JsonLd from '@/components/JsonLd'
import ZayaneSplashScreen from '@/components/ui/zayane-splash-screen'
import { brand, description, shareImage, site } from '@/lib/seo'
import './globals.css'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-cormorant',
})
const sans = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'Sac de voyage en cuir au Maroc | ZAYANE', template: '%s | ZAYANE' },
  description,
  openGraph: { type: 'website', locale: 'fr_MA', siteName: brand, images: [shareImage] },
  twitter: { card: 'summary_large_image', images: [shareImage] },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
      : {},
  },
}

export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#f6f3ed' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr-MA"
      className={`${serif.variable} ${sans.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <ZayaneSplashScreen />
        <a href="#contenu" className="btn sr-only focus:not-sr-only focus:!absolute focus:z-50">
          Aller au contenu
        </a>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Organization',
            '@id': `${site}/#organization`,
            name: brand,
            url: site,
            logo: `${site}/logo.png`,
            description,
          }}
        />
        <AnnouncementBar />
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
