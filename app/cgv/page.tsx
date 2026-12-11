import Link from 'next/link'
import Page from '@/components/ui/Page'
import { business } from '@/lib/config'
import { delivery, payment, returns } from '@/lib/faq'
import { returnPath } from '@/lib/merchant'
import { pageMetadata } from '@/lib/seo'

const title = 'Conditions générales de vente'
export const metadata = {
  ...pageMetadata(title, 'Commande, prix, livraison et retours chez ZAYANE.', '/cgv'),
  robots: {
    index: Boolean(business.legalName && business.address && business.returns),
    follow: true,
  },
}

export default function SalesTerms() {
  return (
    <Page title={title}>
      {business.legalName && <p>Vendeur : {business.legalName}</p>}
      <h2>Commande</h2>
      <p>
        Le panier permet d’envoyer une demande de commande. ZAYANE confirme la disponibilité et les
        frais avant validation.
      </p>
      <h2>Prix et paiement</h2>
      <p>
        Les prix des articles sont affichés en dirhams marocains ({business.currency}). {payment.a}
      </p>
      <h2>Livraison</h2>
      <p>
        {delivery.a} <Link href="/livraison-retours">Consulter les informations de livraison</Link>.
      </p>
      <h2>Retours et réclamations</h2>
      {returns && <p>{returns.a}</p>}
      <p>
        <Link href={returnPath}>Politique de remboursement</Link> ·{' '}
        <Link href="/contact">Contacter ZAYANE</Link>
      </p>
    </Page>
  )
}
