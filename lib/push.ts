import webpush from 'web-push'
import { getEnv } from './env'
import { listSubscriptions, removeSubscription } from './sheet'

export const pushPublicKey = () => getEnv('VAPID_PUBLIC_KEY')

/**
 * Notification « nouvelle commande » sur les appareils abonnés depuis /zayane.
 * Ne lève jamais d'erreur : la commande est déjà enregistrée.
 */
export async function sendOrderPush(order: { id: string; name: string; total: number }) {
  const publicKey = pushPublicKey()
  const privateKey = getEnv('VAPID_PRIVATE_KEY')
  if (!publicKey || !privateKey) return
  try {
    const vapidDetails = {
      subject: getEnv('VAPID_SUBJECT') || 'https://zayane.ma',
      publicKey,
      privateKey,
    }
    const payload = JSON.stringify({
      title: 'Nouvelle commande',
      body: `${order.name} — ${order.total.toLocaleString('fr-FR')} DH (${order.id})`,
      tag: order.id,
    })
    const subscriptions = await listSubscriptions()
    await Promise.all(
      subscriptions.map(async (subscription) => {
        try {
          await webpush.sendNotification(subscription, payload, {
            vapidDetails,
            urgency: 'high',
            TTL: 86400,
            timeout: 10000,
          })
        } catch (e) {
          // 404 / 410 : abonnement expiré ou révoqué, on le supprime.
          const status = (e as { statusCode?: number }).statusCode
          if (status === 404 || status === 410) await removeSubscription(subscription.endpoint)
          else console.error('[push]', status ?? e)
        }
      }),
    )
  } catch (e) {
    console.error('[push]', e)
  }
}
