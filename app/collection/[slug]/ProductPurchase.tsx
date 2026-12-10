'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { FavoriteButton } from '@/components/ui/CartButtons'
import { formatPrice } from '@/lib/catalogue'
import { addToCart, useCart } from '@/lib/store'
import styles from './product.module.css'

export default function ProductPurchase({ slug, name, price }: { slug: string; name: string; price: number }) {
  const [requested, setRequested] = useState(1)
  const [added, setAdded] = useState(false)
  const inCart = useCart()[slug] ?? 0
  const remaining = 10 - inCart
  const quantity = Math.min(requested, Math.max(1, remaining))

  function onAddToCart() {
    addToCart(slug, quantity)
    setAdded(true)
  }

  return (
    <div className={styles.purchase}>
      <div className={styles.quantityRow}>
        <label htmlFor="product-quantity">Quantité</label>
        <select id="product-quantity" value={quantity} disabled={!remaining}
          onChange={(event) => { setRequested(Number(event.target.value)); setAdded(false) }}>
          {Array.from({ length: Math.max(1, remaining) }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <FavoriteButton slug={slug} name={name} />
      </div>
      <div className={styles.purchaseBar}>
        <strong className={styles.mobilePrice}>{formatPrice(price * quantity)}</strong>
        <button type="button" className={styles.buy} disabled={!remaining} onClick={onAddToCart}>
          <ShoppingBag size={18} aria-hidden />
          {remaining ? 'Ajouter au panier' : 'Limite du panier atteinte'}
        </button>
      </div>
      <p role="status">{added && inCart > 0 ? `Ajout confirmé. ${inCart} dans le panier.` : ''}</p>
      <Link href="/panier">Voir le panier</Link>
    </div>
  )
}
