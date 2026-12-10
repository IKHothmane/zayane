'use client'
import { useState } from 'react'
import { addToCart, toggleFavorite, useCart, useFavorites } from '@/lib/store'
import Icon from './Icon'

export function AddToCart({ slug, className = '' }: { slug: string; className?: string }) {
  const qty = useCart()[slug] || 0
  const [added, setAdded] = useState(false)
  return (
    <>
      <button
        type="button"
        className={`btn ${className}`}
        disabled={qty >= 10}
        onClick={() => {
          addToCart(slug)
          setAdded(true)
        }}
      >
        Ajouter au panier
      </button>
      <span role="status" className="mt-2 block text-sm">
        {added ? `Ajouté au panier (${qty})` : ''}
      </span>
    </>
  )
}

export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const active = useFavorites().includes(slug)
  return (
    <button
      type="button"
      className="icon-btn bg-ivory"
      aria-pressed={active}
      aria-label={`Favori : ${name}`}
      onClick={() => toggleFavorite(slug)}
    >
      <Icon name="heart" filled={active} />
    </button>
  )
}
