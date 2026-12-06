import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import type { Locale } from '@/lib/copy'

const isCMSConfigured = () => Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET)
const isLocalDatabase = () => /(?:localhost|127\.0\.0\.1)/i.test(process.env.DATABASE_URL || '')
const useDemoPreview = () => process.env.NODE_ENV === 'development'
  && process.env.DEMO_CONTENT !== 'false'
  && (process.env.DEMO_CONTENT === 'true' || !isCMSConfigured() || isLocalDatabase())

function demoContent(collection: string, locale: Locale): Record<string, any>[] {
  const samples: Record<string, Record<Locale, Record<string, any>[]>> = {
    projects: {
      ar: [
        { id: 'demo-project-1', title: 'تطوير كفاءة سلاسل الإمداد', slug: 'supply-chain-efficiency', category: 'بحث تطبيقي', year: 2025, summary: 'دراسة تطبيقية لاستكشاف فرص تحسين تدفق المعلومات والموارد ضمن سلاسل الإمداد.' },
        { id: 'demo-project-2', title: 'مؤشرات أداء النقل والخدمات اللوجستية', slug: 'logistics-performance', category: 'تحليل مهني', year: 2024, summary: 'إطار مبسط لمتابعة جودة الخدمة وموثوقية العمليات اللوجستية.' },
        { id: 'demo-project-3', title: 'التعليم المهني في النقل الدولي', slug: 'transport-learning', category: 'تطوير تعليمي', year: 2023, summary: 'تصميم أنشطة تعليمية تربط المفاهيم الأكاديمية بتحديات العمل اليومية.' },
      ],
      en: [
        { id: 'demo-project-1', title: 'Improving Supply Chain Efficiency', slug: 'supply-chain-efficiency', category: 'Applied research', year: 2025, summary: 'An applied study exploring ways to improve information and resource flows across supply chains.' },
        { id: 'demo-project-2', title: 'Logistics Performance Indicators', slug: 'logistics-performance', category: 'Professional analysis', year: 2024, summary: 'A practical framework for tracking service quality and the reliability of logistics operations.' },
        { id: 'demo-project-3', title: 'Professional Learning in International Transport', slug: 'transport-learning', category: 'Learning design', year: 2023, summary: 'Learning activities that connect academic concepts with everyday workplace challenges.' },
      ],
    },
    'library-items': {
      ar: [
        { id: 'demo-book-1', title: 'مدخل إلى إدارة سلاسل الإمداد', slug: 'supply-chain-management-intro', author: 'إعداد تجريبي للمعاينة', type: 'book', course: 'إدارة سلاسل الإمداد', year: 2025, summary: 'نموذج تجريبي لعرض شكل الكتب ومعلوماتها في المكتبة. أضف مصدرًا مرخصًا قبل النشر.', demoOnly: true },
        { id: 'demo-book-2', title: 'أساسيات النقل والخدمات اللوجستية', slug: 'transport-logistics-basics', author: 'إعداد تجريبي للمعاينة', type: 'reference', course: 'النقل الدولي', year: 2024, summary: 'بطاقة مرجعية تجريبية توضّح طريقة عرض وصف المورد واسم المؤلف والمقرر.', demoOnly: true },
        { id: 'demo-book-3', title: 'دليل تخطيط العمليات اللوجستية', slug: 'logistics-operations-guide', author: 'إعداد تجريبي للمعاينة', type: 'course-material', course: 'التخطيط اللوجستي', year: 2023, summary: 'نموذج لمادة تعليمية ستظهر بعد إضافة ملف أو رابط حقيقي معتمد.', demoOnly: true },
      ],
      en: [
        { id: 'demo-book-1', title: 'Introduction to Supply Chain Management', slug: 'supply-chain-management-intro', author: 'Demo preview content', type: 'book', course: 'Supply Chain Management', year: 2025, summary: 'A sample card to preview the library design. Add an authorized source before publishing.', demoOnly: true },
        { id: 'demo-book-2', title: 'Transport and Logistics Fundamentals', slug: 'transport-logistics-basics', author: 'Demo preview content', type: 'reference', course: 'International Transport', year: 2024, summary: 'A sample reference card showing the resource summary, author, and course.', demoOnly: true },
        { id: 'demo-book-3', title: 'Logistics Operations Planning Guide', slug: 'logistics-operations-guide', author: 'Demo preview content', type: 'course-material', course: 'Logistics Planning', year: 2023, summary: 'A sample course material card. Replace it with an authorized file or link.', demoOnly: true },
      ],
    },
    achievements: {
      ar: [
        { id: 'demo-achievement-1', title: 'تطوير مساق جامعي تطبيقي', type: 'تطوير أكاديمي', date: '2024-09-01', issuer: 'نموذج تجريبي' },
        { id: 'demo-achievement-2', title: 'تقديم برنامج تدريبي مهني', type: 'تدريب', date: '2023-06-01', issuer: 'نموذج تجريبي' },
      ],
      en: [
        { id: 'demo-achievement-1', title: 'Applied University Course Development', type: 'Academic development', date: '2024-09-01', issuer: 'Demo preview' },
        { id: 'demo-achievement-2', title: 'Professional Training Program', type: 'Training', date: '2023-06-01', issuer: 'Demo preview' },
      ],
    },
    videos: {
      ar: [
        { id: 'demo-video-1', title: 'مقدمة في النقل الدولي', course: 'النقل الدولي', description: 'مثال تجريبي لبطاقة محاضرة مرئية.' },
        { id: 'demo-video-2', title: 'مبادئ إدارة المخزون', course: 'إدارة العمليات', description: 'مثال تجريبي لعرض محاضرات الموقع.' },
      ],
      en: [
        { id: 'demo-video-1', title: 'Introduction to International Transport', course: 'International Transport', description: 'A sample card for a lecture video.' },
        { id: 'demo-video-2', title: 'Inventory Management Principles', course: 'Operations Management', description: 'A sample lecture card for the website.' },
      ],
    },
  }
  return samples[collection]?.[locale] || []
}

export async function findPublished<T = Record<string, unknown>>(
  collection: string,
  locale: Locale,
  limit = 12,
): Promise<T[]> {
  if (!isCMSConfigured() || (useDemoPreview() && isLocalDatabase())) {
    return (useDemoPreview() ? demoContent(collection, locale).slice(0, limit) : []) as T[]
  }
  try {
    const docs = await findPublishedCached(collection, locale, limit) as T[]
    return (docs.length || !useDemoPreview() ? docs : demoContent(collection, locale).slice(0, limit)) as T[]
  } catch (error) {
    console.error(`Could not load published ${collection} content.`, error)
    return (useDemoPreview() ? demoContent(collection, locale).slice(0, limit) : []) as T[]
  }
}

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
  if (!term) return []
  if (!isCMSConfigured() || (useDemoPreview() && isLocalDatabase())) {
    if (!useDemoPreview()) return []
    const demoItems = (
      ['projects', 'library-items', 'achievements', 'videos']
        .flatMap((collection) => demoContent(collection, locale).map((item) => ({ ...item, _collection: collection })))
    ) as Array<Record<string, unknown> & { _collection: string }>
    const normalizedTerm = term.toLowerCase()
    return demoItems
      .filter((item) => [item.title, item.summary, item.course].some(
        (value) => typeof value === 'string' && value.toLowerCase().includes(normalizedTerm),
      ))
      .slice(0, 30)
  }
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
    demoOnly: false,
  }
  const demoProfile = {
    ...fallback,
    introduction: locale === 'ar'
      ? 'أشارك المعرفة والخبرة في النقل والخدمات اللوجستية من خلال التعليم والتدريب والموارد العملية.'
      : 'Sharing practical knowledge in transport and logistics through teaching, training, and useful learning resources.',
    socialLinks: [
      { label: 'Facebook', url: 'https://www.facebook.com/', enabled: true },
      { label: 'Instagram', url: 'https://www.instagram.com/', enabled: true },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/', enabled: true },
      { label: 'YouTube', url: 'https://www.youtube.com/', enabled: true },
      { label: 'Telegram', url: 'https://t.me/', enabled: true },
      { label: 'WhatsApp', url: 'https://wa.me/', enabled: true },
    ],
    demoOnly: true,
  }
  if (!isCMSConfigured() || (useDemoPreview() && isLocalDatabase())) return useDemoPreview() ? demoProfile : fallback
  try {
    const payload = await getPayload({ config: configPromise })
    const profile = await payload.findGlobal({
      slug: 'profile',
      locale,
      fallbackLocale: 'ar',
      overrideAccess: false,
    })
    return { ...fallback, ...profile, demoOnly: false }
  } catch (error) {
    console.error('Could not load the public profile.', error)
    return useDemoPreview() ? demoProfile : fallback
  }
}, ['public-profile'], { revalidate: 60, tags: ['public-profile'] })

export const getPublicProfile = cache(getPublicProfileCached)
