import Link from 'next/link'
import { products } from '@/lib/catalogue'
import PromoPrice from '@/components/ui/PromoPrice'
import Section from '../ui/Section'

// Conseil de choix propre à ce tableau : une phrase par modèle, qui le distingue des autres.
const advice: Record<string, string> = {
  'sac-voyage-cuir-vintage':
    'Pour les déplacements professionnels et les week-ends : un cuir de vache vintage, sobre et élégant.',
  'sac-voyage-cuir-heritage':
    'Pour les courts séjours et les escapades : le tissage marocain rouge donne du caractère au cuir.',
  'sac-voyage-cuir-atlas':
    'Pour les vacances et les week-ends : un style coloré, aux motifs amazighs, qui ne passe pas inaperçu.',
  'sac-voyage-cuir-cognac':
    'Pour les voyages d’affaires et le quotidien : un cuir de chèvre cognac, souple et léger.',
}

export default function BrandBenefits() {
  return (
    <Section
      title="Quel sac choisir ?"
      intro="Quatre sacs de voyage en cuir, tous livrés gratuitement au Maroc avec paiement à la livraison. Choisissez selon l’usage."
    >
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-ink/30">
            <th scope="col" className="py-3 pr-2">
              Modèle
            </th>
            <th scope="col" className="py-3 pr-2">
              Pour quel usage
            </th>
            <th scope="col" className="py-3">
              Prix
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.slug} className="border-b border-ink/10">
              <th scope="row" className="pr-2">
                <Link
                  href={`/collection/${p.slug}`}
                  className="flex min-h-11 items-center pt-2 underline"
                >
                  {p.model}
                </Link>
                <span className="block pb-2 text-xs font-normal opacity-70">{p.name}</span>
              </th>
              <td className="py-2 pr-2">{advice[p.slug] ?? p.usage}</td>
              <td className="whitespace-nowrap">
                <PromoPrice price={p.price} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  )
}
