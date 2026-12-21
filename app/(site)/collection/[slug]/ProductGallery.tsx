'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, ShoppingBag, X, ZoomIn } from 'lucide-react'
import styles from './product.module.css'

export type ProductImage = { src: string; alt: string }

export default function ProductGallery({
  photos,
  video,
}: {
  photos: ProductImage[]
  video?: string
}) {
  const [active, setActive] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLVideoElement>(null)
  const videoDialog = useRef<HTMLDialogElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const current = photos[active]
  const move = (step: number) =>
    setActive((index) => (index + step + photos.length) % photos.length)

  return (
    <section
      aria-label="Galerie produit"
      onKeyDown={(event) => {
        if (videoDialog.current?.open) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <div
        className={styles.gallery}
        onTouchStart={(event) => {
          const finger = event.touches[0]
          touch.current = { x: finger.clientX, y: finger.clientY }
        }}
        onTouchCancel={() => {
          touch.current = null
        }}
        onTouchEnd={(event) => {
          const start = touch.current
          touch.current = null
          if (!start) return
          const finger = event.changedTouches[0]
          const dx = finger.clientX - start.x
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(finger.clientY - start.y))
            move(dx < 0 ? 1 : -1)
        }}
      >
        <button
          className={styles.imageButton}
          type="button"
          aria-label="Agrandir la photo"
          onClick={() => dialog.current?.showModal()}
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse') return
            const box = event.currentTarget.getBoundingClientRect()
            event.currentTarget.style.setProperty(
              '--zx',
              `${((event.clientX - box.left) / box.width) * 100}%`,
            )
            event.currentTarget.style.setProperty(
              '--zy',
              `${((event.clientY - box.top) / box.height) * 100}%`,
            )
          }}
        >
          {photos.map((photo, index) => (
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              aria-hidden={index !== active}
              fill
              preload={index === 0}
              sizes="(min-width: 900px) 120vw, 94vw"
              className={index === active ? styles.activeImage : undefined}
            />
          ))}
          <span className={styles.zoom}>
            <ZoomIn size={20} aria-hidden />
          </span>
        </button>
        {video && (
          <button
            type="button"
            className="absolute bottom-3 left-3 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm text-white"
            aria-haspopup="dialog"
            onClick={() => {
              videoDialog.current?.showModal()
              player.current?.play().catch(() => {})
            }}
          >
            <Play size={16} aria-hidden="true" />
            Voir la vidéo
          </button>
        )}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              className={styles.previous}
              onClick={() => move(-1)}
              aria-label="Photo précédente"
            >
              <ChevronLeft aria-hidden />
            </button>
            <button
              type="button"
              className={styles.next}
              onClick={() => move(1)}
              aria-label="Photo suivante"
            >
              <ChevronRight aria-hidden />
            </button>
          </>
        )}
      </div>
      <div className={styles.thumbnails}>
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={index === active}
            aria-label={photo.alt}
          >
            <Image src={photo.src} alt="" fill sizes="96px" />
          </button>
        ))}
      </div>
      {video && (
        <dialog
          ref={videoDialog}
          aria-label="ZAYANE Heritage"
          className="fixed inset-0 m-auto overflow-hidden rounded-xl bg-black p-0 backdrop:bg-black/80"
          onClose={() => player.current?.pause()}
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close()
          }}
        >
          <video
            ref={player}
            controls
            playsInline
            preload="none"
            src={video}
            aria-label="ZAYANE Heritage"
            className={styles.productVideo}
          />
          <button
            type="button"
            aria-label="Fermer la lecture"
            className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-black/70 text-white"
            onClick={() => videoDialog.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </dialog>
      )}
      <dialog ref={dialog} className={styles.dialog} aria-label="Photo agrandie">
        <button
          className={styles.closeZoom}
          type="button"
          aria-label="Fermer le zoom"
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden />
        </button>
        <Image src={current.src} alt={current.alt} width={1600} height={1200} sizes="96vw" />
        <div className={styles.zoomOrder}>
          <button
            type="submit"
            form="product-order"
            className={styles.buy}
            onClick={() => dialog.current?.close()}
          >
            <ShoppingBag size={18} aria-hidden />
            Commander
          </button>
        </div>
      </dialog>
    </section>
  )
}
