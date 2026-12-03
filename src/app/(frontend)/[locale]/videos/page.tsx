import { ListingCards } from '@/components/ContentSections'
import { PageIntro, PageBody } from '@/components/InnerPage'
import { findPublished } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.videos.title, description: copy[locale].page.videos.intro, alternates: { canonical: `/${locale}/videos`, languages: { ar: '/ar/videos', en: '/en/videos' } } }
}

export default async function VideosPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const items = await findPublished<Record<string, any>>('videos', locale)
  return <><PageIntro locale={locale} title={copy[locale].page.videos.title} description={copy[locale].page.videos.intro} /><PageBody><ListingCards items={items} locale={locale} kind="videos" /></PageBody></>
}
