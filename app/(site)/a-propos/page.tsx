import Page from '@/components/ui/Page'
import Photo from '@/components/ui/Photo'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(
  'Notre histoire',
  'L’histoire de ZAYANE, marque marocaine de maroquinerie et de sacs de voyage en cuir véritable.',
  '/a-propos',
)

export default function About() {
  return (
    <Page title="Notre histoire">
      <Photo
        file="notre-histoire.webp"
        alt="Patio marocain à arcades avec fontaine et zellige"
        ratio="aspect-[2/1]"
      />
      <p>
        ZAYANE est une marque de maroquinerie destinée au marché marocain, avec quatre modèles de
        sacs de voyage : en cuir brun vintage, en cuir marron à panneau marocain rouge, en cuir brun
        et en cuir de vache avec tissage amazigh.
      </p>
      <p>
        Notre ambition : associer une esthétique intemporelle, inspirée des motifs géométriques
        marocains, à des usages pratiques.
      </p>
    </Page>
  )
}
