'use client'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

// Ordinateur avec souris et sans demande de réduction des animations
const QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

function subscribe(callback: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

/** Capacité de l'appareil, visibilité du hero et parallaxe au défilement. Rien ne tourne sur mobile. */
export function useHeroAnimation() {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const rich = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )

  useEffect(() => {
    const element = ref.current
    if (!rich || !element) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(element)
    const onScroll = () =>
      element.style.setProperty(
        '--scroll',
        String(Math.min(1, window.scrollY / window.innerHeight)),
      )
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      element.style.removeProperty('--scroll')
    }
  }, [rich])

  return { ref, rich, inView }
}
