'use client'
import { useState } from 'react'
import { Star } from 'lucide-react'
import { products } from '@/lib/catalogue'

export default function ReviewForm({ slug }: { slug?: string }) {
  const [rating, setRating] = useState(0)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const model = products.find((p) => p.slug === slug)
  const field =
    'mt-2 block w-full rounded-md border border-ink/25 bg-transparent p-3 text-base focus:border-cognac'
  return (
    <section className="wrap pb-16 md:hidden" aria-labelledby="review-heading">
      <div className="grid gap-6 border-t border-ink/20 pt-8">
        <div>
          <h2 id="review-heading" className="text-4xl">
            Laisser un avis
          </h2>
          <p className="mt-3 max-w-sm">
            Qu’avez-vous pensé {model ? 'du ' + model.model : 'de votre sac'} ?
          </p>
        </div>
        {sent ? (
          <p role="status">Merci pour votre avis. Notre équipe le lira avant publication.</p>
        ) : (
          <form
            data-clarity-mask="true"
            className="grid gap-4"
            onSubmit={async (e) => {
              e.preventDefault()
              if (busy) return
              const data = Object.fromEntries(new FormData(e.currentTarget))
              setBusy(true)
              setError('')
              try {
                const response = await fetch('/api/avis', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...data, rating: Number(data.rating) }),
                })
                const result = await response.json()
                if (response.ok && result.ok) setSent(true)
                else setError(result.error || 'Envoi impossible. Réessayez plus tard.')
              } catch {
                setError('Envoi impossible. Vérifiez votre connexion et réessayez.')
              } finally {
                setBusy(false)
              }
            }}
          >
            {model ? (
              <input type="hidden" name="slug" value={model.slug} />
            ) : (
              <label>
                Modèle
                <select className={field} name="slug" required defaultValue="">
                  <option disabled value="">
                    Choisir un sac
                  </option>
                  {products.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.model}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Prénom ou pseudo
              <input name="author" className={field} dir="auto" required maxLength={40} />
            </label>
            <fieldset>
              <legend>Votre note</legend>
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer">
                    <input
                      type="radio"
                      className="peer sr-only"
                      name="rating"
                      value={n}
                      required
                      aria-label={n + ' sur 5'}
                      checked={rating === n}
                      onChange={() => setRating(n)}
                    />
                    <span className="grid size-11 place-items-center rounded text-cognac peer-focus-visible:ring-2">
                      <Star aria-hidden="true" fill={n <= rating ? 'currentColor' : 'none'} />
                    </span>
                  </label>
                ))}
                <span className="ml-2 text-sm">{rating ? rating + '/5' : ''}</span>
              </div>
            </fieldset>
            <label>
              Votre avis
              <textarea
                name="text"
                className={field}
                dir="auto"
                rows={4}
                required
                minLength={5}
                maxLength={800}
              />
            </label>
            <p className="text-sm">
              Votre pseudo, votre note et votre avis pourront être publiés après modération. Ne
              partagez pas de coordonnées personnelles.
            </p>
            <button disabled={busy} className="btn rounded-md">
              {busy ? 'Envoi en cours…' : 'Envoyer mon avis'}
            </button>
            {error && <p role="alert">{error}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
