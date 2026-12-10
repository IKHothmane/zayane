'use client'
import { useRef, useSyncExternalStore } from 'react'
import { useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'

const QUERY = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'

function subscribe(callback: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

/** Réunit visibilité, préférences d'animation, capacité de l'appareil et parallaxe au défilement. */
export function useHeroAnimation() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion() ?? false
  const desktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const parallax = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 40])
  return { ref, inView, reduced, rich: desktop && !reduced, parallax }
}
