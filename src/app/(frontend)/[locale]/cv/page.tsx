import { Download, Printer } from 'lucide-react'

import { PageIntro, PageBody } from '@/components/InnerPage'
import { PrintButton } from '@/components/PrintButton'
import { findPublished, getPublicProfile } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.cv.title, description: copy[locale].page.cv.intro, alternates: { canonical: `/${locale}/cv`, languages: { ar: '/ar/cv', en: '/en/cv' } } }
}

export default async function CVPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const t = copy[locale]
  const [profile, entries] = await Promise.all([getPublicProfile(locale), findPublished<Record<string, any>>('cv-entries', locale, 100)])
  const cvPdf = profile.cvPdf && typeof profile.cvPdf === 'object' ? profile.cvPdf : null
  const sectionNames: Record<string, string> = locale === 'ar' ? {
    education: 'التعليم والمؤهلات', experience: 'الخبرة المهنية', teaching: 'الخبرة الأكاديمية', training: 'التدريب', skills: 'المهارات', certificates: 'الشهادات', languages: 'اللغات',
  } : {
    education: 'Education & qualifications', experience: 'Professional experience', teaching: 'Academic experience', training: 'Training', skills: 'Skills', certificates: 'Certificates', languages: 'Languages',
  }
  const groups = Object.entries(sectionNames).map(([key, label]) => ({ key, label, items: entries.filter((entry) => entry.section === key) })).filter((group) => group.items.length)
  return <><PageIntro locale={locale} title={t.page.cv.title} description={t.page.cv.intro} /><PageBody>
    <div className="cv-toolbar"><span className="quiet-note">{locale === 'ar' ? 'تُعرض التفاصيل التي أُضيفت واعتمدت من لوحة التحكم.' : 'Only details added and approved through the dashboard are shown.'}</span><PrintButton><Printer size={16} />{locale === 'ar' ? 'طباعة السيرة' : 'Print CV'}</PrintButton></div>
    {(profile.displayName || profile.professionalTitle || profile.qualification || profile.teachingStartYear || profile.universityCoursesTaught) && <section className="cv-profile-card">
      <p className="eyebrow">{locale === 'ar' ? 'الملف المهني' : 'Professional profile'}</p>
      {profile.displayName && <h2>{profile.displayName}</h2>}
      {profile.professionalTitle && <p>{profile.professionalTitle}</p>}
      {profile.qualification && <div className="cv-credential"><span>{t.qualificationLabel}</span><strong>{profile.qualification}</strong></div>}
      {(profile.teachingStartYear || profile.universityCoursesTaught) && <div className="cv-facts">{profile.teachingStartYear && <span>{locale === 'ar' ? `التدريس الجامعي منذ ${profile.teachingStartYear}` : `University teaching since ${profile.teachingStartYear}`}</span>}{profile.universityCoursesTaught && <span>{locale === 'ar' ? `${profile.universityCoursesTaught} مقررًا جامعيًا` : `${profile.universityCoursesTaught} university courses taught`}</span>}</div>}
    </section>}
    {groups.length ? <div className="cv-groups">{groups.map((group) => <section className="cv-group" key={group.key}><h2>{group.label}</h2><div className="cv-timeline">{group.items.map((item) => <article className="cv-entry" key={item.id}><span className="timeline-dot" /><div><h3>{item.title}</h3>{item.organization && <p className="cv-org">{item.organization}{item.location ? ` · ${item.location}` : ''}</p>}{item.description && <p>{item.description}</p>}</div></article>)}</div></section>)}</div> : <div className="empty-state"><h3>{t.emptyTitle}</h3><p>{t.emptyText}</p></div>}
    {cvPdf?.url ? <a className="cv-download-note cv-download-link" href={cvPdf.url} target="_blank" rel="noreferrer"><Download size={18} /><span>{locale === 'ar' ? 'تحميل السيرة الذاتية بصيغة PDF' : 'Download CV as PDF'}</span></a> : <div className="cv-download-note"><Download size={18} /><p>{locale === 'ar' ? 'ارفع ملف PDF من لوحة التحكم ← الملف الشخصي ← ملف السيرة الذاتية.' : 'Upload a PDF from Dashboard → Profile → CV file.'}</p></div>}
  </PageBody></>
}
