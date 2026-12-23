import Link from 'next/link'
import Page from '@/components/ui/Page'
import { business } from '@/lib/config'
import { clarityId } from '@/lib/ga'
import { pageMetadata } from '@/lib/seo'

const title = 'Politique de confidentialité'
export const metadata = {
  ...pageMetadata(
    title,
    'Données utilisées pour les commandes, la newsletter et le panier.',
    '/confidentialite',
  ),
  robots: { index: false, follow: true },
}

export default function Privacy() {
  return (
    <Page title={title}>
      {business.legalName && <p>Éditeur : {business.legalName}</p>}
      <h2>Demandes de commande</h2>
      <p>
        Pour traiter votre demande et vous recontacter, ZAYANE enregistre votre nom, votre
        téléphone, votre ville, votre adresse et les articles demandés.
      </p>
      <h2>Newsletter</h2>
      <p>
        Si vous vous inscrivez et donnez votre accord, votre adresse email et la date de votre
        consentement sont enregistrées.
      </p>
      <h2>Panier</h2>
      <p>
        Le panier est enregistré localement dans votre navigateur pour rester accessibles pendant
        votre navigation.
      </p>
      {process.env.NEXT_PUBLIC_GA_ID && (
        <>
          <h2>Mesure d’audience</h2>
          <p>
            Si vous l’acceptez dans la bannière, ZAYANE utilise Google Analytics et le pixel Meta (Facebook, Instagram) pour mesurer la
            fréquentation du site et les commandes (pages vues, produits consultés, demandes de
            commande, sans votre nom ni votre téléphone). Sans votre accord, aucun cookie de mesure
            n’est déposé. Pour changer d’avis, videz les données du site dans votre navigateur.
          </p>
        </>
      )}
      {clarityId && (
        <>
          <h2>Enregistrement de la navigation</h2>
          <p>
            Si vous l’acceptez dans la bannière, ZAYANE utilise Microsoft Clarity pour voir comment
            le site est utilisé : clics, défilement, cartes de chaleur et enregistrements de la
            navigation. Ce que vous saisissez dans les champs est masqué. Ces données sont traitées
            par Microsoft, selon sa{' '}
            <a href="https://privacy.microsoft.com/privacystatement">déclaration de confidentialité</a>.
          </p>
        </>
      )}
      <h2>Demandes relatives aux données</h2>
      <p>
        <Link href="/contact">Contacter ZAYANE</Link> pour une demande relative à vos données ou à
        la newsletter.
      </p>
    </Page>
  )
}
