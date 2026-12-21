import { getEnv } from './env'

const ADMIN_URL = 'https://zayane.ma/zayane'
const DEFAULT_RECIPIENTS = ['zayanecuir@gmail.com', 'ikhlef.othmane@gmail.com']

export type MailOrder = {
  id: string
  name: string
  phone: string
  address: string
  items: { produit: string; qty: number; prix: number }[]
  total: number
}

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )
const dh = (n: number) => `${n.toLocaleString('fr-FR')} DH`

/** Envoie un e-mail de nouvelle commande via Resend. Ne lève jamais d'erreur : la commande est déjà enregistrée. */
export async function sendOrderEmail(order: MailOrder) {
  const key = getEnv('RESEND_API_KEY')
  if (!key) return
  const to = (getEnv('ORDER_EMAILS') || DEFAULT_RECIPIENTS.join(','))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const from = getEnv('MAIL_FROM') || 'ZAYANE Commandes <commandes@zayane.ma>'

  const lines = order.items.map(
    (i) => `${i.qty} × ${i.produit} — ${dh(i.prix)} = ${dh(i.qty * i.prix)}`,
  )
  const text = [
    `Nouvelle commande ${order.id}`,
    '',
    `Nom : ${order.name}`,
    `Téléphone : ${order.phone}`,
    `Ville et adresse : ${order.address}`,
    '',
    ...lines,
    '',
    `Total : ${dh(order.total)} (livraison gratuite, paiement à la livraison)`,
    '',
    `Gérer la commande : ${ADMIN_URL}`,
  ].join('\n')

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#191919">
  <h2 style="margin:0 0 4px;color:#4B2918">Nouvelle commande</h2>
  <p style="margin:0 0 16px;color:#666">N° <strong>${esc(order.id)}</strong></p>
  <table style="width:100%;border-collapse:collapse;font-size:15px">
    <tr><td style="padding:6px 0;color:#666">Nom</td><td><strong>${esc(order.name)}</strong></td></tr>
    <tr><td style="padding:6px 0;color:#666">Téléphone</td><td><a href="tel:${esc(order.phone)}">${esc(order.phone)}</a></td></tr>
    <tr><td style="padding:6px 0;color:#666;vertical-align:top">Ville et adresse</td><td>${esc(order.address)}</td></tr>
  </table>
  <h3 style="margin:20px 0 8px;color:#4B2918">Produits</h3>
  <table style="width:100%;border-collapse:collapse;font-size:15px">
    ${order.items
      .map(
        (i) =>
          `<tr style="border-bottom:1px solid #eee"><td style="padding:8px 0">${i.qty} × ${esc(i.produit)}</td><td style="text-align:right">${dh(i.qty * i.prix)}</td></tr>`,
      )
      .join('')}
    <tr><td style="padding:10px 0;font-size:17px"><strong>Total</strong></td><td style="text-align:right;font-size:17px"><strong>${dh(order.total)}</strong></td></tr>
  </table>
  <p style="color:#666;font-size:13px">Livraison gratuite · Paiement à la livraison</p>
  <p><a href="${ADMIN_URL}" style="display:inline-block;padding:10px 18px;background:#4B2918;color:#fff;border-radius:6px;text-decoration:none">Gérer la commande</a></p>
</div>`

  // Un envoi par destinataire : si Resend en refuse un (compte non vérifié), les autres partent quand même.
  const subject = `Nouvelle commande ${order.id} — ${order.name} — ${dh(order.total)}`
  await Promise.all(
    to.map(async (address) => {
      try {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from, to: [address], subject, html, text }),
          signal: AbortSignal.timeout(8000),
        })
        if (!r.ok) console.error(`[mail] Resend ${r.status} pour ${address}:`, await r.text())
      } catch (e) {
        console.error(`[mail] ${address}`, e)
      }
    }),
  )
}

export async function sendReviewEmail(review: Omit<import('./reviews').Review, 'id'>) {
  const key = getEnv('RESEND_API_KEY')
  if (!key) return false
  const to = (getEnv('ORDER_EMAILS') || DEFAULT_RECIPIENTS.join(','))
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const from = getEnv('MAIL_FROM') || 'ZAYANE Commandes <commandes@zayane.ma>'
  const subject = 'Avis à modérer — ' + review.product
  const text = [review.product, review.rating + '/5', review.author, '', review.text].join('\n')
  const results = await Promise.allSettled(
    to.map((address) =>
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [address], subject, text }),
        signal: AbortSignal.timeout(8000),
      }),
    ),
  )
  return results.some((r) => r.status === 'fulfilled' && r.value.ok)
}
