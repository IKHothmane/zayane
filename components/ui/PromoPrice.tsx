import { formatPrice } from '@/lib/catalogue'
import { discounted, promo } from '@/lib/promo'

/**
 * Montant affiché pendant et hors de l’offre (lib/promo.ts). Les deux versions sont dans la page ;
 * `<html data-promo>` (posé par le navigateur) montre la bonne, même sur une page statique.
 */
export function PromoAmount({
  regular,
  sale,
  badge = false,
  text = false,
}: {
  regular: number
  sale: number
  /** Pastille « -10 % » après le prix réduit */
  badge?: boolean
  /** Version phrase : « 792 DH au lieu de 880 DH jusqu’au 31 décembre » */
  text?: boolean
}) {
  return (
    <>
      <span className="promo-on">
        {text ? (
          `${formatPrice(sale)} au lieu de ${formatPrice(regular)} ${promo.until}`
        ) : (
          <>
            <s className="mr-2 text-[0.7em] font-normal opacity-60">
              <span className="sr-only">Prix normal : </span>
              {formatPrice(regular)}
            </s>
            <span className="sr-only">Prix réduit : </span>
            {formatPrice(sale)}
            {badge && (
              <span className="ml-2 inline-block rounded-full bg-cognac px-2 py-0.5 align-middle text-xs font-semibold text-white">
                {promo.badge}
                <span className="sr-only"> {promo.until}</span>
              </span>
            )}
          </>
        )}
      </span>
      <span className="promo-off">{formatPrice(regular)}</span>
    </>
  )
}

/** Prix d’un sac (ou de `qty` sacs) : barré + réduit pendant l’offre, normal sinon. */
export default function PromoPrice({
  price,
  qty = 1,
  badge,
  text,
}: {
  price: number
  qty?: number
  badge?: boolean
  text?: boolean
}) {
  return (
    <PromoAmount regular={price * qty} sale={discounted(price) * qty} badge={badge} text={text} />
  )
}
