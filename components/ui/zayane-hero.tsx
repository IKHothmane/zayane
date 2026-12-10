import Image from 'next/image'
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
      { file: 'heritage.webp', shape: 'wide' },
    ],
    features: ['Coloris cognac', 'Motifs géométriques marocains'],
  },
  'black-edition': {
    sources: [
      { file: 'hero-black.webp', shape: 'cutout' },
      { file: 'black-edition.webp', shape: 'square' },
    ],
    features: ['Coloris noir', 'Pour le voyage d’affaires'],
  },
  'travel-sport': {
    sources: [
      { file: 'hero-sport.webp', shape: 'cutout' },
      { file: 'travel-sport.webp', shape: 'square' },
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
  // Décor : une photo SANS texte ni interface. À défaut, le patio de la section « histoire », flouté.
  const atmosphere = image('hero-atmosphere.webp') ?? image('notre-histoire.webp')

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
      {atmosphere && (
        <div aria-hidden="true" className="hero-atmosphere absolute inset-0 hidden lg:block">
          <Image src={atmosphere} alt="" fill sizes="100vw" className="object-cover" />
        </div>
      )}
      <div className="wrap relative grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
        <div className="text-center lg:text-left">
          <Image
            src="/logo.png"
            alt=""
            width={108}
            height={72}
            loading="eager"
            className="hero-logo mx-auto mb-5 mix-blend-screen lg:mx-0"
          />
          <p className="text-xs tracking-[.3em] text-[#C5A36A]">MAROQUINERIE D’EXCEPTION</p>
          <h1
            id="hero-title"
            className="hero-rise mt-4 text-5xl leading-[1.02] sm:text-6xl xl:text-7xl"
          >
            L&apos;art du cuir. L&apos;esprit du voyage.
          </h1>
          <p className="mx-auto mt-5 max-w-md lg:mx-0">
            Découvrez des sacs de voyage au caractère intemporel, inspirés du patrimoine marocain.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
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
