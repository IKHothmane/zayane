type Props = {
  id?: string
  title: string
  intro?: string
  children: React.ReactNode
  className?: string
}

export default function Section({ id, title, intro, children, className = '' }: Props) {
  return (
    <section id={id} className={`py-16 md:py-24 ${className}`}>
      <div className="wrap">
        <h2 className="text-4xl md:text-5xl">{title}</h2>
        {intro && <p className="mt-4 max-w-2xl">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}
