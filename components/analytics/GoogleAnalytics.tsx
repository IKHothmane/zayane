'use client'
import Script from 'next/script'
import Link from 'next/link'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import MetaPixel from './MetaPixel'
import Clarity from './Clarity'
import { CONSENT, CONSENT_EVENT as EVENT, clarityId, gaId, metaPixelId } from '@/lib/ga'

/** Google Analytics, Meta et Clarity utilisent le même choix de consentement et se chargent indépendamment. */
const subscribe = (callback: () => void) => {
  window.addEventListener(EVENT, callback)
  return () => window.removeEventListener(EVENT, callback)
}
const read = () => {
  try {
    return localStorage.getItem(CONSENT)
  } catch {
    return null
  }
}

export default function GoogleAnalytics() {
  // Côté serveur : « pending », pour ne jamais afficher la bannière avant de lire le choix enregistré.
  const choice = useSyncExternalStore(subscribe, read, () => 'pending')

  if (!gaId && !metaPixelId && !clarityId) return null

  const decide = (value: 'granted' | 'denied') => {
    try {
      localStorage.setItem(CONSENT, value)
    } catch {}
    window.gtag?.('consent', 'update', { analytics_storage: value })
    window.fbq?.('consent', value === 'granted' ? 'grant' : 'revoke')
    window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: value })
    window.dispatchEvent(new Event(EVENT))
  }

  return (
    <>
      {gaId && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          strategy="afterInteractive"
        />
      )}
      <MetaPixel granted={choice === 'granted'} />
      <Clarity granted={choice === 'granted'} />
      {choice === null && <ConsentBar onDecide={decide} />}
    </>
  )
}

/**
 * Fine barre en bas de l'écran, sur une ligne : le site reste utilisable sans y répondre. Sur les fiches
 * produits (mobile), elle se pose juste au-dessus de la barre « Commander », sans jamais la couvrir ;
 * le bouton WhatsApp remonte de sa hauteur. Les outils (dont l'enregistrement de navigation Clarity)
 * sont détaillés sur la page confidentialité.
 */
function ConsentBar({ onDecide }: { onDecide: (value: 'granted' | 'denied') => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = ref.current
    if (!bar) return
    const root = document.documentElement
    const place = () => {
      const order = document.getElementById('product-order')
      const fixed = order && getComputedStyle(order).position === 'fixed'
      bar.style.bottom = fixed ? `${order.offsetHeight}px` : ''
      root.style.setProperty('--consent-h', `${bar.offsetHeight}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(bar)
    const order = document.getElementById('product-order')
    if (order) observer.observe(order)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
      root.style.removeProperty('--consent-h')
    }
  }, [])

  return (
    <div
      ref={ref}
      role="region"
      data-cookie-consent=""
      aria-label="Mesure d’audience"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/15 bg-ivory/95 px-3 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] text-xs shadow-[0_-4px_14px_#4b29181a] backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl items-center gap-x-3 gap-y-1">
        <p className="min-w-0 flex-1 leading-snug">
          On mesure l’audience pour améliorer le site.{' '}
          <Link href="/confidentialite" className="whitespace-nowrap underline">
            En savoir plus
          </Link>
        </p>
        <button
          type="button"
          className="shrink-0 rounded-md border border-ink/30 px-3 py-1.5 font-semibold"
          onClick={() => onDecide('denied')}
        >
          Refuser
        </button>
        <button
          type="button"
          className="shrink-0 rounded-md border border-ink bg-ink px-3 py-1.5 font-semibold text-white"
          onClick={() => onDecide('granted')}
        >
          OK
        </button>
      </div>
    </div>
  )
}
