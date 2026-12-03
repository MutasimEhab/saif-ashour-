import { Search } from 'lucide-react'

import { ListingCards, SectionHeading } from '@/components/ContentSections'
import { PageIntro } from '@/components/InnerPage'
import { isLocale, type Locale } from '@/lib/copy'
import { searchPublished } from '@/lib/cms'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: locale === 'ar' ? 'البحث' : 'Search', robots: { index: false, follow: true } }
}

export default async function SearchPage({ params, searchParams }: Props) {
  const [{ locale: raw }, { q = '' }] = await Promise.all([params, searchParams])
  if (!isLocale(raw)) return null
  const locale = raw
  const query = q.trim().slice(0, 100)
  const results = await searchPublished(query, locale)
  return (
    <>
      <PageIntro eyebrow={locale === 'ar' ? 'استكشف المحتوى' : 'Explore the content'} title={locale === 'ar' ? 'البحث' : 'Search'} description={locale === 'ar' ? 'ابحث في المشاريع والموارد والمحتوى المنشور.' : 'Search projects, resources, and published content.'} locale={locale} />
      <section className="section"><div className="container">
        <form className="search-form" action={`/${locale}/search`} role="search">
          <label className="sr-only" htmlFor="search-query">{locale === 'ar' ? 'كلمات البحث' : 'Search terms'}</label>
          <input id="search-query" name="q" type="search" defaultValue={query} maxLength={100} placeholder={locale === 'ar' ? 'اكتب كلمة أو عبارة…' : 'Enter a word or phrase…'} />
          <button className="button button-primary" type="submit"><Search size={17} />{locale === 'ar' ? 'ابحث' : 'Search'}</button>
        </form>
        {query ? <>
          <SectionHeading eyebrow={locale === 'ar' ? 'النتائج' : 'Results'} title={locale === 'ar' ? `نتائج البحث عن «${query}»` : `Results for “${query}”`} locale={locale} />
          {results.length ? <ListingCards items={results} locale={locale} kind="search" /> : <p className="empty-message">{locale === 'ar' ? 'ما لقينا نتائج مطابقة. جرّب كلمات ثانية.' : 'No matching results. Try another search.'}</p>}
        </> : <p className="empty-message">{locale === 'ar' ? 'اكتب كلمة للبحث في المحتوى المنشور.' : 'Enter a term to search published content.'}</p>}
      </div></section>
    </>
  )
}
