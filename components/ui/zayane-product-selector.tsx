'use client'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { useHeroAnimation } from '@/hooks/use-hero-animation'
import { usePointerParallax } from '@/hooks/use-pointer-parallax'
import { formatPrice } from '@/lib/catalogue'
import { AddToCart } from './CartButtons'

const frames = {
  cutout: 'w-full',
  wide: 'hero-fade-wide w-full',
  square: 'hero-fade-square mx-auto aspect-square',
}

const Light = dynamic(() => import('./zayane-hero-light'), { ssr: false })

export type HeroProduct = {
  slug: string
  name: string
  short: string
  price: number
  description: string
  features: string[]
  image: string | null
  shape: 'wide' | 'square' | 'cutout'
  position?: string
  alt: string
}

export default function ZayaneProductSelector({ products }: { products: HeroProduct[] }) {
  const [{ slug, previous }, setSelection] = useState<{ slug: string; previous: string | null }>({
    slug: products[0].slug,
    previous: null,
  })
  const find = useCallback((s: string | null) => products.find((p) => p.slug === s), [products])
  const product = useMemo(() => find(slug) ?? products[0], [find, slug, products])
  const under = find(previous)
  const { ref, rich, inView } = useHeroAnimation()
  const { pointer, onPointerMove, onPointerLeave } = usePointerParallax(rich)
  const select = useCallback(
    (next: string) => setSelection((s) => (s.slug === next ? s : { slug: next, previous: s.slug })),
    [],
  )

  // Les bords de la photo se fondent dans le décor : aucun cadre visible.
  const visual = (p: HeroProduct) =>
    p.image && (
      <div className={`relative h-full ${frames[p.shape]}`}>
        <Image
          src={p.image}
          alt={p.alt}
          fill
          sizes="(min-width: 1024px) 52vw, calc(100vw - 2rem)"
          loading={p.slug === products[0].slug ? 'eager' : 'lazy'}
          fetchPriority={p.slug === products[0].slug ? 'high' : 'auto'}
          className={
            p.shape === 'cutout' ? 'hero-cutout object-contain object-bottom' : 'object-cover'
          }
          style={{ objectPosition: p.position }}
        />
      </div>
    )

  return (
    <div ref={ref} className="min-w-0">
      <div
        className="relative mx-auto aspect-[4/3] w-full max-w-2xl lg:aspect-[3/2] lg:w-[clamp(28rem,calc((100svh-27rem)*1.5),100%)] lg:max-w-full"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-[12%] -bottom-2 h-8 rounded-[50%] bg-black/80 blur-2xl"
        />
        <div className="hero-depth absolute inset-0">
          {under && (
            <div key={under.slug} aria-hidden="true" className="hero-leave absolute inset-0">
              {visual(under)}
            </div>
          )}
          <div key={product.slug} className={`absolute inset-0 ${previous ? 'hero-enter' : ''}`}>
            {visual(product)}
          </div>
        </div>
        {rich && inView && <Light pointer={pointer} />}
      </div>

      <div
        role="group"
        aria-label="Choisir un modèle"
        className="mx-auto mt-4 grid max-w-2xl grid-cols-3 border-b border-[#F5EFE6]/20"
      >
        {products.map((p) => (
          <button
            key={p.slug}
            type="button"
            aria-pressed={p.slug === product.slug}
            onClick={() => select(p.slug)}
            className="min-h-12 border-b-2 border-transparent px-1 py-2 text-sm leading-tight text-[#F5EFE6]/70 transition-colors hover:text-[#F5EFE6] aria-pressed:border-[#C5A36A] aria-pressed:text-[#C5A36A]"
          >
            {p.short}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mx-auto mt-5 max-w-2xl">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <p className="font-serif text-3xl">{product.name}</p>
          <p className="text-xl text-[#C5A36A]">{formatPrice(product.price)}</p>
        </div>
        <p className="mt-2 text-sm text-[#F5EFE6]/80 sm:min-h-12">{product.description}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {product.features.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check size={16} strokeWidth={1.25} aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-x-4 sm:flex-row sm:items-start">
          <div>
            <AddToCart
              key={product.slug}
              slug={product.slug}
              className="w-full !bg-[#F5EFE6] !text-[#14110E] hover:!bg-[#C5A36A]"
            />
          </div>
          <Link
            href={`/collection/${product.slug}`}
            className="flex min-h-12 items-center justify-center text-sm underline"
          >
            Voir la fiche produit
          </Link>
        </div>
      </div>
    </div>
  )
}
