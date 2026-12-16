import { createHmac, timingSafeEqual } from 'node:crypto'
import { getEnv } from '@/lib/env'
import { listOrders, setSheetStatus } from '@/lib/sheet'
import { toWhatsAppNumber } from '@/lib/whatsapp'

// Webhook Kapso : le client appuie sur « Confirmer » ou « Annuler » dans WhatsApp.
// Dans Kapso, déclarer l'URL https://zayane.ma/api/webhooks/kapso et le même secret que KAPSO_WEBHOOK_SECRET.

const ACTION = /^(CONFIRM|CANCEL):(ZY-[A-Z0-9]+)$/

function validSignature(raw: string, header: string | null, secret: string) {
  if (!header) return false
  const given = header.replace(/^sha256=/i, '').trim()
  const expected = createHmac('sha256', secret).update(raw).digest('hex')
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Cherche dans la charge utile (format Meta/Kapso) les clics de boutons : { action, id, from }. */
function findReplies(
  node: unknown,
  from = '',
  out: { action: string; id: string; from: string }[] = [],
) {
  if (Array.isArray(node)) node.forEach((n) => findReplies(n, from, out))
  else if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    const sender = typeof obj.from === 'string' ? obj.from : from
    for (const v of Object.values(obj)) {
      if (typeof v === 'string') {
        const m = v.match(ACTION)
        if (m) out.push({ action: m[1], id: m[2], from: sender })
      } else findReplies(v, sender, out)
    }
  }
  return out
}

export async function POST(req: Request) {
  const secret = getEnv('KAPSO_WEBHOOK_SECRET')
  if (!secret) return Response.json({ error: 'webhook non configuré' }, { status: 503 })
  const raw = await req.text()
  if (raw.length > 200_000) return Response.json({ error: 'trop long' }, { status: 413 })
  const signature =
    req.headers.get('x-webhook-signature') ??
    req.headers.get('x-kapso-signature') ??
    req.headers.get('x-hub-signature-256')
  if (!validSignature(raw, signature, secret))
    return Response.json({ error: 'signature invalide' }, { status: 401 })

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return Response.json({ error: 'JSON invalide' }, { status: 400 })
  }
  const replies = findReplies(body)
  if (replies.length === 0) return Response.json({ ok: true, ignored: true })

  try {
    const orders = await listOrders()
    for (const { action, id, from } of replies) {
      const order = orders.find((o) => o.id === id)
      if (!order) continue
      // Le numéro WhatsApp doit être celui du client qui a passé la commande.
      if (toWhatsAppNumber(order.phone) !== toWhatsAppNumber(from)) continue
      // Seules les commandes encore modifiables changent : une réponse répétée ou tardive est ignorée.
      const current = order.statut || 'Nouvelle'
      if (current !== 'Nouvelle' && current !== 'En attente') continue
      await setSheetStatus(id, action === 'CONFIRM' ? 'Confirmée' : 'Annulée')
    }
  } catch (e) {
    console.error('[whatsapp webhook]', e)
    return Response.json({ error: 'traitement impossible' }, { status: 500 })
  }
  return Response.json({ ok: true })
}
