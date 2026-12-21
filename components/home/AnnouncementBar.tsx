import { promo } from '@/lib/promo'

export default function AnnouncementBar() {
  return (
    <p className="bg-cognac px-2 py-2 text-center text-[10px] text-white sm:px-4 sm:text-xs sm:tracking-wide">
      <span className="promo-on block font-semibold sm:inline">
        {promo.banner}
        <span className="hidden sm:inline"> · </span>
      </span>
      Livraison gratuite partout au Maroc · Paiement à la livraison
    </p>
  )
}
