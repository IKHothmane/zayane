'use client'
import Script from 'next/script'
import { metaPixelId } from '@/lib/ga'

/**
 * Pixel Meta : chargé seulement quand le visiteur a accepté la mesure d'audience (bannière).
 * Le code est celui fourni par Meta ; la balise <noscript> est volontairement omise, car elle
 * enverrait un évènement sans consentement.
 */
export default function MetaPixel({ granted }: { granted: boolean }) {
  if (!metaPixelId || !granted) return null
  return (
    <Script id="meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${metaPixelId}');
fbq('track', 'PageView');
`}</Script>
  )
}
