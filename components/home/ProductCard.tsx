import Link from 'next/link'
import { formatPrice, type Product } from '@/lib/catalogue'
import { image } from '@/lib/images'
import { AddToCart, FavoriteButton } from '../ui/CartButtons'
import Photo from '../ui/Photo'
import QuickView from '../ui/QuickView'

const sizes = '(min-width: 768px) 33vw, (min-width: 360px) 50vw, 100vw'

export default function ProductCard({ product }: { product: Product }) {
  const href = `/collection/${product.slug}`
  const hover = image(`${product.slug}-hover.webp`)
  return (
    <article className="flex min-w-0 flex-col">
      <div className="relative">
        <Link href={href} className="group relative block" aria-label={`Fiche ${product.name}`}>
          <Photo
            ratio="aspect-[4/3]"
            fit="contain"
            file={`${product.slug}.webp`}
            alt={`Sac de voyage ZAYANE ${product.name}, coloris ${product.color.toLowerCase()}`}
            sizes={sizes}
          />
          {hover && (
            <div className="hover-image absolute inset-0">
              <Photo
                ratio="aspect-[4/3]"
                fit="contain"
                file={`${product.slug}-hover.webp`}
                alt=""
                sizes={sizes}
              />
            </div>
          )}
        </Link>
        <div className="absolute top-2 right-2">
          <FavoriteButton slug={product.slug} name={product.name} />
        </div>
      </div>
      <h3 className="mt-4 text-2xl md:text-3xl">
        <Link href={href} className="flex min-h-11 items-center">
          {product.name}
        </Link>
      </h3>
      <p>{formatPrice(product.price)}</p>
      <p className="mt-1 mb-3 text-sm text-ink/70">Couleur : {product.color}</p>
      <div className="mt-auto">
        <QuickView product={product} />
        <AddToCart slug={product.slug} className="w-full !px-2" />
      </div>
    </article>
  )
}
