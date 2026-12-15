import { FaqList } from '@/components/home/FAQ'
import JsonLd from '@/components/JsonLd'
import Page from '@/components/ui/Page'
import { faq } from '@/lib/faq'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(
  'Questions fréquentes',
  'Prix des sacs de voyage en cuir, commande, livraison gratuite au Maroc, paiement, entretien et retours chez ZAYANE.',
  '/faq',
)

export default function FaqPage() {
  return (
    <Page title="Questions fréquentes">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }}
      />

      <FaqList heading="h2" />
    </Page>
  )
}
