'use server'
import { cookies, headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { ADMIN_COOKIE, STATUSES, isAdmin, passwordMatches, sessionToken } from '@/lib/admin'
import { setSheetStatus } from '@/lib/sheet'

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
