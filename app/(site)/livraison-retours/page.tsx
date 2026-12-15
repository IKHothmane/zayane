import Page from '@/components/ui/Page'
import Link from 'next/link'
import { delivery, payment, returns } from '@/lib/faq'
import { pageMetadata } from '@/lib/seo'
import { returnPath } from '@/lib/merchant'

export const metadata = pageMetadata(
  'Livraison et retours',
  'Livraison gratuite partout au Maroc (Casablanca, Rabat, Marrakech, Tanger, Fès, Agadir…), paiement à la livraison et retours ZAYANE.',
  '/livraison-retours',
)

export default function Delivery() {
  return (
    <Page title="Livraison et retours">
      {[delivery, payment, returns]
        .filter((f) => f !== null)
        .map((f) => (
          <section key={f.q}>
            <h2>{f.q}</h2>
            <p>{f.a}</p>
          </section>
        ))}
      <p>
        <Link href={returnPath}>Politique de remboursement</Link> ·{' '}
        <Link href="/contact">Contacter ZAYANE</Link>
      </p>
    </Page>
  )
}
