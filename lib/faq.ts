import { business } from './config'

const contact = [business.contactEmail, business.contactPhone].filter(Boolean).join(' · ')

export const delivery = {
  q: 'Livrez-vous partout au Maroc ?',
  a:
    business.deliveryDetails ?? 'Oui. Les frais sont confirmés avant la validation de la commande.',
}
export const payment = {
  q: 'Quels sont les moyens de paiement ?',
  a: 'Le paiement à la livraison, en dirhams, après confirmation de la commande.',
}
export const returns = business.returnPolicy
  ? { q: 'Comment effectuer un retour ?', a: business.returnPolicy }
  : null

// Une question sans réponse réelle reste masquée tant que lib/config.ts n'est pas rempli.
export const faq = [
  {
    q: 'Comment commander ?',
    a: 'Ajoutez un modèle au panier puis envoyez votre demande avec vos coordonnées. Nous confirmons la disponibilité et les frais de livraison avant validation.',
  },
  delivery,
  payment,
  {
    q: 'Comment entretenir mon sac ?',
    a: 'Dépoussiérez avec un chiffon doux et sec, évitez l’eau et le soleil prolongé, et laissez sécher à l’air libre.',
  },
  returns,
  contact ? { q: 'Comment contacter le service client ?', a: contact } : null,
].filter((item) => item !== null)
