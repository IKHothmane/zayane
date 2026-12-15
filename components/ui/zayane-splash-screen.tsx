'use client'
import { useSplashScreen } from '@/hooks/use-splash-screen'

// Accueil uniquement (jamais sur les pages produit). Une fois par visite (onglet), ou avec ?intro pour la revoir. Sans JavaScript ou sans stockage : rien.
const decide = `try{if(location.pathname==='/'&&(new URLSearchParams(location.search).has('intro')||!sessionStorage.getItem('zayane-intro'))){sessionStorage.setItem('zayane-intro','1');document.documentElement.setAttribute('data-splash','')}}catch(e){}`

export default function ZayaneSplashScreen() {
  const { ref, skip, onAnimationEnd } = useSplashScreen()
  return (
    <>
      <script
        type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: decide }}
      />
      <div ref={ref} className="splash" onAnimationEnd={onAnimationEnd}>
        <div aria-hidden="true" className="text-center">
          <p className="splash-name">
            {Array.from('ZAYANE', (letter, i) => (
              <span key={i} style={{ '--i': i } as React.CSSProperties}>
                {letter}
              </span>
            ))}
          </p>
          <span className="splash-line" />
          <p className="splash-tag">MAROQUINERIE D’EXCEPTION</p>
        </div>
        <button type="button" className="splash-skip" onClick={skip}>
          Passer l’introduction
        </button>
      </div>
    </>
  )
}
