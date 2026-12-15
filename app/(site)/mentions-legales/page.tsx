import Link from 'next/link'
import Page from '@/components/ui/Page'
import { business } from '@/lib/config'
import { brand, pageMetadata } from '@/lib/seo'

const title = 'Mentions légales'
export const metadata = {
  ...pageMetadata(title, 'Informations sur l’éditeur du site ZAYANE.', '/mentions-legales'),
  robots: {
    index: Boolean(business.legalName && business.address && business.legalIdentifiers),
    follow: true,
  },
}

export default function Legal() {
  return (
    <Page title={title}>
      <h2>Éditeur du site</h2>
      <p>
        {brand}
        {business.legalName
          ? ` est exploité par ${business.legalName}.`
          : ' est une marque de maroquinerie au Maroc.'}
      </p>
      {business.address && (
        <p>
          {business.address.street}, {business.address.postalCode} {business.address.city}, Maroc
        </p>
      )}
      {business.legalIdentifiers && <p>{business.legalIdentifiers}</p>}
      <p>
        <Link href="/contact">Coordonnées de contact</Link> ·{' '}
        <Link href="/confidentialite">Politique de confidentialité</Link>
      </p>
    </Page>
  )
}
