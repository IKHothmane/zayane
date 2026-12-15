'use client'

import Image from 'next/image'
import { useId, useState, type ReactNode } from 'react'
import styles from './CollectionLamp.module.css'

export function CollectionLighting({
  heading,
  children,
}: {
  heading: ReactNode
  children: ReactNode
}) {
  const [lampOn, setLampOn] = useState(false)
  const id = useId()

  return (
    <div className={styles.display} data-lit={lampOn}>
      <div className={styles.top}>
        {heading}
        <button
          type="button"
          className={styles.lamp}
          role="switch"
          aria-checked={lampOn}
          aria-controls={id}
          onClick={() => setLampOn((on) => !on)}
        >
          <span>Allumer les lampes</span>
          <span className={styles.track} aria-hidden="true">
            <span className={styles.thumb} />
          </span>
        </button>
      </div>
      <div id={id}>{children}</div>
    </div>
  )
}

export default function CollectionLamp({
  children,
  background,
}: {
  children: ReactNode
  background?: string
}) {
  return (
    <div className={styles.product}>
      {background && (
        // Fond optimisé et chargé à la demande (et non plus un background CSS de taille d'origine).
        <Image
          src={background}
          alt=""
          fill
          quality={60}
          sizes="(min-width: 1200px) 25vw, (min-width: 660px) 46vw, 92vw"
          className={styles.backdrop}
        />
      )}
      {children}
      <div className={styles.fixture}>
        <Image
          src="/images/home/collection-lamp.webp"
          alt=""
          width={320}
          height={292}
          sizes="72px"
        />
      </div>
    </div>
  )
}
