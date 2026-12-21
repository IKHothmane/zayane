import { afterEach, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/avis/route'
vi.mock('@/lib/env', () => ({
  getEnv: (k: string) =>
    k === 'RESEND_API_KEY' ? 'test' : k === 'ORDER_EMAILS' ? 'test@example.invalid' : '',
}))
afterEach(() => {
  vi.unstubAllGlobals()
})
function send(ip: string, changes: Record<string, unknown> = {}) {
  return POST(
    new Request('https://zayane.ma/api/avis', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip },
      body: JSON.stringify({
        slug: 'sac-voyage-cuir-atlas',
        rating: 4,
        author: 'سارة',
        text: 'تجربة الكتابة',
        ...changes,
      }),
    }),
  )
}
it('transmet le texte et le modèle à la modération', async () => {
  const mail = vi.fn().mockResolvedValue(new Response('{}'))
  vi.stubGlobal('fetch', mail)
  expect((await send('1')).status).toBe(200)
  const body = JSON.parse(mail.mock.calls[0][1].body)
  expect(body.text).toContain('ZAYANE Atlas\n4/5\nسارة\n\nتجربة الكتابة')
  expect(body.to).toEqual(['test@example.invalid'])
})
it('refuse les entrées invalides et limite les tentatives', async () => {
  const mail = vi.fn()
  vi.stubGlobal('fetch', mail)
  for (const data of [{ rating: 6 }, { slug: 'unknown' }, { text: '     ' }])
    expect((await send('2', data)).status).toBe(400)
  expect((await send('2')).status).toBe(429)
  expect(mail).not.toHaveBeenCalled()
})
it('signale un échec du service mail', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))
  expect((await send('3')).status).toBe(503)
})
