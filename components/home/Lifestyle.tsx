import Image from 'next/image'
import Section from '../ui/Section'

const scenes = [
  [
    'zayane-voyage-affaires.webp',
    'Voyage d’affaires',
    'Sac ZAYANE en cuir cognac sur un bureau près d’un ordinateur portable',
  ],
  [
    'zayane-week-end.webp',
    'Week-end',
    'Sac ZAYANE en cuir brun sur une terrasse avec vue sur la médina',
  ],
  [
    'zayane-sport.webp',
    'Sport',
    'Sac ZAYANE en cuir camel et tissage multicolore près des haltères dans une salle de sport',
  ],
  [
    'zayane-aeroport.webp',
    'Aéroport',
    'Sac ZAYANE à motifs rouges et passeport devant un avion sur le tarmac',
  ],
]

export default function Lifestyle() {
  return (
    <Section title="Conçu pour vous accompagner." className="bg-sand/50">
      <ul className="grid gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-4">
        {scenes.map(([file, label, alt]) => (
          <li key={file}>
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl">
              <Image
                src={`/images/home/${file}`}
                alt={alt}
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
              />
            </div>
            <h3 className="mt-3 text-2xl">{label}</h3>
          </li>
        ))}
      </ul>
    </Section>
  )
}
