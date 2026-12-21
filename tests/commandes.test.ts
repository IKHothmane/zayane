import { existsSync } from 'node:fs'
import { beforeEach, expect, test, vi } from 'vitest'
import { POST } from '@/app/api/commandes/route'
import { products, formatPrice } from '@/lib/catalogue'
import { currentPrice, discounted, isPromoActive, promoFeedDates } from '@/lib/promo'
import { sendOrder } from '@/lib/sheet'
import { sendOrderEmail } from '@/lib/mail'
import { sendOrderPush } from '@/lib/push'
import { sendOrderWhatsApp } from '@/lib/whatsapp'

vi.mock('next/server', () => ({ after: (fn: () => Promise<void>) => fn() }))
vi.mock('@/lib/sheet', () => ({ sheetConfigured: () => true, sendOrder: vi.fn() }))
vi.mock('@/lib/mail', () => ({ sendOrderEmail: vi.fn() }))
vi.mock('@/lib/push', () => ({ sendOrderPush: vi.fn() }))
vi.mock('@/lib/whatsapp', () => ({ sendOrderWhatsApp: vi.fn() }))

const item = { slug: products[0].slug, qty: 2 }
const valid = {
  name: 'Test Local',
  address: '12 rue Test, Rabat',
  phone: '+212600000000',
  items: [item],
}
let client = 0
beforeEach(() => {
  vi.clearAllMocks()
  client++
})
function submit(data: unknown) {
  return POST(
    new Request('http://localhost/api/commandes', {
      method: 'POST',
      headers: { 'x-forwarded-for': '192.0.2.' + client },
      body: typeof data === 'string' ? data : JSON.stringify(data),
    }),
  )
}
test('recalcule les prix et transmet uniquement la commande validée', async () => {
  const items = [
    { ...item, price: 1 },
    { slug: products[1].slug, qty: 1 },
  ]
  const total = currentPrice(products[0].price) * 2 + currentPrice(products[1].price)
  const response = await submit({ ...valid, items, total: 1 })
  expect(response.status).toBe(201)
  const result = await response.json()
  expect(result.total).toBe(total)
  expect(result.id).toMatch(/^ZY-/)
  const order = {
    ...valid,
    ...result,
    items: items.map(({ qty }, i) => ({
      produit: products[i].model,
      prix: currentPrice(products[i].price),
      qty,
    })),
  }
  for (const fn of [sendOrder, sendOrderPush, sendOrderEmail, sendOrderWhatsApp]) {
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(order)
  }
})
test.each([
  ['JSON incomplet', '{'],
  ['corps nul', null],
  ['nom trop court', { ...valid, name: 'A' }],
  ['adresse trop courte', { ...valid, address: 'x' }],
  ['téléphone sans chiffre', { ...valid, phone: '---------' }],
  ['panier vide', { ...valid, items: [] }],
  ['entrée nulle', { ...valid, items: [null] }],
  ['doublon', { ...valid, items: [item, item] }],
  ['référence inconnue', { ...valid, items: [{ slug: 'absent', qty: 1 }] }],
  ...[0, 11, 1.5, '2'].map((qty): [string, unknown] => [
    'quantité ' + typeof qty + ' ' + qty,
    { ...valid, items: [{ ...item, qty }] },
  ]),
])('refuse %s', async (_, data) => {
  expect((await submit(data)).status).toBe(400)
  expect(sendOrder).not.toHaveBeenCalled()
  expect(sendOrderWhatsApp).not.toHaveBeenCalled()
  expect(sendOrderEmail).not.toHaveBeenCalled()
  expect(sendOrderPush).not.toHaveBeenCalled()
})
test('aucune notification en cas de panne du tableur', async () => {
  vi.mocked(sendOrder).mockRejectedValueOnce(new Error('offline'))
  expect((await submit(valid)).status).toBe(503)
  expect(sendOrderPush).not.toHaveBeenCalled()
  expect(sendOrderEmail).not.toHaveBeenCalled()
  expect(sendOrderWhatsApp).not.toHaveBeenCalled()
})
test('limite les demandes répétées', async () => {
  for (let i = 0; i < 3; i++) expect((await submit(valid)).status).toBe(201)
  expect((await submit(valid)).status).toBe(429)
  expect(sendOrder).toHaveBeenCalledTimes(3)
})
test('catalogue complet et prix avec une seule devise', () => {
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length)
  for (const p of products) {
    expect(formatPrice(p.price)).toMatch(/^[0-9\s]+ DH$/)
    expect(existsSync('public/images/home/' + p.backdrop)).toBe(true)
    for (const photo of [p.photo, ...p.gallery.map((g) => g.file)])
      expect(existsSync('public/images/produits/' + photo), photo).toBe(true)
  }
})

test('offre -10 % : prix arrondi au dirham et fin le 31 décembre à minuit (heure du Maroc)', () => {
  expect(discounted(880)).toBe(792)
  expect(discounted(899)).toBe(809)
  expect(discounted(1230)).toBe(1107)
  expect(isPromoActive(Date.parse('2026-12-31T23:59:59+01:00'))).toBe(true)
  expect(isPromoActive(Date.parse('2027-01-01T00:00:00+01:00'))).toBe(false)
  expect(currentPrice(880, Date.parse('2027-01-01T00:00:00+01:00'))).toBe(880)
  expect(currentPrice(880, Date.parse('2026-12-25T12:00:00+01:00'))).toBe(792)
  expect(promoFeedDates).toBe('2026-12-21T00:00+0100/2027-01-01T00:00+0100')
})
