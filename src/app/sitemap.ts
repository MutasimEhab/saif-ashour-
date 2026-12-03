import type { MetadataRoute } from 'next'
import { getSiteOrigin } from '@/lib/site-url'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteOrigin()
  const routes = ['', 'projects', 'achievements', 'library', 'videos', 'cv', 'services', 'contact', 'faq', 'privacy']
  return routes.flatMap((route) => ['ar', 'en'].map((locale) => ({
    url: `${base}/${locale}${route ? `/${route}` : ''}`,
    alternates: { languages: { ar: `${base}/ar${route ? `/${route}` : ''}`, en: `${base}/en${route ? `/${route}` : ''}` } },
    changeFrequency: route === '' ? 'weekly' as const : 'monthly' as const,
    priority: route === '' ? 1 : 0.6,
  })))
}
