'use server'
import { cookies, headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { ADMIN_COOKIE, STATUSES, isAdmin, passwordMatches, sessionToken } from '@/lib/admin'
import {
  addSubscription,
  listSubscriptions,
  removeSubscription,
  setSheetStatus,
  type PushDevice,
} from '@/lib/sheet'

// Limite en mémoire, par instance : 5 essais de connexion par 10 minutes et par IP.
const attempts = new Map<string, number[]>()
function limited(key: string) {
  const now = Date.now()
  if (attempts.size > 2000) attempts.clear()
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < 600_000)
  recent.push(now)
  attempts.set(key, recent)
  return recent.length > 5
}

export async function login(_: { error: string }, form: FormData): Promise<{ error: string }> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? 'local'
  if (limited(ip)) return { error: 'Trop d’essais. Réessayez dans 10 minutes.' }
  if (!passwordMatches(String(form.get('password') ?? '')))
    return { error: 'Mot de passe incorrect.' }
  ;(await cookies()).set(ADMIN_COOKIE, sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/zayane',
    maxAge: 60 * 60 * 8,
  })
  revalidatePath('/zayane')
  return { error: '' }
}

export async function logout() {
  ;(await cookies()).delete({ name: ADMIN_COOKIE, path: '/zayane' })
  revalidatePath('/zayane')
}

export async function setStatus(form: FormData) {
  if (!(await isAdmin())) return
  const id = String(form.get('id') ?? '')
  const status = String(form.get('status') ?? '')
  if (!id || !STATUSES.some((s) => s.value === status)) return
  try {
    await setSheetStatus(id, status)
  } catch {
    // l'erreur éventuelle est visible au rechargement : le statut n'aura pas changé
  }
  revalidatePath('/zayane')
}

/** Enregistre l'appareil pour les notifications. Réservé à l'administrateur (données clients). */
export async function subscribePush(subscription: PushDevice): Promise<{ error: string }> {
  if (!(await isAdmin())) return { error: 'Session expirée : reconnectez-vous.' }
  const endpoint = subscription?.endpoint
  const { p256dh, auth } = subscription?.keys ?? {}
  if (
    typeof endpoint !== 'string' ||
    !endpoint.startsWith('https://') ||
    endpoint.length > 1000 ||
    typeof p256dh !== 'string' ||
    typeof auth !== 'string' ||
    p256dh.length > 200 ||
    auth.length > 100
  )
    return { error: 'Abonnement invalide.' }
  try {
    await addSubscription({ endpoint, keys: { p256dh, auth } })
    // Relecture : un ancien script Google répond « ok » ou échoue sans rien enregistrer.
    if (!(await listSubscriptions()).some((s) => s.endpoint === endpoint))
      return { error: 'Appareil non enregistré dans le Google Sheet.' }
  } catch (e) {
    console.error('[push] abonnement', e)
    return { error: 'Appareil non enregistré : mettez à jour le script Google (nouvelle version).' }
  }
  return { error: '' }
}

export async function unsubscribePush(endpoint: string) {
  if (!(await isAdmin()) || typeof endpoint !== 'string') return
  try {
    await removeSubscription(endpoint)
  } catch (e) {
    console.error('[push] désabonnement', e)
  }
}
