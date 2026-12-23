import { getEnv } from './env'
import { metaPixelId } from './ga'

/**
 * API Conversions de Meta : l'achat est aussi envoyé depuis le serveur, pour que Meta le voie même quand
 * le navigateur bloque le pixel. Envoyé seulement si le visiteur a accepté la mesure dans la bannière.
 * Même event_id que le pixel (le numéro de commande) : Meta ne compte l'achat qu'une fois.
 *
 * Variables (Cloudflare > Workers > zayane > Paramètres > Variables et secrets) :
 * - META_CAPI_TOKEN : jeton d'accès généré dans le Gestionnaire d'évènements (type « Secret »).
 * - META_TEST_EVENT_CODE (facultatif) : code de test du Gestionnaire d'évènements, à retirer ensuite.
 */

const graphVersion = () => getEnv('META_GRAPH_VERSION') || 'v23.0'

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Numéro au format international, chiffres seuls : 0612345678 → 212612345678. */
export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.startsWith('0')) return '212' + digits.slice(1)
  return digits
}

/** Nom en minuscules, sans ponctuation (format demandé par Meta avant hachage). */
const cleanName = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFC')
    .replace(/[\s'’.-]/g, '')

const cookiePattern = /^fb\.\d\.\d+\.[\w.-]{1,180}$/

/** Cookies _fbp et _fbc envoyés par le navigateur : gardés seulement s'ils ont le bon format. */
export const fbCookie = (value: unknown) =>
  typeof value === 'string' && cookiePattern.test(value) ? value : undefined

export type MetaPurchase = {
  id: string
  name: string
  phone: string
  total: number
  items: { slug: string; qty: number; prix: number }[]
  ip?: string
  userAgent?: string
  fbp?: string
  fbc?: string
  page?: string
}

export const metaCapiConfigured = () => metaPixelId !== '' && getEnv('META_CAPI_TOKEN') !== ''

/** Envoie l'évènement Purchase. Ne lève jamais d'erreur : la commande est déjà enregistrée. */
export async function sendMetaPurchase(order: MetaPurchase) {
  const token = getEnv('META_CAPI_TOKEN')
  if (!token || !metaPixelId) return
  try {
    const [first = '', ...rest] = order.name.trim().split(/\s+/)
    const last = cleanName(rest.join(''))
    const userData: Record<string, unknown> = {
      ph: [await sha256(normalizePhone(order.phone))],
      fn: [await sha256(cleanName(first))],
      country: [await sha256('ma')],
      client_ip_address: order.ip,
      client_user_agent: order.userAgent,
      fbp: order.fbp,
      fbc: order.fbc,
    }
    if (last) userData.ln = [await sha256(last)]
    const testCode = getEnv('META_TEST_EVENT_CODE')
    const body = {
      data: [
        {
          event_name: 'Purchase',
          event_time: Math.floor(Date.now() / 1000),
          event_id: order.id,
          action_source: 'website',
          event_source_url: order.page,
          user_data: userData,
          custom_data: {
            currency: 'MAD',
            value: order.total,
            order_id: order.id,
            content_type: 'product',
            content_ids: order.items.map((i) => i.slug),
            contents: order.items.map((i) => ({
              id: i.slug,
              quantity: i.qty,
              item_price: i.prix,
            })),
            num_items: order.items.reduce((n, i) => n + i.qty, 0),
          },
        },
      ],
      ...(testCode && { test_event_code: testCode }),
      // Jeton dans le corps (pas dans l'adresse) : il n'apparaît pas dans les journaux.
      access_token: token,
    }
    const r = await fetch(`https://graph.facebook.com/${graphVersion()}/${metaPixelId}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
      cache: 'no-store',
    })
    if (!r.ok) console.error('[meta-capi]', r.status, (await r.text()).slice(0, 300))
  } catch (e) {
    console.error('[meta-capi]', e)
  }
}
