import webpush from 'web-push'
import { getEnv } from './env'
import { listSubscriptions, removeSubscription } from './sheet'

export const pushPublicKey = () => getEnv('VAPID_PUBLIC_KEY')

/**
 * Notification « nouvelle commande » sur les appareils abonnés depuis /zayane.
 * Ne lève jamais d'erreur : la commande est déjà enregistrée.
 */
export async function sendOrderPush(order: { id: string; name: string; total: number }) {
  await sendPush({
    title: 'Nouvelle commande',
    body: `${order.name} — ${order.total.toLocaleString('fr-FR')} DH (${order.id})`,
    tag: order.id,
  })
}

/** Notification « commande non terminée » : un visiteur a saisi son téléphone sans envoyer la demande. */
export async function sendAbandonPush(abandon: { phone: string; produits: string }) {
  await sendPush({
    title: 'Commande non terminée',
    body: `${abandon.phone} — ${abandon.produits || 'aucun sac choisi'}. À rappeler.`,
    tag: `abandon-${abandon.phone}`,
  })
}

async function sendPush(message: { title: string; body: string; tag: string }) {
  const publicKey = pushPublicKey()
  const privateKey = getEnv('VAPID_PRIVATE_KEY')
  if (!publicKey || !privateKey) return
  try {
    const vapidDetails = {
      subject: getEnv('VAPID_SUBJECT') || 'https://zayane.ma',
      publicKey,
      privateKey,
    }
    const payload = JSON.stringify(message)
    const subscriptions = await listSubscriptions()
    await Promise.all(
      subscriptions.map(async (subscription) => {
        try {
          // web-push chiffre et signe ; l'envoi passe par fetch (compatible Node et Cloudflare Workers).
          const { endpoint, headers, body } = webpush.generateRequestDetails(
            subscription,
            payload,
            {
              vapidDetails,
              urgency: 'high',
              TTL: 86400,
            },
          )
          delete (headers as Record<string, unknown>)['Content-Length'] // calculé par fetch
          const r = await fetch(endpoint, {
            method: 'POST',
            headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k, String(v)])),
            body: new Uint8Array(body!),
            signal: AbortSignal.timeout(10000),
          })
          // 404 / 410 : abonnement expiré ou révoqué, on le supprime.
          if (r.status === 404 || r.status === 410) await removeSubscription(subscription.endpoint)
          else if (!r.ok) console.error('[push]', r.status, await r.text())
        } catch (e) {
          console.error('[push]', e)
        }
      }),
    )
  } catch (e) {
    console.error('[push]', e)
  }
}
