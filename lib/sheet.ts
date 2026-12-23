import { adminSecret } from './admin'
import { getEnv } from './env'

export type SheetOrder = {
  date: string
  id: string
  statut: string
  name: string
  phone: string
  address: string
  produits: string
  qte: number
  total: number
}

const url = () => getEnv('SHEETS_WEBHOOK_URL')
/** Clé partagée avec le script Google : SHEETS_SECRET, sinon le mot de passe administrateur. */
const secret = () => getEnv('SHEETS_SECRET') || adminSecret()

export const sheetConfigured = () => url().length > 0

async function call(body: unknown) {
  const r = await fetch(url(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  })
  const j = (await r.json()) as { ok: boolean; error?: string }
  if (!r.ok || !j.ok) throw new Error(j.error ?? 'Google Sheets a refusé la requête')
  return j
}

/** Écrit la commande dans le Sheet (lève une erreur en cas d'échec). */
export async function sendOrder(order: {
  id: string
  name: string
  phone: string
  address: string
  items: { produit: string; qty: number; prix: number }[]
  total: number
}) {
  await call({ ...order, secret: secret(), date: new Date().toISOString() })
}

/** Commandes du Sheet, la plus récente en premier. */
export async function listOrders(): Promise<SheetOrder[]> {
  const r = await fetch(`${url()}?action=list&secret=${encodeURIComponent(secret())}`, {
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  })
  const j = (await r.json()) as { ok: boolean; error?: string; orders?: SheetOrder[] }
  if (!r.ok || !j.ok) throw new Error(j.error ?? 'Lecture impossible')
  return j.orders ?? []
}

/** Change le statut (et la couleur de la ligne) dans le Sheet. */
export async function setSheetStatus(id: string, statut: string) {
  await call({ action: 'status', secret: secret(), id, statut })
}

/** Abonnement d'un appareil aux notifications (format PushSubscription.toJSON()). */
export type PushDevice = { endpoint: string; keys: { p256dh: string; auth: string } }

export async function addSubscription(subscription: PushDevice) {
  await call({ action: 'subscribe', secret: secret(), subscription })
}

export async function removeSubscription(endpoint: string) {
  await call({ action: 'unsubscribe', secret: secret(), endpoint })
}

export async function listSubscriptions(): Promise<PushDevice[]> {
  const r = await fetch(`${url()}?action=subs&secret=${encodeURIComponent(secret())}`, {
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  })
  const j = (await r.json()) as { ok: boolean; error?: string; subscriptions?: PushDevice[] }
  if (!r.ok || !j.ok) throw new Error(j.error ?? 'Lecture impossible')
  // Ancienne version du script : pas de champ « subscriptions ».
  if (!j.subscriptions) throw new Error('script Google à mettre à jour (nouvelle version)')
  return j.subscriptions
}

export async function readSiteNotice() {
  if (!sheetConfigured() || !secret()) throw Error('Configuration absente')
  const res = await fetch(url() + '?action=siteNotice&secret=' + encodeURIComponent(secret()), {
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  })
  const data = await res.json()
  if (!res.ok || !data?.ok || !('notice' in data)) throw Error('Script incompatible')
  return data.notice as unknown
}

export async function writeSiteNotice(notice: import('./site-notice').Notice | null) {
  // Vérifier la version avant le POST pour éviter que l’ancien script crée une commande.
  await readSiteNotice()
  const response = await call({ action: 'siteNotice', secret: secret(), notice })
  if (!('notice' in response)) throw Error('Script incompatible')
}

/** Commande non terminée : téléphone saisi dans le formulaire, demande jamais envoyée. */
export type Abandon = { phone: string; produits: string; date: string }

/** Le script Google gère-t-il les commandes non terminées ? (une ancienne version créerait une fausse commande) */
async function abandonSupported() {
  const r = await fetch(`${url()}?action=abandons&secret=${encodeURIComponent(secret())}`, {
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  })
  const j = (await r.json()) as { ok: boolean; abandons?: unknown }
  return r.ok && j.ok && 'abandons' in j
}

/** Ajoute la ligne dans l'onglet « Commandes non terminées » du Sheet. */
export async function sendAbandon(abandon: Abandon) {
  if (!sheetConfigured() || !secret()) throw new Error('Configuration absente')
  if (!(await abandonSupported()))
    throw new Error('script Google à mettre à jour (commandes non terminées)')
  await call({ action: 'abandon', secret: secret(), ...abandon })
}
