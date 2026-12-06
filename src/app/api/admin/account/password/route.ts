import { NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/utilities/getAuthenticatedAdmin'

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedAdmin(request)
    if (!session) return NextResponse.json({ error: 'انتهت الجلسة. سجّل الدخول من جديد.' }, { status: 401 })

    const body = await request.json()
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : ''
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : ''

    if (!currentPassword) return NextResponse.json({ error: 'أدخل كلمة المرور الحالية.' }, { status: 400 })
    if (newPassword.length < 8) return NextResponse.json({ error: 'كلمة المرور الجديدة يجب أن تحتوي على 8 أحرف على الأقل.' }, { status: 400 })
    if (newPassword !== confirmPassword) return NextResponse.json({ error: 'كلمتا المرور الجديدتان غير متطابقتين.' }, { status: 400 })

    try {
      await session.payload.login({
        collection: 'users',
        data: { email: session.user.email ?? '', password: currentPassword },
      })
    } catch {
      return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة.' }, { status: 400 })
    }

    await session.payload.update({
      collection: 'users',
      id: session.user.id,
      data: { password: newPassword },
      overrideAccess: false,
      user: session.user,
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'تعذر تغيير كلمة المرور. حاول مرة أخرى.' }, { status: 400 })
  }
}
