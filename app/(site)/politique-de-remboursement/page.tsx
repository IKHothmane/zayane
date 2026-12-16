import Link from 'next/link'
import Page from '@/components/ui/Page'
import { business } from '@/lib/config'
import { returnFeeText, returnPath } from '@/lib/merchant'
import { pageMetadata } from '@/lib/seo'

const title = 'Politique de remboursement'
const policy = business.returns

export const metadata = pageMetadata(
  title,
  'Vérification du sac avant paiement, refus gratuit à la livraison et rétractation après réception au Maroc.',
  returnPath,
)

export default function RefundPolicy() {
  return (
    <Page title={title}>
      <h2>À la livraison au Maroc</h2>
      <p>
        {policy.terms} Vous ne réglez rien en cas de refus. Aucun remboursement n’est alors
        nécessaire.
      </p>
      <h2>Après réception du sac</h2>
      <p>
        Pour un achat à distance, vous disposez en principe de {policy.days} jours à compter de la
        réception pour exercer votre droit de rétractation. Ce délai passe à 30 jours si les
        informations obligatoires n’ont pas été confirmées par écrit.
      </p>
      <p>
        Pour nous signaler votre décision, écrivez à{' '}
        <a className="underline" href={`mailto:${business.contactEmail}`}>
          {business.contactEmail}
        </a>{' '}
        en indiquant si possible votre numéro de commande et le modèle concerné. Conservez une copie
        de votre demande.
      </p>
      <p>
        Avant de renvoyer le sac, demandez-nous l’adresse de retour et les modalités d’expédition.{' '}
        {returnFeeText(policy.fee)}
      </p>
      {policy.method && (
        <p>{policy.method === 'mail' ? 'Retour par expédition.' : 'Retour en magasin.'}</p>
      )}
      <h2>Remboursement après paiement</h2>
      <p>
        {policy.refundMethod} Le remboursement intervient au plus tard {policy.refundDays} jours
        après l’exercice de ce droit.
      </p>
      <p>
        <a
          className="underline"
          href="https://mcinet.gov.ma/sites/default/files/Guide%20du%20consommateur%20-%20FR.pdf#page=11"
        >
          Guide du consommateur du ministère de l’Industrie et du Commerce (PDF)
        </a>
      </p>
      <p>
        <Link href="/contact">Contacter ZAYANE</Link> ·{' '}
        <Link href="/livraison-retours">Livraison et retours</Link>
      </p>
    </Page>
  )
}
