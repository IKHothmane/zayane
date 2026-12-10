'use client'
import Link from 'next/link'
import { formatPrice, products } from '@/lib/catalogue'
import { useFavorites } from '@/lib/store'
import { AddToCart, FavoriteButton } from './CartButtons'

export default function Favorites() {
  const favorites = useFavorites()
  const list = products.filter((p) => favorites.includes(p.slug))
  if (!list.length)
    return (
      <>
        <p>Aucun favori pour le moment.</p>
        <Link href="/#collection" className="btn mt-8">
          Voir la collection
        </Link>
      </>
    )
  return (
    <ul>
      {list.map((p) => (
        <li key={p.slug} className="flex flex-wrap items-center gap-4 border-b border-ink/15 py-4">
          <Link href={`/collection/${p.slug}`} className="mr-auto underline">
            {p.name}
          </Link>
          <span>{formatPrice(p.price)}</span>
          <FavoriteButton slug={p.slug} name={p.name} />
          <div>
            <AddToCart slug={p.slug} />
          </div>
        </li>
      ))}
    </ul>
  )
}
