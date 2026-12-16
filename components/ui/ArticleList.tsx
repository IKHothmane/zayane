import Link from 'next/link'
import { articles } from '@/lib/journal'
import Photo from './Photo'

export default function ArticleList({
  heading: Heading = 'h3',
  limit,
}: {
  heading?: 'h2' | 'h3'
  /** Nombre maximal d’articles (les plus récents d’abord) */
  limit?: number
}) {
  return (
    <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
      {articles.slice(0, limit).map((a) => (
        <li key={a.slug}>
          <Link href={`/journal/${a.slug}`} className="block">
            <Photo
              file={a.image}
              alt={a.alt}
              ratio="aspect-video"
              sizes="(min-width: 768px) 33vw, 100vw"
            />
            <Heading className="mt-4 text-2xl">{a.title}</Heading>
            <p className="mt-2 text-sm">{a.excerpt}</p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
