/** Identifiant Google Analytics 4 (G-XXXXXXX), lu au moment du build. Vide : aucune mesure. */
export const gaId = process.env.NEXT_PUBLIC_GA_ID || ''

/** Meta Pixel (Facebook / Instagram). Identifiant public ; le pixel ne se charge qu'après acceptation de la bannière. */
export const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID || '1685096316968203'

/** Identifiant de projet Microsoft Clarity, lu au build. Vide : Clarity n’est pas chargé. */
export const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID || ''

/** Évènement émis quand le visiteur fait son choix dans la bannière. */
export const CONSENT_EVENT = 'zayane-consent-change'

/** Choix du visiteur sur la mesure d'audience (bannière), dans le stockage local. */
// Avec Clarity, nouvelle clé : un accord donné avant les enregistrements de navigation ne les couvre pas.
export const CONSENT = clarityId ? 'zayane-consent-2' : 'zayane-consent'

/** Script placé tout en haut de la page (avant React) : file d'attente gtag et consentement refusé par défaut. */
export const gaBootstrap = gaId
  ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;var c=null;try{c=localStorage.getItem('${CONSENT}')}catch(e){}gtag('consent','default',{analytics_storage:c==='granted'?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('js',new Date());gtag('config','${gaId}');`
  : ''
