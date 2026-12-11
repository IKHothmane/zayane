import { formatPrice } from './catalogue'
import { business } from './config'
import { dayText, returnFeeText } from './merchant'

const contact = [business.contactEmail, business.contactPhone].filter(Boolean).join(' · ')
const { rates, handlingDays, transitDays, freeFrom } = business.shipping

export const delivery = {
  q: 'Livrez-vous partout au Maroc ?',
  a: [
    'Oui, ZAYANE livre au Maroc.',
    rates.length
      ? rates.map(({ label, price }) => `${label} : ${formatPrice(price)}.`).join(' ')
      : 'Les frais de livraison sont confirmés avant la validation de la commande.',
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
      a: `Délai de retour : ${policy.days} jours. ${policy.terms} ${returnFeeText(policy.fee)}`,
    }
  : null

export const faq = [
  {
    q: 'Comment commander ?',
    a: 'Cliquez sur « Commander » puis envoyez votre demande avec vos coordonnées. Nous confirmons la disponibilité et les frais de livraison avant validation.',
  },
  delivery,
  payment,
  {
    q: 'Quel sac permet de ranger les chaussures à part ?',
    a: 'Le Travel Sport possède un compartiment dédié qui sépare les chaussures des vêtements.',
  },
  {
    q: 'Comment entretenir mon sac ?',
    a: 'Dépoussiérez avec un chiffon doux et sec, évitez l’eau et le soleil prolongé, et laissez sécher à l’air libre.',
  },
  returns,
  contact ? { q: 'Comment contacter le service client ?', a: contact } : null,
].filter((item) => item !== null)
