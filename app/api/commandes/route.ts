import { after } from 'next/server'
import { products } from '@/lib/catalogue'
import { currentPrice } from '@/lib/promo'
import { sendOrderEmail } from '@/lib/mail'
import { sendOrderPush } from '@/lib/push'
import { sendOrderWhatsApp } from '@/lib/whatsapp'
import { sendOrder, sheetConfigured } from '@/lib/sheet'
import { fbCookie, sendMetaPurchase } from '@/lib/meta-capi'
import { addressPattern, limits, minimums, namePattern, phonePattern } from '@/lib/order-limits'

// Limite en mémoire, par instance : 3 commandes par 10 minutes et par IP. Chaque commande déclenche un
// e-mail et un message WhatsApp payant : sans limite, un robot peut vider le crédit Kapso ou spammer des numéros.
const attempts = new Map<string, number[]>()
function limited(key: string) {
  const now = Date.now()
  if (attempts.size > 5000) attempts.clear()
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < 600_000)
  recent.push(now)
  attempts.set(key, recent)
  return recent.length > 3
}

export async function POST(req: Request) {
  const ip =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local'
  if (limited(ip))
    return Response.json(
      { error: 'Trop de commandes. Réessayez dans quelques minutes.' },
      { status: 429 },
    )
  try {
    const raw = await req.text()
    if (raw.length > 12000) return Response.json({ error: 'Requête trop longue' }, { status: 413 })
    let b
    try {
      b = JSON.parse(raw)
    } catch {
      b = null
    }
    if (!b || typeof b !== 'object')
      return Response.json({ error: 'Requête invalide' }, { status: 400 })
    // Messages précis : le client sait quel champ corriger.
    const label = { name: 'Nom complet', phone: 'Téléphone', address: 'Ville et adresse' } as const
    for (const key of ['name', 'phone', 'address'] as const) {
      if (typeof b[key] !== 'string')
        return Response.json({ error: `${label[key]} : champ manquant` }, { status: 400 })
      const value = b[key].trim()
      if (value.length < minimums[key])
        return Response.json(
          { error: `${label[key]} : ${minimums[key]} caractères minimum` },
          { status: 400 },
        )
      if (value.length > limits[key])
        return Response.json(
          { error: `${label[key]} : ${limits[key]} caractères maximum` },
          { status: 400 },
        )
    }
    b.phone = b.phone.replace(/[\s().-]/g, '') // espaces et tirets éventuels (remplissage automatique)
    if (!namePattern.test(b.name.trim()))
      return Response.json(
        { error: 'Nom complet : lettres, espaces, apostrophe et tiret uniquement' },
        { status: 400 },
      )
    if (!addressPattern.test(b.address.trim()))
      return Response.json(
        { error: 'Ville et adresse : caractère non autorisé (< > @ " : ; …)' },
        { status: 400 },
      )
    if (!phonePattern.test(b.phone))
      return Response.json(
        { error: 'Téléphone invalide (exemple : 0612345678 ou +212612345678)' },
        { status: 400 },
      )
    if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > products.length)
      return Response.json({ error: 'Panier invalide' }, { status: 400 })
    const seen = new Set()
    const slugs: string[] = []
    // Prix de l’offre en cours (lib/promo.ts), fixé une fois pour toute la commande.
    const now = Date.now()
    const items = b.items.map((i: { slug: string; qty: number }) => {
      const p = products.find((p) => p.slug === i?.slug)
      if (!p || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 10 || seen.has(i.slug))
        throw new Error('INVALID')
      seen.add(i.slug)
      slugs.push(p.slug)
      return { produit: p.model, qty: i.qty, prix: currentPrice(p.price, now) }
    })
    const total = items.reduce(
      (s: number, i: { qty: number; prix: number }) => s + i.qty * i.prix,
      0,
    )
    if (!sheetConfigured())
      return Response.json({ error: 'Demande non enregistrée (code CFG)' }, { status: 503 })
    // Pas de base de données : la commande est enregistrée dans le Google Sheet.
    const id = `ZY-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`
    const order = {
      id,
      name: b.name.trim(),
      phone: b.phone.trim(),
      address: b.address.trim(),
      items,
      total,
    }
    try {
      await sendOrder(order)
    } catch (e) {
      // Code court (sans secret) pour savoir où ça casse en production : GS = Google Sheet.
      console.error('[commandes] Google Sheet', e)
      return Response.json(
        {
          error: `Demande non enregistrée (code GS${e instanceof Error && e.name === 'TimeoutError' ? '-TIMEOUT' : ''})`,
        },
        { status: 503 },
      )
    }
    // Notification admin, e-mail (Resend) et WhatsApp client : envoyés APRÈS la réponse, en parallèle, pour ne pas faire attendre le client.
    // Un échec n'annule pas la commande déjà enregistrée.
    // API Conversions de Meta : seulement si le visiteur a accepté la mesure dans la bannière.
    const tracking = b.tracking && typeof b.tracking === 'object' ? b.tracking : {}
    const page =
      typeof tracking.page === 'string' && tracking.page.startsWith('https://zayane.ma/')
        ? tracking.page.slice(0, 300)
        : undefined
    const sendMeta = () =>
      tracking.consent === true
        ? sendMetaPurchase({
            ...order,
            items: items.map((i: { qty: number; prix: number }, k: number) => ({
              slug: slugs[k],
              qty: i.qty,
              prix: i.prix,
            })),
            ip: req.headers.get('cf-connecting-ip') ?? undefined,
            userAgent: req.headers.get('user-agent')?.slice(0, 400) ?? undefined,
            fbp: fbCookie(tracking.fbp),
            fbc: fbCookie(tracking.fbc),
            page,
          })
        : Promise.resolve()
    const notify = () =>
      Promise.allSettled([
        sendOrderPush(order),
        sendOrderEmail(order),
        sendOrderWhatsApp(order),
        sendMeta(),
      ])
    try {
      after(notify)
    } catch (e) {
      // Environnement sans after() : on envoie avant de répondre. La commande est déjà enregistrée, elle ne doit pas échouer ici.
      console.error('[commandes] after()', e)
      await notify()
    }
    return Response.json({ id, total }, { status: 201 })
  } catch (e) {
    console.error('[commandes]', e)
    // En développement, la vraie cause est affichée pour faciliter le réglage du Google Sheet.
    const detail =
      process.env.NODE_ENV !== 'production' && e instanceof Error && e.message !== 'INVALID'
        ? ` (${e.message === 'SHEET' ? 'SHEETS_WEBHOOK_URL introuvable' : e.message})`
        : ''
    return Response.json(
      {
        error:
          e instanceof Error && e.message === 'INVALID'
            ? 'Panier invalide'
            : 'Demande non enregistrée' + detail,
      },
      { status: e instanceof Error && e.message === 'INVALID' ? 400 : 503 },
    )
  }
}
