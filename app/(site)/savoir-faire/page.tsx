import { Details } from '@/components/home/Craftsmanship'
import Page from '@/components/ui/Page'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(
  'Savoir-faire',
  'Cuir, coutures, fermetures, poignées et compartiments des sacs ZAYANE.',
  '/savoir-faire',
)

export default function Savoir() {
  return (
    <Page title="Notre savoir-faire" wide>
      <Details heading="h2" />
    </Page>
  )
}
