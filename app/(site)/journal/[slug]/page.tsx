import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import ArticleBody from '@/components/ui/ArticleBody'
import Page from '@/components/ui/Page'
import Photo from '@/components/ui/Photo'
import { image } from '@/lib/images'
import { articles, wordCount } from '@/lib/journal'
import { organizationId } from '@/lib/merchant'
import { brand, breadcrumb, pageMetadata, site } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

const longDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'UTC' })

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = articles.find((a) => a.slug === slug)
  if (!a) return { title: 'Article introuvable', robots: { index: false } }
  const metadata = pageMetadata(a.title, a.excerpt, `/journal/${slug}`)
  const src = image(a.image)
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: 'article',
      publishedTime: a.date,
      modifiedTime: a.updated ?? a.date,
      ...(src ? { images: [{ url: src, alt: a.alt }] } : {}),
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const a = articles.find((a) => a.slug === slug)
  if (!a) notFound()
  const url = `${site}/journal/${slug}`
  const src = image(a.image)
  const related = (a.related ?? [])
    .map((s) => articles.find((other) => other.slug === s))
    .filter((other) => other !== undefined)
  return (
    <Page title={a.title}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: a.title,
          description: a.excerpt,
          image: src ? [site + src] : undefined,
          datePublished: a.date,
          dateModified: a.updated ?? a.date,
          wordCount: wordCount(a),
          inLanguage: 'fr-MA',
          author: { '@type': 'Organization', name: brand, url: `${site}/a-propos` },
          publisher: { '@id': organizationId },
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          url,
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
        · <time dateTime={a.date}>{longDate(a.date)}</time>
        {a.updated && a.updated !== a.date && (
          <>
            {' '}
            · Mis à jour le <time dateTime={a.updated}>{longDate(a.updated)}</time>
          </>
        )}
      </p>
      <Photo file={a.image} alt={a.alt} ratio="aspect-video" className="mt-4 mb-6" />
      <ArticleBody article={a} />
      {related.length > 0 && (
        <section aria-labelledby="related-articles" className="mt-10">
          <h2 id="related-articles">À lire aussi</h2>
          <ul className="mt-4 space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/journal/${r.slug}`}
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Link href="/journal" className="btn mt-10">
        Tous les articles
      </Link>
    </Page>
  )
}
