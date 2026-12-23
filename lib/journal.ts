import { formatPrice, products, type Product } from './catalogue'
import { business } from './config'

/**
 * Contenu d’un article.
 * Dans le texte, [libellé](/chemin) devient un lien interne et **texte** passe en gras.
 */
export type Block =
  | { p: string }
  | { list: string[] }
  | {
      table: { caption: string; head: string[]; rows: string[][]; sources?: Record<string, string> }
    }
  /** Encadré avec les sacs cités (slugs du catalogue). */
  | { products: string[] }

export type Article = {
  slug: string
  title: string
  excerpt: string
  image: string
  alt: string
  /** Date de publication (AAAA-MM-JJ) */
  date: string
  /** Date de la dernière mise à jour importante, si différente */
  updated?: string
  intro?: string
  /** Autres articles à lire ensuite (slugs du journal), affichés en fin d’article. */
  related?: string[]
  sections: { heading: string; text?: string; blocks?: Block[] }[]
}

const bySlug = (slug: string) => {
  const product = products.find((p) => p.slug === slug)
  if (!product) throw new Error(`Produit inconnu dans lib/journal.ts : ${slug}`)
  return product
}
const vintage = bySlug('sac-voyage-cuir-vintage')
const heritage = bySlug('sac-voyage-cuir-heritage')
const atlas = bySlug('sac-voyage-cuir-atlas')
const cognac = bySlug('sac-voyage-cuir-cognac')
const link = (p: Product) => `[${p.model}](/collection/${p.slug})`
/** Lien vers une fiche avec une ancre descriptive (ex. « sac de voyage en cuir Heritage »). */
const linkAs = (p: Product, label: string) => `[${label}](/collection/${p.slug})`
const prices = products.map((p) => p.price)
const priceRange = `de ${formatPrice(Math.min(...prices))} à ${formatPrice(Math.max(...prices))}`
const returnDays = business.returns?.days

/**
 * Texte affiché quand une dimension manque encore dans lib/catalogue.ts.
 * À COMPLÉTER : ajouter `size` (dimensions et capacité) au Vintage et au Cognac ;
 * les tableaux des articles se mettent à jour tout seuls.
 */
export const missingSize = 'Bientôt indiquées, demandez-les-nous sur WhatsApp'

/* ---------- Bagage cabine : règles relevées sur les sites des compagnies ---------- */

type CabinRule = { airline: string; label: string; dims: [number, number, number]; weight: string }

/** À revoir de temps en temps : les compagnies changent leurs règles. */
export const cabinRulesCheckedOn = '16 décembre 2026'
export const cabinRules: CabinRule[] = [
  {
    airline: 'Royal Air Maroc',
    label: 'Bagage cabine',
    dims: [55, 40, 25],
    weight: '10 kg en économie, 12 kg en affaires',
  },
  { airline: 'Royal Air Maroc', label: 'Accessoire personnel', dims: [40, 30, 15], weight: '2 kg' },
  { airline: 'Air Arabia', label: 'Bagage cabine', dims: [55, 40, 20], weight: '7 kg' },
  { airline: 'Air Arabia', label: 'Objet personnel', dims: [33, 25, 20], weight: '3 kg' },
  {
    airline: 'Ryanair',
    label: 'Petit sac gratuit',
    dims: [40, 30, 20],
    weight: 'Non précisé',
  },
  { airline: 'Ryanair', label: 'Bagage cabine Priority', dims: [55, 40, 20], weight: '10 kg' },
  { airline: 'easyJet', label: 'Petit sac gratuit', dims: [45, 36, 20], weight: '15 kg' },
  { airline: 'easyJet', label: 'Grand bagage cabine', dims: [56, 45, 25], weight: '15 kg' },
]

const cm = (d: number[]) => `${d.join(' × ')} cm`

/** Dimensions d’un sac en cm, du plus grand au plus petit côté (ex. « 50 × 28 × 25 cm »). */
function parseSize(text?: string): number[] | null {
  const n = text?.match(/\d+(?:[.,]\d+)?/g)?.map((x) => Number(x.replace(',', '.')))
  return n && n.length === 3 ? n.sort((a, b) => b - a) : null
}

/** Compare un sac aux limites d’une compagnie, côté par côté. */
function fitText(size: number[], rule: CabinRule) {
  const limit = [...rule.dims].sort((a, b) => b - a)
  const max = Math.max(...size.map((s, i) => s - limit[i]))
  return max <= 0 ? 'Oui' : `Non, ${max} cm de trop`
}

/** Bagages qui vont dans le coffre ou sous le siège (sans les petits accessoires). */
const bagRules = cabinRules.filter((r) => !r.label.endsWith('personnel'))

/** Seuls les sacs dont les dimensions sont connues apparaissent dans le tableau. */
const fitRows = products.flatMap((p) => {
  const size = parseSize(p.size?.dimensions)
  return size
    ? [[`${p.model} (${p.size?.dimensions})`, ...bagRules.map((r) => fitText(size, r))]]
    : []
})

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

/* ---------- Articles (du plus récent au plus ancien) ---------- */

export const articles: Article[] = [
  {
    slug: 'sac-cabine-cuir-dimensions',
    title: 'Sac cabine en cuir : quelles dimensions pour voyager en avion ?',
    excerpt:
      'Dimensions et poids autorisés en cabine chez Royal Air Maroc, Air Arabia, Ryanair et easyJet, et les sacs en cuir ZAYANE qui passent.',
    image: 'zayane-aeroport.webp',
    alt: 'Sac de voyage en cuir et tissage rouge avec un passeport, dans un aéroport',
    date: '2026-12-16',
    related: [
      'choisir-son-sac-de-voyage',
      'destinations-week-end-maroc',
      'entretenir-son-sac-en-cuir',
    ],
    intro:
      'Partir avec un seul sac en cabine fait gagner du temps à l’arrivée. Encore faut-il que le sac respecte les dimensions de la compagnie. Voici les règles des compagnies les plus utilisées au départ du Maroc, et ce qu’elles veulent dire pour un sac de voyage en cuir.',
    sections: [
      {
        heading: 'Quelles dimensions acceptent les compagnies ?',
        blocks: [
          {
            p: `Chaque compagnie fixe ses propres limites, poignées et poches comprises. Ces chiffres ont été relevés sur les sites des compagnies le ${cabinRulesCheckedOn}. Ils changent souvent : vérifiez-les sur votre réservation avant chaque vol.`,
          },
          {
            table: {
              caption: `Bagages en cabine, règles relevées le ${cabinRulesCheckedOn}`,
              head: ['Compagnie', 'Bagage', 'Dimensions maximales', 'Poids maximal'],
              rows: cabinRules.map((r) => [r.airline, r.label, cm(r.dims), r.weight]),
              sources: {
                'Royal Air Maroc': 'https://www.royalairmaroc.com/int-fr/bagage-a-main',
                'Air Arabia':
                  'https://www.airarabia.com/fr/help/baggage-enquiries/hand-baggage_baggage-enquiries',
                Ryanair:
                  'https://help.ryanair.com/hc/fr-fr/articles/12888036565521-Quelle-est-la-politique-de-bagage-de-Ryanair',
                easyJet: 'https://www.easyjet.com/fr/aide/bagage/bagage-a-main-et-bagage-en-soute',
              },
            },
          },
          {
            p: 'Chez Ryanair et easyJet, vérifiez si votre tarif inclut le grand bagage cabine avant d’acheter cette option. Le petit sac gratuit doit tenir sous le siège devant vous.',
          },
        ],
      },
      {
        heading: 'Les sacs ZAYANE passent-ils en cabine ?',
        blocks: [
          {
            p: 'Le tableau compare les dimensions de nos sacs aux limites de chaque compagnie, côté par côté. Il ne montre que les sacs dont les dimensions sont déjà indiquées sur leur fiche.',
          },
          {
            table: {
              caption: 'Sacs ZAYANE et bagage cabine',
              head: ['Sac', ...bagRules.map((r) => `${r.airline}, ${lowerFirst(r.label)}`)],
              rows: fitRows,
            },
          },
          {
            p: `Le ${link(heritage)} et le ${link(atlas)} mesurent ${heritage.size?.dimensions ?? missingSize.toLowerCase()}, pour ${heritage.size?.capacity ?? 'une capacité à préciser'}. Ils respectent le bagage cabine de Royal Air Maroc et le grand bagage cabine d’easyJet. Chez Air Arabia et avec l’option Priority de Ryanair, ils dépassent de 5 cm en profondeur : un sac souple peu rempli se tasse, mais c’est l’agent d’embarquement qui décide.`,
          },
          {
            p: `Pour le ${link(vintage)} et le ${link(cognac)}, les dimensions seront bientôt indiquées sur leurs fiches. En attendant, demandez-les-nous sur WhatsApp avant de réserver votre vol.`,
          },
        ],
      },
      {
        heading: 'Pourquoi un sac souple en cuir plutôt qu’une valise cabine ?',
        blocks: [
          {
            list: [
              'Pas de roulettes ni de poignée télescopique : tout le volume autorisé sert à vos affaires.',
              'Un sac souple entre plus facilement dans un coffre à bagages déjà chargé ou dans le gabarit de mesure.',
              'Il se porte à la main ou à l’épaule avec la bandoulière, dans les escaliers comme dans le train.',
              'Le même sac sert pour la voiture, le train et le week-end, pas seulement pour l’avion.',
            ],
          },
          {
            p: 'Une valise rigide protège mieux les objets fragiles. Pour quelques jours de vêtements, un sac de voyage en cuir est plus simple à porter et à ranger.',
          },
        ],
      },
      {
        heading: 'Comment éviter les mauvaises surprises à l’aéroport ?',
        blocks: [
          {
            list: [
              'Mesurez le sac une fois rempli : un sac souple trop chargé gagne quelques centimètres.',
              'Pesez-le avec un pèse-bagage : le poids du sac vide compte dans la limite.',
              'Gardez vos papiers, votre chargeur et vos médicaments dans une poche facile à ouvrir.',
              'Relisez les règles de bagages sur votre billet, surtout pour un tarif sans bagage ou une compagnie que vous prenez pour la première fois.',
            ],
          },
        ],
      },
      {
        heading: 'Les sacs cités dans cet article',
        blocks: [{ products: [heritage.slug, atlas.slug, vintage.slug, cognac.slug] }],
      },
    ],
  },
  {
    slug: 'idee-cadeau-homme-maroc',
    title: 'Idée cadeau homme au Maroc : offrir un sac de voyage en cuir',
    excerpt:
      'Anniversaire, Aïd, diplôme ou mariage : comment choisir un sac de voyage en cuir à offrir, selon sa façon de voyager et votre budget.',
    image: 'packaging.webp',
    alt: 'Sac de voyage en cuir cognac dans un coffret noir à ruban doré',
    date: '2026-12-16',
    updated: '2026-12-23',
    related: [
      'choisir-son-sac-de-voyage',
      'sac-cabine-cuir-dimensions',
      'entretenir-son-sac-en-cuir',
    ],
    intro:
      'Trouver un cadeau pour un homme qui a déjà tout n’est pas simple. Un sac de voyage en cuir sert pendant des années, à chaque déplacement, et le cuir gagne du caractère avec le temps. Voici comment choisir le bon modèle.',
    sections: [
      {
        heading: 'Pour quelles occasions ?',
        blocks: [
          {
            list: [
              'Un anniversaire, ou la fête des pères.',
              'L’Aïd, quand on cherche un cadeau qui dure.',
              'Un diplôme, un premier emploi ou une promotion qui annonce des déplacements.',
              'Un mariage ou des fiançailles, pour le voyage de noces.',
              'Un départ à la retraite, pour les voyages qui commencent.',
            ],
          },
        ],
      },
      {
        heading: 'Quel sac selon sa façon de voyager ?',
        blocks: [
          {
            p: `**Il voyage souvent pour le travail.** Le ${linkAs(cognac, 'sac de voyage Cognac en cuir de chèvre')} est en cuir de chèvre couleur cognac, souple et léger, avec une poche extérieure zippée et un intérieur doublé. Il garde une allure sobre en réunion comme à l’hôtel.`,
          },
          {
            p: `**Il part en week-end ou fait du sport.** Le ${link(vintage)} est en cuir de vache au style vintage, avec des poignées renforcées, une bandoulière réglable et amovible et des poches latérales.`,
          },
          {
            p: `**Il aime l’artisanat marocain.** Le ${link(heritage)} associe le cuir à un tissage marocain aux motifs géométriques rouges. Le ${link(atlas)} marie un cuir camel et un tissu berbère aux motifs amazighs, et convient aussi à une femme.`,
          },
          {
            p: 'Pour comparer les cuirs, les finitions et les volumes, lisez notre guide [quel sac de voyage en cuir choisir](/journal/choisir-son-sac-de-voyage).',
          },
        ],
      },
      {
        heading: 'Quel budget prévoir ?',
        blocks: [
          {
            p: `Les prix habituels de nos sacs de voyage en cuir véritable vont ${priceRange}. Consultez chaque fiche pour connaître le prix du jour et les offres éventuelles. La livraison est gratuite partout au Maroc.`,
          },
          {
            table: {
              caption: 'Prix des sacs ZAYANE',
              head: ['Sac', 'Matière', 'Prix habituel'],
              rows: products.map((p) => [p.model, p.material, formatPrice(p.price)]),
            },
          },
        ],
      },
      {
        heading: 'Comment l’offrir sans se tromper ?',
        blocks: [
          {
            p: 'Le paiement se fait à la livraison. Pour garder la surprise, faites livrer le sac à votre adresse puis offrez-le vous-même : c’est la personne qui reçoit le colis qui le paie.',
          },
          {
            p: `${business.shipping.timeframe} Vous vérifiez le sac devant le livreur avant de payer, et s’il ne vous convient pas, vous le lui rendez sans frais.${returnDays ? ` Vous avez ensuite ${returnDays} jours pour changer d’avis, comme l’explique notre [politique de remboursement](/politique-de-remboursement).` : ''}`,
          },
          {
            p: 'Ajoutez une carte avec un petit mot et, pourquoi pas, l’idée d’un premier voyage à faire ensemble : le sac devient le début de l’histoire.',
          },
        ],
      },
      {
        heading: 'Les sacs cités dans cet article',
        blocks: [{ products: [cognac.slug, vintage.slug, heritage.slug, atlas.slug] }],
      },
    ],
  },
  {
    slug: 'choisir-son-sac-de-voyage',
    title: 'Choisir un sac de voyage en cuir au Maroc : guide d’achat',
    excerpt:
      'Durée du voyage, type de cuir, finitions et budget : les critères pour choisir un sac de voyage en cuir qui vous accompagnera longtemps.',
    image: 'blog-choisir-sac.webp',
    alt: 'Sac de voyage en cuir cognac sur un muret à Marrakech',
    date: '2026-12-10',
    updated: '2026-12-23',
    related: [
      'sac-cabine-cuir-dimensions',
      'idee-cadeau-homme-maroc',
      'entretenir-son-sac-en-cuir',
    ],
    intro:
      'Un sac de voyage en cuir s’achète pour des années. Avant de choisir, posez-vous quatre questions : combien de jours partez-vous, quel cuir vous convient, quelles finitions vous seront utiles et quel style vous ressemble.',
    sections: [
      {
        heading: 'Pour combien de jours partez-vous ?',
        blocks: [
          {
            p: 'Listez ce que vous emportez pour un séjour type, puis choisissez le volume qui le contient sans forcer sur la fermeture. Un sac trop plein s’use plus vite et se porte mal.',
          },
          {
            p: `Pour un week-end ou un court séjour, un sac d’une trentaine de litres suffit souvent. Le ${linkAs(heritage, 'sac de voyage Heritage en cuir et tissage marocain')} et le ${linkAs(atlas, 'sac Atlas en cuir camel et tissu berbère')} offrent ${heritage.size?.capacity ?? 'une capacité à préciser'}. Si vous prenez l’avion, lisez aussi notre article sur les [dimensions des sacs cabine](/journal/sac-cabine-cuir-dimensions).`,
          },
        ],
      },
      {
        heading: 'Cuir de vache ou cuir de chèvre ?',
        blocks: [
          {
            p: `Le cuir de vache est épais et résistant. Il se patine avec le temps et supporte bien les voyages répétés : c’est le cuir du ${link(vintage)}, du ${link(heritage)} et du ${link(atlas)}.`,
          },
          {
            p: `Le cuir de chèvre est plus fin, plus souple et plus léger. C’est le cuir du ${linkAs(cognac, 'sac Cognac')}, pensé pour les voyages d’affaires et les déplacements fréquents.`,
          },
          {
            p: 'Dans tous les cas, choisissez du cuir véritable : il dure plus longtemps que le cuir synthétique et prend du caractère au lieu de se craqueler.',
          },
        ],
      },
      {
        heading: 'Quelles finitions regarder ?',
        blocks: [
          {
            list: [
              'Des poignées solides : ce sont elles qui portent tout le poids.',
              'Une bandoulière réglable et amovible, pour avoir les mains libres en gare ou à l’aéroport.',
              'Une fermeture zippée qui ferme bien tout le sac.',
              'Des poches extérieures pour les papiers et le téléphone, et une doublure intérieure qui protège vos affaires.',
            ],
          },
          {
            p: `Le ${link(vintage)} a des poignées renforcées, une bandoulière amovible et des poches latérales. Le ${link(atlas)} a une fermeture à double curseur et des poches latérales zippées. Le ${link(cognac)} a une poche extérieure zippée et un intérieur doublé avec poche zippée.`,
          },
        ],
      },
      {
        heading: 'Quel sac de voyage en cuir choisir pour un homme ou un week-end ?',
        blocks: [
          {
            p: `Pour le travail, une ligne sobre en cuir uni passe partout : ${link(vintage)} ou ${link(cognac)}. Pour un sac qui raconte le Maroc, le ${link(heritage)} et le ${link(atlas)} associent le cuir à un tissage traditionnel. Vous cherchez un sac à offrir ? Lisez nos [idées de cadeau pour homme](/journal/idee-cadeau-homme-maroc).`,
          },
          {
            table: {
              caption: 'Les sacs ZAYANE en un coup d’œil',
              head: ['Sac', 'Matière', 'Dimensions', 'Idéal pour', 'Prix habituel'],
              rows: products.map((p) => [
                p.model,
                p.material,
                p.size?.dimensions ?? 'À confirmer',
                p.usage,
                formatPrice(p.price),
              ]),
            },
          },
        ],
      },
      {
        heading: 'Quel budget pour un sac de voyage en cuir au Maroc ?',
        blocks: [
          {
            p: `Chez ZAYANE, les prix habituels vont ${priceRange}, avec la livraison gratuite partout au Maroc et le paiement à la livraison. Consultez la fiche du modèle pour le prix actuel. Vous vérifiez le sac devant le livreur avant de payer. Pour le garder beau, suivez nos conseils d’[entretien du cuir](/journal/entretenir-son-sac-en-cuir).`,
          },
        ],
      },
      {
        heading: 'Nos sacs de voyage en cuir',
        blocks: [{ products: products.map((p) => p.slug) }],
      },
    ],
  },
  {
    slug: 'entretenir-son-sac-en-cuir',
    title: 'Comment entretenir son sac en cuir ?',
    excerpt: "Des gestes simples pour préserver l'aspect du cuir dans le temps.",
    image: 'blog-entretien-cuir.webp',
    alt: 'Rouleaux de cuir cognac et noir',
    date: '2026-12-10',
    updated: '2026-12-19',
    related: ['choisir-son-sac-de-voyage', 'sac-cabine-cuir-dimensions'],
    sections: [
      {
        heading: 'Que faire après chaque voyage ?',
        text: 'Videz le sac et passez un chiffon doux et sec sur la surface et les fermetures.',
      },
      {
        heading: 'Que faire si le sac est mouillé ?',
        text: "Tamponnez sans frotter et laissez sécher à l'air libre, loin de toute source de chaleur.",
      },
      {
        heading: 'Comment le ranger ?',
        text: 'Dans un endroit sec et aéré, légèrement rempli pour garder sa forme, à l’abri du soleil direct.',
      },
      {
        heading: 'Ces conseils valent-ils pour tous les sacs ZAYANE ?',
        blocks: [
          {
            p: `Oui. Ils conviennent au cuir de vache du ${link(vintage)}, du ${link(heritage)} et du ${link(atlas)}, comme au cuir de chèvre, plus fin, du ${link(cognac)}. Pour comparer ces cuirs avant d’acheter, lisez notre guide [quel sac de voyage en cuir choisir](/journal/choisir-son-sac-de-voyage).`,
          },
          { products: [vintage.slug, heritage.slug, atlas.slug, cognac.slug] },
        ],
      },
    ],
  },
  {
    slug: 'destinations-week-end-maroc',
    title: 'Les plus belles destinations pour un week-end au Maroc',
    excerpt: 'Océan, montagne ou médina : trois envies, trois idées de départ.',
    image: 'blog-voyage-maroc.webp',
    alt: 'Mosquée Hassan II à Casablanca face à l’océan',
    date: '2026-12-10',
    updated: '2026-12-19',
    related: ['sac-cabine-cuir-dimensions', 'choisir-son-sac-de-voyage'],
    sections: [
      {
        heading: 'Envie d’océan ?',
        text: 'Essaouira : sa médina, ses remparts et son port se découvrent à pied.',
      },
      {
        heading: 'Envie de montagne ?',
        text: 'Chefchaouen, dans le Rif, pour ses ruelles bleues et ses alentours.',
      },
      {
        heading: 'Envie de médina ?',
        text: 'Fès, pour prendre le temps de parcourir Fès el-Bali et ses ateliers.',
      },
      {
        heading: 'Quel sac emporter pour un week-end ?',
        blocks: [
          {
            p: `Pour deux ou trois jours, un sac de voyage souple d’une trentaine de litres suffit et se porte facilement dans les ruelles d’une médina. Le ${linkAs(heritage, 'sac de voyage Heritage')} et le ${linkAs(atlas, 'sac de voyage Atlas')} offrent ${heritage.size?.capacity ?? 'une capacité à préciser'}. Vous partez en avion ? Vérifiez d’abord les [dimensions acceptées en cabine](/journal/sac-cabine-cuir-dimensions).`,
          },
          { products: [heritage.slug, atlas.slug, vintage.slug] },
        ],
      },
    ],
  },
]

/** Texte sans liens ni gras. */
export const plain = (text: string) =>
  text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1')

/** Nombre de mots d’un article, pour les données structurées. */
export const wordCount = (a: Article) =>
  [
    a.intro ?? '',
    ...a.sections.flatMap((s) => [
      s.heading,
      s.text ?? '',
      ...(s.blocks ?? []).flatMap((b) =>
        'p' in b ? [b.p] : 'list' in b ? b.list : 'table' in b ? b.table.rows.flat() : [],
      ),
    ]),
  ]
    .map(plain)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
