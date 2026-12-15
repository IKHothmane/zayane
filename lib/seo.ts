import type { Metadata } from 'next'

export const site =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://zayane.ma' : 'http://localhost:3000')
export const brand = 'ZAYANE'
export const homeTitle = 'Sac de voyage en cuir au Maroc'
/** Titre complet de l'accueil : la marque y figure (le modèle « %s | ZAYANE » ne s'applique pas à la page racine). */
export const homeFullTitle = 'ZAYANE | Sacs de voyage en cuir au Maroc'
export const description =
  'Sacs de voyage en cuir véritable ZAYANE au Maroc : Vintage en cuir de vache, Heritage et Atlas à tissage marocain, Cognac en cuir de chèvre. Dès 880 DH, livraison gratuite et paiement à la livraison.'

export const shareImage = {
  url: '/images/home/og-home.webp',
  width: 1200,
  height: 630,
  alt: 'Sac de voyage en cuir ZAYANE dans un patio marocain',
}

export function pageMetadata(title: string, text: string, path: string): Metadata {
  return {
    title,
    description: text,
    alternates: { canonical: path },
    openGraph: {
      images: [shareImage],
      title,
      description: text,
      url: path,
      siteName: brand,
      locale: 'fr_MA',
      type: 'website',
    },
  }
}

export function breadcrumb(items: [name: string, path: string][]) {
  const all: [string, string][] = [['Accueil', '/'], ...items]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: site + path,
    })),
  }
}
