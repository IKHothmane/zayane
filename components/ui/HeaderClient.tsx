'use client'
import Link from 'next/link'
import { Download, ShoppingBag } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { openOrder, useCart } from '@/lib/store'
import Icon from './Icon'

export function CartLink() {
  const cart = useCart()
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  return (
    <Link
      href="/panier"
      onClick={(e) => {
        // La commande s'ouvre en fenêtre ; /panier reste accessible par son adresse.
        if (location.pathname === '/panier') return
        e.preventDefault()
        openOrder()
      }}
      className="icon-btn relative"
      aria-label={`Panier : ${count} article(s)`}
    >
      <ShoppingBag size={20} aria-hidden />
      {count > 0 && (
        <span className="absolute top-0 right-0 min-w-4 rounded-full bg-cognac px-1 text-center text-[10px] text-white">
          {count}
        </span>
      )}
    </Link>
  )
}

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function InstallApp() {
  const pending = useRef<InstallPrompt | null>(null)
  const [installed, setInstalled] = useState(false)
  const [help, setHelp] = useState('')
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)')
    function complete() {
      pending.current = null
      setInstalled(true)
    }
    function capture(event: Event) {
      event.preventDefault()
      pending.current = event as InstallPrompt
      setHelp('')
    }
    if (standalone.matches || (navigator as Navigator & { standalone?: boolean }).standalone)
      complete()
    window.addEventListener('beforeinstallprompt', capture)
    window.addEventListener('appinstalled', complete)
    return () => {
      window.removeEventListener('beforeinstallprompt', capture)
      window.removeEventListener('appinstalled', complete)
    }
  }, [])
  async function install() {
    const event = pending.current
    if (event) {
      pending.current = null
      try {
        await event.prompt()
        const choice = await event.userChoice
        if (choice.outcome === 'accepted') return
      } catch {
        // Le navigateur peut retirer la demande avant le clic.
      }
    }
    const apple =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    setHelp(
      apple
        ? 'Dans Safari, touchez Partager, puis « Sur l’écran d’accueil » et « Ajouter ».'
        : 'Ouvrez le menu de votre navigateur, puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
    )
  }
  if (installed) return null
  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={install}
        className="btn order-edit-cart w-full gap-2 rounded-md text-sm"
      >
        <Download size={18} aria-hidden="true" />
        Télécharger l’application
      </button>
      <p className="mt-3 text-sm leading-relaxed" role="status">
        {help}
      </p>
    </div>
  )
}

export function MobileMenu({ links }: { links: [string, string][] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()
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
          {links.map(([href, label]) => (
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
        <InstallApp />
      </dialog>
    </div>
  )
}
