import Link from 'next/link'
import { formatPrice, type Product } from '@/lib/catalogue'
import { delivery, payment, returns } from '@/lib/faq'
import ProductPurchase from './ProductPurchase'
import styles from './product.module.css'

export function ProductSummary({ product }: { product: Product }) {
  return (
    <div className={styles.summary}>
      <p className={styles.eyebrow}>Collection voyage · ZAYANE</p>
      <h1>{product.model}</h1>
      <p>{product.name}</p>
      <p className={styles.price}>{formatPrice(product.price)} <small>MAD</small></p>
      <p>{product.description}</p>
      <ProductPurchase slug={product.slug} name={product.model} price={product.price} />
    </div>
  )
}

export default function ProductDetails({ product }: { product: Product }) {
  return (
    <section className={styles.reveal} aria-labelledby="product-details">
      <h2 id="product-details">À propos du {product.model}</h2>
      <p>{product.detail}</p>
      <div className={styles.accordions}>
        <details open>
          <summary>Caractéristiques techniques</summary>
          <dl>
            <div><dt>Matière</dt><dd>Cuir</dd></div>
            <div><dt>Coloris</dt><dd>{product.color}</dd></div>
            <div><dt>Usage</dt><dd>{product.usage}</dd></div>
          </dl>
        </details>
        <details>
          <summary>Entretien du cuir</summary>
          <p>Dépoussiérez le sac avec un chiffon doux et sec. Évitez l’eau et une exposition prolongée au soleil. Si le cuir prend l’humidité, laissez-le sécher à l’air libre, loin d’une source de chaleur.</p>
        </details>
        <details>
          <summary>Livraison et retours</summary>
          <p>{delivery.a} {payment.a}</p>
          {returns ? <p>{returns.a}</p> : <p>Pour connaître les modalités de retour, <Link href="/contact">contactez ZAYANE</Link>.</p>}
          <Link href="/livraison-retours">Consulter les informations de livraison</Link>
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
          <p>Le {product.model} coûte {formatPrice(product.price)} (MAD). Les frais de livraison sont confirmés avant validation.</p>
        </details>
      </div>
    </section>
  )
}
