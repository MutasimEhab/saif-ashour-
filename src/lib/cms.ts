import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import type { Locale } from '@/lib/copy'

const isCMSConfigured = () => Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET)

export async function findPublished<T = Record<string, unknown>>(
  collection: string,
  locale: Locale,
  limit = 12,
): Promise<T[]> {
  if (!isCMSConfigured()) return []
  try {
    return await findPublishedCached(collection, locale, limit) as T[]
  } catch (error) {
    console.error(`Could not load published ${collection} content.`, error)
    return []
  }
}

export async function findPublishedPage(slug: string, locale: Locale) {
  if (!isCMSConfigured() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  try {
    const pages = await findPublishedPageCached(slug, locale)
    return pages[0] || null
  } catch (error) {
    console.error('Could not load published page.', error)
    return null
  }
}

const findPublishedPageCached = unstable_cache(
  async (slug: string, locale: Locale): Promise<Record<string, any>[]> => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'pages',
      locale,
      fallbackLocale: 'ar',
      draft: false,
      limit: 1,
      pagination: false,
      where: { slug: { equals: slug } },
      overrideAccess: false,
    })
    return result.docs as Record<string, any>[]
  },
  ['public-cms-page'],
  { revalidate: 60, tags: ['public-content'] },
)

const findPublishedCached = unstable_cache(
  async (collection: string, locale: Locale, limit: number): Promise<Record<string, any>[]> => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: collection as never,
      locale,
      fallbackLocale: 'ar',
      draft: false,
      limit,
      pagination: false,
      sort: '-createdAt',
      overrideAccess: false,
    })
    return result.docs as Record<string, any>[]
  },
  ['public-published-content'],
  { revalidate: 60, tags: ['public-content'] },
)

export async function searchPublished(query: string, locale: Locale) {
  const term = query.trim().slice(0, 100)
  if (!term || !isCMSConfigured()) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const collections = [
      { slug: 'projects', fields: ['title', 'summary', 'category'] },
      { slug: 'achievements', fields: ['title', 'description', 'issuer'] },
      { slug: 'library-items', fields: ['title', 'summary', 'author', 'course'] },
      { slug: 'videos', fields: ['title', 'description', 'course', 'series'] },
      { slug: 'cv-entries', fields: ['title', 'organization', 'location', 'description'] },
      { slug: 'faqs', fields: ['question', 'category'] },
    ] as const
    const results = await Promise.all(collections.map(async ({ slug, fields }) => {
      const found = await payload.find({
        collection: slug,
        locale,
        fallbackLocale: 'ar',
        draft: false,
        limit: 12,
        pagination: false,
        where: { or: fields.map((field) => ({ [field]: { like: term } })) },
        overrideAccess: false,
      } as never)
      return found.docs.map((doc) => ({ ...doc, _collection: slug }))
    }))
    return results.flat().slice(0, 30)
  } catch (error) {
    console.error('Could not search published content.', error)
    return []
  }
}

const getPublicProfileCached = unstable_cache(async (locale: Locale) => {
  const fallback = {
    displayName: null,
    professionalTitle: null,
    introduction: null,
    qualification: null,
    teachingStartYear: null,
    universityCoursesTaught: null,
    verifiedDoctoralTitle: false,
    portrait: null,
    cvPdf: null,
    email: null,
    whatsapp: null,
    socialLinks: [],
  }
  if (!isCMSConfigured()) return fallback
  try {
    const payload = await getPayload({ config: configPromise })
    const profile = await payload.findGlobal({
      slug: 'profile',
      locale,
      fallbackLocale: 'ar',
      depth: 1,
      overrideAccess: false,
    })
    return { ...fallback, ...profile }
  } catch (error) {
    console.error('Could not load the public profile.', error)
    return fallback
  }
}, ['public-profile'], { revalidate: 60, tags: ['public-profile'] })

export const getPublicProfile = cache(getPublicProfileCached)
