'use client'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

function subscribe(callback: () => void) {
  window.addEventListener('scroll', callback, { passive: true })
  return () => window.removeEventListener('scroll', callback)
}

/** Sur l'accueil : transparent sur le hero, puis flouté au défilement. Ailleurs : ivoire. */
export default function HeaderShell({ children }: { children: React.ReactNode }) {
  const home = usePathname() === '/'
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 8,
    () => false,
  )
  const theme = !home
    ? 'border-ink/10 bg-ivory'
    : scrolled
      ? 'header-dark border-[#F5EFE6]/10 bg-[#14110E]/80 text-[#F5EFE6] backdrop-blur-md'
      : 'header-dark border-transparent text-[#F5EFE6]'
  return (
    <header
      className={`sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)] transition-colors ${theme}`}
    >
      {children}
    </header>
  )
}
