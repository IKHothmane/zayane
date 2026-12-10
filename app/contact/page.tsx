import Page from '@/components/ui/Page'
import { business } from '@/lib/config'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata('Contact', 'Contacter le service client ZAYANE.', '/contact')

export default function Contact() {
  const { contactEmail, contactPhone, whatsapp } = business
  return (
    <Page title="Contact">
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
          <a className="underline" href={`tel:${contactPhone}`}>
            {contactPhone}
          </a>
        </p>
      )}
      {whatsapp && (
        <p>
          <a className="underline" href={`https://wa.me/${whatsapp}`}>
            WhatsApp
          </a>
        </p>
      )}
      {!contactEmail && !contactPhone && !whatsapp && (
        <p>Nos coordonnées seront publiées très prochainement.</p>
      )}
    </Page>
  )
}
