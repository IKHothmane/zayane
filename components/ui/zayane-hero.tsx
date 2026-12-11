import Image, { getImageProps } from 'next/image'
import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { products } from '@/lib/catalogue'
import { image } from '@/lib/images'
import { site } from '@/lib/seo'
import ZayaneProductSelector, { type HeroProduct } from './zayane-product-selector'

// Le premier fichier présent dans public/images/home est utilisé.
// `cutout` : sac détouré (fond transparent) ; `wide` : photo paysage ; `square` : photo carrée.
type Source = { file: string; shape: 'wide' | 'square' | 'cutout'; position?: string }

const visuals: Record<string, { sources: Source[]; features: string[] }> = {
  heritage: {
    sources: [
      { file: 'hero-heritage.webp', shape: 'cutout' },
      { file: 'hero-desktop.webp', shape: 'wide', position: '78% center' },
      { file: 'sac-cognac.webp', shape: 'cutout' },
    ],
    features: ['Coloris cognac', 'Motifs géométriques marocains'],
  },
  'black-edition': {
    sources: [
      { file: 'hero-black.webp', shape: 'cutout' },
      { file: 'sac-noir.webp', shape: 'cutout' },
    ],
    features: ['Coloris noir', 'Pour le voyage d’affaires'],
  },
  'travel-sport': {
    sources: [
      { file: 'hero-sport.webp', shape: 'cutout' },
      { file: 'sac-sport.webp', shape: 'cutout' },
    ],
    features: ['Coloris marron foncé', 'Compartiment chaussures séparé'],
  },
}

export default function ZayaneHero() {
  const items: HeroProduct[] = products.map((p) => {
    const visual = visuals[p.slug]
    const source = visual.sources.find((s) => image(s.file))
    return {
      slug: p.slug,
      model: p.model,
      name: p.name,
      short: p.short,
      price: p.price,
      description: p.description,
      features: visual.features,
      image: source ? image(source.file) : null,
      shape: source?.shape ?? 'square',
      position: source?.position,
      alt: `${p.name}, coloris ${p.color.toLowerCase()}`,
    }
  })
  // Décor : une photo SANS texte ni interface. À défaut, le patio de la section « histoire ».
  const atmosphere = image('hero-patio.webp') ?? image('notre-histoire.webp')

  const decor = atmosphere
    ? getImageProps({ src: atmosphere, alt: '', fill: true, sizes: '100vw' }).props
    : null
  // Sur mobile : un recadrage vertical du même décor, derrière le sac.
  const crop = image('hero-patio-mobile.webp') ?? atmosphere
  const decorMobile = crop
    ? getImageProps({ src: crop, alt: '', fill: true, sizes: '100vw' }).props
    : null

  return (
    <section
      aria-labelledby="hero-title"
      className="relative -mt-[calc(4rem+1px+env(safe-area-inset-top))] overflow-hidden bg-[#14110E] pt-[calc(6rem+env(safe-area-inset-top))] pb-14 text-[#F5EFE6]"
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: products.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Product',
              name: p.name,
              description: p.description,
              color: p.color,
              sku: p.slug,
              brand: { '@type': 'Brand', name: 'ZAYANE' },
              image: items[i].image ? site + items[i].image : undefined,
              url: `${site}/collection/${p.slug}`,
              offers: {
                '@type': 'Offer',
                price: p.price,
                priceCurrency: 'MAD',
                url: `${site}/collection/${p.slug}`,
              },
            },
          })),
        }}
      />
      {decor && decorMobile && (
        <picture className="hero-atmosphere absolute inset-x-0 top-0 h-[34rem] lg:bottom-0 lg:h-auto">
          <source media="(min-width: 1024px)" srcSet={decor.srcSet} sizes="100vw" />
          <img {...decorMobile} alt="" loading="eager" className="object-cover" />
        </picture>
      )}
      <div className="wrap relative grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
        <div className="max-lg:sr-only lg:text-left">
          <Image
            src="/logo.png"
            alt=""
            width={108}
            height={72}
            className="hero-logo mx-auto mb-5 mix-blend-screen lg:mx-0"
          />
          <p className="text-xs tracking-[.3em] text-[#C5A36A]">MAROQUINERIE D’EXCEPTION</p>
          <h1
            id="hero-title"
            className="hero-rise mt-4 text-5xl leading-[1.02] sm:text-6xl xl:text-7xl"
          >
            Sacs de voyage en cuir au Maroc
          </h1>
          <p className="mx-auto mt-5 max-w-md lg:mx-0">
            Du cuir cognac au noir texturé, découvrez trois sacs ZAYANE, dont le Travel Sport avec
            compartiment chaussures.
          </p>
          <div className="mt-8 flex gap-3 max-lg:hidden">
            <Link href="/#collection" className="btn !bg-[#C5A36A] !text-[#14110E]">
              Découvrir la collection
            </Link>
            <Link href="/savoir-faire" className="btn border border-[#F5EFE6]/50 !bg-transparent">
              Notre savoir-faire
            </Link>
          </div>
        </div>
        <ZayaneProductSelector products={items} />
      </div>
    </section>
  )
}
