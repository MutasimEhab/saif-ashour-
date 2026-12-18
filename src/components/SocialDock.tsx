'use client'

import { ArrowUp, Facebook, Instagram, Linkedin, MessageCircle, Send, Youtube } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Locale } from '@/lib/copy'

type Social = { label?: string | null; url?: string | null; enabled?: boolean | null }

const networks: { key: string; label: string; icon: LucideIcon }[] = [
  { key: 'facebook', label: 'Facebook', icon: Facebook },
  { key: 'instagram', label: 'Instagram', icon: Instagram },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { key: 'youtube', label: 'YouTube', icon: Youtube },
  { key: 'telegram', label: 'Telegram', icon: Send },
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
]

function networkFor(social: Social) {
  const value = `${social.label || ''} ${social.url || ''}`.toLowerCase()
  return networks.find(({ key }) => value.includes(key)
    || (key === 'linkedin' && value.includes('linked-in'))
    || (key === 'telegram' && value.includes('t.me'))
    || (key === 'whatsapp' && (value.includes('wa.me') || value.includes('whatsapp.com'))))
}

function safeUrl(value?: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

export function SocialDock({ locale, socialLinks, whatsapp }: { locale: Locale; socialLinks?: Social[] | null; whatsapp?: string | null }) {
  const configured = new Map<string, { label: string; url: string; icon: LucideIcon }>()
  socialLinks?.filter((item) => item.enabled !== false).forEach((item) => {
    const network = networkFor(item)
    const url = safeUrl(item.url)
    if (network && url) configured.set(network.key, { label: network.label, url, icon: network.icon })
  })

  const phone = whatsapp?.replace(/\D/g, '')
  if (phone) configured.set('whatsapp', { label: 'WhatsApp', url: `https://wa.me/${phone}`, icon: MessageCircle })
  const visibleLinks = [
    { key: 'contact', label: locale === 'ar' ? 'تواصل' : 'Contact', url: `/${locale}/contact`, icon: MessageCircle },
    ...networks.flatMap(({ key }) => {
      const item = configured.get(key)
      return item ? [{ ...item, key }] : []
    }),
  ]

  return (
    <aside className="social-dock" aria-label={locale === 'ar' ? 'روابط التواصل الاجتماعي' : 'Social media links'}>
      {visibleLinks.map(({ key, label, url, icon: Icon }) => <a className={`social-dock-link social-${key}`} key={key} href={url} target={key === 'contact' ? undefined : '_blank'} rel={key === 'contact' ? undefined : 'noopener noreferrer'} aria-label={label} title={label}>
        <Icon size={19} strokeWidth={1.9} />
      </a>)}
      <span className="social-dock-divider" aria-hidden="true" />
      <button className="social-dock-link social-top" type="button" aria-label={locale === 'ar' ? 'العودة إلى أعلى الصفحة' : 'Back to top'} title={locale === 'ar' ? 'أعلى الصفحة' : 'Back to top'} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <ArrowUp size={18} />
      </button>
    </aside>
  )
}
