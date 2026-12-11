'use client'

import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { formatPrice } from '@/lib/catalogue'
import { orderNow } from '@/lib/store'
import styles from './product.module.css'

export default function ProductPurchase({ slug, price }: { slug: string; price: number }) {
  const [requested, setRequested] = useState(1)
  const quantity = requested

  return (
    <div className={styles.purchase}>
      <div className={styles.quantityRow}>
        <label htmlFor="product-quantity">Quantité</label>
        <select id="product-quantity" value={quantity}
          onChange={(event) => { setRequested(Number(event.target.value)) }}>
          {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </div>
      <div className={styles.purchaseBar}>
        <strong className={styles.mobilePrice}>{formatPrice(price * quantity)}</strong>
        <button type="button" className={styles.buy} onClick={() => orderNow(slug, quantity)}>
          <ShoppingBag size={18} aria-hidden />
          Commander
        </button>
      </div>
    </div>
  )
}
