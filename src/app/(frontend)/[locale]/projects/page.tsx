import { ListingCards } from '@/components/ContentSections'
import { PageIntro, PageBody } from '@/components/InnerPage'
import { findPublished } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.projects.title, description: copy[locale].page.projects.intro, alternates: { canonical: `/${locale}/projects`, languages: { ar: '/ar/projects', en: '/en/projects' } } }
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const items = await findPublished<Record<string, any>>('projects', locale)
  return <><PageIntro locale={locale} title={copy[locale].page.projects.title} description={copy[locale].page.projects.intro} /><PageBody><ListingCards items={items} locale={locale} kind="projects" /></PageBody></>
}
