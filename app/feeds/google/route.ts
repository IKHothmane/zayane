import { products } from '@/lib/catalogue'
import { business } from '@/lib/config'
import { photoPath, productPath, shippingPrice } from '@/lib/merchant'
import { brand, site } from '@/lib/seo'
import { currentPrice, discounted, isPromoPending, promoFeedDates } from '@/lib/promo'

// Calculé à chaque lecture : le prix de l’offre (lib/promo.ts) disparaît seul après sa date de fin.
export const dynamic = 'force-dynamic'

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}
const escapeXml = (value: string) => value.replace(/[&<>"']/g, (char) => entities[char])
const tag = (name: string, value: string | undefined) =>
  value === undefined ? '' : `<${name}>${escapeXml(value)}</${name}>`
const money = (amount: number) => `${amount.toFixed(2)} ${business.currency}`

export function GET() {
  const promoPending = isPromoPending()
  const items = products.flatMap((product) => {
    const details = business.commerce[product.slug]
    if (
      !details ||
      ((details.availability === 'preorder' || details.availability === 'backorder') &&
        !details.availabilityDate)
    )
      return []
    const shipping = business.shipping.rates.map(
      (rate) => `<g:shipping>
${tag('g:country', business.country)}
${tag('g:region', rate.region)}
${tag('g:price', money(shippingPrice(rate.price, currentPrice(product.price))))}
</g:shipping>`,
    )
    return [
      `<item>
${tag('g:id', product.slug)}
${tag('g:title', `${product.model} – ${product.seoTitle}`)}
${tag('g:description', product.detail)}
${tag('g:link', site + productPath(product.slug))}
${tag('g:image_link', site + photoPath(product.photo))}
${product.gallery.map(({ file }) => tag('g:additional_image_link', site + photoPath(file))).join('\n')}
${tag('g:price', money(product.price))}
${tag('g:sale_price', promoPending ? money(discounted(product.price)) : undefined)}
${tag('g:sale_price_effective_date', promoPending ? promoFeedDates : undefined)}
${tag('g:availability', details.availability)}
${tag('g:availability_date', details.availabilityDate)}
${tag('g:condition', details.condition)}
${tag('g:brand', brand)}
${tag('g:color', product.color)}
${tag('g:material', product.material)}
${tag('g:gtin', details.gtin)}
${tag('g:mpn', details.mpn)}
${tag('g:identifier_exists', details.identifiersExist === false && !details.gtin && !details.mpn ? 'no' : undefined)}
${shipping.join('\n')}
</item>`,
    ]
  })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
${tag('title', brand)}
${tag('link', site)}
${tag('description', 'Catalogue ZAYANE pour le Maroc')}
${items.join('\n')}
</channel>
</rss>`
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'X-Robots-Tag': 'noindex' },
  })
}
