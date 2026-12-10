'use client'
import Link from 'next/link'
import { useState } from 'react'
import { formatPrice, products } from '@/lib/catalogue'
import { clearCart, setQuantity, useCart } from '@/lib/store'

const fields = [
  ['name', 'Nom', 'name', 'text'],
  ['phone', 'Téléphone', 'tel', 'tel'],
  ['city', 'Ville', 'address-level2', 'text'],
  ['address', 'Adresse', 'street-address', 'text'],
]

export default function Cart() {
  const cart = useCart()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const items = products.filter((p) => cart[p.slug])
  return (
    <div className="wrap page">
      <h1 className="mb-8 text-4xl">Votre panier</h1>
      {items.length === 0 && (
        <p>
          Votre panier est vide.{' '}
          <Link className="underline" href="/#collection">
            Voir la collection
          </Link>
        </p>
      )}
      {items.map((p) => (
        <div key={p.slug} className="flex flex-wrap items-center gap-4 border-b border-ink/15 py-4">
          <span className="mr-auto">
            {p.name}, {formatPrice(p.price)}
          </span>
          <button
            className="icon-btn border border-ink/30"
            aria-label={`Diminuer la quantité de ${p.name}`}
            onClick={() => setQuantity(p.slug, cart[p.slug] - 1)}
          >
            −
          </button>
          <span>{cart[p.slug]}</span>
          <button
            className="icon-btn border border-ink/30"
            aria-label={`Augmenter la quantité de ${p.name}`}
            onClick={() => setQuantity(p.slug, cart[p.slug] + 1)}
          >
            +
          </button>
        </div>
      ))}
      {items.length > 0 && (
        <>
          <p className="my-6">
            Sous-total : {formatPrice(items.reduce((s, p) => s + p.price * cart[p.slug], 0))} (hors
            livraison)
          </p>
          <form
            className="grid max-w-lg gap-4"
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              setMessage('')
              const data = Object.fromEntries(new FormData(e.currentTarget))
              try {
                const r = await fetch('/api/commandes', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    ...data,
                    items: items.map((p) => ({ slug: p.slug, qty: cart[p.slug] })),
                  }),
                })
                const j = await r.json()
                if (!r.ok) throw new Error(j.error)
                setMessage(`Demande enregistrée : ${j.id}. En attente de confirmation.`)
                clearCart()
              } catch (e) {
                setMessage(e instanceof Error ? e.message : 'Erreur réseau')
              } finally {
                setBusy(false)
              }
            }}
          >
            {fields.map(([name, label, autoComplete, type]) => (
              <label key={name}>
                {label}
                <input
                  name={name}
                  type={type}
                  autoComplete={autoComplete}
                  required
                  maxLength={250}
                />
              </label>
            ))}
            <p>Demande de commande, paiement à la livraison après confirmation.</p>
            <button className="btn" disabled={busy}>
              {busy ? 'Envoi…' : 'Envoyer la demande'}
            </button>
          </form>
        </>
      )}
      <p role="status" className="mt-4">
        {message}
      </p>
    </div>
  )
}
