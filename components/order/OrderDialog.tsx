'use client'
import { X } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { ORDER_EVENT } from '@/lib/store'
// Le formulaire (et son code) n'est téléchargé qu'à la première ouverture de la fenêtre.
const OrderForm = dynamic(() => import('./OrderForm'))

export default function OrderDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  // Le formulaire n'est monté qu'à l'ouverture : il repart à zéro à chaque fois.
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const show = () => {
      setOpen(true)
      if (!ref.current?.open) ref.current?.showModal()
    }
    window.addEventListener(ORDER_EVENT, show)
    return () => window.removeEventListener(ORDER_EVENT, show)
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="order-title"
      className="order-dialog"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="order-head">
        <h2 id="order-title" className="font-serif text-3xl">
          Votre commande
        </h2>
        <button
          type="button"
          className="icon-btn"
          aria-label="Fermer"
          onClick={() => ref.current?.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="px-4 pt-4 sm:px-6">{open && <OrderForm submitLabel="Commander" />}</div>
    </dialog>
  )
}
