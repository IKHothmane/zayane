'use client'
import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'

function subscribe(callback: () => void) {
  const media = window.matchMedia(REDUCED)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

/**
 * Appelle `next` à intervalle régulier tant que la zone est visible et que rien ne la met en pause.
 * Désactivé si l'utilisateur demande moins d'animations.
 */
export function useAutoplay(ref: RefObject<HTMLElement | null>, next: () => void, delay = 5000) {
  const [stopped, setStopped] = useState(false)
  const [hold, setHold] = useState(false)
  const [visible, setVisible] = useState(false)
  const allowed = useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(REDUCED).matches,
    () => false,
  )

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.3,
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  const running = allowed && visible && !stopped && !hold

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => !document.hidden && next(), delay)
    return () => clearInterval(timer)
  }, [running, next, delay])

  return { allowed, running, stopped, setStopped, setHold }
}
