'use client'
import { orderNow } from '@/lib/store'

/** Ouvre la fenêtre de commande avec ce sac sélectionné. */
export function OrderButton({ slug, className = '' }: { slug: string; className?: string }) {
  return (
    <button type="button" className={`btn ${className}`} onClick={() => orderNow(slug)}>
      Commander
    </button>
  )
}
