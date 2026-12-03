import { ListingCards } from '@/components/ContentSections'
import { PageIntro, PageBody } from '@/components/InnerPage'
import { findPublished } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.achievements.title, description: copy[locale].page.achievements.intro, alternates: { canonical: `/${locale}/achievements`, languages: { ar: '/ar/achievements', en: '/en/achievements' } } }
}

export default async function AchievementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const items = await findPublished<Record<string, any>>('achievements', locale)
  return <><PageIntro locale={locale} title={copy[locale].page.achievements.title} description={copy[locale].page.achievements.intro} /><PageBody><ListingCards items={items} locale={locale} kind="achievements" /></PageBody></>
}
