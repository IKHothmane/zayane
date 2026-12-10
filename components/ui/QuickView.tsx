'use client'
import Link from 'next/link'
import { useRef } from 'react'
import { formatPrice, type Product } from '@/lib/catalogue'
import { AddToCart } from './CartButtons'
import Icon from './Icon'

export default function QuickView({ product }: { product: Product }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="link-btn" onClick={() => dialog.current?.showModal()}>
        Aperçu rapide <span className="sr-only">de {product.name}</span>
      </button>
      <dialog
        ref={dialog}
        aria-label={`Aperçu de ${product.name}`}
        className="m-auto w-[min(92vw,28rem)] bg-ivory p-6 text-ink backdrop:bg-black/60"
      >
        <button
          type="button"
          className="icon-btn ml-auto"
          aria-label="Fermer l’aperçu"
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" />
        </button>
        <p className="font-serif text-3xl">{product.name}</p>
        <p className="mt-3">{product.description}</p>
        <p className="mt-3 text-sm">Couleur : {product.color}</p>
        <p className="my-4 text-lg">{formatPrice(product.price)}</p>
        <AddToCart slug={product.slug} className="w-full" />
        <Link href={`/collection/${product.slug}`} className="link-btn mt-3">
          Voir la fiche produit
        </Link>
      </dialog>
    </>
  )
}
