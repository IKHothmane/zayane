import type { Metadata } from 'next'

export const site =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://zayane.ma' : 'http://localhost:3000')
export const brand = 'ZAYANE'
export const homeTitle = 'Sac de voyage en cuir au Maroc'
export const description =
  'Découvrez les sacs de voyage en cuir ZAYANE au Maroc : cognac, noir texturé ou avec compartiment chaussures. Prix en MAD et paiement à la livraison.'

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
