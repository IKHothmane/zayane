import Image from 'next/image'
import { image } from '@/lib/images'

type Props = {
  file: string
  alt: string
  ratio?: string
  sizes?: string
  className?: string
  fit?: 'cover' | 'contain'
}

export default function Photo({
  file,
  alt,
  ratio = 'aspect-[4/5]',
  sizes = '100vw',
  className = '',
  fit = 'cover',
}: Props) {
  const src = image(file)
  return (
    <div className={`relative overflow-hidden bg-sand ${ratio} ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={fit === 'contain' ? 'object-contain' : 'object-cover'}
        />
      ) : (
        <div className="absolute inset-0 grid place-content-center gap-1 p-3 text-center text-xs text-ink/70">
          <span>Photo à venir</span>
          <span className="break-all">{file}</span>
        </div>
      )}
    </div>
  )
}
