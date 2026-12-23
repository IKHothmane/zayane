type DayRange = { min: number; max: number }
type Address = { street: string; city: string; postalCode?: string; region?: string }
type ShippingRate = { label: string; price: number; region?: string }
type ReturnPolicy = {
  days: number
  method?: 'mail' | 'store'
  fee?: number | 'customer'
  terms: string
  refundMethod: string
  refundDays?: number
}

export type ProductCommerce = {
  availability: 'in_stock' | 'out_of_stock' | 'preorder' | 'backorder'
  availabilityDate?: string
  condition: 'new' | 'used' | 'refurbished'
  gtin?: string
  mpn?: string
  identifiersExist?: boolean
}

// Renseigner uniquement des informations confirmées. Les montants sont en MAD.
export const business = {
  legalName: null as string | null,
  legalIdentifiers: null as string | null,
  address: null as Address | null,
  contactEmail: 'zayanecuir@gmail.com' as string | null,
  contactPhone: '+212 691-567246' as string | null,
  whatsapp: '+212691567246' as string | null,
  country: 'MA',
  currency: 'MAD',
  shipping: {
    timeframe: 'Livraison sous 24 h maximum à Casablanca et 48 h maximum ailleurs au Maroc.',
    rates: [{ label: 'Livraison gratuite', price: 0 }] as ShippingRate[],
    handlingDays: null as DayRange | null,
    transitDays: null as DayRange | null,
    freeFrom: null as number | null,
  },
  returns: {
    days: 7,
    // ZAYANE paie l’envoi du sac renvoyé après une rétractation (confirmé le 23 déc. 2026).
    fee: 0,
    terms:
      'Vérifiez le sac en présence du livreur avant de payer. S’il ne vous convient pas, rendez-le directement au livreur, sans frais.',
    refundMethod: 'En cas de rétractation, le montant total payé vous est remboursé.',
    refundDays: 15,
  } as ReturnPolicy,
  commerce: {
    // À vérifier : mettre 'out_of_stock' pour un sac épuisé. Pas de code-barres (GTIN) : marque propre.
    'sac-voyage-cuir-vintage': {
      availability: 'in_stock',
      condition: 'new',
      identifiersExist: false,
    },
    'sac-voyage-cuir-heritage': {
      availability: 'in_stock',
      condition: 'new',
      identifiersExist: false,
    },
    'sac-voyage-cuir-cognac': {
      availability: 'in_stock',
      condition: 'new',
      identifiersExist: false,
    },
    'sac-voyage-cuir-atlas': {
      availability: 'in_stock',
      condition: 'new',
      identifiersExist: false,
    },
  } as Record<string, ProductCommerce | null>,
  social: {
    Instagram: 'https://www.instagram.com/zayanecuir' as string | null,
    // Adresse directe de la Page (un lien « share/ » est une redirection que Google ne relie pas à la marque).
    Facebook: 'https://www.facebook.com/1465910119945404' as string | null,
    Etsy: 'https://www.etsy.com/shop/ZayaneLeather' as string | null,
    TikTok: null as string | null,
  },
}

export const whatsappUrl = () =>
  business.whatsapp ? `https://wa.me/${business.whatsapp.replace(/\D/g, '')}` : undefined
