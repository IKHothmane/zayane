import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import Page from '@/components/ui/Page'
import Photo from '@/components/ui/Photo'
import { articles } from '@/lib/journal'
import { breadcrumb, pageMetadata, site } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = articles.find((a) => a.slug === slug)
  return a
    ? pageMetadata(a.title, a.excerpt, `/journal/${slug}`)
    : { title: 'Article introuvable', robots: { index: false } }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const a = articles.find((a) => a.slug === slug)
  if (!a) notFound()
  return (
    <Page title={a.title}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          datePublished: a.date,
          inLanguage: 'fr-MA',
          author: { '@type': 'Organization', name: 'ZAYANE', url: `${site}/a-propos` },
          mainEntityOfPage: `${site}/journal/${slug}`,
        }}
      />
      <JsonLd
        data={breadcrumb([
          ['Journal', '/journal'],
          [a.title, `/journal/${slug}`],
        ])}
      />
      <p className="text-sm">
        Par{' '}
        <Link href="/a-propos" className="underline">
          ZAYANE
        </Link>{' '}
        ·{' '}
        <time dateTime={a.date}>
          {new Date(a.date).toLocaleDateString('fr-FR', { dateStyle: 'long' })}
        </time>
      </p>
      <Photo file={a.image} alt={a.alt} ratio="aspect-video" className="mt-4" />
      {a.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          <p>{s.text}</p>
        </section>
      ))}
      <Link href="/journal" className="btn mt-10">
        Tous les articles
      </Link>
    </Page>
  )
}
