'use client'
import Image from 'next/image'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Truck } from 'lucide-react'
import { products } from '@/lib/catalogue'
import PromoPrice, { PromoAmount } from '@/components/ui/PromoPrice'
import { discounted } from '@/lib/promo'
import { addressChars, limits, minimums, nameChars, phonePattern } from '@/lib/order-limits'
import QuantityStepper from '../ui/QuantityStepper'
import { clearCart, setQuantity, useCart } from '@/lib/store'
import { metaTracking, trackCart } from '@/lib/analytics'
import { useAbandonReport } from './useAbandonReport'
import { emailPattern, merchantId, showGoogleReviewsOptIn } from './googleReviewsOptIn'

const mobileQuery = '(max-width: 639px)'
function subscribeMobile(update: () => void) {
  const media = window.matchMedia(mobileQuery)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

const fields = [
  { name: 'name', label: 'Nom complet', autoComplete: 'name', type: 'text' },
  { name: 'phone', label: 'Téléphone', autoComplete: 'tel', type: 'tel' },
  {
    name: 'address',
    label: 'Ville et adresse',
    autoComplete: 'street-address',
    type: 'text',
  },
] as const

export default function OrderForm({
  submitLabel = 'Envoyer la demande',
}: {
  submitLabel?: string
}) {
  const cart = useCart()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [orderId, setOrderId] = useState('')
  const done = orderId !== ''
  const items = products.filter((p) => cart[p.slug])
  const [editing, setEditing] = useState(false)
  const count = items.reduce((sum, p) => sum + cart[p.slug], 0)
  const mobile = useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(mobileQuery).matches,
    () => false,
  )
  const choosing = mobile && (editing || !count)
  const total = items.reduce((s, p) => s + p.price * cart[p.slug], 0)
  // Total pendant l’offre (lib/promo.ts) : le serveur recalcule le même montant à la commande.
  const saleTotal = items.reduce((s, p) => s + discounted(p.price) * cart[p.slug], 0)

  const cartItems = useMemo(
    () => items.map((p) => ({ slug: p.slug, qty: cart[p.slug] })),
    [items, cart],
  )
  const { watchPhone, setSubmitting } = useAbandonReport(cartItems)

  // Avis client Google : proposé après la commande si l'e-mail (facultatif) est donné. Dans la fenêtre
  // de commande, la proposition de Google serait cachée derrière : elle s'affiche à sa fermeture.
  const [email, setEmail] = useState('')
  const successRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!done || !email) return
    const inDialog = !!successRef.current?.closest('dialog[open]')
    if (!inDialog) showGoogleReviewsOptIn(orderId, email)
    return () => {
      if (inDialog) showGoogleReviewsOptIn(orderId, email)
    }
  }, [done, email, orderId])

  if (done)
    return (
      <div ref={successRef} className="order-success" role="status" data-clarity-mask="true">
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
    <>
      {(!mobile || choosing) && (
        <div className="grid gap-4 pb-4">
          <fieldset disabled={busy} onChange={() => mobile && setEditing(true)}>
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
                      <span className="mt-1 text-sm leading-tight font-semibold">{p.model}</span>
                      <span className="text-base font-[650]">
                        <PromoPrice price={p.price} />
                      </span>
                    </label>
                    {qty > 0 && (
                      <div className="order-qty">
                        <QuantityStepper
                          label={`Quantité : ${p.model}`}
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
          <button
            type="button"
            className="btn order-edit-cart w-full rounded-md"
            hidden={!mobile}
            disabled={!count}
            onClick={() => setEditing(false)}
          >
            Continuer la commande
          </button>
        </div>
      )}
      <div hidden={choosing}>
        <form
          data-clarity-mask="true"
          className="grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!items.length) return setMessage('Choisissez au moins un sac.')
            setSubmitting(true)
            setBusy(true)
            setMessage('')
            const data = Object.fromEntries(new FormData(e.currentTarget))
            // L'e-mail ne sert qu'à l'avis client Google : il n'est pas envoyé avec la commande.
            const given = String(data.email ?? '').trim()
            delete data.email
            try {
              const r = await fetch('/api/commandes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...data,
                  items: items.map((p) => ({ slug: p.slug, qty: cart[p.slug] })),
                  tracking: metaTracking(),
                }),
              })
              const j = await r.json()
              if (!r.ok) throw new Error(j.error)
              setEmail(emailPattern.test(given) ? given : '')
              setOrderId(String(j.id))
              // Commande en paiement à la livraison : comptée à l'envoi, avant la confirmation par téléphone.
              trackCart('purchase', Object.fromEntries(items.map((p) => [p.slug, cart[p.slug]])), {
                transaction_id: String(j.id),
                shipping: 0,
                payment_type: 'Paiement à la livraison',
              })
              clearCart()
            } catch (e) {
              // Demande refusée ou erreur réseau : le numéro peut de nouveau être signalé si le visiteur part.
              setSubmitting(false)
              setMessage(e instanceof Error ? e.message : 'Erreur réseau')
            } finally {
              setBusy(false)
            }
          }}
        >
          <div className="flex items-center justify-between gap-3 text-sm" hidden={!mobile}>
            <span>
              {count} {count === 1 ? 'sac' : 'sacs'}
            </span>
            <button
              type="button"
              disabled={busy}
              className="order-edit-cart min-h-11 rounded-md px-4"
              onClick={() => setEditing(true)}
            >
              Modifier le panier
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <label
                key={f.name}
                className={`order-field grid gap-1 text-sm ${f.name === 'address' ? 'sm:col-span-2' : ''}`}
                style={{ ['--i' as string]: fields.indexOf(f) }}
              >
                {f.label}
                <input
                  name={f.name}
                  type={f.type}
                  autoComplete={f.autoComplete}
                  required
                  minLength={minimums[f.name]}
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
                    pattern: phonePattern.source,
                    title: 'Par exemple 0612345678 ou +212612345678',
                    // Seuls les chiffres et le + sont gardés.
                    'aria-describedby': 'order-phone-note',
                    onInput: (e: React.FormEvent<HTMLInputElement>) => {
                      e.currentTarget.value = e.currentTarget.value.replace(/[^+\d]/g, '')
                      watchPhone(e.currentTarget.value)
                    },
                  })}
                />
                {f.name === 'phone' && (
                  <span id="order-phone-note" className="text-xs opacity-80">
                    Si vous n’envoyez pas la demande, nous pourrons vous appeler une fois à ce
                    numéro, uniquement au sujet de cette commande.
                  </span>
                )}
              </label>
            ))}
          </div>
          {merchantId && (
            <label className="order-field grid gap-1 text-sm">
              E-mail (facultatif)
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                aria-describedby="order-email-note"
              />
              <span id="order-email-note" className="text-xs opacity-80">
                Pour donner votre avis sur Google après la livraison. Il ne sert à rien d’autre.
              </span>
            </label>
          )}
          <div className="order-total">
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-sm">Total, livraison gratuite</span>
              <strong key={total} className="order-amount text-[1.75rem] leading-tight font-[650]">
                <PromoAmount regular={total} sale={saleTotal} />
              </strong>
            </p>
            <button
              className="btn mt-2 flex w-full items-center justify-center gap-2 rounded-md"
              disabled={busy}
            >
              {busy && <span className="order-spinner" aria-hidden="true" />}
              {busy ? 'Envoi en cours…' : submitLabel}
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
      </div>
    </>
  )
}
