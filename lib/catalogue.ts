export { site } from './seo'

export type Product = {
  slug: string
  name: string
  /** Libellé court pour les onglets du hero */
  short: string
  /** Photo de la fiche dans public/images/home. Changer de nom à chaque nouvelle photo (cache). */
  photo: string
  price: number
  description: string
  color: string
  usage: string
  model: string
  seoTitle: string
  material: string
  gallery: { file: string; alt: string }[]
  detail: string
  question: { title: string; answer: string }
}

export const products: Product[] = [
  {
    slug: 'heritage',
    model: 'Moroccan Heritage',
    seoTitle: 'Sac de voyage en cuir cognac',
    material: 'Cuir',
    gallery: [
      { file: 'hero-heritage.webp', alt: 'Vue rapprochée du sac Moroccan Heritage en cuir cognac' },
    ],
    detail:
      'Le Moroccan Heritage est un sac de voyage en cuir cognac pensé pour les escapades de week-end. Sa teinte chaude met en valeur le cuir et son dessin s’inspire des motifs géométriques marocains.',
    question: {
      title: 'Quel modèle choisir pour un week-end ?',
      answer:
        'Le Moroccan Heritage est pensé pour les escapades de week-end. Son coloris cognac donne au sac un caractère plus chaleureux.',
    },
    name: 'Sac de voyage ZAYANE en cuir cognac',
    short: 'Cuir cognac',
    photo: 'sac-cognac.webp',
    price: 999,
    color: 'Cognac',
    usage: 'Week-end et caractère',
    description:
      'Sac de voyage en cuir cognac inspiré des motifs géométriques marocains, pensé pour le week-end.',
  },
  {
    slug: 'black-edition',
    model: 'Black Edition',
    seoTitle: 'Sac de voyage en cuir noir texturé',
    material: 'Cuir',
    gallery: [
      { file: 'hero-black.webp', alt: 'Vue rapprochée du sac Black Edition en cuir noir texturé' },
    ],
    detail:
      'La Black Edition associe une silhouette de sac de voyage à un cuir noir texturé. Son coloris sobre se prête aux déplacements professionnels.',
    question: {
      title: 'Qu’est-ce qui distingue la Black Edition ?',
      answer:
        'La Black Edition se distingue par son cuir noir texturé et sa silhouette sobre, adaptée aux voyages d’affaires.',
    },
    name: 'Sac de voyage en cuir noir texturé',
    short: 'Cuir noir',
    photo: 'sac-noir.webp',
    price: 899,
    color: 'Noir',
    usage: "Voyage d'affaires",
    description:
      'Sac de voyage en cuir noir texturé au style sobre, pensé pour les déplacements professionnels.',
  },
  {
    slug: 'travel-sport',
    model: 'Travel Sport',
    seoTitle: 'Sac de voyage avec compartiment chaussures',
    material: 'Cuir',
    gallery: [
      {
        file: 'hero-sport.webp',
        alt: 'Vue rapprochée du Travel Sport avec son compartiment chaussures ouvert et le logo ZAYANE',
      },
    ],
    detail:
      'Le Travel Sport est un sac de voyage en cuir marron foncé. Son compartiment latéral dédié aux chaussures permet de les ranger à part des vêtements.',
    question: {
      title: 'Où ranger les chaussures dans le Travel Sport ?',
      answer:
        'Le Travel Sport dispose d’un compartiment latéral dédié aux chaussures, séparé du rangement principal.',
    },
    name: 'Sac de voyage ZAYANE en cuir',
    short: 'Travel Sport',
    photo: 'sac-sport.webp',
    price: 1099,
    color: 'Marron foncé',
    usage: 'Chaussures séparées des vêtements',
    description:
      'Sac de voyage en cuir marron avec un compartiment chaussures séparé du rangement principal.',
  },
]

export const formatPrice = (price: number) => `${price.toLocaleString('fr-FR')} DH`
