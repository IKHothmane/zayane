'use client'
import { Minus, Plus } from 'lucide-react'

/** Sélecteur de quantité avec boutons − et + (de 1 à max). */
export default function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  max = 10,
  className = '',
}: {
  value: number
  onChange: (value: number) => void
  label: string
  min?: number
  max?: number
  className?: string
}) {
  const btn =
    'grid size-11 place-items-center disabled:opacity-40 enabled:hover:bg-ink/5 enabled:cursor-pointer'
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex items-center justify-between overflow-hidden rounded-md border border-ink/20 bg-white ${className}`}
    >
      <button
        type="button"
        className={btn}
        aria-label="Diminuer la quantité"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} aria-hidden />
      </button>
      <output aria-live="polite" className="min-w-8 text-center text-sm font-semibold">
        {value}
      </output>
      <button
        type="button"
        className={btn}
        aria-label="Augmenter la quantité"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} aria-hidden />
      </button>
    </div>
  )
}
