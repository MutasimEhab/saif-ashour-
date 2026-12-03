import { PageIntro, PageBody, ServicesContent, PageBottomCTA } from '@/components/InnerPage'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.services.title, description: copy[locale].page.services.intro, alternates: { canonical: `/${locale}/services`, languages: { ar: '/ar/services', en: '/en/services' } } }
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  return <><PageIntro locale={locale} title={copy[locale].page.services.title} description={copy[locale].page.services.intro} /><PageBody><ServicesContent locale={locale} /><PageBottomCTA locale={locale} /></PageBody></>
}
