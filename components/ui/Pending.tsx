import Page from './Page'

/** Page légale à rédiger avant l'ouverture de la boutique. */
export default function Pending({ title, items }: { title: string; items: string[] }) {
  return (
    <Page title={title}>
      <p>Ce document est en cours de rédaction. Il précisera :</p>
      <ul className="mt-4 list-disc pl-5">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </Page>
  )
}
