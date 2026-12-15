import Link from 'next/link'
import Page from '@/components/ui/Page'
import { business } from '@/lib/config'
import { returnFeeText, returnPath } from '@/lib/merchant'
import { pageMetadata } from '@/lib/seo'

const title = 'Politique de remboursement'
const policy = business.returns

export const metadata = {
  ...pageMetadata(title, 'Modalités de retour et de remboursement ZAYANE.', returnPath),
  robots: { index: Boolean(policy), follow: true },
}

export default function RefundPolicy() {
  return (
    <Page title={title}>
      {policy ? (
        <>
          <h2>Demander un retour</h2>
          <p>
            Délai de retour : {policy.days} jours. {policy.terms} {returnFeeText(policy.fee)}
          </p>
          <p>{policy.method === 'mail' ? 'Retour par expédition.' : 'Retour en magasin.'}</p>
          <h2>Remboursement</h2>
          <p>{policy.refundMethod}</p>
          {policy.refundDays !== undefined && (
            <p>Délai de remboursement : {policy.refundDays} jours.</p>
          )}
        </>
      ) : (
        <p>
          Pour connaître les modalités applicables à votre commande, contactez le service client.
        </p>
      )}
      <p>
        <Link href="/contact">Contacter ZAYANE</Link> ·{' '}
        <Link href="/livraison-retours">Livraison et retours</Link>
      </p>
    </Page>
  )
}
