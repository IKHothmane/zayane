import { formatPrice, products } from './catalogue'
import { business } from './config'
import { dayText, returnFeeText } from './merchant'

const contact = [business.contactEmail, business.contactPhone].filter(Boolean).join(' · ')
const { rates, handlingDays, transitDays, freeFrom } = business.shipping

export const delivery = {
  q: 'Livrez-vous partout au Maroc ?',
  a: [
    'Oui, ZAYANE livre partout au Maroc : Casablanca, Rabat, Marrakech, Tanger, Fès, Agadir, Meknès, Oujda et toutes les autres villes. La livraison est gratuite.',
    business.shipping.timeframe,
    rates
      .filter(({ price }) => price > 0)
      .map(({ label, price }) => `${label} : ${formatPrice(price)}.`)
      .join(' '),
    freeFrom !== null ? `Livraison gratuite dès ${formatPrice(freeFrom)}.` : '',
    handlingDays ? `Préparation : ${dayText(handlingDays)}.` : '',
    transitDays ? `Transport : ${dayText(transitDays)}.` : '',
  ]
    .filter(Boolean)
    .join(' '),
}
export const payment = {
  q: 'Quels sont les moyens de paiement ?',
  a: 'Le paiement à la livraison, en dirhams, après confirmation de la commande.',
}

const policy = business.returns
export const returns = policy
  ? {
      q: 'Comment effectuer un retour ?',
      a: `${policy.terms} Après réception, le délai légal de rétractation est en principe de ${policy.days} jours. ${returnFeeText(policy.fee)}`.trim(),
    }
  : null

const prices = products.map((p) => p.price)
export const price = {
  q: 'Quel est le prix d’un sac de voyage en cuir au Maroc chez ZAYANE ?',
  a: `Nos sacs de voyage en cuir véritable coûtent de ${formatPrice(Math.min(...prices))} à ${formatPrice(Math.max(...prices))} : ${products
    .map((p) => `${p.model} ${formatPrice(p.price)}`)
    .join(
      ', ',
    )}. La livraison est gratuite partout au Maroc et le paiement se fait à la livraison.`,
}

export const faq = [
  {
    q: 'Comment commander ?',
    a: 'Cliquez sur « Commander » puis envoyez votre demande avec vos coordonnées. Nous confirmons la disponibilité avant validation. La livraison est gratuite au Maroc.',
  },
  price,
  delivery,
  payment,
  {
    q: 'Comment entretenir mon sac ?',
    a: 'Dépoussiérez avec un chiffon doux et sec, évitez l’eau et le soleil prolongé, et laissez sécher à l’air libre.',
  },
  returns,
  contact ? { q: 'Comment contacter le service client ?', a: contact } : null,
].filter((item) => item !== null)
