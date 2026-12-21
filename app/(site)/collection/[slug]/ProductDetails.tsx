import Link from 'next/link'
import { Truck, PackageCheck } from 'lucide-react'
import type { Product } from '@/lib/catalogue'
import PromoPrice from '@/components/ui/PromoPrice'
import { business, whatsappUrl } from '@/lib/config'
import { delivery, payment, returns } from '@/lib/faq'
import { availabilityLabel, conditionLabel, returnPath } from '@/lib/merchant'
import ProductPurchase from './ProductPurchase'
import styles from './product.module.css'

export function ProductSummary({ product }: { product: Product }) {
  const commerce = business.commerce[product.slug]
  return (
    <div className={styles.summary}>
      <p className={styles.eyebrow}>Collection voyage · ZAYANE</p>
      <h1>
        {product.model}
        <span className={styles.productSubtitle}>{product.seoTitle}</span>
      </h1>
      <p className={`${styles.price} flex flex-wrap items-center gap-x-3 gap-y-1`}>
        <PromoPrice price={product.price} badge />
        <small className="whitespace-nowrap">Livraison gratuite</small>
      </p>
      <p>{product.description}</p>
      {commerce && (
        <p>
          {availabilityLabel(commerce.availability)} · {conditionLabel(commerce.condition)}
        </p>
      )}
      <div className="grid gap-2 text-sm">
        <p className="flex items-start gap-2">
          <Truck size={19} className="mt-0.5 shrink-0" aria-hidden />
          {business.shipping.timeframe}
        </p>
        <Link
          href={returnPath}
          className="flex items-start gap-2 underline-offset-4 hover:underline"
        >
          <PackageCheck size={19} className="mt-0.5 shrink-0" aria-hidden />
          Vérifiez le sac avant de payer. Refus sans frais auprès du livreur.
        </Link>
      </div>
      <ProductPurchase slug={product.slug} price={product.price} />
    </div>
  )
}

export default function ProductDetails({ product }: { product: Product }) {
  const whatsapp = whatsappUrl()
  return (
    <section className={styles.reveal} aria-labelledby="product-details">
      <h2 id="product-details">À propos du {product.model}</h2>
      <p>{product.detail}</p>
      {whatsapp && (
        <a
          href={`${whatsapp}?text=${encodeURIComponent(`Bonjour ZAYANE, pourriez-vous m’envoyer une photo du sac ${product.model} en lumière naturelle, sans mise en scène ?`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block py-3 underline underline-offset-4"
        >
          Demander une photo du sac sur WhatsApp
        </a>
      )}
      <div className={styles.accordions}>
        <details open>
          <summary>Caractéristiques techniques</summary>
          <dl>
            {product.size && (
              <>
                <div>
                  <dt>Dimensions</dt>
                  <dd>{product.size.dimensions}</dd>
                </div>
                <div>
                  <dt>Capacité</dt>
                  <dd>{product.size.capacity}</dd>
                </div>
                <div>
                  <dt>En cabine</dt>
                  <dd>
                    <Link href="/journal/sac-cabine-cuir-dimensions">
                      Comparer avec les règles des compagnies aériennes
                    </Link>
                  </dd>
                </div>
              </>
            )}
            <div>
              <dt>Matière</dt>
              <dd>{product.material}</dd>
            </div>
            <div>
              <dt>Coloris</dt>
              <dd>{product.color}</dd>
            </div>
            <div>
              <dt>Usage</dt>
              <dd>{product.usage}</dd>
            </div>
          </dl>
        </details>
        <details>
          <summary>Entretien du cuir</summary>
          <p>
            Dépoussiérez le sac avec un chiffon doux et sec. Évitez l’eau et une exposition
            prolongée au soleil. Si le cuir prend l’humidité, laissez-le sécher à l’air libre, loin
            d’une source de chaleur.
          </p>
          <Link href="/journal/entretenir-son-sac-en-cuir">
            Lire nos conseils pour entretenir un sac en cuir
          </Link>
        </details>
        <details>
          <summary>Livraison et retours</summary>
          <p>
            {delivery.a} {payment.a}
          </p>
          {returns ? (
            <p>{returns.a}</p>
          ) : (
            <p>
              Pour connaître les modalités de retour, <Link href="/contact">contactez ZAYANE</Link>.
            </p>
          )}
          <Link href="/livraison-retours">Consulter les informations de livraison</Link>
          {' · '}
          <Link href={returnPath}>Politique de remboursement</Link>
        </details>
      </div>
      <h2 className={styles.faqTitle}>Questions sur le {product.model}</h2>
      <div className={styles.accordions}>
        <details>
          <summary>{product.question.title}</summary>
          <p>{product.question.answer}</p>
        </details>
        <details>
          <summary>Combien coûte le {product.model} ?</summary>
          <p>
            Le {product.model} coûte <PromoPrice price={product.price} text />, livraison gratuite
            au Maroc.
          </p>
        </details>
      </div>
    </section>
  )
}
