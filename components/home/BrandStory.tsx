import Link from 'next/link'
import Photo from '../ui/Photo'

export default function BrandStory() {
  return (
    <section className="py-16 md:py-24">
      <div className="wrap grid items-center gap-10 md:grid-cols-2">
        <Photo
          file="notre-histoire.webp"
          alt="Patio marocain à arcades avec fontaine et zellige"
          ratio="aspect-[2/1]"
          sizes="(min-width: 768px) 50vw, 100vw"
        />
        <div className="md:px-10">
          <h2 className="text-4xl md:text-5xl">
            Une identité marocaine, une élégance intemporelle.
          </h2>
          <p className="mt-6">
            ZAYANE est une marque marocaine de maroquinerie. Nos quatre sacs de voyage reprennent les
            lignes géométriques de l’artisanat du pays, dans des formes pensées pour partir.
          </p>
          <Link href="/a-propos" className="btn mt-8">
            Découvrir notre histoire
          </Link>
        </div>
      </div>
    </section>
  )
}
