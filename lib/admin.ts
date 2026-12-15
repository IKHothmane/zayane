import { createHmac, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { cookies } from 'next/headers'
import { getEnv } from './env'

export const ADMIN_COOKIE = 'zayane_admin'

/** Statuts d'une commande (valeur = libellé écrit dans le Google Sheet) et couleur de la ligne. */
export const STATUSES = [
  { value: 'Nouvelle', label: 'Nouvelle', color: '#FFF2CC' },
  { value: 'En attente', label: 'En attente', color: '#FCE5CD' },
  { value: 'Confirmée', label: 'Confirmée', color: '#CFE2F3' },
  { value: 'Livrée', label: 'Livrée', color: '#D9EAD3' },
  { value: 'Annulée', label: 'Annulée', color: '#F4CCCC' },
] as const
export const statusOf = (value: string) =>
  STATUSES.find((s) => s.value === value) ?? { value, label: value || 'Nouvelle', color: '#EEE' }

/** Mot de passe : variable ADMIN_PASSWORD, sinon fichier local .admin-password (ignoré par git). */
export const adminSecret = () => {
  const fromEnv = getEnv('ADMIN_PASSWORD')
  if (fromEnv) return fromEnv
  try {
    return readFileSync('.admin-password', 'utf8').trim()
  } catch {
    return ''
  }
}
const token = () => createHmac('sha256', adminSecret()).update('zayane-admin-session').digest('hex')

export const adminConfigured = () => adminSecret().length > 0

export function passwordMatches(input: string) {
  const a = createHmac('sha256', 'cmp').update(input).digest()
  const b = createHmac('sha256', 'cmp').update(adminSecret()).digest()
  return adminConfigured() && timingSafeEqual(a, b)
}

export const sessionToken = token

export async function isAdmin() {
  if (!adminConfigured()) return false
  const value = (await cookies()).get(ADMIN_COOKIE)?.value
  if (!value) return false
  const a = Buffer.from(value)
  const b = Buffer.from(token())
  return a.length === b.length && timingSafeEqual(a, b)
}
