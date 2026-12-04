'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'

import { alternateLocalePath, copy, type Locale } from '@/lib/copy'

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('saif-theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const theme = stored || (prefersDark ? 'dark' : 'light')
    document.documentElement.dataset.theme = theme
    setDark(theme === 'dark')
  }, [])

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  function toggleTheme() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    localStorage.setItem('saif-theme', theme)
    setDark(!dark)
  }

  const links = [
    ['home', ''] as const,
    ['projects', '/projects'], ['achievements', '/achievements'], ['library', '/library'], ['videos', '/videos'], ['cv', '/cv'], ['services', '/services'],
  ] as const

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container header-inner">
        <Link className="brand-lockup" href={`/${locale}`} aria-label={t.name}>
          <span className="brand-monogram" aria-hidden="true">س</span>
          <span className="brand-name">{t.name}</span>
        </Link>

        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}>
          {links.map(([key, path]) => {
            const href = `/${locale}${path}`
            const active = path ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href || pathname === `/${locale}/`
            return <Link key={key} href={href} aria-current={active ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{t.nav[key]}</Link>
          })}
          <Link className="nav-contact-mobile" href={`/${locale}/contact`} onClick={() => setMenuOpen(false)}>{t.nav.contact}</Link>
        </nav>

        <div className="header-actions">
          <Link className="contact-link" href={`/${locale}/contact`}>{t.nav.contact}</Link>
          <Link className="language-switch" href={alternateLocalePath(pathname, locale)} aria-label={t.language}>
            {locale === 'ar' ? 'EN' : 'عربي'}
          </Link>
          <button className="icon-button" type="button" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="icon-button mobile-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  )
}
