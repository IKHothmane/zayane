'use client'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, domAnimation, LazyMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { Check } from 'lucide-react'
import { useHeroAnimation } from '@/hooks/use-hero-animation'
import { usePointerParallax } from '@/hooks/use-pointer-parallax'
import { formatPrice } from '@/lib/catalogue'
import { AddToCart } from './CartButtons'

const Light = dynamic(() => import('./zayane-hero-light'), { ssr: false })

export type HeroProduct = {
  slug: string
  name: string
  price: number
  description: string
  features: string[]
  image: string | null
  alt: string
}

export default function ZayaneProductSelector({ products }: { products: HeroProduct[] }) {
  const [slug, setSlug] = useState(products[0].slug)
  const product = useMemo(
    () => products.find((p) => p.slug === slug) ?? products[0],
    [products, slug],
  )
  const { ref, inView, reduced, rich, parallax } = useHeroAnimation()
  const pointer = usePointerParallax(rich)
  const select = useCallback((next: string) => setSlug(next), [])

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} className="min-w-0">
        <div
          className="relative mx-auto max-w-xl [perspective:1200px] lg:max-w-[clamp(20rem,calc(100svh-30rem),36rem)]"
          onPointerMove={pointer.onPointerMove}
          onPointerLeave={pointer.onPointerLeave}
        >
          <m.div
            aria-hidden="true"
            style={{ x: pointer.shadowX }}
            className="absolute inset-x-8 -bottom-3 h-10 rounded-[50%] bg-black blur-2xl"
          />
          <m.div
            style={{ rotateX: pointer.rotateX, rotateY: pointer.rotateY }}
            className="relative aspect-square overflow-hidden border border-[#C5A36A]/25 bg-[radial-gradient(circle_at_50%_40%,#75452D,#14110E_75%)]"
          >
            <m.div style={{ y: parallax }} className="absolute inset-0">
              <AnimatePresence initial={false}>
                <m.div
                  key={product.slug}
                  initial={reduced ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.6, ease: 'easeOut' }}
                  className="absolute inset-0"
                >
                  {product.image && (
                    <Image
                      src={product.image}
                      alt={product.alt}
                      fill
                      sizes="(min-width: 1024px) 576px, (min-width: 640px) 576px, 100vw"
                      loading={product.slug === products[0].slug ? 'eager' : 'lazy'}
                      fetchPriority={product.slug === products[0].slug ? 'high' : 'auto'}
                      className="object-cover"
                    />
                  )}
                </m.div>
              </AnimatePresence>
            </m.div>
            {rich && inView && <Light x={pointer.x} y={pointer.y} />}
          </m.div>
        </div>

        <div
          role="group"
          aria-label="Choisir un modèle"
          className="mx-auto mt-6 grid max-w-xl grid-cols-3 border-b border-[#F5EFE6]/20"
        >
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              aria-pressed={p.slug === product.slug}
              onClick={() => select(p.slug)}
              className="min-h-12 border-b-2 border-transparent px-1 py-2 font-serif text-base leading-tight text-[#F5EFE6]/70 transition-colors hover:text-[#F5EFE6] aria-pressed:border-[#C5A36A] aria-pressed:text-[#F5EFE6] sm:text-lg"
            >
              {p.name}
            </button>
          ))}
        </div>

        <div aria-live="polite" className="mx-auto mt-5 max-w-xl">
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
                className="w-full !bg-[#F5EFE6] !text-[#14110E]"
              />
            </div>
            <Link
              href={`/collection/${product.slug}`}
              className="flex min-h-12 items-center justify-center text-sm underline"
            >
              Voir la fiche {product.name}
            </Link>
          </div>
        </div>
      </div>
    </LazyMotion>
  )
}
