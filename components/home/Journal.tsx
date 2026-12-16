import Link from 'next/link'
import ArticleList from '../ui/ArticleList'
import Section from '../ui/Section'

export default function Journal() {
  return (
    <Section title="Journal et conseils">
      <ArticleList limit={3} />
      <Link href="/journal" className="btn mt-10">
        Tous les articles
      </Link>
    </Section>
  )
}
