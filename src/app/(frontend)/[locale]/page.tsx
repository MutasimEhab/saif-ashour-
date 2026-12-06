import Link from 'next/link'
import { ArrowDown, ArrowUpLeft, ArrowUpRight, BadgeCheck, BookOpen, GraduationCap } from 'lucide-react'

import { HomeSections, ListingCards, SectionHeading } from '@/components/ContentSections'
import { findPublished, getPublicProfile } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return {
    title: locale === 'ar' ? 'الرئيسية' : 'Home',
    description: copy[locale].intro,
    alternates: { canonical: `/${locale}`, languages: { ar: '/ar', en: '/en', 'x-default': '/ar' } },
  }
}

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const t = copy[locale]
  const profile = await getPublicProfile(locale)
  const portrait = profile.portrait && typeof profile.portrait === 'object' ? profile.portrait : null
  const [projects, library] = await Promise.all([
    findPublished<Record<string, any>>('projects', locale, 3),
    findPublished<Record<string, any>>('library-items', locale, 3),
  ])
  const Arrow = locale === 'ar' ? ArrowUpLeft : ArrowUpRight

  return (
    <>
      <section className="hero-section" data-reveal>
        <div className="container hero-grid">
          <div className="hero-copy" data-reveal>
            <p className="eyebrow hero-eyebrow"><span />{t.eyebrow}</p>
            <h1>{locale === 'ar' ? <>معرفةٌ عملية،<br /><span>وأثرٌ يمتد.</span></> : <>Practical knowledge.<br /><span>Lasting impact.</span></>}</h1>
            {profile.professionalTitle && <p className="hero-role">{profile.professionalTitle}</p>}
            {profile.introduction && <p className="hero-description">{profile.introduction}</p>}
            <div className="hero-actions">
              <Link className="button button-primary" href={`/${locale}/cv`}>{t.viewCv}<Arrow size={17} /></Link>
              <Link className="button button-secondary" href={`/${locale}/contact`}>{t.contactMe}</Link>
            </div>
            <a className="scroll-cue" href="#focus"><span>{locale === 'ar' ? 'اكتشف المنصة' : 'Explore the platform'}</span><ArrowDown size={15} /></a>
          </div>
          <aside className="hero-aside" aria-label={t.qualificationLabel} data-reveal>
            <div className={`portrait-placeholder${portrait?.url ? ' portrait-placeholder--has-image' : ''}`}>
              {portrait?.url ? <img className="portrait-photo" src={portrait.url} alt={portrait.alt || (locale === 'ar' ? 'الصورة الشخصية' : 'Portrait')} /> : <>
                <div className="portrait-initials" aria-hidden="true">س ش</div>
                <p>{t.portraitNote}</p>
              </>}
              <span className="portrait-corner portrait-corner-a" />
              <span className="portrait-corner portrait-corner-b" />
            </div>
            {profile.qualification && <div className="qualification-card">
              <span className="qualification-icon"><GraduationCap size={20} /></span>
              <div><span className="small-label">{t.qualificationLabel}</span><strong>{profile.qualification || t.qualification}</strong></div>
              <BadgeCheck className="qualification-check" size={19} aria-hidden="true" />
            </div>}
          </aside>
        </div>
        <div className="hero-bottom-line" />
      </section>

      <HomeSections locale={locale} profile={profile} />

      <section className="section resource-preview-section" data-reveal>
        <div className="container">
          <div className="section-heading-row">
            <SectionHeading eyebrow={locale === 'ar' ? 'المعرفة المشتركة' : 'Shared knowledge'} title={t.latestTitle} description={t.latestIntro} locale={locale} />
            <Link className="text-link" href={`/${locale}/library`}>{t.allResources}<Arrow size={17} /></Link>
          </div>
          {library.length ? <ListingCards items={library} locale={locale} kind="library" /> : <div className="library-empty"><span><BookOpen size={22} /></span><p>{t.emptyText}</p></div>}
        </div>
      </section>

      {projects.length > 0 && (
        <section className="section compact-section" data-reveal>
          <div className="container">
            <div className="section-heading-row">
              <SectionHeading eyebrow={locale === 'ar' ? 'أعمال مختارة' : 'Selected work'} title={t.projects} locale={locale} />
              <Link className="text-link" href={`/${locale}/projects`}>{t.browse}<Arrow size={17} /></Link>
            </div>
            <ListingCards items={projects} locale={locale} kind="projects" />
          </div>
        </section>
      )}
    </>
  )
}
