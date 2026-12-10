import Link from 'next/link'
import { formatPrice, products } from '@/lib/catalogue'
import Section from '../ui/Section'

export default function BrandBenefits() {
  return (
    <Section title="Quel sac choisir ?">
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
                  className="flex min-h-11 items-center underline"
                >
                  {p.name}
                </Link>
              </th>
              <td className="pr-2">{p.usage}</td>
              <td className="whitespace-nowrap">{formatPrice(p.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  )
}
