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
      <h2>Commandes non terminées</h2>
      <p>
        Si vous saisissez votre téléphone dans le formulaire de commande sans envoyer la demande,
        ZAYANE enregistre ce numéro, la date et les sacs choisis, pour vous appeler une fois
        uniquement au sujet de cette commande. Ces informations ne servent à rien d’autre et sont
        supprimées après 30 jours. Vous pouvez demander leur suppression à tout moment (voir plus
        bas).
      </p>
      <h2>Avis client Google</h2>
      <p>
        Si vous donnez votre e-mail (facultatif) dans le formulaire de commande, Google vous
        propose, après l’envoi, de recevoir un court questionnaire sur votre achat après la
        livraison. Vous acceptez ou refusez dans la fenêtre de Google. Votre e-mail est alors
        transmis à Google avec le numéro de commande et la date de livraison estimée, selon les{' '}
        <a href="https://policies.google.com/privacy">règles de confidentialité de Google</a>.
        ZAYANE ne l’enregistre pas avec la commande.
      </p>
      <h2>Statistiques de visite sans cookie</h2>
      <p>
        ZAYANE compte les pages vues avec Cloudflare Web Analytics, qui ne dépose aucun cookie et
        n’utilise aucun identifiant pour vous suivre d’un site à l’autre.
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
            Si vous l’acceptez dans la bannière, ZAYANE utilise Google Analytics et le pixel Meta
            (Facebook, Instagram) pour mesurer la fréquentation du site et les commandes (pages
            vues, produits consultés, demandes de commande). Sans votre accord, aucun cookie de
            mesure n’est déposé. Pour changer d’avis, videz les données du site dans votre
            navigateur.
          </p>
          <p>
            Avec votre accord seulement, quand vous envoyez une demande de commande, ZAYANE transmet
            aussi à Meta, depuis son serveur (API Conversions), le montant, les articles, le numéro
            de commande et votre téléphone et votre nom sous forme chiffrée (hachage SHA-256, non
            lisible), pour mesurer l’efficacité de ses publicités sur Facebook et Instagram.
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
            <a href="https://privacy.microsoft.com/privacystatement">
              déclaration de confidentialité
            </a>
            .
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
