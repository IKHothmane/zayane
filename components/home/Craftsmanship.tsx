import Photo from '../ui/Photo'
import Section from '../ui/Section'

const details = [
  [
    'texture-cuir.webp',
    'Texture du cuir',
    'Grain et teinte.',
    'Gros plan sur le grain d’un cuir cognac',
  ],
  [
    'couture-cuir.webp',
    'Coutures',
    'Aux angles et aux jonctions.',
    'Couture à la main d’une pièce de cuir cognac',
  ],
  [
    'fermeture-cuir.webp',
    'Fermetures',
    'Glissières et tirettes.',
    'Fermeture à glissière dorée sur du cuir cognac',
  ],
  [
    'artisan-cuir.webp',
    'Poignées',
    'Prise en main et attaches.',
    'Mains d’artisan découpant une pièce de cuir',
  ],
  [
    'interieur-sac.webp',
    'Compartiments',
    'Poches et rangement intérieur.',
    'Intérieur d’un sac en cuir avec poche zippée',
  ],
  [
    'packaging.webp',
    'Finitions',
    'Bords, métal et emballage.',
    'Sac en cuir cognac dans un coffret noir à ruban doré',
  ],
]

export function Details({ heading: Heading = 'h3' }: { heading?: 'h2' | 'h3' }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-8">
      {details.map(([file, title, text, alt]) => (
        <li key={title}>
          <Photo file={file} alt={alt} ratio="aspect-video" sizes="(min-width: 768px) 33vw, 50vw" />
          <Heading className="mt-3 text-2xl">{title}</Heading>
          <p className="mt-1 text-sm">{text}</p>
        </li>
      ))}
    </ul>
  )
}

export default function Craftsmanship() {
  return (
    <Section title="Notre savoir-faire">
      <Details />
    </Section>
  )
}
