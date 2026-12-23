'use client'

/**
 * Avis client Google (Google Customer Reviews) : après une commande, Google propose au client de
 * recevoir un court questionnaire par e-mail après la livraison. Seulement si le client a donné son
 * e-mail (champ facultatif) ; c'est le client qui accepte ou refuse dans la fenêtre de Google.
 * Le programme « Avis client Google » doit être activé dans Merchant Center (compte Zayane Cuir).
 */

/** Identifiant Merchant Center (public). Vide : rien n'est affiché. */
export const merchantId = process.env.NEXT_PUBLIC_GCR_MERCHANT_ID ?? '5930776712'

export const emailPattern = /^[^\s@<>]{1,64}@[^\s@<>]{1,190}\.[a-z]{2,24}$/i

type Gapi = {
  load: (name: string, callback: () => void) => void
  surveyoptin: { render: (options: Record<string, string>) => void }
}

/** Date de livraison estimée : 2 jours (48 h maximum au Maroc), au format AAAA-MM-JJ. */
function deliveryDate() {
  const d = new Date(Date.now() + 2 * 86400000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(d)
}

const shown = new Set<string>()

/** Affiche la proposition de Google (une seule fois par commande). */
export function showGoogleReviewsOptIn(orderId: string, email: string) {
  if (!merchantId || !emailPattern.test(email) || shown.has(orderId)) return
  shown.add(orderId)
  const w = window as unknown as { renderOptIn?: () => void; gapi?: Gapi }
  w.renderOptIn = () => {
    w.gapi?.load('surveyoptin', () => {
      w.gapi?.surveyoptin.render({
        merchant_id: merchantId,
        order_id: orderId,
        email,
        delivery_country: 'MA',
        estimated_delivery_date: deliveryDate(),
        opt_in_style: 'BOTTOM_TRAY',
      })
    })
  }
  if (w.gapi?.surveyoptin) return w.renderOptIn()
  const script = document.createElement('script')
  script.src = 'https://apis.google.com/js/platform.js?onload=renderOptIn'
  script.async = true
  script.defer = true
  document.body.appendChild(script)
}
