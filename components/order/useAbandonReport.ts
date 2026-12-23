'use client'
import { useCallback, useEffect, useRef } from 'react'
import { phonePattern } from '@/lib/order-limits'

type State = {
  phone: string
  sent: string
  submitting: boolean
  timer: number
  cart: { slug: string; qty: number }[]
}

/** Envoie le téléphone (une seule fois par numéro) si la demande n'a pas été envoyée. */
function report(s: State) {
  window.clearTimeout(s.timer)
  if (!s.phone || s.phone === s.sent || s.submitting) return
  s.sent = s.phone
  const body = JSON.stringify({ phone: s.phone, items: s.cart })
  const blob = new Blob([body], { type: 'application/json' })
  if (!navigator.sendBeacon?.('/api/commandes/abandon', blob))
    fetch('/api/commandes/abandon', { method: 'POST', body, keepalive: true }).catch(() => {})
}

/**
 * Commande non terminée : téléphone valide saisi, demande jamais envoyée. Signalé après 2 minutes sans
 * envoi, quand l'onglet passe en arrière-plan, ou quand la fenêtre de commande est fermée.
 */
export function useAbandonReport(cart: { slug: string; qty: number }[]) {
  const ref = useRef<State>({ phone: '', sent: '', submitting: false, timer: 0, cart: [] })

  useEffect(() => {
    ref.current.cart = cart
  }, [cart])

  useEffect(() => {
    const s = ref.current
    const hidden = () => document.visibilityState === 'hidden' && report(s)
    const leave = () => report(s)
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', leave)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', leave)
      report(s) // fenêtre de commande fermée
    }
  }, [])

  /** À appeler à chaque saisie dans le champ téléphone. */
  const watchPhone = useCallback((value: string) => {
    const s = ref.current
    window.clearTimeout(s.timer)
    s.phone = phonePattern.test(value) ? value : ''
    if (s.phone) s.timer = window.setTimeout(() => report(s), 120_000)
  }, [])

  /** true pendant l'envoi de la demande (et après succès) ; false si l'envoi a échoué. */
  const setSubmitting = useCallback((value: boolean) => {
    const s = ref.current
    s.submitting = value
    if (value) window.clearTimeout(s.timer)
  }, [])

  return { watchPhone, setSubmitting }
}
