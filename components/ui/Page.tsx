export default function Page({
  title,
  children,
  wide,
}: {
  title: string
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className={`wrap page prose ${wide ? '' : '!max-w-3xl'}`}>
      <h1 className="mb-8 text-4xl md:text-5xl">{title}</h1>
      {children}
    </div>
  )
}
