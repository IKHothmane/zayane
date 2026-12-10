import Image from 'next/image'
import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { products } from '@/lib/catalogue'
import { image } from '@/lib/images'
import { site } from '@/lib/seo'
import ZayaneProductSelector, { type HeroProduct } from './zayane-product-selector'

// Le premier fichier présent dans public/images/home est utilisé.
const visuals: Record<string, { name: string; files: string[]; features: string[] }> = {
  heritage: {
    name: 'Moroccan Heritage',
    files: ['hero-heritage.webp', 'hero-mobile.webp', 'heritage.webp'],
    features: ['Coloris cognac', 'Motifs géométriques marocains'],
  },
  'black-edition': {
    name: 'Black Edition',
    files: ['hero-black.webp', 'black-edition.webp'],
    features: ['Coloris noir', 'Pour le voyage d’affaires'],
  },
  'travel-sport': {
    name: 'Travel Sport',
    files: ['hero-sport.webp', 'travel-sport.webp'],
    features: ['Coloris marron foncé', 'Compartiment chaussures séparé'],
  },
}

export default function ZayaneHero() {
  const items: HeroProduct[] = products.map((p) => {
    const visual = visuals[p.slug]
    return {
      slug: p.slug,
      name: visual.name,
      price: p.price,
      description: p.description,
      features: visual.features,
      image: visual.files.map(image).find(Boolean) ?? null,
      alt: `Sac de voyage ZAYANE ${visual.name}, coloris ${p.color.toLowerCase()}`,
    }
  })
  const texture = image('leather-texture.webp') ?? image('texture-cuir.webp')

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
              name: `ZAYANE ${p.name}`,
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
      {texture && (
        <Image
          src={texture}
          alt=""
          fill
          sizes="100vw"
          quality={75}
          className="object-cover opacity-[0.07]"
        />
      )}
      <div className="wrap relative grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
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
