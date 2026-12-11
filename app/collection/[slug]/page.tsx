import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import { formatPrice, products, type Product } from '@/lib/catalogue'
import { business } from '@/lib/config'
import { photoPath, productOffer, productPath } from '@/lib/merchant'
import { breadcrumb, pageMetadata, site } from '@/lib/seo'
import ProductDetails, { ProductSummary } from './ProductDetails'
import ProductGallery from './ProductGallery'
import styles from './product.module.css'

type Props = { params: Promise<{ slug: string }> }

const mainAlt = (product: Product) =>
  product.slug === 'travel-sport'
    ? 'Sac ZAYANE Travel Sport en cuir marron avec compartiment chaussures ouvert'
    : `Sac de voyage ZAYANE ${product.model}, cuir ${product.color.toLowerCase()}, vue de face`

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = products.find((item) => item.slug === slug)
  if (!product) return { title: 'Produit introuvable', robots: { index: false } }

  const title = product.seoTitle
  const description = `${product.model} par ZAYANE, ${product.seoTitle.toLowerCase()} à ${formatPrice(product.price)}. Paiement à la livraison au Maroc.`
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
        <nav aria-label="Fil d’Ariane" className={styles.breadcrumb}>
          <Link href="/">Accueil</Link>
          <span aria-hidden>/</span>
          <Link href="/#collection">Collection voyage</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{product.model}</span>
        </nav>
        <div className={styles.hero}>
          <ProductGallery key={slug} photos={photos} />
          <ProductSummary product={product} />
        </div>
        <ProductDetails product={product} />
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
                  <p>{formatPrice(item.price)}</p>
                </Link>
              ))}
          </div>
        </section>
      </div>
    </div>
  )
}
