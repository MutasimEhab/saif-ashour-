import { ArrowDown, ArrowUpLeft, ArrowUpRight, BookOpen, BriefcaseBusiness, CalendarDays, Download, ExternalLink, FileCheck2, GraduationCap, Mail, MessageCircle, Printer, Trophy } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { PageBody, PageIntro } from '@/components/InnerPage'
import { PrintButton } from '@/components/PrintButton'
import { findPublished, getPublicProfile } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

type CVEntry = {
  id: number | string
  section: string
  title?: string | null
  organization?: string | null
  location?: string | null
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  sortOrder?: number | null
}

type CVGroup = { key: string; title: string; icon: LucideIcon; type: 'entry' | 'publication' | 'achievement'; items: Record<string, any>[] }

const sectionKeys = ['education', 'experience', 'teaching', 'training', 'skills', 'certificates', 'languages'] as const

function formatYear(value: string | number | null | undefined, locale: Locale) {
  if (!value) return ''
  const date = typeof value === 'number' ? new Date(value, 0, 1) : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', { year: 'numeric' }).format(date)
}

function safeHref(value?: string | null) {
  if (!value) return null
  if (value.startsWith('/') && !value.startsWith('//')) return value
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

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
  const ar = locale === 'ar'
  const [profile, entries, achievements, library] = await Promise.all([
    getPublicProfile(locale),
    findPublished<CVEntry>('cv-entries', locale, 100),
    findPublished<Record<string, any>>('achievements', locale, 100),
    findPublished<Record<string, any>>('library-items', locale, 100),
  ])

  const portrait = profile.portrait && typeof profile.portrait === 'object' ? profile.portrait : null
  const portraitUrl = portrait?.url || '/media/saif-ashour-profile.webp'
  const whatsappNumber = String(profile.whatsapp || '').replace(/\D/g, '')
  const cvPdf = profile.cvPdf && typeof profile.cvPdf === 'object' ? profile.cvPdf : null
  const sectionNames: Record<(typeof sectionKeys)[number], string> = ar ? {
    education: 'المؤهلات العلمية', experience: 'الخبرة المهنية', teaching: 'الخبرة الأكاديمية والتدريس', training: 'التدريب', skills: 'المهارات', certificates: 'الشهادات', languages: 'اللغات',
  } : {
    education: 'Education & qualifications', experience: 'Professional experience', teaching: 'Academic experience & teaching', training: 'Training', skills: 'Skills', certificates: 'Certificates', languages: 'Languages',
  }

  const cvGroups: CVGroup[] = sectionKeys.map((key): CVGroup => ({
    key,
    title: sectionNames[key],
    icon: key === 'education' ? GraduationCap : key === 'experience' || key === 'teaching' ? BriefcaseBusiness : FileCheck2,
    type: 'entry',
    items: entries.filter((entry) => entry.section === key).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)) as Record<string, any>[],
  })).filter((group) => group.items.length)

  const publications = library.filter((item) => item.type === 'book' || item.type === 'paper')
  if (publications.length) cvGroups.unshift({
    key: 'publications',
    title: ar ? 'الكتب والأبحاث المنشورة' : 'Books & published research',
    icon: BookOpen,
    type: 'publication',
    items: publications,
  })

  if (achievements.length) cvGroups.push({
    key: 'achievements',
    title: ar ? 'الإنجازات والجوائز' : 'Achievements & awards',
    icon: Trophy,
    type: 'achievement',
    items: achievements,
  })

  const profileName = profile.displayName || (ar ? 'سيف شعبان محمود عاشور' : 'Saif Shaaban Mahmoud Ashour')
  const profileTitle = profile.professionalTitle || t.role
  const totalRecords = cvGroups.reduce((count, group) => count + group.items.length, 0)
  const UpArrow = ar ? ArrowUpLeft : ArrowUpRight
  const resumeSections = [
    { id: 'cv-profile', label: ar ? 'البيانات الشخصية' : 'Personal details' },
    ...cvGroups.map((group) => ({ id: `cv-${group.key}`, label: group.title })),
  ]

  return <>
    <PageIntro locale={locale} eyebrow={ar ? 'السيرة الذاتية' : 'Curriculum vitae'} title={t.page.cv.title} description={t.page.cv.intro} />
    <PageBody>
      <div className="cv-toolbar">
        <span className="quiet-note">{ar ? 'المعلومات المعروضة مأخوذة من الملف المهني والمحتوى المنشور.' : 'Details shown here come from the professional profile and published content.'}</span>
        <div className="cv-toolbar-actions">
          {cvPdf?.url && <a className="button button-primary cv-download-button" href={cvPdf.url} target="_blank" rel="noreferrer"><Download size={16} />{ar ? 'تحميل PDF' : 'Download PDF'}<UpArrow size={15} /></a>}
          <PrintButton><Printer size={16} />{ar ? 'طباعة السيرة' : 'Print CV'}</PrintButton>
        </div>
      </div>

      <nav className="cv-contents" aria-label={ar ? 'أقسام السيرة الذاتية' : 'CV sections'}>
        <span>{ar ? 'انتقل إلى' : 'Jump to'}</span>
        {resumeSections.map((section) => <a href={`#${section.id}`} key={section.id}>{section.label}<ArrowDown size={13} /></a>)}
      </nav>

      <section className="cv-profile-card" id="cv-profile">
        <div className="cv-profile-photo-wrap"><img className="cv-profile-photo" src={portraitUrl} alt={portrait?.alt || (ar ? 'الصورة الشخصية لسيف شعبان محمود عاشور' : 'Portrait of Saif Shaaban Mahmoud Ashour')} /></div>
        <div className="cv-profile-main">
          <p className="eyebrow">{ar ? 'البيانات الشخصية والتواصل' : 'Personal details & contact'}</p>
          <h2>{profileName}</h2>
          <p className="cv-profile-title">{profileTitle}</p>
          {profile.qualification && <p className="cv-profile-qualification"><GraduationCap size={16} />{profile.qualification}</p>}
          {profile.introduction && <p className="cv-profile-intro">{profile.introduction}</p>}
          <div className="cv-facts">
            {profile.teachingStartYear && <span><CalendarDays size={15} />{ar ? `التدريس الجامعي منذ ${profile.teachingStartYear}` : `University teaching since ${profile.teachingStartYear}`}</span>}
            {profile.universityCoursesTaught && <span><BookOpen size={15} />{ar ? `${profile.universityCoursesTaught} مساقًا جامعيًا` : `${profile.universityCoursesTaught} university courses`}</span>}
            {profile.email && <a href={`mailto:${profile.email}`}><Mail size={15} />{profile.email}</a>}
            {whatsappNumber && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer"><MessageCircle size={15} />{ar ? 'تواصل عبر واتساب' : 'Contact on WhatsApp'}</a>}
          </div>
        </div>
        <div className="cv-profile-count"><strong>{totalRecords}</strong><span>{ar ? 'عنصر موثق' : 'published entries'}</span></div>
      </section>

      <div className="cv-resume-heading"><div><p className="eyebrow">{ar ? 'المسيرة الأكاديمية والمهنية' : 'Academic & professional career'}</p><h2>{ar ? 'السجل المهني' : 'Professional record'}</h2></div><span>{cvGroups.length} {ar ? 'أقسام' : 'sections'}</span></div>
      {cvGroups.length ? <div className="cv-groups">
        {cvGroups.map((group) => {
          const Icon = group.icon
          return <section className={`cv-group cv-group--${group.key}`} key={group.key} id={`cv-${group.key}`}>
            <header className="cv-group-heading"><span className="cv-group-icon"><Icon size={19} /></span><div><h2>{group.title}</h2><p>{group.items.length} {ar ? 'عنصر' : 'entries'}</p></div></header>
            {group.type === 'entry' ? <div className="cv-timeline">{group.items.map((item) => {
              const dateStart = formatYear(item.startDate, locale)
              const dateEnd = formatYear(item.endDate, locale)
              const dateLabel = dateStart && dateEnd ? `${dateStart} – ${dateEnd}` : dateStart || dateEnd
              return <article className="cv-entry" key={item.id}>
                <span className="timeline-dot" />
                <div className="cv-entry-content">
                  {dateLabel && <span className="cv-entry-date"><CalendarDays size={13} />{dateLabel}</span>}
                  <h3>{item.title}</h3>
                  {(item.organization || item.location) && <p className="cv-org">{item.organization}{item.organization && item.location ? ' · ' : ''}{item.location}</p>}
                  {item.description && <p className="cv-entry-description">{item.description}</p>}
                </div>
              </article>
            })}</div> : group.type === 'publication' ? <div className="cv-publication-list">{group.items.map((item: Record<string, any>) => {
              const itemUrl = safeHref(item.file && typeof item.file === 'object' ? item.file.url : item.externalUrl)
              return <article className="cv-publication" key={item.id}><div className="cv-publication-mark"><BookOpen size={18} /></div><div><h3>{item.title}</h3>{(item.author || item.year) && <p className="cv-org">{item.author}{item.author && item.year ? ' · ' : ''}{item.year || ''}</p>}{item.summary && <p className="cv-entry-description">{item.summary}</p>}{itemUrl && <a className="cv-item-link" href={itemUrl} target="_blank" rel="noreferrer">{ar ? 'فتح المرجع' : 'Open reference'}<ExternalLink size={13} /></a>}</div></article>
            })}</div> : <div className="cv-publication-list">{group.items.map((item: Record<string, any>) => { const itemUrl = safeHref(item.publicUrl); return <article className="cv-publication" key={item.id}><div className="cv-publication-mark"><Trophy size={18} /></div><div><span className="cv-entry-date"><CalendarDays size={13} />{formatYear(item.date, locale)}</span><h3>{item.title}</h3>{item.issuer && <p className="cv-org">{item.issuer}</p>}{item.description && <p className="cv-entry-description">{item.description}</p>}{itemUrl && <a className="cv-item-link" href={itemUrl} target="_blank" rel="noreferrer">{ar ? 'تفاصيل الإنجاز' : 'Achievement details'}<ExternalLink size={13} /></a>}</div></article>})}</div>}
          </section>
        })}
      </div> : <div className="empty-state cv-empty-state"><span className="cv-group-icon"><BriefcaseBusiness size={20} /></span><h3>{t.emptyTitle}</h3><p>{ar ? 'ستظهر هنا المؤهلات والخبرات والإنجازات بعد إضافتها ونشرها من لوحة التحكم.' : 'Qualifications, experience, and achievements will appear here after you add and publish them from the dashboard.'}</p></div>}

      {cvPdf?.url && <a className="cv-download-note cv-download-link" href={cvPdf.url} target="_blank" rel="noreferrer"><Download size={18} /><span>{ar ? 'تحميل السيرة الذاتية بصيغة PDF' : 'Download CV as PDF'}</span></a>}
      <div className="cv-end-link"><a href={`/${locale}`}>{ar ? 'العودة إلى الموقع' : 'Back to website'}<UpArrow size={15} /></a></div>
    </PageBody>
  </>
}
