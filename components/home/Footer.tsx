import Image from 'next/image'
import Link from 'next/link'
import { products } from '@/lib/catalogue'
import { business, whatsappUrl } from '@/lib/config'
import { navigation, serviceLinks } from '@/lib/navigation'

const columns: [string, [string, string][]][] = [
  ['Navigation', [...navigation, ['/journal', 'Journal']]],
  ['Collections', products.map((p) => [`/collection/${p.slug}`, p.name])],
  ['Service client', serviceLinks],
]

function Links({ links }: { links: [string, string][] }) {
  return (
    <ul className="pb-3">
      {links.map(([href, label]) => (
        <li key={href}>
          <Link
            href={href}
            className="flex min-h-11 items-center text-sm text-white/80 hover:underline"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function Footer() {
  const social = Object.entries(business.social).filter(([, url]) => url)
  return (
    <footer className="bg-ink pt-14 pb-[calc(2rem+env(safe-area-inset-bottom))] text-white">
      <div className="wrap grid gap-8 md:grid-cols-4">
        <div>
          <Image src="/logo.png" width={84} height={56} alt="" />
          <p className="mt-3 font-serif text-2xl tracking-[.15em]">ZAYANE</p>
          <p className="mt-3 text-sm text-white/80">
            Maroquinerie marocaine : quatre sacs de voyage, une identité.
          </p>
          {business.legalName && <p className="mt-2 text-sm">{business.legalName}</p>}
          {business.address && (
            <p className="text-sm">
              {business.address.street}, {business.address.postalCode} {business.address.city},
              Maroc
            </p>
          )}
          {business.contactEmail && (
            <p>
              <a className="text-sm underline" href={`mailto:${business.contactEmail}`}>
                {business.contactEmail}
              </a>
            </p>
          )}
          {business.contactPhone && (
            <p>
              <a
                className="text-sm underline"
                href={`tel:${business.contactPhone.replace(/[^+\d]/g, '')}`}
              >
                {business.contactPhone}
              </a>
            </p>
          )}
          {business.whatsapp && (
            <p>
              <a className="text-sm underline" href={whatsappUrl()}>
                WhatsApp
              </a>
            </p>
          )}
          {social.length > 0 && (
            <ul className="mt-4 flex gap-4">
              {social.map(([name, url]) => (
                <li key={name}>
                  <a
                    href={url!}
                    rel="me noopener"
                    target="_blank"
                    className="flex min-h-11 items-center underline"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="md:hidden">
          {columns.map(([title, links]) => (
            <details key={title} className="border-b border-white/20">
              <summary className="flex min-h-12 cursor-pointer items-center">{title}</summary>
              <Links links={links} />
            </details>
          ))}
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title} className="hidden md:block">
            <p className="mb-2 text-gold">{title}</p>
            <Links links={links} />
          </nav>
        ))}
      </div>
      <p className="wrap mt-8 text-xs text-white/60">
        © {new Date().getFullYear()} ZAYANE · Pays : Maroc · Devise : {business.currency} · Paiement
        : à la livraison
      </p>
    </footer>
  )
}
