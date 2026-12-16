import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import PwaRegister from '@/components/ui/PwaRegister'
import '../globals.css'

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-cormorant',
})
const sans = Inter({ subsets: ['latin'], variable: '--font-inter' })

// Espace d'administration : aucune partie du site public (pas d'en-tête, de pied de page ni de panier).
export const metadata: Metadata = {
  title: { default: 'Administration', template: '%s | ZAYANE Admin' },
  robots: { index: false, follow: false },
  applicationName: 'ZAYANE Admin',
  manifest: '/zayane/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'ZAYANE Admin', statusBarStyle: 'black-translucent' },
  icons: { apple: '/icons/apple-touch-icon.png' },
}
export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#4B2918' }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-[#f6f3ed] font-sans text-[#191919] antialiased">
        {children}
        <PwaRegister sw="/zayane-sw.js" scope="/zayane" />
      </body>
    </html>
  )
}
