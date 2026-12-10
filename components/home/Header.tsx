import Image from 'next/image'
import Link from 'next/link'
import { navigation } from '@/lib/navigation'
import { Search, User } from 'lucide-react'
import { CountLink, MobileMenu } from '../ui/HeaderClient'
import HeaderShell from '../ui/HeaderShell'

export default function Header() {
  return (
    <HeaderShell>
      <div className="wrap flex min-h-16 items-center gap-1">
        <MobileMenu links={navigation} />
        <Link
          href="/"
          className="mr-auto flex min-h-11 items-center gap-2 font-serif text-xl tracking-[.15em]"
        >
          <Image src="/logo.png" width={54} height={36} alt="" className="max-[379px]:hidden" />
          ZAYANE
        </Link>
        <nav aria-label="Navigation principale" className="mr-6 hidden gap-6 text-sm xl:flex">
          {navigation.map(([href, label]) => (
            <Link key={href} href={href} className="flex min-h-11 items-center hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/recherche" className="icon-btn" aria-label="Rechercher un produit">
          <Search size={22} strokeWidth={1.25} aria-hidden="true" />
        </Link>
        <Link href="/compte" className="icon-btn" aria-label="Compte client">
          <User size={22} strokeWidth={1.25} aria-hidden="true" />
        </Link>
        <div className="hidden sm:flex">
          <CountLink type="favorites" />
        </div>
        <CountLink type="cart" />
      </div>
    </HeaderShell>
  )
}
