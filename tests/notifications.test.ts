import { afterEach, expect, it, vi } from 'vitest'
import { manageNotice } from '@/app/(admin)/zayane/notice-actions'
import { parseNotice } from '@/lib/site-notice'
const admin = vi.hoisted(() => vi.fn())
vi.mock('@/lib/admin', () => ({ isAdmin: admin, adminSecret: () => '' }))
vi.mock('@/lib/env', () => ({
  getEnv: (key: string) => (key === 'SHEETS_WEBHOOK_URL' ? 'https://example.invalid' : 'test'),
}))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})
const input = {
  message: 'Nouveau modèle',
  slug: 'sac-voyage-cuir-atlas',
  expires: Date.now() + 60000,
}
it('bloque une publication sans session administrateur', async () => {
  admin.mockResolvedValue(false)
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  expect((await manageNotice(input)).error).toBeTruthy()
  expect(request).not.toHaveBeenCalled()
})
it('ne transmet rien en POST à un ancien script', async () => {
  admin.mockResolvedValue(true)
  const request = vi.fn().mockResolvedValue(Response.json({ ok: true }))
  vi.stubGlobal('fetch', request)
  expect((await manageNotice(input)).error).toBeTruthy()
  expect(request).toHaveBeenCalledTimes(1)
  expect(request.mock.calls[0][1].method).toBeUndefined()
})
it('publie puis retire une notification sans créer de commande', async () => {
  admin.mockResolvedValue(true)
  let notice: unknown = null
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url, options) => {
      if (options.method === 'POST') {
        const data = JSON.parse(options.body)
        expect(data.action).toBe('siteNotice')
        notice = data.notice
      }
      return Response.json({ ok: true, notice })
    }),
  )
  expect((await manageNotice(input)).notice).toMatchObject(input)
  expect((await manageNotice()).notice).toMatchObject(input)
  expect((await manageNotice(null)).notice).toBeNull()
  expect((await manageNotice()).notice).toBeNull()
})
it('filtre les annonces expirées et les liens non autorisés', () => {
  const n = { ...input, id: '1' }
  expect(parseNotice(n, n.expires)).toBeNull()
  expect(parseNotice({ ...n, slug: 'https://example.invalid' })).toBeNull()
  expect(parseNotice({ ...n, slug: '' })).toBeTruthy()
})

it('accepte une invitation à installer ZAYANE', () => {
  expect(parseNotice({ ...input, slug: 'install', id: 'app' })?.slug).toBe('install')
})
