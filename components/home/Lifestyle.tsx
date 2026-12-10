import { image } from '@/lib/images'
import Photo from '../ui/Photo'
import Section from '../ui/Section'

const scenes = [
  [
    'lifestyle-business.webp',
    'Voyage d’affaires',
    'Sac de voyage en cuir cognac et valise devant les baies d’un aéroport',
  ],
  [
    'lifestyle-weekend.webp',
    'Week-end',
    'Sac week-end en cuir cognac sur une terrasse marocaine avec un verre de thé',
  ],
  [
    'lifestyle-voyage.webp',
    'Aéroport',
    'Sac en cuir cognac et valise dans un terminal, avec un avion derrière la baie vitrée',
  ],
  [
    'lifestyle-roadtrip.webp',
    'Road trip au Maroc',
    'Sac de voyage en cuir pour un road trip au Maroc',
  ],
]

export default function Lifestyle() {
  // Une scène n'apparaît que lorsque sa photo existe.
  const visible = scenes.filter(([file]) => image(file))
  return (
    <Section title="Conçu pour vous accompagner." className="bg-sand/50">
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map(([file, label, alt]) => (
          <li key={file}>
            <Photo
              file={file}
              alt={alt}
              ratio="aspect-[2/1] md:aspect-[3/2]"
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            />
            <h3 className="mt-3 text-2xl">{label}</h3>
          </li>
        ))}
      </ul>
    </Section>
  )
}
