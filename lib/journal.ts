export type Article = {
  slug: string
  title: string
  excerpt: string
  image: string
  alt: string
  date: string
  sections: { heading: string; text: string }[]
}

export const articles: Article[] = [
  {
    slug: 'choisir-son-sac-de-voyage',
    title: 'Comment choisir son sac de voyage ?',
    excerpt: 'Durée du séjour, usage et organisation : les trois critères à regarder.',
    image: 'blog-choisir-sac.webp',
    alt: 'Sac de voyage en cuir cognac sur un muret à Marrakech',
    date: '2026-12-10',
    sections: [
      {
        heading: 'Pour combien de jours partez-vous ?',
        text: 'Listez ce que vous emportez réellement pour un séjour type, puis choisissez le volume qui le contient sans forcer sur les fermetures.',
      },
      {
        heading: 'Quel usage au quotidien ?',
        text: 'Pour un déplacement professionnel, privilégiez une ligne sobre. Pour combiner sport et voyage, un compartiment chaussures séparé protège vos vêtements.',
      },
      {
        heading: 'Le sac est-il accepté en cabine ?',
        text: "Les dimensions et poids autorisés changent d'une compagnie aérienne à l'autre. Vérifiez les règles de la vôtre avant de partir.",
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
    ],
  },
  {
    slug: 'destinations-week-end-maroc',
    title: 'Les plus belles destinations pour un week-end au Maroc',
    excerpt: 'Océan, montagne ou médina : trois envies, trois idées de départ.',
    image: 'blog-voyage-maroc.webp',
    alt: 'Mosquée Hassan II à Casablanca face à l’océan',
    date: '2026-12-10',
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
    ],
  },
]
