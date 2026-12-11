import Link from 'next/link'
import { formatPrice, products } from '@/lib/catalogue'
import { OrderButton } from '../ui/CartButtons'
import Photo from '../ui/Photo'
import QuickView from '../ui/QuickView'
import CollectionLamp, { CollectionLighting } from './CollectionLamp'
import styles from './home.module.css'

export default function FeaturedCollection() {
  return (
    <section id="collection" className={styles.collection} aria-labelledby="collection-title">
      <div className={styles.collectionInner}>
        <CollectionLighting
          heading={
            <header className={styles.collectionHeading}>
              <h2 id="collection-title">Trois styles. Une signature.</h2>
              <div>Des sacs de voyage en cuir, pensés pour vos déplacements.</div>
            </header>
          }
        >
          <div className={styles.collectionGrid}>
            {products.map((product) => {
              const href = `/collection/${product.slug}`
              return (
                <article
                  key={product.slug}
                  className={styles.collectionCard}
                  data-model={product.slug}
                >
                  <CollectionLamp>
                    <div className={styles.cardVisual}>
                      <Link
                        href={href}
                        className={styles.photoLink}
                        aria-label={`Voir le ${product.model}`}
                      >
                        <Photo
                          file={product.photo}
                          alt={`${product.name}, coloris ${product.color.toLowerCase()}`}
                          ratio="aspect-[4/3]"
                          fit="contain"
                          className={styles.cardPhoto}
                          sizes="(min-width: 1400px) 430px, (min-width: 900px) 30vw, (min-width: 660px) 46vw, 92vw"
                        />
                      </Link>
                    </div>
                  </CollectionLamp>
                  <div className={styles.cardBody}>
                    <div className={styles.cardInfo}>
                      <div>
                        <h3>
                          <Link href={href}>{product.model}</Link>
                        </h3>
                        <p>{product.name}</p>
                      </div>
                      <strong>{formatPrice(product.price)}</strong>
                    </div>
                    <div className={styles.cardActions}>
                      <OrderButton slug={product.slug} className={styles.cartButton} />
                      <QuickView product={product} />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </CollectionLighting>
      </div>
    </section>
  )
}
