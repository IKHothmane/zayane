export { site } from './seo'

export type Product = {
  slug: string
  name: string
  /** Libellé court pour les onglets du hero */
  short: string
  price: number
  description: string
  color: string
  usage: string
}

export const products: Product[] = [
  {
    slug: 'heritage',
    name: 'Sac de voyage ZAYANE en cuir cognac',
    short: 'Cuir cognac',
    price: 999,
    color: 'Cognac',
    usage: 'Week-end et caractère',
    description: 'Sac de voyage cognac, inspiré des motifs géométriques marocains.',
  },
  {
    slug: 'black-edition',
    name: 'Sac de voyage en cuir noir texturé',
    short: 'Cuir noir',
    price: 899,
    color: 'Noir',
    usage: "Voyage d'affaires",
    description: 'Sac de voyage noir au style sobre et professionnel.',
  },
  {
    slug: 'travel-sport',
    name: 'Sac de voyage ZAYANE en cuir',
    short: 'Travel Sport',
    price: 1099,
    color: 'Marron foncé',
    usage: 'Chaussures séparées des vêtements',
    description: 'Sac de voyage pensé avec un compartiment chaussures séparé.',
  },
]

export const formatPrice = (price: number) => `${price.toLocaleString('fr-FR')} DH`
