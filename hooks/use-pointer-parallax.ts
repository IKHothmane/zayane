'use client'
import { useCallback } from 'react'
import { useMotionValue, useSpring, useTransform } from 'motion/react'

/** Suit le pointeur et en déduit inclinaison 3D, décalage d'ombre et position de la lumière. */
export function usePointerParallax(enabled: boolean) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 90, damping: 20 })
  const sy = useSpring(y, { stiffness: 90, damping: 20 })
  const rotateY = useTransform(sx, [-0.5, 0.5], [-6, 6])
  const rotateX = useTransform(sy, [-0.5, 0.5], [5, -5])
  const shadowX = useTransform(sx, [-0.5, 0.5], [28, -28])

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.pointerType !== 'mouse') return
      const r = e.currentTarget.getBoundingClientRect()
      x.set((e.clientX - r.left) / r.width - 0.5)
      y.set((e.clientY - r.top) / r.height - 0.5)
    },
    [enabled, x, y],
  )
  const onPointerLeave = useCallback(() => {
    x.set(0)
    y.set(0)
  }, [x, y])

  return { x: sx, y: sy, rotateX, rotateY, shadowX, onPointerMove, onPointerLeave }
}
