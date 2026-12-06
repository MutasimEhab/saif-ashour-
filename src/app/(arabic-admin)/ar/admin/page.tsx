import { cookies, headers } from 'next/headers'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import ArabicAdminPortal from '@/components/ArabicAdminPortal'

type PortalUser = { id: number; name?: string | null; email: string; username?: string | null; avatar?: { url?: string | null; alt?: string | null } | null }

const sections = [
  { title: 'الملف الشخصي', subtitle: 'الاسم، الصورة، النبذة وبيانات التواصل', href: '/ar/admin/profile', slug: 'profile', global: true },
  { title: 'صفحات إضافية', subtitle: 'إنشاء صفحات مستقلة جديدة', href: '/ar/admin/pages', slug: 'pages' },
  { title: 'المشاريع', subtitle: 'الأعمال والمشاريع المهنية', href: '/ar/admin/projects', slug: 'projects' },
  { title: 'الإنجازات', subtitle: 'الشهادات والجوائز والمحطات', href: '/ar/admin/achievements', slug: 'achievements' },
  { title: 'المكتبة', subtitle: 'الكتب والمراجع والمواد التعليمية', href: '/ar/admin/library-items', slug: 'library-items' },
  { title: 'المحاضرات', subtitle: 'الفيديوهات والدروس المنشورة', href: '/ar/admin/videos', slug: 'videos' },
  { title: 'السيرة الذاتية', subtitle: 'التعليم والخبرات والتدريب', href: '/ar/admin/cv-entries', slug: 'cv-entries' },
  { title: 'الأسئلة الشائعة', subtitle: 'إجابات الزوار وأسئلتهم', href: '/ar/admin/faqs', slug: 'faqs' },
  { title: 'رسائل التواصل', subtitle: 'الاستفسارات الواردة من الموقع', href: '/ar/admin/inquiries', slug: 'inquiries' },
  { title: 'الصور والملفات', subtitle: 'إدارة مكتبة الوسائط', href: '/ar/admin/media', slug: 'media' },
]

export default async function ArabicAdminPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('payload-token')?.value
  let user: PortalUser | null = null
  const counts: Record<string, number> = {}

  if (token) {
    const payload = await getPayload({ config: configPromise })
    const auth = await payload.auth({ headers: await headers() })
    if (auth.user?.collection === 'users') {
      const account = await payload.findByID({
        collection: 'users',
        id: auth.user.id,
        depth: 1,
        overrideAccess: false,
        user: auth.user,
      })
      const avatar = account.avatar && typeof account.avatar === 'object' ? account.avatar : null
      user = {
        id: account.id,
        name: account.name,
        email: account.email ?? '',
        username: account.username,
        avatar: avatar ? { url: avatar.url, alt: avatar.alt } : null,
      }
    }
    if (user) {
      await Promise.all(sections.map(async (section) => {
        if (section.global) return
        try {
          const result = await payload.find({
            collection: section.slug as 'pages',
            limit: 1,
            overrideAccess: false,
            user: auth.user,
          })
          counts[section.slug] = result.totalDocs
        } catch {
          counts[section.slug] = 0
        }
      }))
    }
  }

  return <ArabicAdminPortal user={user} sections={sections.map((section) => ({ ...section, count: counts[section.slug] }))} />
}
