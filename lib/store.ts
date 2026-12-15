'use client'
import { useMemo, useSyncExternalStore } from 'react'
import { products } from './catalogue'
import { trackCart } from './analytics'

const CART = 'zayane-cart'
const EVENT = 'zayane-store'

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(EVENT, callback)
  }
}

function raw(key: string) {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text || 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
  window.dispatchEvent(new Event(EVENT))
}

const useStored = (key: string) =>
  useSyncExternalStore(
    subscribe,
    () => raw(key),
    () => '',
  )

function toCart(value: unknown): Record<string, number> {
  const source = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const cart: Record<string, number> = {}
  for (const { slug } of products) {
    const qty = source[slug]
    if (typeof qty === 'number' && Number.isInteger(qty) && qty > 0) cart[slug] = Math.min(10, qty)
  }
  return cart
}

export function useCart() {
  const text = useStored(CART)
  return useMemo(() => toCart(parse(text)), [text])
}

export function setQuantity(slug: string, qty: number) {
  write(CART, toCart({ ...toCart(parse(raw(CART))), [slug]: qty }))
}

export function addToCart(slug: string, quantity = 1) {
  if (!Number.isInteger(quantity) || quantity < 1) return
  trackCart('add_to_cart', toCart({ [slug]: quantity }))
  setQuantity(slug, (toCart(parse(raw(CART)))[slug] || 0) + quantity)
}

export function clearCart() {
  write(CART, {})
}

export const ORDER_EVENT = 'zayane-order'

export function openOrder() {
  trackCart('begin_checkout', toCart(parse(raw(CART))))
  window.dispatchEvent(new Event(ORDER_EVENT))
}

/** « Commander » : seul le sac choisi est coché dans la fenêtre de commande. */
export function orderNow(slug: string, quantity = 1) {
  write(CART, toCart({ [slug]: quantity }))
  trackCart('add_to_cart', toCart({ [slug]: quantity }))
  openOrder()
}
