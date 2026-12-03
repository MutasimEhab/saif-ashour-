import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Locale } from '@/lib/copy'

const isCMSConfigured = () => Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET)

export async function findPublished<T = Record<string, unknown>>(
  collection: string,
  locale: Locale,
  limit = 12,
): Promise<T[]> {
  if (!isCMSConfigured()) return []
  try {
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
    return result.docs as T[]
  } catch (error) {
    console.error(`Could not load published ${collection} content.`, error)
    return []
  }
}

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

export async function getPublicProfile(locale: Locale) {
  const fallback = {
    displayName: locale === 'ar' ? 'سيف شعبان عاشور' : 'Saif Shaaban Ashour',
    professionalTitle:
      locale === 'ar'
        ? 'محاضر جامعي ومدرب ومتخصص في النقل الدولي والخدمات اللوجستية وإدارة سلاسل الإمداد'
        : 'University Lecturer, Trainer, and Specialist in International Transport, Logistics and Supply Chain Management',
    introduction: null,
    qualification:
      locale === 'ar'
        ? 'ماجستير في إدارة النقل الدولي والخدمات اللوجستية'
        : 'Master’s degree in International Transport and Logistics Management',
    teachingStartYear: 2012,
    universityCoursesTaught: 14,
    verifiedDoctoralTitle: false,
    portrait: null,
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
      overrideAccess: false,
    })
    return { ...fallback, ...profile }
  } catch (error) {
    console.error('Could not load the public profile.', error)
    return fallback
  }
}
