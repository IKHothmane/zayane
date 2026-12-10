import Favorites from '@/components/ui/Favorites'
import Page from '@/components/ui/Page'

export const metadata = { title: 'Favoris', robots: { index: false } }

export default function FavoritesPage() {
  return (
    <Page title="Favoris">
      <Favorites />
    </Page>
  )
}
