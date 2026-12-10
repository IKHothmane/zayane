'use client'
import { useCallback, useRef } from 'react'

/** Écrit la position du pointeur dans --px/--py : le CSS fait le reste, sans re-rendu React. */
export function usePointerParallax(enabled: boolean) {
  const pointer = useRef({ x: 0, y: 0 })

  const apply = useCallback((element: HTMLElement, x: number, y: number) => {
    pointer.current = { x, y }
    element.style.setProperty('--px', x.toFixed(3))
    element.style.setProperty('--py', y.toFixed(3))
  }, [])

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.pointerType !== 'mouse') return
      const r = e.currentTarget.getBoundingClientRect()
      apply(
        e.currentTarget,
        (e.clientX - r.left) / r.width - 0.5,
        (e.clientY - r.top) / r.height - 0.5,
      )
    },
    [enabled, apply],
  )
  const onPointerLeave = useCallback(
    (e: React.PointerEvent<HTMLElement>) => apply(e.currentTarget, 0, 0),
    [apply],
  )

  return { pointer, onPointerMove, onPointerLeave }
}
