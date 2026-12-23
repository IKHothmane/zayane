import Form from 'next/form'
import ProductCard from '@/components/home/ProductCard'
import Page from '@/components/ui/Page'
import { products } from '@/lib/catalogue'

export const metadata = { title: 'Recherche', robots: { index: false, follow: true } }

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export default async function Search({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const { q } = await searchParams
  const query = typeof q === 'string' ? q.trim().slice(0, 60) : ''
  const results = products.filter((p) =>
    normalize(`${p.name} ${p.color} ${p.description} ${p.usage}`).includes(normalize(query)),
  )
  return (
    <Page title="Recherche" wide>
      <Form action="/recherche" className="mb-10 flex max-w-xl gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Rechercher un produit"
          placeholder="Nom, couleur, usage"
        />
        <button className="btn">Chercher</button>
      </Form>
      <h2 className="sr-only">Résultats</h2>
      <p role="status" data-clarity-mask="true">
        {results.length} produit(s){query && ` pour « ${query} »`}
      </p>
      <div className="mt-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 md:grid-cols-3 md:gap-8">
        {results.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </Page>
  )
}
