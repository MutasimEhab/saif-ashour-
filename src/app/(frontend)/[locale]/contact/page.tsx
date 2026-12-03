import { Mail, MessageCircle } from 'lucide-react'

import { ContactForm } from '@/components/ContactForm'
import { PageIntro, PageBody } from '@/components/InnerPage'
import { getPublicProfile } from '@/lib/cms'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.contact.title, description: copy[locale].page.contact.intro, alternates: { canonical: `/${locale}/contact`, languages: { ar: '/ar/contact', en: '/en/contact' } } }
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const locale = raw
  const profile = await getPublicProfile(locale)
  return <><PageIntro locale={locale} title={copy[locale].page.contact.title} description={copy[locale].page.contact.intro} /><PageBody>
    <div className="contact-layout">
      <aside className="contact-aside">
        <p className="eyebrow">{locale === 'ar' ? 'قنوات التواصل' : 'Contact options'}</p>
        <h2>{locale === 'ar' ? 'يسعدني استقبال طلبك.' : 'I welcome your inquiry.'}</h2>
        <p>{locale === 'ar' ? 'استخدم النموذج لشرح موضوع التواصل والجهة أو الموعد المقترح إن وجد.' : 'Use the form to describe your request, organization, and preferred date if relevant.'}</p>
        {profile.email && <a className="contact-detail" href={`mailto:${profile.email}`}><Mail size={18} /><span dir="ltr">{profile.email}</span></a>}
        {profile.whatsapp && <a className="contact-detail" href={`https://wa.me/${String(profile.whatsapp).replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><MessageCircle size={18} /><span>{locale === 'ar' ? 'مراسلة عبر واتساب' : 'Message on WhatsApp'}</span></a>}
        {!profile.email && !profile.whatsapp && <p className="quiet-note">{locale === 'ar' ? 'ستظهر بيانات التواصل العامة بعد اعتمادها من لوحة التحكم.' : 'Public contact details will appear after they are approved in the dashboard.'}</p>}
      </aside>
      <ContactForm locale={locale} />
    </div>
  </PageBody></>
}
