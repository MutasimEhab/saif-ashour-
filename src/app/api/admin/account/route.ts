import { NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/utilities/getAuthenticatedAdmin'

const text = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : ''

export async function PATCH(request: Request) {
  try {
    const session = await getAuthenticatedAdmin(request)
    if (!session) return NextResponse.json({ error: 'سجّل الدخول أولًا.' }, { status: 401 })

    const body = await request.json()
    const name = text(body.name, 80)
    const username = text(body.username, 30).toLowerCase()

    if (name.length < 2) return NextResponse.json({ error: 'اكتب الاسم، بحد أدنى حرفين.' }, { status: 400 })
    if (!/^[a-z0-9][a-z0-9._-]{1,29}$/.test(username)) {
      return NextResponse.json({ error: 'اسم المستخدم يجب أن يكون حرفين على الأقل وحتى 30 حرفًا. استخدم أحرفًا إنجليزية أو أرقامًا أو نقطة أو شرطة.' }, { status: 400 })
    }

    const updated = await session.payload.update({
      collection: 'users',
      id: session.user.id,
      data: { name, username },
      overrideAccess: false,
      user: session.user,
    })

    return NextResponse.json({ user: { name: updated.name, username: updated.username, email: updated.email } })
  } catch (error) {
    const message = error instanceof Error && /unique|duplicate/i.test(error.message)
      ? 'اسم المستخدم مستخدم من قبل. جرّب اسمًا آخر.'
      : 'تعذر حفظ بيانات الملف الشخصي. تأكد من المعلومات ثم أعد المحاولة.'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
