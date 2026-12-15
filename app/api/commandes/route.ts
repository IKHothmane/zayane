import { products } from '@/lib/catalogue'
import { sendOrderEmail } from '@/lib/mail'
import { sendOrderWhatsApp } from '@/lib/whatsapp'
import { sendOrder, sheetConfigured } from '@/lib/sheet'
import { addressPattern, limits, namePattern } from '@/lib/order-limits'

export async function POST(req: Request) {
  try {
    const raw = await req.text()
    if (raw.length > 12000) return Response.json({ error: 'Requête trop longue' }, { status: 413 })
    const b = JSON.parse(raw)
    for (const key of ['name', 'phone', 'address'] as const)
      if (typeof b[key] !== 'string' || !b[key].trim() || b[key].length > limits[key])
        return Response.json({ error: 'Coordonnées invalides' }, { status: 400 })
    if (!namePattern.test(b.name.trim()) || !addressPattern.test(b.address.trim()))
      return Response.json({ error: 'Coordonnées invalides' }, { status: 400 })
    if (!/^[+\d\s()-]{8,20}$/.test(b.phone))
      return Response.json({ error: 'Téléphone invalide' }, { status: 400 })
    if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 4)
      return Response.json({ error: 'Panier invalide' }, { status: 400 })
    const seen = new Set()
    const items = b.items.map((i: { slug: string; qty: number }) => {
      const p = products.find((p) => p.slug === i.slug)
      if (!p || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 10 || seen.has(i.slug))
        throw new Error('INVALID')
      seen.add(i.slug)
      return { slug: p.slug, qty: i.qty, price: p.price }
    })
    const total = items.reduce(
      (s: number, i: { qty: number; price: number }) => s + i.qty * i.price,
      0,
    )
    if (!sheetConfigured()) throw new Error('SHEET')
    // Pas de base de données : la commande est enregistrée dans le Google Sheet.
    const id = `ZY-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`
    const order = {
      id,
      name: b.name.trim(),
      phone: b.phone.trim(),
      address: b.address.trim(),
      items: items.map((i: { slug: string; qty: number; price: number }) => ({
        produit: products.find((p) => p.slug === i.slug)?.model ?? i.slug,
        qty: i.qty,
        prix: i.price,
      })),
      total,
    }
    await sendOrder(order)
    // E-mail aux responsables (Resend) : un échec n'annule pas la commande déjà enregistrée.
    await sendOrderEmail(order)
    // WhatsApp au client (modèle avec boutons Confirmer / Annuler) : même principe, sans bloquer la commande.
    await sendOrderWhatsApp(order)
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
