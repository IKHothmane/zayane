'use client'
import { useCallback, useEffect, useRef } from 'react'

/**
 * La décision d'afficher l'introduction est prise avant le premier rendu par le script en ligne
 * (attribut data-splash sur <html>), et la durée est gérée par le CSS. Ce hook ne fait que nettoyer.
 */
export function useSplashScreen() {
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => document.documentElement.removeAttribute('data-splash'), [])

  const onAnimationEnd = useCallback(
    (e: React.AnimationEvent) => {
      if (e.animationName === 'splash-out') close()
    },
    [close],
  )

  useEffect(() => {
    if (!document.documentElement.hasAttribute('data-splash')) return
    // L'animation a pu se terminer avant l'hydratation.
    if (ref.current && getComputedStyle(ref.current).visibility === 'hidden') close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  return { ref, skip: close, onAnimationEnd }
}
