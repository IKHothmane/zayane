'use client'
import { useState } from 'react'
import { products } from '@/lib/catalogue'
import { promo, isPromoActive } from '@/lib/promo'
import type { Notice } from '@/lib/site-notice'
import { manageNotice } from './notice-actions'

export default function SiteNotifications() {
  const [current, setCurrent] = useState<Notice | null>()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')
  const [slug, setSlug] = useState('')
  const [message, setMessage] = useState('')
  const [end, setEnd] = useState('')
  async function run(input?: Parameters<typeof manageNotice>[0]) {
    setBusy(true)
    setResult('')
    try {
      const response = await manageNotice(input)
      if (response.error) {
        setResult(response.error)
        return
      }
      setCurrent(response.notice)
      if (input !== undefined)
        setResult(input ? 'Notification publiée sur le site.' : 'Notification retirée.')
    } catch {
      setResult('Connexion impossible. Réessayez.')
    } finally {
      setBusy(false)
    }
  }
  function choose(value: string) {
    setSlug(value)
    const model = products.find((p) => p.slug === value)
    const sale = !value && isPromoActive()
    setMessage(
      value === 'install'
        ? 'Installez ZAYANE sur votre appareil pour retrouver nos collections en un geste.'
        : model
          ? 'Nouveauté — Découvrez le ' + model.model + '.'
          : sale
            ? promo.banner
            : 'Promotion — Découvrez nos offres sur la collection ZAYANE.',
    )
    const date = new Date(sale ? promo.endsAt : Date.now() + 7 * 86400000)
    setEnd(new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16))
  }
  const field = 'block w-full min-w-0 rounded-md border border-ink/25 bg-white p-2 text-base'
  return (
    <details
      className="my-5 rounded-xl border border-ink/20 p-4"
      onToggle={(e) => {
        if (e.currentTarget.open && !busy) {
          if (!message) choose('')
          void run()
        }
      }}
    >
      <summary className="cursor-pointer font-semibold">Notifications du site</summary>
      <div className="mt-4 grid max-w-xl gap-4">
        <p className="text-sm">
          Une annonce visible par tous les visiteurs de la boutique. Une nouvelle publication
          remplace la précédente et ne modifie pas les prix.
        </p>
        {current === null && <p>Aucune annonce active.</p>}
        {current && (
          <div className="rounded-md bg-white p-3 break-words">
            <strong>En ligne</strong>
            <p>{current.message}</p>
            <button
              type="button"
              disabled={busy}
              className="mt-2 underline"
              onClick={() => {
                if (confirm('Retirer cette annonce du site ?')) void run(null)
              }}
            >
              Retirer du site
            </button>
          </div>
        )}
        <label>
          Modèle de notification
          <select
            className={field}
            value={slug === 'install' ? 'install' : slug ? 'new' : 'sale'}
            onChange={(e) =>
              choose(
                e.target.value === 'install'
                  ? 'install'
                  : e.target.value === 'new'
                    ? products[0].slug
                    : '',
              )
            }
          >
            <option value="install">Installer l’application</option>
            <option value="sale">Promotion</option>
            <option value="new">Nouveau produit</option>
          </select>
        </label>
        {slug && slug !== 'install' && (
          <label>
            Sac à présenter
            <select className={field} value={slug} onChange={(e) => choose(e.target.value)}>
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.model}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Texte de la notification
          <textarea
            className={field}
            maxLength={160}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        <label>
          Fin de diffusion (heure de cet appareil)
          <input
            type="datetime-local"
            className={field}
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
        <div className="rounded-md bg-ink p-3 text-center break-words text-ivory">{message}</div>
        <p className="text-sm">
          {slug === 'install' ? (
            'Action : installer l’application'
          ) : (
            <>Lien vers {products.find((p) => p.slug === slug)?.model ?? 'la collection'}</>
          )}
        </p>
        <button
          className="btn rounded-md disabled:opacity-50"
          disabled={busy || !message.trim() || !end || current === undefined}
          onClick={() => {
            const expires = new Date(end).getTime()
            if (!(expires > Date.now())) {
              setResult('Choisissez une date de fin à venir.')
              return
            }
            if (confirm('Publier cette notification pour tous les visiteurs du site ?'))
              void run({ message, slug, expires })
          }}
        >
          Publier sur le site
        </button>
        <p role="status">{result}</p>
      </div>
    </details>
  )
}
