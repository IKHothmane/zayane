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
    <div
      className={styles.product}
      style={
        background
          ? {
              backgroundImage: `url("${background}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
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
