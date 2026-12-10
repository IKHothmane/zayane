'use client'
import Link from 'next/link'
import { useRef } from 'react'
import { useCart, useFavorites } from '@/lib/store'
import Icon from './Icon'

export function CountLink({ type }: { type: 'cart' | 'favorites' }) {
  const cart = useCart()
  const favorites = useFavorites()
  const isCart = type === 'cart'
  const count = isCart ? Object.values(cart).reduce((a, b) => a + b, 0) : favorites.length
  return (
    <Link
      href={isCart ? '/panier' : '/favoris'}
      className="icon-btn relative"
      aria-label={`${isCart ? 'Panier' : 'Favoris'} : ${count} article(s)`}
    >
      <Icon name={isCart ? 'bag' : 'heart'} />
      {count > 0 && (
        <span className="absolute top-0 right-0 min-w-4 rounded-full bg-cognac px-1 text-center text-[10px] text-white">
          {count}
        </span>
      )}
    </Link>
  )
}

export function MobileMenu({ links }: { links: [string, string][] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()
  const all: [string, string][] = [...links, ['/favoris', 'Favoris']]
  return (
    <div className="xl:hidden">
      <button
        type="button"
        className="icon-btn"
        aria-label="Ouvrir le menu"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="menu" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="drawer bg-ivory text-ink backdrop:bg-black/60"
      >
        <button
          type="button"
          className="icon-btn ml-auto"
          aria-label="Fermer le menu"
          onClick={close}
        >
          <Icon name="close" />
        </button>
        <nav aria-label="Navigation mobile" className="mt-4 grid">
          {all.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              className="flex min-h-12 items-center border-b border-ink/15 font-serif text-2xl"
            >
              {label}
            </Link>
          ))}
        </nav>
      </dialog>
    </div>
  )
}
