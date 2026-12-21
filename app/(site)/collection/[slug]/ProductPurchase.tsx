'use client'

import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import PromoPrice from '@/components/ui/PromoPrice'
import QuantityStepper from '@/components/ui/QuantityStepper'
import { orderNow } from '@/lib/store'
import styles from './product.module.css'

export default function ProductPurchase({ slug, price }: { slug: string; price: number }) {
  const [requested, setRequested] = useState(1)
  const quantity = requested

  return (
    <div className={styles.purchase}>
      <div className={styles.quantityRow}>
        <span id="product-quantity">Quantité</span>
        <QuantityStepper
          label="Quantité"
          className="w-36"
          value={quantity}
          onChange={setRequested}
        />
      </div>
      <form
        id="product-order"
        className={styles.purchaseBar}
        onSubmit={(event) => {
          event.preventDefault()
          orderNow(slug, quantity)
        }}
      >
        <strong className={styles.mobilePrice}>
          <PromoPrice price={price} qty={quantity} />
        </strong>
        <button type="submit" className={styles.buy}>
          <ShoppingBag size={18} aria-hidden />
          Commander
        </button>
      </form>
    </div>
  )
}
