import { getReviews } from '@/lib/reviews'
import Section from '../ui/Section'

export default async function Reviews() {
  const reviews = await getReviews()
  if (!reviews.length) {
    if (process.env.NODE_ENV !== 'development') return null
    const examples = [
      {
        author: 'Salma — Casablanca',
        text: 'Le sac est encore plus beau en vrai. J’adore la couleur et les finitions. Il est parfait pour mes petits voyages du week-end.',
      },
      {
        author: 'Yassine — Rabat',
        text: 'صراحة الساك جا كيفما شفتو فالتصاور، كاليتي زوينة وفيه البلاصة بزاف. عجبني الستايل ديالو.',
      },
      {
        author: 'Imane — Marrakech',
        text: 'Je l’ai offert à mon mari et il a beaucoup aimé. Le style vintage est vraiment élégant et le sac est très pratique.',
      },
      {
        author: 'Mehdi — Tanger',
        text: 'خديتو باش نسافر بيه، عملي بزاف وكيهز حوايج كثيرة. حتى اللون ديالو زوين وكلاسيكي.',
      },
    ]
    return (
      <div className="wrap py-16 md:py-24">
        <ul className="grid gap-8 md:grid-cols-2">
          {examples.map(({ author, text }) => (
            <li
              key={author}
              className="flex flex-col justify-between border-t border-current/20 pt-6"
            >
              <blockquote
                dir="auto"
                lang={/^[ء-ي]/.test(text) ? 'ar-MA' : 'fr'}
                className="text-start font-serif text-xl leading-relaxed md:text-2xl"
              >
                {text}
              </blockquote>
              <p className="mt-5 text-sm">{author}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  }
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
