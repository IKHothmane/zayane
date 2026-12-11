'use client'
import Image from 'next/image'
import { useState } from 'react'
import { formatPrice, products } from '@/lib/catalogue'
import { limits } from '@/lib/order-limits'
import { clearCart, setQuantity, useCart } from '@/lib/store'

const fields = [
  { name: 'name', label: 'Nom complet', autoComplete: 'name', type: 'text', min: 3 },
  { name: 'phone', label: 'Téléphone', autoComplete: 'tel', type: 'tel', min: 8 },
  { name: 'city', label: 'Ville', autoComplete: 'address-level2', type: 'text', min: 2 },
  { name: 'address', label: 'Adresse', autoComplete: 'street-address', type: 'text', min: 5 },
] as const

export default function OrderForm() {
  const cart = useCart()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const items = products.filter((p) => cart[p.slug])
  const total = items.reduce((s, p) => s + p.price * cart[p.slug], 0)

  if (done) return <p role="status">{message}</p>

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
          setMessage(`Demande enregistrée : ${j.id}. En attente de confirmation.`)
          setDone(true)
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
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {products.map((p) => {
            const qty = cart[p.slug] || 0
            return (
              <div key={p.slug} className="flex min-w-0 flex-col">
                <label className="order-choice">
                  <input
                    type="checkbox"
                    className="absolute top-2 right-2 size-5 accent-cognac"
                    aria-label={`${p.name}, ${formatPrice(p.price)}`}
                    checked={qty > 0}
                    onChange={(e) => setQuantity(p.slug, e.target.checked ? 1 : 0)}
                  />
                  <Image
                    src={`/images/home/${p.photo}`}
                    alt=""
                    width={160}
                    height={120}
                    className="aspect-[4/3] w-full object-contain"
                  />
                  <span className="mt-1 text-sm leading-tight">{p.short}</span>
                  <span className="text-sm font-semibold">{formatPrice(p.price)}</span>
                </label>
                {qty > 0 && (
                  <select
                    aria-label={`Quantité : ${p.name}`}
                    className="mt-1 min-h-11 w-full rounded-md border border-ink/20 bg-white px-2 text-sm"
                    value={qty}
                    onChange={(e) => setQuantity(p.slug, Number(e.target.value))}
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        Qté : {n}
                      </option>
                    ))}
                  </select>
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
            className={`grid gap-1 text-sm ${f.name === 'city' || f.name === 'address' ? 'sm:col-span-2' : ''}`}
          >
            {f.label}
            <input
              name={f.name}
              type={f.type}
              autoComplete={f.autoComplete}
              required
              minLength={f.min}
              maxLength={limits[f.name]}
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
          <span className="text-sm">Sous-total, hors livraison</span>
          <strong className="font-serif text-2xl">{formatPrice(total)}</strong>
        </p>
        <button className="btn mt-2 w-full rounded-md" disabled={busy}>
          {busy ? 'Envoi…' : 'Envoyer la demande'}
        </button>
        <p className="mt-2 text-center text-xs">Paiement à la livraison, après confirmation.</p>
        <p role="status" className="text-center text-sm">
          {message}
        </p>
      </div>
    </form>
  )
}
