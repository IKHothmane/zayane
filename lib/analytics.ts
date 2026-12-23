'use client'
import { products } from './catalogue'
import { currentPrice } from './promo'

import { CONSENT, gaId, metaPixelId } from './ga'

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    gtag?: Gtag
    dataLayer?: unknown[]
    fbq?: (...args: unknown[]) => void
    clarity?: (...args: unknown[]) => void
  }
}

/** Envoie un événement GA4. Sans GA configuré (ou bloqué), ne fait rien. */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return
  if (gaId && window.gtag) window.gtag('event', event, params)
  trackMeta(event, params)
}

const metaEvents: Record<string, string> = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
}

/** Évènement standard du pixel Meta (le pixel n'existe qu'après acceptation du visiteur). */
function trackMeta(event: string, params: Record<string, unknown>) {
  const name = metaEvents[event]
  if (!metaPixelId || !name || !window.fbq) return
  const items = (params.items as { item_id: string; quantity: number }[] | undefined) ?? []
  const data = {
    content_type: 'product',
    content_ids: items.map((i) => i.item_id),
    contents: items.map((i) => ({ id: i.item_id, quantity: i.quantity })),
    num_items: items.reduce((n, i) => n + i.quantity, 0),
    value: params.value,
    currency: params.currency,
  }
  // Achat : même identifiant que l'envoi serveur (API Conversions), pour que Meta ne le compte qu'une fois.
  if (typeof params.transaction_id === 'string')
    window.fbq('track', name, data, { eventID: params.transaction_id })
  else window.fbq('track', name, data)
}

/** Articles au format e-commerce GA4, à partir de { slug: quantité }. */
export function gaItems(cart: Record<string, number>) {
  return products
    .filter((p) => cart[p.slug])
    .map((p) => ({
      item_id: p.slug,
      item_name: p.model,
      item_brand: 'ZAYANE',
      item_category: 'Sacs de voyage',
      price: currentPrice(p.price),
      quantity: cart[p.slug],
    }))
}

export function gaValue(cart: Record<string, number>) {
  return products.reduce((sum, p) => sum + currentPrice(p.price) * (cart[p.slug] || 0), 0)
}

/** Événement e-commerce complet (valeur en MAD + articles). */
export function trackCart(
  event: string,
  cart: Record<string, number>,
  extra: Record<string, unknown> = {},
) {
  const items = gaItems(cart)
  if (!items.length) return
  track(event, { currency: 'MAD', value: gaValue(cart), items, ...extra })
}

const cookie = (name: string) =>
  document.cookie
    .split('; ')
    .find((c) => c.startsWith(name + '='))
    ?.slice(name.length + 1)

/** Infos envoyées avec la commande pour l'API Conversions de Meta (utilisées seulement avec l'accord du visiteur). */
export function metaTracking() {
  let consent = false
  try {
    consent = localStorage.getItem(CONSENT) === 'granted'
  } catch {}
  if (!consent) return { consent }
  return {
    consent,
    fbp: cookie('_fbp'),
    fbc: cookie('_fbc'),
    page: location.origin + location.pathname,
  }
}
