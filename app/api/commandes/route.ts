import { products } from '@/lib/catalogue'
import { db } from '@/lib/db'
import { limits } from '@/lib/order-limits'
export async function POST(req: Request) {
  try {
    const raw = await req.text()
    if (raw.length > 12000) return Response.json({ error: 'Requête trop longue' }, { status: 413 })
    const b = JSON.parse(raw)
    for (const key of ['name', 'phone', 'city', 'address'] as const)
      if (typeof b[key] !== 'string' || !b[key].trim() || b[key].length > limits[key])
        return Response.json({ error: 'Coordonnées invalides' }, { status: 400 })
    if (!/^[+\d\s()-]{8,20}$/.test(b.phone))
      return Response.json({ error: 'Téléphone invalide' }, { status: 400 })
    if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 3)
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
    const order = await db.order.create({
      data: {
        name: b.name.trim(),
        phone: b.phone.trim(),
        city: b.city.trim(),
        address: b.address.trim(),
        items,
        total,
      },
    })
    return Response.json({ id: order.id, total }, { status: 201 })
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof Error && e.message === 'INVALID'
            ? 'Panier invalide'
            : 'Demande non enregistrée',
      },
      { status: e instanceof Error && e.message === 'INVALID' ? 400 : 503 },
    )
  }
}
