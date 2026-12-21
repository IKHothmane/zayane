import FloatingOrder from './FloatingOrder'
import ReviewForm from '@/components/home/ReviewForm'
import Reviews from '@/components/home/Reviews'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import { formatPrice, products, type Product } from '@/lib/catalogue'
import PromoPrice from '@/components/ui/PromoPrice'
import { discounted, isPromoActive, promo } from '@/lib/promo'
import { business } from '@/lib/config'
import { photoPath, productOffer, productPath } from '@/lib/merchant'
import { breadcrumb, pageMetadata, site } from '@/lib/seo'
import { articles } from '@/lib/journal'
import ProductDetails, { ProductSummary } from './ProductDetails'
import ProductGallery from './ProductGallery'
import TrackViewItem from '@/components/analytics/TrackViewItem'
import styles from './product.module.css'

type Props = { params: Promise<{ slug: string }> }

const mainAlt = (product: Product) =>
  `${product.model}, ${product.seoTitle.toLowerCase()}, vue de face`

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = products.find((item) => item.slug === slug)
  if (!product) return { title: 'Produit introuvable', robots: { index: false } }

  const title = product.seoTitle
  // Texte figé au build : redéployer après la fin de l’offre pour retirer la mention de l’offre.
  const price = isPromoActive()
    ? `${formatPrice(discounted(product.price))} au lieu de ${formatPrice(product.price)} ${promo.until}`
    : formatPrice(product.price)
  const description = `${product.seoDescription} ${price}, livraison gratuite au Maroc.`
  const metadata = pageMetadata(title, description, productPath(slug))
  const photo = photoPath(product.photo)
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [{ url: photo, alt: mainAlt(product) }] },
    twitter: { card: 'summary_large_image', title, description, images: [photo] },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const product = products.find((item) => item.slug === slug)
  if (!product) notFound()
  const path = productPath(slug)
  const url = site + path
  // Articles du journal qui citent ce sac (liens internes utiles au référencement).
  const guides = articles.filter((a) =>
    a.sections.some((s) => s.blocks?.some((b) => 'products' in b && b.products.includes(slug))),
  )
  const photos = [
    { src: photoPath(product.photo), alt: mainAlt(product) },
    ...product.gallery.map(({ file, alt }) => ({ src: photoPath(file), alt })),
  ]

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: `${product.model} – ${product.seoTitle}`,
            description: product.detail,
            brand: { '@type': 'Brand', name: 'ZAYANE' },
            color: product.color,
            material: product.material,
            sku: product.slug,
            gtin: business.commerce[slug]?.gtin,
            mpn: business.commerce[slug]?.mpn,
            url,
            image: photos.map(({ src }) => site + src),
            offers: productOffer(product),
          }}
        />
        <JsonLd data={breadcrumb([[product.model, path]])} />
        <TrackViewItem slug={slug} />
        <FloatingOrder />
        <nav aria-label="Fil d’Ariane" className={styles.breadcrumb}>
          <Link href="/">Accueil</Link>
          <span aria-hidden>/</span>
          <Link href="/#collection">Collection voyage</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{product.model}</span>
        </nav>
        <div className={styles.hero}>
          <ProductGallery
            key={slug}
            photos={photos}
            video={slug === 'sac-voyage-cuir-heritage' ? '/videos/heritage.mp4' : undefined}
          />
          <ProductSummary product={product} />
        </div>
        <Reviews />
        <ReviewForm slug={slug} />
        <ProductDetails product={product} />
        {guides.length > 0 && (
          <section className={styles.reveal} aria-labelledby="product-guides">
            <h2 id="product-guides">Nos conseils autour du {product.model}</h2>
            <ul className="mt-4 space-y-2">
              {guides.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`/journal/${a.slug}`}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className={styles.reveal} aria-labelledby="related-products">
          <h2 id="related-products">Produits similaires</h2>
          <div className={styles.related}>
            {products
              .filter((item) => item.slug !== slug)
              .map((item) => (
                <Link href={productPath(item.slug)} key={item.slug} className={styles.relatedCard}>
                  <div>
                    <Image
                      src={photoPath(item.photo)}
                      alt={mainAlt(item)}
                      fill
                      sizes="(min-width: 900px) 35vw, 48vw"
                    />
                  </div>
                  <h3>{item.model}</h3>
                  <p>
                    <PromoPrice price={item.price} />
                  </p>
                </Link>
              ))}
          </div>
        </section>
      </div>
    </div>
  )
}
