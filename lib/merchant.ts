import { brand, site } from './seo'
import { business, type ProductCommerce } from './config'
import { formatPrice, type Product } from './catalogue'
import { currentPrice, isPromoActive, promo } from './promo'

const schema = 'https://schema.org/'
const availability = {
  in_stock: ['InStock', 'En stock'],
  out_of_stock: ['OutOfStock', 'Épuisé'],
  preorder: ['PreOrder', 'En précommande'],
  backorder: ['BackOrder', 'En réapprovisionnement'],
} as const
const condition = {
  new: ['NewCondition', 'Neuf'],
  used: ['UsedCondition', 'Occasion'],
  refurbished: ['RefurbishedCondition', 'Reconditionné'],
} as const

export const organizationId = site + '/#organization'
export const returnPath = '/politique-de-remboursement'
export const productPath = (slug: string) => `/collection/${slug}`
export const photoPath = (file: string) => `/images/produits/${file}`
export const availabilityLabel = (value: ProductCommerce['availability']) => availability[value][1]
export const conditionLabel = (value: ProductCommerce['condition']) => condition[value][1]
export const shippingPrice = (rate: number, price: number) =>
  business.shipping.freeFrom !== null && price >= business.shipping.freeFrom ? 0 : rate

export function dayText(range: { min: number; max: number }) {
  return range.min === range.max
    ? `${range.min} jour(s) ouvré(s)`
    : `${range.min} à ${range.max} jours ouvrés`
}

export function returnFeeText(fee?: number | 'customer') {
  if (fee === undefined) return ''
  if (fee === 'customer') return 'Frais d’expédition du retour à la charge du client.'
  return fee === 0
    ? 'Retour gratuit : ZAYANE paie l’envoi du sac.'
    : `Frais de retour : ${formatPrice(fee)}.`
}

function returnPolicy() {
  const policy = business.returns
  if (!policy) return undefined
  return {
    '@type': 'MerchantReturnPolicy',
    '@id': site + returnPath + '#policy',
    merchantReturnLink: site + returnPath,
    applicableCountry: business.country,
    returnPolicyCategory: schema + 'MerchantReturnFiniteReturnWindow',
    merchantReturnDays: policy.days,
    returnMethod: policy.method
      ? schema + (policy.method === 'mail' ? 'ReturnByMail' : 'ReturnInStore')
      : undefined,
    returnFees:
      policy.fee === undefined
        ? undefined
        : schema +
          (policy.fee === 'customer'
            ? 'ReturnFeesCustomerResponsibility'
            : policy.fee === 0
              ? 'FreeReturn'
              : 'ReturnShippingFees'),
    returnShippingFeesAmount:
      typeof policy.fee === 'number' && policy.fee > 0
        ? { '@type': 'MonetaryAmount', value: policy.fee, currency: business.currency }
        : undefined,
  }
}

export function organization() {
  const { legalName, address, contactEmail, contactPhone, social } = business
  return {
    '@context': schema,
    '@type': 'OnlineStore',
    '@id': organizationId,
    name: brand,
    alternateName: ['Zayane', 'ZAYANE Cuir', 'Zayane Maroc', 'zayane.ma'],
    legalName: legalName ?? undefined,
    url: site,
    logo: site + '/logo.png',
    email: contactEmail ?? undefined,
    telephone: contactPhone ?? undefined,
    sameAs: Object.values(social).filter(Boolean),
    address: address
      ? {
          '@type': 'PostalAddress',
          streetAddress: address.street,
          addressLocality: address.city,
          addressRegion: address.region,
          postalCode: address.postalCode,
          addressCountry: business.country,
        }
      : undefined,
    hasMerchantReturnPolicy: returnPolicy(),
  }
}

export function productOffer(product: Product) {
  const commerce = business.commerce[product.slug]
  const { rates, handlingDays, transitDays } = business.shipping
  const time = (range: { min: number; max: number }) => ({
    '@type': 'QuantitativeValue',
    minValue: range.min,
    maxValue: range.max,
    unitCode: 'DAY',
  })
  // Pendant l’offre : prix réduit + prix normal barré (StrikethroughPrice) et date de fin pour Google.
  const promoOn = isPromoActive()
  const price = currentPrice(product.price)
  return {
    '@type': 'Offer',
    url: site + productPath(product.slug),
    price,
    priceCurrency: business.currency,
    // Début et fin du prix réduit.
    validFrom: promoOn ? promo.startsAt : undefined,
    priceValidUntil: promoOn ? promo.lastDay : undefined,
    priceSpecification: promoOn
      ? {
          '@type': 'UnitPriceSpecification',
          priceType: schema + 'StrikethroughPrice',
          price: product.price,
          priceCurrency: business.currency,
        }
      : undefined,
    availability: commerce ? schema + availability[commerce.availability][0] : undefined,
    availabilityStarts: commerce?.availabilityDate,
    itemCondition: commerce ? schema + condition[commerce.condition][0] : undefined,
    seller: { '@id': organizationId },
    hasMerchantReturnPolicy: business.returns
      ? { '@id': site + returnPath + '#policy' }
      : undefined,
    // Sans délais détaillés confirmés, on annonce quand même le tarif et le pays.
    shippingDetails: rates.length
      ? rates.map((rate) => ({
          '@type': 'OfferShippingDetails',
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: business.country,
            addressRegion: rate.region,
          },
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: shippingPrice(rate.price, price),
            currency: business.currency,
          },
          deliveryTime:
            handlingDays && transitDays
              ? {
                  '@type': 'ShippingDeliveryTime',
                  handlingTime: time(handlingDays),
                  transitTime: time(transitDays),
                }
              : undefined,
        }))
      : undefined,
  }
}
