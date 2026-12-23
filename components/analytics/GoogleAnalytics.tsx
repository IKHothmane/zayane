'use client'
import Script from 'next/script'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'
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

  // Pas de bannière sur les fiches produits : rien ne doit gêner la commande.
  const product = usePathname().startsWith('/collection/')

  if (!gaId && !metaPixelId && !clarityId) return null

  const names = [
    gaId && 'Google Analytics',
    metaPixelId && 'le pixel Meta (Facebook, Instagram)',
    clarityId && 'Microsoft Clarity (clics, défilement et enregistrement de la navigation)',
  ].filter((name) => typeof name === 'string' && name !== '')
  const tools = new Intl.ListFormat('fr').format(names as string[])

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
      {choice === null && !product && (
        <div
          role="dialog"
          data-cookie-consent=""
          aria-label="Mesure d’audience"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-md border border-ink/20 bg-ivory p-4 text-sm shadow-lg sm:inset-x-6"
        >
          <p>
            Nous mesurons l’audience du site avec {tools} pour l’améliorer et mesurer nos
            publicités. Acceptez-vous les cookies de mesure ?{' '}
            <Link href="/confidentialite" className="underline">
              En savoir plus
            </Link>
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" className="btn rounded-md" onClick={() => decide('denied')}>
              Refuser
            </button>
            <button type="button" className="btn rounded-md" onClick={() => decide('granted')}>
              Accepter
            </button>
          </div>
        </div>
      )}
    </>
  )
}
