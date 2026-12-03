import { EmptyState } from '@/components/ContentSections'
import { PageIntro, PageBody, RichTextPlain } from '@/components/InnerPage'
import { findPublished } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.faq.title, description: copy[locale].page.faq.intro, alternates: { canonical: `/${locale}/faq`, languages: { ar: '/ar/faq', en: '/en/faq' } } }
}

export default async function FAQPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const items = await findPublished<Record<string, any>>('faqs', locale)
  return <><PageIntro locale={locale} title={copy[locale].page.faq.title} description={copy[locale].page.faq.intro} /><PageBody>
    {items.length ? <div className="faq-list">{items.map((item) => <details className="faq-item" key={item.id}><summary>{item.question}</summary><div className="faq-answer"><RichTextPlain value={item.answer} /></div></details>)}</div> : <EmptyState locale={locale} />}
  </PageBody></>
}
