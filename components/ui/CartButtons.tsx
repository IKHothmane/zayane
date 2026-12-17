'use client'
import { ShoppingBag } from 'lucide-react'
import { orderNow } from '@/lib/store'

/** Ouvre la fenêtre de commande avec ce sac sélectionné. */
export function OrderButton({
  slug,
  className = '',
  icon = false,
}: {
  slug: string
  className?: string
  icon?: boolean
}) {
  return (
    <button type="button" className={`btn ${className}`} onClick={() => orderNow(slug)}>
      {icon && <ShoppingBag size={20} aria-hidden />} Commander
    </button>
  )
}
