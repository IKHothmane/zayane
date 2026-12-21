'use client'
import Image, { getImageProps } from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, ShoppingBag } from 'lucide-react'
import { useAutoplay } from '@/hooks/use-autoplay'
import { useHeroAnimation } from '@/hooks/use-hero-animation'
import PromoPrice from '@/components/ui/PromoPrice'
import { orderNow } from '@/lib/store'

const frames = {
  cutout: 'w-full',
  wide: 'hero-fade-wide w-full',
  square: 'hero-fade-square mx-auto aspect-square',
}

export type HeroProduct = {
  slug: string
  model: string
  name: string
  price: number
  description: string
  features: string[]
  image: string | null
  shape: 'wide' | 'square' | 'cutout'
  position?: string
  alt: string
}

export default function ZayaneProductSelector({
  products,
  children,
}: {
  products: HeroProduct[]
  children: React.ReactNode
}) {
  const [{ slug, previous }, setSelection] = useState<{ slug: string; previous: string | null }>({
    slug: products[0].slug,
    previous: null,
  })
  const find = useCallback((s: string | null) => products.find((p) => p.slug === s), [products])
  const product = useMemo(() => find(slug) ?? products[0], [find, slug, products])
  const under = find(previous)
  const { ref } = useHeroAnimation()
  const show = useCallback(
    (next: string) => setSelection((s) => (s.slug === next ? s : { slug: next, previous: s.slug })),
    [],
  )
  const showNext = useCallback(
    () =>
      setSelection((s) => {
        const index = products.findIndex((p) => p.slug === s.slug)
        return { slug: products[(index + 1) % products.length].slug, previous: s.slug }
      }),
    [products],
  )
  const { running, setStopped, setHold } = useAutoplay(ref, showNext)
  // Affiche le fond du modèle courant derrière le hero.
  useEffect(() => {
    ref.current
      ?.closest('section')
      ?.querySelectorAll<HTMLElement>('.hero-bg')
      .forEach((el) => {
        el.toggleAttribute('data-on', (el.dataset.for ?? '').split(' ').includes(product.slug))
      })
  }, [product.slug, ref])
  // Les fonds des autres modèles ne se chargent qu'une fois la page affichée, pour ne pas ralentir le premier.
  useEffect(() => {
    const section = ref.current?.closest('section')
    if (!section) return
    const ready = () => section.classList.add('hero-ready')
    // Pendant l'introduction : les autres modèles se chargent, mais seulement une fois la page
    // (et donc l'image LCP) chargée, pour ne rien lui prendre en bande passante.
    if (document.documentElement.hasAttribute('data-splash')) {
      const warm = () => {
        ready()
        products.slice(1).forEach((p) => {
          if (!p.image) return
          const { props } = getImageProps({
            src: p.image,
            alt: '',
            fill: true,
            sizes: '(min-width: 1024px) 52vw, calc(100vw - 2rem)',
          })
          const img = new window.Image()
          img.sizes = props.sizes ?? ''
          if (props.srcSet) img.srcset = props.srcSet
          img.src = props.src
        })
      }
      if (document.readyState === 'complete') warm()
      else window.addEventListener('load', warm, { once: true })
      return () => window.removeEventListener('load', warm)
    }
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(ready, { timeout: 3000 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(ready, 1500)
    return () => clearTimeout(id)
  }, [ref, products])
  const upcoming = products[(products.indexOf(product) + 1) % products.length]
  // Choisir un modèle arrête le défilement : le client garde la main.
  const select = (next: string) => {
    setStopped(true)
    show(next)
  }

  // Mobile : un glissement horizontal passe au sac suivant ou précédent.
  const touch = useRef<{ x: number; y: number } | null>(null)
  const swipe = (e: React.TouchEvent) => {
    const start = touch.current
    touch.current = null
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.x
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(e.changedTouches[0].clientY - start.y)) return
    const step = dx < 0 ? 1 : -1
    select(products[(products.indexOf(product) + step + products.length) % products.length].slug)
  }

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
          className={p.shape === 'cutout' ? 'object-contain object-bottom' : 'object-cover'}
          style={{ objectPosition: p.position }}
        />
      </div>
    )

  const orderButton = (
    <button
      type="button"
      className="btn hero-order"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
      onPointerLeave={() => setHold(false)}
      onPointerDown={() => setStopped(true)}
      onFocus={() => setStopped(true)}
      onClick={() => {
        setStopped(true)
        orderNow(product.slug)
      }}
    >
      <ShoppingBag size={20} aria-hidden /> Commander
    </button>
  )

  return (
    <>
      <div className="max-lg:sr-only lg:text-left">
        {children}
        <div className="mt-8 max-lg:hidden">{orderButton}</div>
      </div>
      <div
        ref={ref}
        className="min-w-0"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
        onPointerLeave={() => setHold(false)}
        onFocus={() => setHold(true)}
        onBlur={() => setHold(false)}
      >
        <div
          onTouchStart={(e) => {
            touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
          }}
          onTouchEnd={swipe}
          onTouchCancel={() => {
            touch.current = null
          }}
          className="relative mx-auto aspect-[4/3] w-full max-w-2xl touch-pan-y lg:aspect-[3/2] lg:w-[clamp(28rem,calc((100svh-27rem)*1.5),100%)] lg:max-w-full"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-[12%] -bottom-2 h-8 rounded-[50%] bg-black/80 blur-2xl"
          />
          <div className="hero-depth absolute inset-0">
            {/* Précharge le sac suivant pour que la transition soit immédiate. */}
            {running && (
              <div
                key={`next-${upcoming.slug}`}
                aria-hidden="true"
                className="invisible absolute inset-0"
              >
                {visual(upcoming)}
              </div>
            )}
            {under && (
              <div key={under.slug} aria-hidden="true" className="hero-leave absolute inset-0">
                {visual(under)}
              </div>
            )}
            <div key={product.slug} className={`absolute inset-0 ${previous ? 'hero-enter' : ''}`}>
              {visual(product)}
            </div>
          </div>
        </div>

        <div
          role="group"
          aria-label="Choisir un modèle"
          className="mx-auto mt-4 grid max-w-2xl grid-cols-2 border-b border-[#F5EFE6]/20 sm:grid-cols-4"
        >
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              aria-pressed={p.slug === product.slug}
              onClick={() => select(p.slug)}
              className="min-h-12 border-b-2 border-transparent px-1 py-2 text-sm leading-tight text-[#F5EFE6]/70 transition-colors hover:text-[#F5EFE6] aria-pressed:border-[#C5A36A] aria-pressed:text-[#C5A36A]"
            >
              {p.model.replace(/^ZAYANE /, '')}
            </button>
          ))}
        </div>

        <div
          aria-live={running ? 'off' : 'polite'}
          className="mx-auto mt-5 grid max-w-2xl"
          onPointerDownCapture={() => setStopped(true)}
          onFocusCapture={() => setStopped(true)}
          onClickCapture={() => setStopped(true)}
        >
          {products.map((p) => (
            <div
              key={p.slug}
              className={`col-start-1 row-start-1 min-w-0 ${p.slug === product.slug ? '' : 'invisible'}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="font-serif text-2xl">{p.model}</p>
                <p className="text-[1.75rem] leading-tight font-[650] text-[#C5A36A]">
                  <PromoPrice price={p.price} />
                </p>
              </div>
              <p className="mt-1 text-sm">{p.name}</p>
              <p className="mt-2 text-sm text-[#F5EFE6]/80 sm:min-h-12">{p.description}</p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check size={16} strokeWidth={1.25} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-4 max-w-2xl lg:hidden">{orderButton}</div>
      </div>
    </>
  )
}
