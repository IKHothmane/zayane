'use server'
import { headers } from 'next/headers'
import { db } from '@/lib/db'

export type NewsletterState = { ok: boolean; message: string }

// Limite en mémoire, par instance : à remplacer par une limite partagée si plusieurs serveurs.
const attempts = new Map<string, number[]>()

function limited(key: string) {
  const now = Date.now()
  if (attempts.size > 5000) attempts.clear()
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < 600_000)
  recent.push(now)
  attempts.set(key, recent)
  return recent.length > 5
}

export async function subscribe(_: NewsletterState, form: FormData): Promise<NewsletterState> {
  const success = { ok: true, message: 'Merci, votre inscription est enregistrée.' }
  if (form.get('website')) return success // champ piège rempli par un robot
  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    return { ok: false, message: 'Adresse email invalide.' }
  if (form.get('consent') !== 'on')
    return { ok: false, message: 'Veuillez cocher la case de consentement.' }
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? 'local'
  if (limited(ip))
    return { ok: false, message: 'Trop de tentatives. Réessayez dans quelques minutes.' }
  try {
    await db.newsletterSubscriber.upsert({ where: { email }, update: {}, create: { email } })
    return success
  } catch {
    return { ok: false, message: 'Inscription indisponible pour le moment.' }
  }
}
