import ReviewForm from '@/components/home/ReviewForm'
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
import { brand, description, homeFullTitle, pageMetadata, site } from '@/lib/seo'
import styles from '@/components/home/home.module.css'

const base = pageMetadata(homeFullTitle, description, '/')
export const metadata: Metadata = { ...base, title: { absolute: homeFullTitle } }

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': site + '/#website',
          name: brand,
          alternateName: ['Zayane', 'ZAYANE Cuir', 'Zayane Maroc'],
          url: site,
          description,
          inLanguage: 'fr-MA',
          publisher: { '@id': `${site}/#organization` },
        }}
      />
      <ZayaneHero />
      <TrustBar />
      <FeaturedCollection />
      <div className={styles.editorial}>
        <div className={styles.story}>
          <BrandStory />
        </div>
        <Craftsmanship />
        <div className={styles.story}>
          <Lifestyle />
        </div>
        <div className={styles.comparison}>
          <BrandBenefits />
        </div>
        <Reviews />
        <ReviewForm />
        <Journal />
        <div className={styles.story}>
          <FAQ />
        </div>
        <div className={styles.newsletter}>
          <Newsletter />
        </div>
      </div>
    </>
  )
}
