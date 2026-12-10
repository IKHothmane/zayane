import { faq } from '@/lib/faq'

export function FaqList({ heading: Heading = 'h3' }: { heading?: 'h2' | 'h3' }) {
  return (
    <div className="border-t border-ink/20">
      {faq.map((item) => (
        <details key={item.q} className="group border-b border-ink/20">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3">
            <Heading className="!m-0 font-serif !text-xl md:!text-2xl">{item.q}</Heading>
            <span aria-hidden="true" className="group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="pb-5">{item.a}</p>
        </details>
      ))}
    </div>
  )
}

export default function FAQ() {
  return (
    <section className="py-16 md:py-24">
      <div className="wrap !max-w-3xl">
        <h2 className="mb-8 text-4xl md:text-5xl">Questions fréquentes</h2>
        <FaqList />
      </div>
    </section>
  )
}
