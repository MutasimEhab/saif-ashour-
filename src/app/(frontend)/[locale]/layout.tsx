import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteMotion } from '@/components/SiteMotion'
import { SocialDock } from '@/components/SocialDock'
import { getPublicProfile } from '@/lib/cms'
import { copy, isLocale, localeDir, type Locale } from '@/lib/copy'
import { getSiteOrigin } from '@/lib/site-url'
import '../globals.css'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale: Locale = isLocale(rawLocale) ? rawLocale : 'ar'
  const english = locale === 'en'
  const description = english
    ? 'Saif Shaaban Mahmoud Ashour is a university lecturer, trainer, and specialist in international transport, logistics, and supply chain management.'
    : 'سيف شعبان محمود عاشور محاضر جامعي ومدرب ومتخصص في النقل الدولي والخدمات اللوجستية وإدارة سلاسل الإمداد.'
  const verification = process.env.GOOGLE_SITE_VERIFICATION

  return {
    metadataBase: new URL(getSiteOrigin()),
    title: {
      default: english ? 'Saif Shaaban Mahmoud Ashour | University Lecturer & Logistics Specialist' : 'سيف شعبان محمود عاشور | محاضر جامعي ومتخصص في اللوجستيات',
      template: english ? '%s | Saif Shaaban Mahmoud Ashour' : '%s | سيف شعبان محمود عاشور',
    },
    description,
    openGraph: {
      type: 'website',
      siteName: 'Saif Shaaban Mahmoud Ashour',
      title: english ? 'Saif Shaaban Mahmoud Ashour | Academic & Professional Profile' : 'سيف شعبان محمود عاشور | الملف الأكاديمي والمهني',
      description,
    },
    twitter: { card: 'summary_large_image', title: english ? 'Saif Shaaban Mahmoud Ashour' : 'سيف شعبان محمود عاشور', description },
    robots: { index: true, follow: true },
    ...(verification ? { verification: { google: verification } } : {}),
  }
}

// Serve public pages from the Vercel cache, then refresh them in the background.
// CMS hooks invalidate tagged data after content changes; the time limit is a fallback.
export const revalidate = 60

export function generateStaticParams() {
  return [{ locale: 'ar' }, { locale: 'en' }]
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale = rawLocale as Locale
  const profile = await getPublicProfile(locale)
  return (
    <html lang={locale} dir={localeDir(locale)} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="theme-color" content="#112b46" />
      </head>
      <body>
        <SiteMotion />
        <SiteHeader locale={locale} />
        <main id="main-content">{children}</main>
        <SiteFooter locale={locale} />
        <SocialDock locale={locale} socialLinks={profile.socialLinks} whatsapp={profile.whatsapp} />
      </body>
    </html>
  )
}
