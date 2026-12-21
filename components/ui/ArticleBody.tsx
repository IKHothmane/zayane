import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { products } from '@/lib/catalogue'
import PromoPrice from '@/components/ui/PromoPrice'
import type { Article, Block } from '@/lib/journal'
import Photo from './Photo'

/** Transforme [libellé](/chemin) en lien interne et **texte** en gras. */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  const pattern = /\[([^\]]+)\]\((\/[^)\s]*)\)|\*\*([^*]+)\*\*/g
  let last = 0
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > last) parts.push(text.slice(last, index))
    parts.push(
      match[1] ? (
        <Link key={index} href={match[2]} className="underline underline-offset-4">
          {match[1]}
        </Link>
      ) : (
        <strong key={index}>{match[3]}</strong>
      ),
    )
    last = index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>)
}

function ProductLinks({ slugs }: { slugs: string[] }) {
  const items = slugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p) => p !== undefined)
  return (
    <ul className="mt-6 grid grid-cols-2 gap-4">
      {items.map((p) => (
        <li key={p.slug}>
          <Link href={`/collection/${p.slug}`} className="block">
            <Photo
              file={p.photo}
              alt={`${p.model}, ${p.seoTitle.toLowerCase()}`}
              ratio="aspect-[4/3]"
              fit="contain"
              sizes="(min-width: 768px) 24rem, 50vw"
            />
            <span className="mt-2 block font-serif text-xl">{p.model}</span>
            <span className="block text-sm">
              <PromoPrice price={p.price} />
            </span>
            <span className="mt-1 block text-sm underline underline-offset-4">Voir le sac</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function BlockView({ block }: { block: Block }) {
  if ('p' in block)
    return (
      <p>
        <RichText text={block.p} />
      </p>
    )
  if ('list' in block)
    return (
      <ul className="mt-3 list-disc space-y-2 pl-5">
        {block.list.map((item) => (
          <li key={item}>
            <RichText text={item} />
          </li>
        ))}
      </ul>
    )
  if ('table' in block)
    return (
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <caption className="mb-2 text-left text-ink/70">{block.table.caption}</caption>
          <thead>
            <tr>
              {block.table.head.map((cell) => (
                <th key={cell} scope="col" className="border-b border-ink/30 p-2 align-bottom">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} scope="row" className="border-b border-ink/10 p-2 font-medium">
                      {block.table.sources?.[cell] ? (
                        <a
                          className="underline underline-offset-4"
                          href={block.table.sources[cell]}
                        >
                          {cell}
                        </a>
                      ) : (
                        cell
                      )}
                    </th>
                  ) : (
                    <td key={c} className="border-b border-ink/10 p-2">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  return <ProductLinks slugs={block.products} />
}

export default function ArticleBody({ article }: { article: Article }) {
  return (
    <>
      {article.intro && (
        <p className="text-lg">
          <RichText text={article.intro} />
        </p>
      )}
      {article.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.text && (
            <p>
              <RichText text={s.text} />
            </p>
          )}
          {s.blocks?.map((block, i) => (
            <BlockView key={i} block={block} />
          ))}
        </section>
      ))}
    </>
  )
}
