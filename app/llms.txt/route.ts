import { formatPrice, products } from '@/lib/catalogue'
import { articles } from '@/lib/journal'
import { description, site } from '@/lib/seo'

export const dynamic = 'force-static'

export function GET() {
  const text = [
    '# ZAYANE',
    `> ${description}`,
    '## Produits',
    ...products.map(
      (p) =>
        `- [${p.name}](${site}/collection/${p.slug}) : ${p.description} ${formatPrice(p.price)}.`,
    ),
    '## Informations',
    `- [Livraison et retours](${site}/livraison-retours)`,
    `- [Politique de remboursement](${site}/politique-de-remboursement)`,
    `- [Contact ZAYANE](${site}/contact)`,
    `- [Questions fréquentes](${site}/faq)`,
    ...articles.map((a) => `- [${a.title}](${site}/journal/${a.slug})`),
  ].join('\n')
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
