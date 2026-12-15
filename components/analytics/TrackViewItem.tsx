'use client'
import { useEffect } from 'react'
import { trackCart } from '@/lib/analytics'

/** Événement GA4 view_item à l'affichage d'une fiche produit. */
export default function TrackViewItem({ slug }: { slug: string }) {
  useEffect(() => {
    trackCart('view_item', { [slug]: 1 })
  }, [slug])
  return null
}
