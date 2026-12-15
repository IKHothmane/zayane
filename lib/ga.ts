/** Identifiant Google Analytics 4 (G-XXXXXXX), lu au moment du build. Vide : aucune mesure. */
export const gaId = process.env.NEXT_PUBLIC_GA_ID || ''

/** Choix du visiteur sur la mesure d'audience (bannière), dans le stockage local. */
export const CONSENT = 'zayane-consent'

/** Script placé tout en haut de la page (avant React) : file d'attente gtag et consentement refusé par défaut. */
export const gaBootstrap = gaId
  ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;var c=null;try{c=localStorage.getItem('${CONSENT}')}catch(e){}gtag('consent','default',{analytics_storage:c==='granted'?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('js',new Date());gtag('config','${gaId}');`
  : ''
