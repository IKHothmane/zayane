import { afterEach, describe, expect, it, vi } from 'vitest'
import sitemap from '@/app/sitemap'
import { GET as merchantFeed } from '@/app/feeds/google/route'
import { products } from '@/lib/catalogue'
import { productOffer } from '@/lib/merchant'
import { description, site } from '@/lib/seo'

afterEach(() => vi.useRealTimers())

describe('SEO ZAYANE', () => {
  it('keeps the homepage snippet independent of promotions', () => {
    expect(description).toContain('ZAYANE Maroc')
    expect(description).not.toMatch(/\d+\s*DH/)
  })

  it('lists only canonical product URLs and known article modification dates', () => {
    const entries = sitemap()
    expect(entries.find((entry) => entry.url === site + '/')?.lastModified).toBeUndefined()
    for (const product of products) {
      const entry = entries.find((item) => item.url === site + '/collection/' + product.slug)
      expect(entry).toBeDefined()
      expect(entry?.lastModified).toBeUndefined()
    }
    expect(
      entries.find((entry) => entry.url.endsWith('/journal/choisir-son-sac-de-voyage'))
        ?.lastModified,
    ).toEqual(new Date('2026-12-23'))
  })

  it('publishes complete confirmed offer details while the promotion is active', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-23T12:00:00Z'))
    const heritage = products.find((item) => item.slug === 'sac-voyage-cuir-heritage')!
    const offer = productOffer(heritage)
    expect(offer.price).toBe(704)
    expect(offer.priceCurrency).toBe('MAD')
    expect(offer.priceValidUntil).toBe('2026-12-31')
    expect(offer.availability).toBe('https://schema.org/InStock')
    expect(offer.hasMerchantReturnPolicy).toMatchObject({
      merchantReturnDays: 7,
      returnFees: 'https://schema.org/FreeReturn',
    })
    expect(offer.shippingDetails?.[0].shippingRate.value).toBe(0)
    expect(offer.shippingDetails?.[0].shippingDestination.addressCountry).toBe('MA')
    const feed = await merchantFeed().text()
    expect(feed).toContain('<g:sale_price>704.00 MAD</g:sale_price>')
  })

  it('removes expired promotional prices from freshly generated offers and the feed', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T00:00:00Z'))
    const heritage = products.find((item) => item.slug === 'sac-voyage-cuir-heritage')!
    const offer = productOffer(heritage)
    expect(offer.price).toBe(880)
    expect(offer.priceValidUntil).toBeUndefined()
    expect(await merchantFeed().text()).not.toContain('<g:sale_price>')
  })
})
