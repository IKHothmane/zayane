import Link from 'next/link'
import type { Product } from '@/lib/catalogue'

export default function QuickView({ product }: { product: Product }) {
  return (
    <Link href={`/collection/${product.slug}`} className="link-btn">
      Aperçu rapide <span className="sr-only">de {product.name}</span>
    </Link>
  )
}
