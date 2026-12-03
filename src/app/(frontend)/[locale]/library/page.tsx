import Link from 'next/link'
import { BookOpen, ArrowUpLeft, ArrowUpRight } from 'lucide-react'

import { ListingCards } from '@/components/ContentSections'
import { PageIntro, PageBody } from '@/components/InnerPage'
import { findPublished } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.library.title, description: copy[locale].page.library.intro, alternates: { canonical: `/${locale}/library`, languages: { ar: '/ar/library', en: '/en/library' } } }
}

export default async function LibraryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const items = await findPublished<Record<string, any>>('library-items', locale)
  return <><PageIntro locale={locale} title={copy[locale].page.library.title} description={copy[locale].page.library.intro} /><PageBody>
    {items.length > 0 ? <ListingCards items={items} locale={locale} kind="library" /> : <div className="library-empty library-empty-page"><span><BookOpen size={24} /></span><h2>{copy[locale].emptyTitle}</h2><p>{copy[locale].noResults}</p><p className="quiet-note">{locale === 'ar' ? 'لا تُنشر الكتب أو الملفات إلا بعد اعتماد حقوق استخدامها.' : 'Books and files are published only after usage rights are approved.'}</p></div>}
    <div className="page-bottom-cta"><p>{locale === 'ar' ? 'هل تبحث عن مورد محدد أو ترغب بالاستفسار عن مادة تعليمية؟' : 'Looking for a particular resource or asking about learning material?'}</p><Link className="text-link" href={`/${locale}/contact`}>{copy[locale].sendInquiry}{locale === 'ar' ? <ArrowUpLeft size={16} /> : <ArrowUpRight size={16} />}</Link></div>
  </PageBody></>
}
