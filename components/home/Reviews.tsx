import { getReviews } from '@/lib/reviews'
import Section from '../ui/Section'

export default async function Reviews() {
  const reviews = await getReviews()
  if (!reviews.length) return null
  return (
    <Section title="Avis de nos clients">
      <ul className="grid gap-8 md:grid-cols-3">
        {reviews.map((r) => (
          <li key={r.id}>
            <p>
              {r.rating}/5 · {r.product}
            </p>
            <blockquote className="mt-2 font-serif text-2xl">{r.text}</blockquote>
            <p className="mt-2 text-sm">{r.author}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
