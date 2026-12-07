import Link from 'next/link'
import { ArrowDown, ArrowUpLeft, ArrowUpRight, BadgeCheck, BookOpen, GraduationCap } from 'lucide-react'

import { HomeSections, ListingCards, SectionHeading } from '@/components/ContentSections'
import { findPublished, getPublicProfile } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'
import { getSiteOrigin } from '@/lib/site-url'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  const english = locale === 'en'
  const title = english ? 'Saif Shaaban Mahmoud Ashour | University Lecturer & Logistics Specialist' : 'سيف شعبان محمود عاشور | محاضر جامعي ومتخصص في اللوجستيات'
  const description = english
    ? 'Saif Shaaban Mahmoud Ashour is a university lecturer, trainer, and specialist in international transport, logistics, and supply chain management.'
    : 'سيف شعبان محمود عاشور محاضر جامعي ومدرب ومتخصص في النقل الدولي والخدمات اللوجستية وسلاسل الإمداد.'
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${locale}`, languages: { ar: '/ar', en: '/en', 'x-default': '/ar' } },
    openGraph: { type: 'website', title, description, url: `/${locale}`, images: [`/${locale}/opengraph-image`] },
    twitter: { card: 'summary_large_image', title, description, images: [`/${locale}/opengraph-image`] },
  }
}

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const t = copy[locale]
  const profile = await getPublicProfile(locale)
  const portrait = profile.portrait && typeof profile.portrait === 'object' ? profile.portrait : null
  const sameAs = Array.isArray(profile.socialLinks) ? profile.socialLinks.filter((item) => item.enabled !== false && item.url).map((item) => item.url) : []
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: locale === 'ar' ? 'سيف شعبان محمود عاشور' : 'Saif Shaaban Mahmoud Ashour',
    alternateName: locale === 'ar' ? ['Saif Shaaban Mahmoud Ashour', 'سيف شعبان عاشور', 'Saif Shaaban Ashour'] : ['سيف شعبان محمود عاشور', 'سيف شعبان عاشور', 'Saif Shaaban Ashour'],
    url: `${getSiteOrigin()}/${locale}`,
    jobTitle: profile.professionalTitle || copy[locale].role,
    description: profile.introduction || copy[locale].intro,
    knowsAbout: ['International transport', 'Logistics', 'Supply chain management', 'Academic teaching'],
    ...(portrait?.url ? { image: portrait.url } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }
  const [projects, library] = await Promise.all([
    findPublished<Record<string, any>>('projects', locale, 3),
    findPublished<Record<string, any>>('library-items', locale, 3),
  ])
  const Arrow = locale === 'ar' ? ArrowUpLeft : ArrowUpRight

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }} />
      <section className="hero-section" data-reveal>
        <div className="container hero-grid">
          <div className="hero-copy" data-reveal>
            <p className="eyebrow hero-eyebrow"><span />{t.eyebrow}</p>
            <h1>{locale === 'ar' ? <>سيف شعبان محمود عاشور،<br /><span>معرفةٌ عملية وأثرٌ يمتد.</span></> : <>Saif Shaaban Mahmoud Ashour.<br /><span>Practical knowledge. Lasting impact.</span></>}</h1>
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
