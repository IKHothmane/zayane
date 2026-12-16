import Image from 'next/image'
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react'
import { products } from '@/lib/catalogue'
import { business, whatsappUrl } from '@/lib/config'
import { pageMetadata } from '@/lib/seo'
import ContactMessage from './ContactMessage'
import styles from './contact.module.css'

export const metadata = pageMetadata(
  'Contact',
  'Contacter ZAYANE, marque marocaine de sacs de voyage en cuir, par téléphone ou par e-mail.',
  '/contact',
)

export default function Contact() {
  const { contactEmail, contactPhone, whatsapp, address } = business
  const bag = products.find((p) => p.slug === 'sac-voyage-cuir-heritage')
  return (
    <div className={styles.contact}>
      <div className={styles.hero}>
        <Image
          src="/images/home/contact-cuir-ambre.webp"
          alt=""
          fill
          sizes="100vw"
          priority
          className={styles.background}
        />
        <div className={styles.intro}>
          <div>
            <h1>Contactez-nous</h1>
            <p>
              Une question, un conseil ou une demande spéciale ?<br />
              Notre équipe est à votre écoute.
            </p>
          </div>
          {bag && (
            <Image
              src={`/images/produits/${bag.photo}`}
              alt={bag.model}
              width={1536}
              height={1024}
              sizes="(max-width: 640px) 62vw, 34vw"
              className={styles.bag}
            />
          )}
        </div>
      </div>
      <div className={styles.body}>
        <Image
          src="/images/home/contact-riad.webp"
          alt=""
          fill
          sizes="100vw"
          className={styles.background}
        />
        <div className={styles.content}>
          <address className={styles.details}>
            {business.legalName && <strong>{business.legalName}</strong>}
            {contactPhone && (
              <a href={`tel:${contactPhone.replace(/[^+\d]/g, '')}`}>
                <Phone aria-hidden />
                <span>
                  <strong>Téléphone</strong>
                  {contactPhone}
                </span>
              </a>
            )}
            {contactEmail && (
              <a href={`mailto:${contactEmail}`}>
                <Mail aria-hidden />
                <span>
                  <strong>E-mail</strong>
                  {contactEmail}
                </span>
              </a>
            )}
            {business.social.Instagram && (
              <a href={business.social.Instagram} target="_blank" rel="noopener noreferrer">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span>
                  <strong>Instagram</strong>@zayanecuir
                </span>
              </a>
            )}
            {business.social.Facebook && (
              <a href={business.social.Facebook} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 22v-9h3l.5-3.5H14V7c0-1.1.4-1.7 1.8-1.7H18V2.2C17.3 2.1 16.2 2 15.1 2 12 2 10 3.9 10 7v2.5H7V13h3v9z" />
                </svg>
                <span>
                  <strong>Facebook</strong>ZAYANE
                </span>
              </a>
            )}
            {address && (
              <p>
                <MapPin aria-hidden />
                {address.street}, {address.postalCode} {address.city}, Maroc
              </p>
            )}
            {whatsapp && (
              <a href={whatsappUrl()}>
                <MessageCircle aria-hidden />
                <span>
                  <strong>WhatsApp</strong>Discuter avec ZAYANE
                </span>
              </a>
            )}
            {!contactEmail && !contactPhone && !whatsapp && (
              <p>Les coordonnées du service client sont en cours de confirmation.</p>
            )}
          </address>
          {contactEmail && <ContactMessage recipient={contactEmail} />}
        </div>
      </div>
    </div>
  )
}
