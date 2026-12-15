import Link from 'next/link'
import Page from '@/components/ui/Page'

export const metadata = { title: 'Compte client', robots: { index: false } }

export default function Account() {
  return (
    <Page title="Compte client">
      <p>L’espace client n’est pas encore disponible. Vous pouvez commander sans compte.</p>
      <Link href="/#collection" className="btn mt-8">
        Voir la collection
      </Link>
    </Page>
  )
}
