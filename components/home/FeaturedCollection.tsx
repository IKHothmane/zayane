import { products } from '@/lib/catalogue'
import Section from '../ui/Section'
import ProductCard from './ProductCard'

export default function FeaturedCollection() {
  return (
    <Section id="collection" title="Trois styles. Une signature.">
      <div className="grid grid-cols-1 gap-x-3 gap-y-10 min-[360px]:grid-cols-2 md:grid-cols-3 md:gap-8">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </Section>
  )
}
