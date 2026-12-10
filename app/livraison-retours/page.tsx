import Page from '@/components/ui/Page'
import { delivery, payment, returns } from '@/lib/faq'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(
  'Livraison et retours',
  'Livraison au Maroc, paiement à la livraison et retours ZAYANE.',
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
    </Page>
  )
}
