import type { MetadataRoute } from 'next'
import { findPublished } from '@/lib/cms'
import { getSiteOrigin } from '@/lib/site-url'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteOrigin()
  const routes = ['', 'projects', 'achievements', 'library', 'videos', 'cv', 'services', 'contact', 'faq', 'privacy']
  const staticRoutes = routes.flatMap((route) => ['ar', 'en'].map((locale) => ({
    url: `${base}/${locale}${route ? `/${route}` : ''}`,
    alternates: { languages: { ar: `${base}/ar${route ? `/${route}` : ''}`, en: `${base}/en${route ? `/${route}` : ''}` } },
    changeFrequency: route === '' ? 'weekly' as const : 'monthly' as const,
    priority: route === '' ? 1 : 0.6,
  })))
  const pages = await findPublished<{ slug?: string }>('pages', 'ar', 100)
  const customRoutes = pages.filter((page) => page.slug).flatMap((page) => ['ar', 'en'].map((locale) => ({
    url: `${base}/${locale}/pages/${page.slug}`,
    alternates: {
      languages: {
        ar: `${base}/ar/pages/${page.slug}`,
        en: `${base}/en/pages/${page.slug}`,
      },
    },
    changeFrequency: 'monthly' as const,
    priority: 0.5,
  })))
  return [...staticRoutes, ...customRoutes]
}
