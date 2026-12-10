const items = ['Livraison partout au Maroc', 'Paiement à la livraison', 'Prix en dirhams']

export default function TrustBar() {
  return (
    <ul className="wrap flex flex-col items-center gap-2 border-b border-ink/10 py-6 text-sm md:flex-row md:justify-center md:gap-16">
      {items.map((label) => (
        <li key={label}>{label}</li>
      ))}
    </ul>
  )
}
