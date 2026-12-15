export { site } from './seo'

export type Product = {
  slug: string
  name: string
  /** Libellé court pour les onglets du hero */
  short: string
  /** Photo de la fiche dans public/images/produits. Changer de nom à chaque nouvelle photo (cache). */
  photo: string
  price: number
  description: string
  color: string
  usage: string
  model: string
  seoTitle: string
  /** Début de la description Google (le prix et la livraison sont ajoutés automatiquement) */
  seoDescription: string
  material: string
  gallery: { file: string; alt: string }[]
  detail: string
  question: { title: string; answer: string }
}

export const products: Product[] = [
  {
    slug: 'sac-voyage-cuir-vintage',
    model: 'ZAYANE Vintage',
    seoTitle: 'Sac de voyage homme en cuir de vache vintage',
    seoDescription: 'Sac de voyage homme en cuir de vache vintage, idéal comme sac week-end ou cadeau homme.',
    material: 'Cuir véritable de vache',
    gallery: [
      { file: 'vintage/detail-1.webp', alt: 'Sac de voyage ZAYANE Vintage en cuir ouvert' },
      { file: 'vintage/detail-2.webp', alt: 'Sac de voyage ZAYANE Vintage en cuir brun élégant' },
      { file: 'vintage/detail-3.webp', alt: 'Sac de voyage homme ZAYANE Vintage en cuir brun chocolat' },
      { file: 'vintage/detail-4.webp', alt: 'Détails du sac de voyage ZAYANE Vintage en cuir brun' },
      { file: 'vintage/detail-5.webp', alt: 'Collage détaillé du sac ZAYANE Vintage en cuir brun' },
    ],
    detail:
      'Sac de voyage pour homme en cuir véritable de vache, au style vintage intemporel. Doté de poignées renforcées, d’une bandoulière réglable et amovible, d’une fermeture zippée et de poches latérales pratiques. Idéal comme sac week-end en cuir, pour les déplacements professionnels, les voyages, les vacances et les activités sportives. Un accessoire élégant et fonctionnel, parfait également comme cadeau pour homme.',
    question: {
      title: 'Pour quels usages le ZAYANE Vintage ?',
      answer:
        'Il convient aux déplacements professionnels, aux voyages, aux week-ends, aux vacances et aux activités sportives, grâce à ses poignées renforcées, sa bandoulière amovible et ses poches latérales.',
    },
    name: 'Sac de voyage ZAYANE en cuir brun vintage',
    short: 'Cuir brun vintage',
    photo: 'vintage/sac.webp',
    price: 880,
    color: 'Brun vintage',
    usage: 'Voyages, week-ends et déplacements professionnels',
    description:
      'Sac de voyage pour homme en cuir véritable de vache, au style vintage intemporel. Poignées renforcées, bandoulière réglable et amovible.',
  },
  {
    slug: 'sac-voyage-cuir-heritage',
    model: 'ZAYANE Heritage',
    seoTitle: 'Sac de voyage en cuir de vache et tissage marocain',
    seoDescription: 'Sac de voyage en cuir de vache et tissage traditionnel marocain rouge, pour le week-end.',
    material: 'Cuir véritable de vache et tissage marocain',
    gallery: [
      { file: 'heritage/detail-1.webp', alt: 'Sac de voyage ZAYANE Heritage vu de trois quarts, cuir et tissage marocain rouge' },
      { file: 'heritage/detail-2.webp', alt: 'Face avant du sac de voyage ZAYANE Heritage' },
      { file: 'heritage/detail-3.webp', alt: 'Intérieur du sac de voyage ZAYANE Heritage' },
      { file: 'heritage/detail-collage.webp', alt: 'Collage de vues et de détails du sac de voyage ZAYANE Heritage' },
    ],
    detail:
      'Sac de voyage en cuir véritable de vache associé à un tissage traditionnel marocain aux motifs géométriques rouges. Son design authentique allie élégance, caractère et inspiration artisanale marocaine. Équipé de poignées en cuir, d’une bandoulière réglable et amovible et de poches de rangement pratiques. Un sac week-end en cuir idéal pour les voyages, les courts séjours, les vacances et les escapades du week-end. Un cadeau original pour les amateurs de maroquinerie et d’artisanat marocain.',
    question: {
      title: 'Qu’est-ce qui distingue le ZAYANE Heritage ?',
      answer:
        'Il associe le cuir véritable de vache à un tissage traditionnel marocain aux motifs géométriques rouges, pour un design authentique d’inspiration artisanale.',
    },
    name: 'Sac en cuir marron à panneau marocain rouge',
    short: 'Panneau marocain rouge',
    photo: 'heritage/sac.webp',
    price: 880,
    color: 'Marron et rouge',
    usage: 'Voyages, courts séjours et escapades du week-end',
    description:
      'Sac de voyage en cuir véritable de vache associé à un tissage traditionnel marocain aux motifs géométriques rouges.',
  },
  {
    slug: 'sac-voyage-cuir-atlas',
    model: 'ZAYANE Atlas',
    seoTitle: 'Sac de voyage en cuir et tissu berbère amazigh',
    seoDescription: 'Sac de voyage en cuir camel et tissu berbère aux motifs amazighs, homme ou femme.',
    material: 'Cuir de vache véritable et tissu marocain berbère (amazigh)',
    gallery: [
      { file: 'atlas/detail-1-sans-fond.webp', alt: 'Sac de voyage ZAYANE Atlas en cuir et tissu berbère aux motifs amazighs' },
      { file: 'atlas/detail-2-sans-fond.webp', alt: 'Détail du tissu berbère brodé du sac de voyage ZAYANE Atlas' },
      { file: 'atlas/detail-3-sans-fond.webp', alt: 'Sac de voyage ZAYANE Atlas en cuir camel et motifs colorés' },
      { file: 'atlas/detail-4-sans-fond.webp', alt: 'Sac de voyage ZAYANE Atlas camel à motifs colorés' },
      { file: 'atlas/detail-5.webp', alt: 'Collage de détails du sac de voyage en cuir et tissage marocain' },
    ],
    detail:
      'Sac de voyage ZAYANE Atlas en cuir de vache véritable couleur camel, associé à un tissu berbère traditionnel beige aux motifs amazighs multicolores. Doté de deux poignées en cuir, d’une fermeture à double curseur et de poches latérales zippées. Un sac week-end en cuir idéal pour les voyages, les vacances et les escapades. Un modèle qui associe élégance, authenticité et identité marocaine.',
    question: {
      title: 'Qu’est-ce qui distingue le ZAYANE Atlas ?',
      answer:
        'Il associe un cuir de vache véritable couleur camel à un tissu traditionnel marocain beige aux motifs amazighs multicolores. Il se porte aussi bien pour un homme que pour une femme.',
    },
    name: 'Sac de voyage tissé aux motifs colorés',
    short: 'Tissage amazigh',
    photo: 'atlas/sac.webp',
    price: 899,
    color: 'Camel et beige multicolore',
    usage: 'Voyages, vacances et escapades du week-end',
    description:
      'Sac de voyage en cuir de vache véritable et tissu berbère traditionnel aux motifs amazighs multicolores.',
  },
  {
    slug: 'sac-voyage-cuir-cognac',
    model: 'ZAYANE Cognac',
    seoTitle: 'Sac de voyage homme en cuir de chèvre cognac',
    seoDescription: 'Sac de voyage homme en cuir de chèvre cognac, souple et léger, pour vos voyages d’affaires.',
    material: 'Cuir véritable de chèvre',
    gallery: [
      { file: 'cognac/detail-1-sans-fond.webp', alt: 'Sac de voyage ZAYANE Cognac en cuir de chèvre avec poignées, sangles et bandoulière' },
      { file: 'cognac/detail-2-sans-fond.webp', alt: 'Face avant du sac ZAYANE Cognac avec sa poche extérieure zippée' },
      { file: 'cognac/detail-3-sans-fond.webp', alt: 'Profil du sac ZAYANE Cognac, fermeture zippée et anneau pour la bandoulière' },
      { file: 'cognac/detail-4-sans-fond.webp', alt: 'Intérieur doublé du sac ZAYANE Cognac avec poche zippée et poches de rangement' },
    ],
    detail:
      'Sac de voyage pour homme en cuir véritable de chèvre, couleur cognac, apprécié pour sa souplesse et sa légèreté. Son design raffiné associe des poignées en cuir, une fermeture zippée et une poche extérieure pratique. Adapté aux voyages d’affaires, aux déplacements quotidiens, aux vacances et aux courts séjours. Un sac fourre-tout élégant et polyvalent, conçu pour accompagner vos déplacements avec style.',
    question: {
      title: 'Pourquoi choisir le ZAYANE Cognac ?',
      answer:
        'Son cuir véritable de chèvre est apprécié pour sa souplesse et sa légèreté. Il convient aux voyages d’affaires, aux déplacements quotidiens, aux vacances et aux courts séjours.',
    },
    name: 'Sac de voyage en cuir brun',
    short: 'Cuir brun',
    photo: 'cognac/sac.webp',
    price: 1230,
    color: 'Brun',
    usage: 'Voyages d’affaires, déplacements quotidiens et courts séjours',
    description:
      'Sac de voyage pour homme en cuir véritable de chèvre, couleur cognac, apprécié pour sa souplesse et sa légèreté.',
  },
]

export const formatPrice = (price: number) => `${price.toLocaleString('fr-FR')} DH`
