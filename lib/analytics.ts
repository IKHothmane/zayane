'use client'
import { products } from './catalogue'

import { gaId } from './ga'

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    gtag?: Gtag
    dataLayer?: unknown[]
  }
}

/** Envoie un événement GA4. Sans GA configuré (ou bloqué), ne fait rien. */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (!gaId || typeof window === 'undefined' || !window.gtag) return
  window.gtag('event', event, params)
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
      price: p.price,
      quantity: cart[p.slug],
    }))
}

export function gaValue(cart: Record<string, number>) {
  return products.reduce((sum, p) => sum + p.price * (cart[p.slug] || 0), 0)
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
