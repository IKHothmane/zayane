import { timingSafeEqual } from 'node:crypto'
import { adminSecret } from '@/lib/admin'
import { getEnv } from '@/lib/env'

// Contrôle après déploiement : indique quelles variables existent (jamais leur valeur).
// Protégé par l'en-tête x-health-key = mot de passe administrateur.
export const dynamic = 'force-dynamic'

/** Variables indispensables au fonctionnement des commandes, de l'administration et des messages. */
const required = [
  'ADMIN_PASSWORD',
  'SHEETS_WEBHOOK_URL',
  'RESEND_API_KEY',
  'KAPSO_API_KEY',
  'KAPSO_PHONE_NUMBER_ID',
  'KAPSO_WEBHOOK_SECRET',
  'KAPSO_TEMPLATE_NAME',
]

export async function GET(req: Request) {
  const given = Buffer.from(req.headers.get('x-health-key') ?? '')
  const expected = Buffer.from(adminSecret())
  if (!expected.length || given.length !== expected.length || !timingSafeEqual(given, expected))
    return new Response('Not found', { status: 404 })
  const vars = Object.fromEntries(required.map((name) => [name, getEnv(name) !== '']))
  const missing = Object.keys(vars).filter((name) => !vars[name])
  return Response.json({ ok: missing.length === 0, missing, vars }, { status: missing.length ? 503 : 200 })
}
