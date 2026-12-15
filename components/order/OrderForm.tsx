'use client'
import Image from 'next/image'
import { useState } from 'react'
import { Truck } from 'lucide-react'
import { formatPrice, products } from '@/lib/catalogue'
import { addressChars, limits, nameChars } from '@/lib/order-limits'
import QuantityStepper from '../ui/QuantityStepper'
import { clearCart, setQuantity, useCart } from '@/lib/store'
import { trackCart } from '@/lib/analytics'

const fields = [
  { name: 'name', label: 'Nom complet', autoComplete: 'name', type: 'text', min: 3 },
  { name: 'phone', label: 'Téléphone', autoComplete: 'tel', type: 'tel', min: 9 },
  {
    name: 'address',
    label: 'Ville et adresse',
    autoComplete: 'street-address',
    type: 'text',
    min: 8,
  },
] as const

export default function OrderForm() {
  const cart = useCart()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [orderId, setOrderId] = useState('')
  const done = orderId !== ''
  const items = products.filter((p) => cart[p.slug])
  const total = items.reduce((s, p) => s + p.price * cart[p.slug], 0)

  if (done)
    return (
      <div className="order-success" role="status">
        <span className="order-check" aria-hidden="true">
          <svg viewBox="0 0 52 52" width="56" height="56">
            <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" />
            <path
              d="M15 27l7 7 15-16"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h3 className="font-serif text-3xl">Demande envoyée</h3>
        <p>
          Numéro de commande : <strong className="font-mono">{orderId}</strong>
        </p>
        <p className="text-sm">
          Nous vous appelons pour confirmer la commande. Paiement à la livraison.
        </p>
        <p className="flex items-center justify-center gap-2 text-sm font-semibold">
          <Truck size={18} aria-hidden="true" /> Livraison gratuite au Maroc
        </p>
        <button
          type="button"
          className="btn mt-2 rounded-md"
          onClick={(e) => e.currentTarget.closest('dialog')?.close()}
        >
          Fermer
        </button>
      </div>
    )

  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!items.length) return setMessage('Choisissez au moins un sac.')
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
          setOrderId(String(j.id))
          // Commande en paiement à la livraison : comptée à l'envoi, avant la confirmation par téléphone.
          trackCart('purchase', Object.fromEntries(items.map((p) => [p.slug, cart[p.slug]])), {
            transaction_id: String(j.id),
            shipping: 0,
            payment_type: 'Paiement à la livraison',
          })
          clearCart()
        } catch (e) {
          setMessage(e instanceof Error ? e.message : 'Erreur réseau')
        } finally {
          setBusy(false)
        }
      }}
    >
      <fieldset>
        <legend className="mb-3 text-sm">Choisissez un ou plusieurs sacs</legend>
        <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-4 sm:gap-3">
          {products.map((p) => {
            const qty = cart[p.slug] || 0
            return (
              <div
                key={p.slug}
                className="order-card flex min-w-0 flex-col"
                style={{ ['--i' as string]: products.indexOf(p) }}
              >
                <label className="order-choice">
                  <input
                    type="checkbox"
                    className="order-tick absolute top-2 right-2 size-5 accent-cognac"
                    aria-label={`${p.name}, ${formatPrice(p.price)}`}
                    checked={qty > 0}
                    onChange={(e) => setQuantity(p.slug, e.target.checked ? 1 : 0)}
                  />
                  <Image
                    src={`/images/produits/${p.photo}`}
                    alt=""
                    width={160}
                    height={120}
                    className="aspect-[4/3] w-full object-contain"
                  />
                  <span className="mt-1 text-sm leading-tight">{p.short}</span>
                  <span className="text-base font-[650]">
                    {formatPrice(p.price)} <small className="text-[.65rem] font-medium">MAD</small>
                  </span>
                </label>
                {qty > 0 && (
                  <div className="order-qty">
                    <QuantityStepper
                      label={`Quantité : ${p.name}`}
                      className="mt-1"
                      value={qty}
                      onChange={(n) => setQuantity(p.slug, n)}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <label
            key={f.name}
            className={`order-field grid gap-1 text-sm ${f.name === 'address' ? 'sm:col-span-2' : ''}`}
            style={{ ['--i' as string]: fields.indexOf(f) + 4 }}
          >
            {f.label}
            <input
              name={f.name}
              type={f.type}
              autoComplete={f.autoComplete}
              required
              minLength={f.min}
              maxLength={limits[f.name]}
              {...(f.name === 'name' && {
                title: 'Lettres, espaces, apostrophe et tiret uniquement',
                onInput: (e: React.FormEvent<HTMLInputElement>) => {
                  e.currentTarget.value = e.currentTarget.value.replace(nameChars, '')
                },
              })}
              {...(f.name === 'address' && {
                placeholder: 'Ville, quartier, rue, numéro',
                onInput: (e: React.FormEvent<HTMLInputElement>) => {
                  e.currentTarget.value = e.currentTarget.value.replace(addressChars, '')
                },
              })}
              {...(f.name === 'phone' && {
                inputMode: 'tel' as const,
                pattern: '\\+?[0-9]{9,14}',
                title: 'Par exemple 0612345678 ou +212612345678',
                // Seuls les chiffres et le + sont gardés.
                onInput: (e: React.FormEvent<HTMLInputElement>) => {
                  e.currentTarget.value = e.currentTarget.value.replace(/[^+\d]/g, '')
                },
              })}
            />
          </label>
        ))}
      </div>
      <div className="order-total">
        <p className="flex items-baseline justify-between gap-3">
          <span className="text-sm">Total, livraison gratuite</span>
          <strong key={total} className="order-amount text-[1.75rem] leading-tight font-[650]">
            {formatPrice(total)} <small className="text-xs font-medium">MAD</small>
          </strong>
        </p>
        <button
          className="btn mt-2 flex w-full items-center justify-center gap-2 rounded-md"
          disabled={busy}
        >
          {busy && <span className="order-spinner" aria-hidden="true" />}
          {busy ? 'Envoi en cours…' : 'Envoyer la demande'}
        </button>
        <p className="mt-2 text-center text-xs">Paiement à la livraison, après confirmation.</p>
        <p
          role="status"
          key={message}
          className={`text-center text-sm ${message ? 'order-message' : ''}`}
        >
          {message}
        </p>
      </div>
    </form>
  )
}
