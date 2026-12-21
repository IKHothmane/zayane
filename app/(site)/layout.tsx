import { InstallProvider } from '@/components/ui/HeaderClient'
import SiteNotice from '@/components/ui/SiteNotice'
import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import AnnouncementBar from '@/components/home/AnnouncementBar'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import { whatsappUrl } from '@/lib/config'
import Footer from '@/components/home/Footer'
import Header from '@/components/home/Header'
import OrderDialog from '@/components/order/OrderDialog'
import JsonLd from '@/components/JsonLd'
import ZayaneSplashScreen from '@/components/ui/zayane-splash-screen'
import { brand, description, homeFullTitle, shareImage, site } from '@/lib/seo'
import { organization } from '@/lib/merchant'
import PwaRegister from '@/components/ui/PwaRegister'
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics'
import { gaBootstrap } from '@/lib/ga'
import { promoScript } from '@/lib/promo'
import '../globals.css'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-cormorant',
})
const sans = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: homeFullTitle, template: '%s | ZAYANE' },
  description,
  openGraph: { type: 'website', locale: 'fr_MA', siteName: brand, images: [shareImage] },
  twitter: { card: 'summary_large_image', images: [shareImage] },
  applicationName: 'ZAYANE',
  appleWebApp: { capable: true, title: 'ZAYANE', statusBarStyle: 'black-translucent' },
  icons: { apple: '/icons/apple-touch-icon.png' },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: {
      'msvalidate.01': process.env.BING_SITE_VERIFICATION || '1BFACC864098E10F31A1D970FAF02512',
    },
  },
}

export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#14110E' }

export default function Layout({ children }: { children: React.ReactNode }) {
  const whatsapp = whatsappUrl()
  return (
    <html
      lang="fr-MA"
      className={`${serif.variable} ${sans.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        {/* Avant tout affichage : choisit le prix de l’offre ou le prix normal (lib/promo.ts). */}
        <Script id="promo-bootstrap" strategy="beforeInteractive">
          {promoScript}
        </Script>
        {gaBootstrap && (
          <Script id="ga-bootstrap" strategy="beforeInteractive">
            {gaBootstrap}
          </Script>
        )}
        <ZayaneSplashScreen />
        <a href="#contenu" className="btn sr-only focus:not-sr-only focus:!absolute focus:z-50">
          Aller au contenu
        </a>
        <JsonLd data={{ ...organization(), description }} />
        <AnnouncementBar />
        <InstallProvider>
          <SiteNotice />
          <Header />
        </InstallProvider>
        <main id="contenu">{children}</main>
        <Footer />
        {whatsapp && <WhatsAppButton url={whatsapp} />}
        <OrderDialog />
        <PwaRegister />
        <GoogleAnalytics />
      </body>
    </html>
  )
}
