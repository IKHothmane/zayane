'use client'
import Script from 'next/script'
import { clarityId } from '@/lib/ga'

/**
 * Microsoft Clarity (cartes de chaleur et enregistrements de navigation) : chargé seulement quand
 * le visiteur a accepté la bannière. Les champs de saisie sont toujours masqués par Clarity.
 */
export default function Clarity({ granted }: { granted: boolean }) {
  if (!clarityId || !granted) return null
  return (
    <Script id="ms-clarity" strategy="afterInteractive">{`
(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window,document,"clarity","script",${JSON.stringify(clarityId)});
window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});
`}</Script>
  )
}
