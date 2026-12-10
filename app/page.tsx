import type { Metadata } from 'next'
import BrandBenefits from '@/components/home/BrandBenefits'
import BrandStory from '@/components/home/BrandStory'
import Craftsmanship from '@/components/home/Craftsmanship'
import FAQ from '@/components/home/FAQ'
import FeaturedCollection from '@/components/home/FeaturedCollection'
import Journal from '@/components/home/Journal'
import Lifestyle from '@/components/home/Lifestyle'
import Newsletter from '@/components/home/Newsletter'
import Reviews from '@/components/home/Reviews'
import TrustBar from '@/components/home/TrustBar'
import JsonLd from '@/components/JsonLd'
import ZayaneHero from '@/components/ui/zayane-hero'
import { brand, site } from '@/lib/seo'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: brand,
          url: site,
          inLanguage: 'fr-MA',
          publisher: { '@id': `${site}/#organization` },
        }}
      />
      <ZayaneHero />
      <TrustBar />
      <FeaturedCollection />
      <BrandStory />
      <Craftsmanship />
      <Lifestyle />
      <BrandBenefits />
      <Reviews />
      <Journal />
      <FAQ />
      <Newsletter />
    </>
  )
}
