import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { isLocale, localeDir, type Locale } from '@/lib/copy'
import { getSiteOrigin } from '@/lib/site-url'
import '../globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: {
    default: 'Saif Shaaban Ashour | Academic & Professional Platform',
    template: '%s | Saif Shaaban Ashour',
  },
  description: 'Academic and professional profile, teaching, logistics, and learning resources.',
  openGraph: { type: 'website', siteName: 'Saif Shaaban Ashour' },
  robots: { index: true, follow: true },
}

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return [{ locale: 'ar' }, { locale: 'en' }]
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale = rawLocale as Locale
  return (
    <html lang={locale} dir={localeDir(locale)} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="theme-color" content="#112b46" />
      </head>
      <body>
        <SiteHeader locale={locale} />
        <main id="main-content">{children}</main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  )
}
