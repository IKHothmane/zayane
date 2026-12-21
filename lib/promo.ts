/**
 * Offre temporaire : -20 % sur tous les sacs, jusqu’au 31 décembre 2026 à 23 h 59 (heure du Maroc).
 *
 * Tout le site lit ce fichier : prix affichés, panier, commande (Google Sheet, e-mail, WhatsApp),
 * données structurées Google et flux Merchant. À `endsAt`, tout revient seul au prix normal,
 * même sur les pages statiques (le navigateur choisit le prix affiché, voir `promoScript`).
 *
 * Pour arrêter l’offre plus tôt : mettre `endsAt` dans le passé et redéployer.
 * Pour une nouvelle offre : changer les valeurs ci-dessous.
 */
const percent = 20

export const promo = {
  percent,
  // Heure du Maroc (UTC+1 ; le passage à UTC+0 du ramadan ne commence qu’en février 2027).
  startsAt: '2026-12-21T00:00:00+01:00',
  endsAt: '2027-01-01T00:00:00+01:00',
  /** Dernier jour de l’offre, pour `priceValidUntil` (Google). */
  lastDay: '2026-12-31',
  badge: `-${percent} %`,
  until: 'jusqu’au 31 décembre',
  banner: `-${percent} % sur tous les sacs jusqu’au 31 décembre`,
}

const start = Date.parse(promo.startsAt)
const end = Date.parse(promo.endsAt)

/** L’offre est-elle en cours à cet instant ? */
export const isPromoActive = (now = Date.now()) => now >= start && now < end

/** L’offre est-elle en cours ou à venir ? (le flux Merchant l’annonce avec ses dates) */
export const isPromoPending = (now = Date.now()) => now < end

/** Prix réduit d’un sac, arrondi au dirham. */
export const discounted = (price: number) => Math.round((price * (100 - promo.percent)) / 100)

/** Prix à payer maintenant : réduit pendant l’offre, normal sinon. */
export const currentPrice = (price: number, now = Date.now()) =>
  isPromoActive(now) ? discounted(price) : price

/** Dates de l’offre au format du flux Google Merchant (2026-12-21T00:00+0100/2027-01-01T00:00+0100). */
export const promoFeedDates = [promo.startsAt, promo.endsAt]
  .map((date) => date.replace(/:\d\d(?=[+-]\d\d:\d\d$)/, '').replace(/([+-]\d\d):(\d\d)$/, '$1$2'))
  .join('/')

/**
 * Script lancé avant l’affichage de la page : pose `<html data-promo>` pendant l’offre.
 * Les pages sont générées au build ; c’est l’heure du visiteur qui décide quel prix montrer
 * (classes `promo-on` / `promo-off` dans globals.css), donc le prix normal revient à minuit sans redéploiement.
 */
export const promoScript = `(function(){var n=Date.now();if(n>=${start}&&n<${end})document.documentElement.setAttribute('data-promo','')})()`
