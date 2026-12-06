import { Buffer } from 'node:buffer'
import { NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/utilities/getAuthenticatedAdmin'

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxSize = 5 * 1024 * 1024

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedAdmin(request)
    if (!session) return NextResponse.json({ error: 'انتهت الجلسة. سجّل الدخول من جديد.' }, { status: 401 })

    const form = await request.formData()
    const avatar = form.get('avatar')
    if (!(avatar instanceof File)) return NextResponse.json({ error: 'اختر صورة أولًا.' }, { status: 400 })
    if (!allowedImageTypes.has(avatar.type)) return NextResponse.json({ error: 'الصيغ المسموحة: JPG أو PNG أو WebP.' }, { status: 400 })
    if (avatar.size > maxSize) return NextResponse.json({ error: 'حجم الصورة يجب ألا يتجاوز 5 ميغابايت.' }, { status: 400 })

    const media = await session.payload.create({
      collection: 'media',
      data: { alt: 'صورة حساب مدير الموقع' },
      file: {
        data: Buffer.from(await avatar.arrayBuffer()),
        mimetype: avatar.type,
        name: avatar.name.replace(/[^\w.-]/g, '-').slice(0, 100) || 'admin-avatar',
        size: avatar.size,
      },
      locale: 'ar',
      overrideAccess: false,
      user: session.user,
    })

    await session.payload.update({
      collection: 'users',
      id: session.user.id,
      data: { avatar: media.id },
      depth: 0,
      overrideAccess: false,
      user: session.user,
    })

    return NextResponse.json({ avatar: { url: media.url, alt: media.alt } })
  } catch {
    return NextResponse.json({ error: 'تعذر حفظ الصورة. جرّب صورة أصغر أو صيغة مختلفة.' }, { status: 400 })
  }
}
