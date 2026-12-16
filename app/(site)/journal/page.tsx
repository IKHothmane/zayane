import ArticleList from '@/components/ui/ArticleList'
import Page from '@/components/ui/Page'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(
  'Journal et conseils',
  'Conseils pour choisir, offrir et entretenir un sac de voyage en cuir, dimensions des bagages cabine et idées de week-end au Maroc.',
  '/journal',
)

export default function Journal() {
  return (
    <Page title="Journal et conseils" wide>
      <ArticleList heading="h2" />
    </Page>
  )
}
