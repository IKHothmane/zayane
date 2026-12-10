import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import { AddToCart, FavoriteButton } from '@/components/ui/CartButtons'
import Photo from '@/components/ui/Photo'
import { formatPrice, products } from '@/lib/catalogue'
import { image } from '@/lib/images'
import { breadcrumb, pageMetadata, site } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = products.find((p) => p.slug === slug)
  return p
    ? pageMetadata(`${p.name} – Sac de voyage`, p.description, `/collection/${slug}`)
    : { title: 'Produit introuvable', robots: { index: false } }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const p = products.find((p) => p.slug === slug)
  if (!p) notFound()
  const url = `${site}/collection/${slug}`
  const photo = image(`${slug}.webp`)
  return (
    <div className="wrap page">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: `ZAYANE ${p.name}`,
          description: p.description,
          brand: { '@type': 'Brand', name: 'ZAYANE' },
          color: p.color,
          sku: p.slug,
          url,
          image: photo ? site + photo : undefined,
          // `availability` volontairement absent tant que le stock n'est pas confirmé.
          offers: { '@type': 'Offer', price: p.price, priceCurrency: 'MAD', url },
        }}
      />
      <JsonLd data={breadcrumb([[p.name, `/collection/${slug}`]])} />
      <nav
        aria-label="Fil d’Ariane"
        className="mb-6 text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center"
      >
        <Link href="/" className="underline">
          Accueil
        </Link>{' '}
        /{' '}
        <Link href="/#collection" className="underline">
          Collection
        </Link>{' '}
        / {p.name}
      </nav>
      <div className="grid gap-10 md:grid-cols-2">
        <Photo
          ratio="aspect-[4/3]"
          fit="contain"

          file={`${slug}.webp`}
          alt={`Sac de voyage ZAYANE ${p.name}`}
          sizes="(min-width: 768px) 50vw, 100vw"
        />
        <div>
          <h1 className="text-5xl">{p.name}</h1>
          <p className="mt-6">{p.description}</p>
          <p className="mt-6 text-2xl">{formatPrice(p.price)}</p>
          <p className="mt-2 text-sm">
            Couleur : {p.color} · Usage : {p.usage}
          </p>
          <p className="mt-2 mb-6 text-sm">Disponibilité et frais de livraison à confirmer.</p>
          <div className="flex flex-wrap items-start gap-3">
            <div className="grow">
              <AddToCart slug={slug} className="w-full" />
            </div>
            <FavoriteButton slug={slug} name={p.name} />
          </div>
          <Link href="/panier" className="link-btn mt-3">
            Voir le panier
          </Link>
        </div>
      </div>
    </div>
  )
}
