import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight, BookOpen, BriefcaseBusiness, GraduationCap, Play, Route, ExternalLink, type LucideIcon } from 'lucide-react'
import { AnimatedNumber } from '@/components/AnimatedNumber'

import { copy, type Locale } from '@/lib/copy'

const icons: Record<string, LucideIcon> = {
  projects: BriefcaseBusiness,
  library: BookOpen,
  videos: Play,
  cv: GraduationCap,
}

export function SectionHeading({ eyebrow, title, description, locale }: { eyebrow?: string; title: string; description?: string; locale: Locale }) {
  return (
    <div className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}

export function EmptyState({ locale, title, children }: { locale: Locale; title?: string; children?: React.ReactNode }) {
  const t = copy[locale]
  return (
    <div className="empty-state">
      <span className="empty-mark" aria-hidden="true"><Route size={22} /></span>
      <h3>{title || t.emptyTitle}</h3>
      <p>{children || t.emptyText}</p>
    </div>
  )
}

export function HomeSections({ locale, profile }: { locale: Locale; profile: { teachingStartYear?: number | null; universityCoursesTaught?: number | null } }) {
  const t = copy[locale]
  const Arrow = locale === 'ar' ? ArrowUpLeft : ArrowUpRight
  const metrics = [
    ...(typeof profile.universityCoursesTaught === 'number' && profile.universityCoursesTaught > 0 ? [{ value: profile.universityCoursesTaught, label: t.coursesLabel }] : []),
    ...(typeof profile.teachingStartYear === 'number' && profile.teachingStartYear > 0 ? [{ value: profile.teachingStartYear, label: t.teachingLabel }] : []),
  ]
  const explore = [
    { key: 'projects', href: `/${locale}/projects`, icon: icons.projects },
    { key: 'library', href: `/${locale}/library`, icon: icons.library },
    { key: 'videos', href: `/${locale}/videos`, icon: icons.videos },
    { key: 'cv', href: `/${locale}/cv`, icon: icons.cv },
  ] as const
  return (
    <>
      <section className="section focus-section" id="focus" data-reveal>
        <div className="container">
          <SectionHeading eyebrow={locale === 'ar' ? 'ما أقدمه' : 'What I do'} title={t.focusTitle} description={t.focusIntro} locale={locale} />
          <div className="focus-grid">
            {t.focus.map((item) => (
              <article className="focus-card" key={item.number} data-reveal>
                <span className="card-index">{item.number}</span>
                <div className="focus-card-rule" />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {metrics.length > 0 && <section className="section metric-section" data-reveal>
        <div className="container metric-layout">
          <div>
            <p className="eyebrow">{locale === 'ar' ? 'خبرة موثقة' : 'Documented experience'}</p>
            <h2>{t.numbersTitle}</h2>
            <p className="section-description">{t.numbersIntro}</p>
          </div>
          <div className="metric-grid">
            {metrics.map((metric) => <div className="metric-item" key={metric.label}><AnimatedNumber value={metric.value} locale={locale} /><span className="metric-label">{metric.label}</span></div>)}
          </div>
        </div>
      </section>}

      <section className="section explore-section" data-reveal>
        <div className="container">
          <SectionHeading eyebrow={locale === 'ar' ? 'تعرّف أكثر' : 'Explore'} title={t.exploreTitle} description={t.exploreIntro} locale={locale} />
          <div className="explore-grid">
            {explore.map(({ key, href, icon: Icon }) => (
              <Link className="explore-card" key={key} href={href} data-reveal>
                <span className="explore-icon"><Icon size={21} /></span>
                <span className="explore-title">{t[key]}</span>
                <Arrow className="explore-arrow" size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-band" data-reveal>
        <div className="container contact-band-inner">
          <div>
            <p className="eyebrow">{locale === 'ar' ? 'لنتحدث' : 'Start a conversation'}</p>
            <h2>{t.contactTitle}</h2>
            <p>{t.contactIntro}</p>
          </div>
          <Link className="button button-light" href={`/${locale}/contact`}>{t.sendInquiry}<Arrow size={17} /></Link>
        </div>
      </section>
    </>
  )
}

export function ListingCards({ items, locale, kind }: { items: Record<string, any>[]; locale: Locale; kind: 'projects' | 'achievements' | 'library' | 'videos' | 'search' }) {
  const t = copy[locale]
  if (!items.length) return <EmptyState locale={locale}>{t.noResults}</EmptyState>
  return (
    <div className={`content-grid content-grid-${kind}`}>
      {items.map((item) => (
        <ContentCard key={String(item.id || item.slug || item.youtubeId)} item={item} kind={kind} locale={locale} />
      ))}
    </div>
  )
}

function ContentCard({ item, kind, locale }: { item: Record<string, any>; kind: 'projects' | 'achievements' | 'library' | 'videos' | 'search'; locale: Locale }) {
  const t = copy[locale]
  const typeLabel = item.category || item.type || item.course || t.nav[kind === 'achievements' ? 'achievements' : kind === 'library' ? 'library' : kind === 'videos' ? 'videos' : 'projects']
  const year = kind === 'achievements' && item.date ? new Date(item.date).getFullYear() : item.year || '—'
  const fileUrl = typeof item.file === 'object' ? item.file?.url : null
  const rawHref = kind === 'library' ? (item.sourceType === 'file' ? fileUrl : item.externalUrl || fileUrl) : null
  const href = typeof rawHref === 'string' && (rawHref.startsWith('/') && !rawHref.startsWith('//') || /^https?:\/\//i.test(rawHref)) ? rawHref : null
  const isExternal = Boolean(href && /^https?:\/\//i.test(href))

  if (kind === 'library') {
    const CardTag = href ? 'a' : 'article'
    const linkProps = href ? { href, target: '_blank', rel: 'noopener noreferrer' } : {}
    const typeName = item.type === 'book' ? (locale === 'ar' ? 'كتاب' : 'Book') : item.type === 'paper' ? (locale === 'ar' ? 'بحث' : 'Paper') : item.type === 'reference' ? (locale === 'ar' ? 'مرجع' : 'Reference') : (locale === 'ar' ? 'مادة تعليمية' : 'Course material')
    return (
      <CardTag className={`content-card book-card ${href ? 'is-clickable' : 'is-unavailable'}`} data-reveal {...linkProps} aria-label={href ? `${locale === 'ar' ? 'فتح' : 'Open'}: ${item.title}` : undefined}>
        <div className="book-stage" aria-hidden="true">
          <div className="book-object">
            <span className="book-spine" />
            <span className="book-cover-type">{typeName}</span>
            <BookOpen className="book-cover-icon" size={25} strokeWidth={1.5} />
            <strong className="book-cover-title">{item.title || t.nav.library}</strong>
            {item.author && <span className="book-cover-author">{item.author}</span>}
          </div>
          <span className="book-open-hint">{href ? (locale === 'ar' ? 'افتح المورد' : 'Open resource') : (locale === 'ar' ? 'قريبًا' : 'Coming soon')} {href && <ExternalLink size={14} />}</span>
        </div>
        <div className="content-card-body book-card-body">
          <span className="content-card-type">{typeLabel}</span>
          <h2>{item.title || item.question}</h2>
          {item.summary && <p>{item.summary}</p>}
          {item.course && <span className="content-meta">{item.course}</span>}
          {isExternal && <span className="book-destination">{locale === 'ar' ? 'يفتح في علامة تبويب جديدة' : 'Opens in a new tab'}</span>}
        </div>
      </CardTag>
    )
  }

  return (
    <article className="content-card" data-reveal>
      <div className="content-card-visual">
        <span className="content-card-type">{typeLabel}</span>
        <span className="content-card-number">{year}</span>
      </div>
      <div className="content-card-body">
        <h2>{item.title || item.question}</h2>
        {item.summary && <p>{item.summary}</p>}
        {item.description && typeof item.description === 'string' && <p>{item.description}</p>}
        {item.issuer && <span className="content-meta">{item.issuer}</span>}
      </div>
    </article>
  )
}
