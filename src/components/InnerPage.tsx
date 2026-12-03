import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight, BriefcaseBusiness, GraduationCap, Network, Route, UsersRound } from 'lucide-react'

import { copy, type Locale } from '@/lib/copy'

export function PageIntro({ locale, eyebrow, title, description }: { locale: Locale; eyebrow?: string; title: string; description: string }) {
  return (
    <section className="page-intro">
      <div className="container page-intro-inner">
        <div className="page-intro-copy">
          <p className="eyebrow"><span className="eyebrow-dot" />{eyebrow || copy[locale].eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="page-intro-mark" aria-hidden="true"><Route size={54} strokeWidth={1.25} /></div>
      </div>
    </section>
  )
}

export function ServicesContent({ locale }: { locale: Locale }) {
  const ar = locale === 'ar'
  const services = ar ? [
    { icon: GraduationCap, title: 'التدريس الأكاديمي', text: 'تدريس مقررات النقل الدولي والخدمات اللوجستية وسلاسل الإمداد، مع محتوى منظم يدعم الفهم والتطبيق.' },
    { icon: UsersRound, title: 'التدريب المهني', text: 'تطوير برامج تدريبية حسب احتياج الجهة، مع تحديد الموضوع والأهداف والفئة المستفيدة قبل الاتفاق.' },
    { icon: Network, title: 'الاستشارات والتعاون', text: 'التعاون مع المؤسسات والباحثين في موضوعات النقل واللوجستيات وتحسين سلاسل الإمداد.' },
  ] : [
    { icon: GraduationCap, title: 'Academic teaching', text: 'Teaching international transport, logistics, and supply chain courses with structured, applied learning content.' },
    { icon: UsersRound, title: 'Professional training', text: 'Developing training programs around an organization’s needs, audience, and agreed learning objectives.' },
    { icon: Network, title: 'Consulting & collaboration', text: 'Working with organizations and researchers on transport, logistics, and supply chain improvement.' },
  ]
  return (
    <div className="service-grid">
      {services.map(({ icon: Icon, title, text }, index) => (
        <article className="service-card" key={title}>
          <div className="service-card-top"><span className="service-icon"><Icon size={22} /></span><span className="card-index">0{index + 1}</span></div>
          <h2>{title}</h2><p>{text}</p>
        </article>
      ))}
      <div className="service-note"><BriefcaseBusiness size={18} /><p>{ar ? 'تفاصيل نطاق العمل والجدول الزمني تُناقش بعد استلام الطلب.' : 'Scope, schedule, and delivery details are discussed after reviewing an inquiry.'}</p></div>
    </div>
  )
}

export function RichTextPlain({ value }: { value: unknown }) {
  const collect = (node: unknown): string => {
    if (!node) return ''
    if (typeof node === 'string') return node
    if (Array.isArray(node)) return node.map(collect).filter(Boolean).join(' ')
    if (typeof node === 'object') {
      const record = node as Record<string, unknown>
      const here = typeof record.text === 'string' ? record.text : ''
      const nested = Object.entries(record).filter(([key]) => key !== 'text').map(([, child]) => collect(child)).join(' ')
      return [here, nested].filter(Boolean).join(' ')
    }
    return ''
  }
  const text = collect(value)
  return <>{text}</>
}

export function PageBottomCTA({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const Arrow = locale === 'ar' ? ArrowUpLeft : ArrowUpRight
  return (
    <div className="page-bottom-cta">
      <div><p className="eyebrow">{locale === 'ar' ? 'ابدأ الحوار' : 'Start a conversation'}</p><h2>{t.contactTitle}</h2></div>
      <Link className="button button-primary" href={`/${locale}/contact`}>{t.sendInquiry}<Arrow size={17} /></Link>
    </div>
  )
}

export function PageBody({ children }: { children: ReactNode }) {
  return <section className="page-body"><div className="container">{children}</div></section>
}
