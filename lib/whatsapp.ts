import { getEnv } from './env'

export type WhatsAppOrder = {
  id: string
  name: string
  phone: string
  address: string
  items: { produit: string; qty: number; prix: number }[]
  total: number
}

/** Numéro au format WhatsApp : chiffres seulement, indicatif 212 (0612345678 → 212612345678). */
export function toWhatsAppNumber(phone: string) {
  let d = phone.replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0') && d.length === 10) d = '212' + d.slice(1)
  return d
}

// Un paramètre de modèle WhatsApp ne peut pas contenir de retour à la ligne ni de longues séries d'espaces.
const clean = (s: string, max = 120) => s.replace(/\s+/g, ' ').trim().slice(0, max)

/**
 * Envoie au client le modèle « zayane_confirmation_commande » (boutons Confirmer / Annuler) via Kapso.
 * Ne lève jamais d'erreur : la commande est déjà enregistrée. À vérifier avec la documentation Kapso en vigueur.
 */
export async function sendOrderWhatsApp(order: WhatsAppOrder) {
  const key = getEnv('KAPSO_API_KEY')
  const phoneId = getEnv('KAPSO_PHONE_NUMBER_ID')
  if (!key || !phoneId) return
  const to = toWhatsAppNumber(order.phone)
  if (to.length < 11) return
  const produits = order.items.map((i) => `${i.qty} × ${i.produit}`).join(', ')
  const text = (t: string) => ({ type: 'text', text: t })
  try {
    const r = await fetch(`https://api.kapso.ai/meta/whatsapp/v24.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': key },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: getEnv('KAPSO_TEMPLATE_NAME') || 'zayane_confirmation_commande',
          language: { code: 'fr' },
          components: [
            {
              type: 'body',
              parameters: [
                text(clean(order.name, 60)),
                text(order.id),
                text(clean(produits, 200)),
                text(String(order.total)),
                text(clean(order.address, 200)),
              ],
            },
            {
              type: 'button',
              sub_type: 'quick_reply',
              index: '0',
              parameters: [{ type: 'payload', payload: `CONFIRM:${order.id}` }],
            },
            {
              type: 'button',
              sub_type: 'quick_reply',
              index: '1',
              parameters: [{ type: 'payload', payload: `CANCEL:${order.id}` }],
            },
          ],
        },
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!r.ok) console.error('[whatsapp] Kapso', r.status, await r.text())
  } catch (e) {
    console.error('[whatsapp]', e)
  }
}
