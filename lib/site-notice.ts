import { products } from './catalogue'

export type Notice = { id: string; message: string; slug: string; expires: number }
export function parseNotice(value: unknown, now = Date.now()): Notice | null {
  if (!value || typeof value !== 'object') return null
  const { id, message, slug, expires } = value as Notice
  if (
    typeof id !== 'string' ||
    !id ||
    typeof message !== 'string' ||
    !message.trim() ||
    message.length > 160 ||
    (slug !== '' && slug !== 'install' && !products.some((p) => p.slug === slug)) ||
    !Number.isSafeInteger(expires) ||
    expires <= now
  )
    return null
  return { id, message: message.trim(), slug, expires }
}
