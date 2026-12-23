import { after } from 'next/server'
import { products } from '@/lib/catalogue'
import { sendAbandonPush } from '@/lib/push'
import { sendAbandon, sheetConfigured } from '@/lib/sheet'
import { phonePattern } from '@/lib/order-limits'

/**
 * Commande non terminée : le formulaire envoie le téléphone (et les sacs choisis) quand le visiteur
 * part sans valider. Le numéro sert seulement à le rappeler au sujet de cette commande ; le Sheet
 * supprime ces lignes après 30 jours (scripts/google-sheet-commandes.gs).
 */

// Limite en mémoire, par instance : 5 envois par 10 minutes et par IP (chaque envoi déclenche une notification).
const attempts = new Map<string, number[]>()
function limited(key: string) {
  const now = Date.now()
  if (attempts.size > 5000) attempts.clear()
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < 600_000)
  recent.push(now)
  attempts.set(key, recent)
  return recent.length > 5
}

export async function POST(req: Request) {
  const ip =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local'
  if (limited(ip)) return new Response(null, { status: 429 })
  const raw = await req.text()
  if (raw.length > 2000) return new Response(null, { status: 413 })
  let b: { phone?: unknown; items?: unknown } | null
  try {
    b = JSON.parse(raw)
  } catch {
    b = null
  }
  const phone = typeof b?.phone === 'string' ? b.phone.replace(/[\s().-]/g, '') : ''
  if (!phonePattern.test(phone)) return new Response(null, { status: 400 })
  if (!sheetConfigured()) return new Response(null, { status: 503 })
  const items = Array.isArray(b?.items) ? b.items.slice(0, products.length) : []
  const produits = items
    .map((i: { slug?: unknown; qty?: unknown }) => {
      const p = products.find((p) => p.slug === i?.slug)
      const qty = Number.isInteger(i?.qty) ? Math.min(Math.max(i.qty as number, 1), 10) : 1
      return p ? `${qty} × ${p.model}` : ''
    })
    .filter(Boolean)
    .join(', ')
  const abandon = { phone, produits, date: new Date().toISOString() }
  const save = async () => {
    try {
      await sendAbandon(abandon)
      await sendAbandonPush(abandon)
    } catch (e) {
      console.error('[commandes/abandon]', e)
    }
  }
  try {
    after(save)
  } catch {
    await save()
  }
  return new Response(null, { status: 204 })
}
