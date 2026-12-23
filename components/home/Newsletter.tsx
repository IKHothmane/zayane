'use client'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { subscribe } from '@/app/actions/newsletter'

export default function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, { ok: false, message: '' })
  const [email, setEmail] = useState('')
  return (
    <section className="bg-sand/50 py-16 md:py-24">
      <div className="wrap !max-w-2xl">
        <h2 className="text-4xl">La lettre ZAYANE</h2>
        <p className="mt-3">Nos nouveautés et conseils de voyage, par email.</p>
        <form data-clarity-mask="true" action={action} className="mt-8 grid gap-4">
          <label className="grid gap-2">
            Adresse email
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="sr-only" aria-hidden="true">
            Ne pas remplir
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              J’accepte de recevoir les emails marketing de ZAYANE. Voir la{' '}
              <Link href="/confidentialite" className="underline">
                politique de confidentialité
              </Link>
              .
            </span>
          </label>
          <button className="btn" disabled={pending}>
            {pending ? 'Envoi…' : 'S’inscrire'}
          </button>
          <p role="status" className={state.ok ? '' : 'text-cognac'}>
            {state.message}
          </p>
        </form>
      </div>
    </section>
  )
}
