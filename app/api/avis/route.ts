import { products } from '@/lib/catalogue'
import { sendReviewEmail } from '@/lib/mail'

const attempts = new Map<string, number[]>()
export async function POST(req: Request) {
  const fail = (error: string, status = 400) => Response.json({ error }, { status })
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    return fail('Format invalide.', 415)
  const ip =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0] ??
    'local'
  const now = Date.now()
  const times = (attempts.get(ip) ?? []).filter((t) => now - t < 600000)
  if (times.length >= 3) return fail('Veuillez patienter dix minutes avant de réessayer.', 429)
  if (attempts.size >= 5000) attempts.delete(attempts.keys().next().value!)
  attempts.set(ip, [...times, now])
  const raw = await req.text()
  if (raw.length > 5000) return fail('Avis trop long.', 413)
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return fail('Format invalide.')
  }
  const model = products.find((p) => p.slug === body?.slug)
  if (!model) return fail('Choisissez un sac.')
  const author = typeof body.author === 'string' ? body.author.trim() : ''
  const text = typeof body.text === 'string' ? body.text.trim() : ''
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._’'-]{0,39}$/u.test(author))
    return fail('Vérifiez votre prénom ou pseudo.')
  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5)
    return fail('Choisissez une note de 1 à 5.')
  if (text.length < 5 || text.length > 800)
    return fail('Votre avis doit contenir entre 5 et 800 caractères.')
  try {
    if (await sendReviewEmail({ author, text, rating: body.rating, product: model.model }))
      return Response.json({ ok: true })
  } catch {}
  return fail('Envoi impossible pour le moment. Réessayez plus tard.', 503)
}
