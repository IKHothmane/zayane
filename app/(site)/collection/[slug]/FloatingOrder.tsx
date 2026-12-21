'use client'

import { useEffect, useRef } from 'react'
import { ShoppingBag } from 'lucide-react'
import styles from './product.module.css'

export default function FloatingOrder() {
  const anchor = useRef<HTMLDivElement>(null)
  const sliding = useRef(false)
  useEffect(() => {
    const node = anchor.current!
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let x = 0,
      y = 0
    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      node.removeAttribute('data-pull')
      node.style.removeProperty('--pull-x')
      node.style.removeProperty('--pull-y')
    }
    function move() {
      frame = 0
      const rect = node.getBoundingClientRect()
      const dx = x - rect.left - rect.width / 2
      const dy = y - rect.top - rect.height / 2
      const distance = Math.hypot(dx, dy)
      if (distance >= 165 || document.querySelector('dialog[open]')) return reset()
      const force = 0.55 * (1 - distance / 165)
      node.style.setProperty('--pull-x', dx * force + 'px')
      node.style.setProperty('--pull-y', dy * force + 'px')
      node.setAttribute('data-pull', '')
    }
    function track(event: PointerEvent) {
      if (event.pointerType === 'touch' || motion.matches) return
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(move)
    }
    window.addEventListener('pointermove', track)
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    window.addEventListener('scroll', reset)
    motion.addEventListener('change', reset)
    return () => {
      window.removeEventListener('pointermove', track)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      window.removeEventListener('scroll', reset)
      motion.removeEventListener('change', reset)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div ref={anchor} className={styles.magnet}>
      <button
        type="submit"
        form="product-order"
        aria-label="Commander"
        onClick={async (event) => {
          const button = event.currentTarget
          const form = button.form
          if (sliding.current) {
            event.preventDefault()
            return
          }
          if (
            !form ||
            !event.detail ||
            !button.animate ||
            !window.matchMedia(
              '(max-width: 899px) and (pointer: coarse) and (prefers-reduced-motion: no-preference)',
            ).matches
          )
            return

          event.preventDefault()
          sliding.current = true
          const rect = button.getBoundingClientRect()
          const x = window.innerWidth / 2 - rect.left - rect.width / 2
          const y = window.innerHeight / 2 - rect.top - rect.height / 2
          try {
            await button.animate(
              [
                { transform: 'none' },
                {
                  transform: 'translate(' + x * 0.2 + 'px,' + y * 0.55 + 'px) rotate(12deg)',
                  offset: 0.45,
                },
                { transform: 'translate(' + x + 'px,' + y + 'px) rotate(-6deg) scale(1.15)' },
              ],
              { duration: 560, easing: 'cubic-bezier(.35,0,.2,1)' },
            ).finished
          } finally {
            sliding.current = false
            if (
              button.isConnected &&
              button.form === form &&
              !document.querySelector('dialog[open]')
            )
              form.requestSubmit(button)
          }
        }}
        className={`${styles.buy} ${styles.floatingBuy}`}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={styles.spark}
            style={{ rotate: i * 137.5 + 'deg', animationDelay: -i * 83 + 'ms' }}
          />
        ))}
        <ShoppingBag size={24} aria-hidden />
      </button>
    </div>
  )
}
