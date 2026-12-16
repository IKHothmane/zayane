import { products } from '@/lib/catalogue'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Banknote, Layers, Feather, Truck } from 'lucide-react'
import styles from './BrandStory.module.css'

const cognac = products.find((p) => p.slug === 'sac-voyage-cuir-cognac')!
const benefits = [
  { icon: Layers, label: 'Cuir véritable' },
  { icon: Feather, label: 'Souple et léger' },
  { icon: Truck, label: 'Livraison offerte au Maroc' },
  { icon: Banknote, label: 'Paiement à la livraison' },
]

export default function BrandStory() {
  return (
    <section className={styles.story} aria-labelledby="brand-story">
      <div className={styles.scene}>
        <Image
          src="/images/home/riad-lanterne-doree.webp"
          alt=""
          fill
          loading="lazy"
          quality={60}
          sizes="(min-width: 960px) 55vw, 100vw"
          className={styles.riad}
        />
        <Image
          src={`/images/produits/${cognac.photo}`}
          alt="Sac de voyage ZAYANE Cognac en cuir de chèvre dans un riad marocain"
          width={1672}
          height={941}
          loading="lazy"
          sizes="(min-width: 960px) 40vw, 72vw"
          className={styles.bag}
        />
      </div>
      <div className={styles.copy}>
        <p className={styles.kicker}>La maison ZAYANE</p>
        <h2 id="brand-story">
          L’art du voyage <em>à la marocaine</em>
        </h2>
        <h3 className="mb-2 text-2xl">
          <Link href={`/collection/${cognac.slug}`} className="hover:underline">
            {cognac.model}
          </Link>
        </h3>
        <p>
          Le cuir de chèvre souple donne au sac sa teinte cognac et sa légèreté. Sa poche extérieure
          zippée garde vos essentiels à portée de main.
        </p>
        <ul>
          {benefits.map(({ icon: Icon, label }) => (
            <li key={label}>
              <Icon aria-hidden="true" strokeWidth={1.4} />
              {label}
            </li>
          ))}
        </ul>
        <Link href="/a-propos" className={styles.link}>
          Découvrir notre histoire <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
