import Page from '@/components/ui/Page'
import { business, whatsappUrl } from '@/lib/config'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(
  'Contact',
  'Contacter ZAYANE, marque marocaine de sacs de voyage en cuir, par téléphone ou par e-mail.',
  '/contact',
)

export default function Contact() {
  const { contactEmail, contactPhone, whatsapp } = business
  return (
    <Page title="Contact">
      {business.legalName && <p>{business.legalName}</p>}
      {business.address && (
        <p>
          {business.address.street}, {business.address.postalCode} {business.address.city}, Maroc
        </p>
      )}
      {contactEmail && (
        <p>
          Email :{' '}
          <a className="underline" href={`mailto:${contactEmail}`}>
            {contactEmail}
          </a>
        </p>
      )}
      {contactPhone && (
        <p>
          Téléphone :{' '}
          <a className="underline" href={`tel:${contactPhone.replace(/[^+\d]/g, '')}`}>
            {contactPhone}
          </a>
        </p>
      )}
      {whatsapp && (
        <p>
          <a className="underline" href={whatsappUrl()}>
            WhatsApp
          </a>
        </p>
      )}
      {!contactEmail && !contactPhone && !whatsapp && (
        <p>Les coordonnées du service client sont en cours de confirmation.</p>
      )}
    </Page>
  )
}
