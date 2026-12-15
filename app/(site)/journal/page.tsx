import ArticleList from '@/components/ui/ArticleList'
import Page from '@/components/ui/Page'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(
  'Journal et conseils',
  'Guides pour choisir et entretenir un sac de voyage, et idées de week-end au Maroc.',
  '/journal',
)

export default function Journal() {
  return (
    <Page title="Journal et conseils" wide>
      <ArticleList heading="h2" />
    </Page>
  )
}
