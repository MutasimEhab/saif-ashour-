import Link from 'next/link'
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react'

import { copy, type Locale } from '@/lib/copy'

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const Arrow = locale === 'ar' ? ArrowUpLeft : ArrowUpRight
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <span className="brand-monogram" aria-hidden="true">س</span>
          <div>
            <strong>{t.name}</strong>
            <p>{t.footerNote}</p>
          </div>
        </div>
        <div className="footer-links">
          <Link href={`/${locale}/cv`}>{t.nav.cv}<Arrow size={15} /></Link>
          <Link href={`/${locale}/library`}>{t.nav.library}<Arrow size={15} /></Link>
          <Link href={`/${locale}/contact`}>{t.nav.contact}<Arrow size={15} /></Link>
          <Link href={`/${locale}/privacy`}>{t.page.privacy.title}</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {t.name}</span>
        <span>{locale === 'ar' ? 'جميع الحقوق محفوظة' : 'All rights reserved'}</span>
      </div>
    </footer>
  )
}
