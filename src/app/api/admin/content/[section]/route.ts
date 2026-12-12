import { Buffer } from 'node:buffer'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/utilities/getAuthenticatedAdmin'
import { getAdminSection } from '@/lib/admin-content'

type Context = { params: Promise<{ section: string }> }
type Data = Record<string, any>

const lexicalToText = (value: any): string => {
  if (!value || typeof value !== 'object') return ''
  if (value.type === 'text') return value.text || ''
  return Array.isArray(value.children) ? value.children.map(lexicalToText).join(value.type === 'paragraph' ? '\n' : '') : ''
}

function plainText(value: any): string {
  if (typeof value === 'string') return value
  if (value?.root) return lexicalToText(value.root)
  return ''
}

function richText(value: unknown) {
  const text = typeof value === 'string' ? value : ''
  return { root: { type: 'root', children: text.split('\n').filter(Boolean).map((line) => ({ type: 'paragraph', children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: line, version: 1 }], direction: 'rtl', format: '', indent: 0, version: 1 })), direction: 'rtl', format: '', indent: 0, version: 1 } }
}

function viewDocument(doc: Data, section: NonNullable<ReturnType<typeof getAdminSection>>) {
  const result: Data = { id: doc.id, createdAt: doc.createdAt, updatedAt: doc.updatedAt, _status: doc._status || 'published' }
  if (section.slug === 'media') {
    result.filename = doc.filename || ''
    result.url = doc.url || ''
    result.mimeType = doc.mimeType || ''
  }
  for (const field of section.fields) {
    const value = doc[field.name]
    if (field.name === '_status') continue
    if (field.localized) {
      result[field.name] = { ar: plainText(value?.ar), en: plainText(value?.en) }
    } else if (field.type === 'richtext') result[field.name] = plainText(value)
    else if (field.type === 'list') result[field.name] = Array.isArray(value) ? value.map((item: Data) => item.label).join(', ') : ''
    else if (field.name === 'socialLinks') result[field.name] = Array.isArray(value) ? value.map((item: Data) => `${item.label?.ar || ''} | ${item.label?.en || ''} | ${item.url || ''} | ${item.enabled === false ? 'no' : 'yes'}`).join('\n') : ''
    else if (field.type === 'upload' && value && typeof value === 'object') result[field.name] = { id: value.id, filename: value.filename || '', url: value.url || '' }
    else if (value && typeof value === 'object' && 'filename' in value) result[field.name] = value.filename
    else result[field.name] = value ?? ''
  }
  if (section.slug === 'pages') {
    result.seoTitle = doc.meta?.title || ''
    result.seoDescription = doc.meta?.description || ''
    const localizedLayout = doc.layout || {}
    for (const locale of ['ar', 'en'] as const) {
      const layout = Array.isArray(localizedLayout) ? localizedLayout : localizedLayout[locale] || []
      const contentBlock = layout.find((block: Data) => block.blockType === 'content')
      result.contentText = { ...(result.contentText || {}), [locale]: plainText(contentBlock?.columns?.[0]?.richText) }
    }
  }
  return result
}

function inputForLocale(body: Data, section: NonNullable<ReturnType<typeof getAdminSection>>, locale: 'ar' | 'en') {
  const data: Data = {}
  for (const field of section.fields) {
    if (field.name === '_status' || field.name === 'socialLinks') continue
    const input = body[field.name]
    if (field.localized) {
      const localizedValue = typeof input === 'object' && input !== null ? input[locale] : input
      if (localizedValue !== undefined) data[field.name] = field.type === 'richtext' ? richText(localizedValue) : localizedValue
    } else if (input !== undefined) {
      data[field.name] = field.type === 'upload' ? (input && typeof input === 'object' ? input.id || null : input || null)
        : field.type === 'richtext' ? richText(input)
        : field.type === 'number' ? (input === '' || input === null ? null : Number(input))
          : field.type === 'list' ? (typeof input === 'string' ? input.split(',').map((label: string) => label.trim()).filter(Boolean).map((label: string) => ({ label })) : input)
            : input
    }
  }
  if (body.socialLinks !== undefined && section.global) {
    data.socialLinks = String(body.socialLinks).split('\n').map((line: string) => line.split('|').map((part) => part.trim())).filter((parts: string[]) => parts[2]).map((parts: string[]) => ({ label: parts[locale === 'ar' ? 0 : 1] || parts[0] || '', url: parts[2], enabled: parts[3]?.toLowerCase() !== 'no' }))
  }
  if (section.slug === 'pages') {
    const contentValue = body.contentText || {}
    const contentText = typeof contentValue === 'object' ? contentValue[locale] || '' : contentValue
    data.hero = { type: 'lowImpact' }
    data.meta = {
      title: (body.seoTitle && typeof body.seoTitle === 'object' ? body.seoTitle[locale] : body.seoTitle) || '',
      description: (body.seoDescription && typeof body.seoDescription === 'object' ? body.seoDescription[locale] : body.seoDescription) || '',
    }
    data.layout = [{ blockType: 'content', columns: [{ size: 'full', richText: richText(contentText), enableLink: false }] }]
  }
  if (body._status) data._status = body._status
  return data
}

async function loadSection(context: Context) {
  const { section: slug } = await context.params
  const section = getAdminSection(slug)
  if (!section) return { response: NextResponse.json({ error: 'القسم غير موجود.' }, { status: 404 }) }
  const session = await getAuthenticatedAdmin(new Request('http://localhost', { headers: await headers() }))
  if (!session) return { response: NextResponse.json({ error: 'سجّل الدخول أولًا.' }, { status: 401 }) }
  return { section, ...session }
}

export async function GET(_request: Request, context: Context) {
  try {
    const loaded = await loadSection(context)
    if ('response' in loaded) return loaded.response
    const { payload, user, section } = loaded
    if (section.global) {
      // Read each locale explicitly. This avoids locale='all' responses varying
      // between Payload adapters and guarantees the shape expected by the editor.
      const [arabic, english] = await Promise.all([
        payload.findGlobal({ slug: section.global as any, locale: 'ar', depth: 1, overrideAccess: false, user }),
        payload.findGlobal({ slug: section.global as any, locale: 'en', depth: 1, overrideAccess: false, user }),
      ])
      const result = { ...(arabic as Data) }
      for (const field of section.fields) {
        if (field.localized) result[field.name] = { ar: (arabic as Data)[field.name], en: (english as Data)[field.name] }
      }
      return NextResponse.json({ global: viewDocument(result as Data, section) })
    }
    const result = await payload.find({ collection: section.collection as any, locale: 'all', depth: 1, draft: true, limit: 100, sort: '-updatedAt', overrideAccess: false, user })
    return NextResponse.json({ docs: result.docs.map((doc) => viewDocument(doc as Data, section)), totalDocs: result.totalDocs })
  } catch (error) {
    console.error('Unable to load admin content section.', error)
    return NextResponse.json({ error: 'تعذر تحميل بيانات هذا القسم.' }, { status: 500 })
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const loaded = await loadSection(context)
    if ('response' in loaded) return loaded.response
    const { payload, user, section } = loaded
    if (section.global || !section.create) return NextResponse.json({ error: 'لا يمكن إنشاء عنصر جديد في هذا القسم.' }, { status: 405 })
    if (section.slug === 'media') {
      const form = await request.formData()
      const file = form.get('file')
      if (!(file instanceof File) || file.size > 15 * 1024 * 1024) return NextResponse.json({ error: 'اختر ملفًا لا يتجاوز 15 ميغابايت.' }, { status: 400 })
      const alt = { ar: String(form.get('altAr') || '').trim(), en: String(form.get('altEn') || '').trim() }
      if (!alt.ar || !alt.en) return NextResponse.json({ error: 'أدخل وصف الصورة بالعربية والإنجليزية.' }, { status: 400 })
      const created = await payload.create({ collection: 'media', data: { alt: alt.ar }, file: { data: Buffer.from(await file.arrayBuffer()), mimetype: file.type || 'application/octet-stream', name: file.name.replace(/[^\w.-]/g, '-').slice(0, 100), size: file.size }, locale: 'ar', overrideAccess: false, user })
      await payload.update({ collection: 'media', id: created.id, data: { alt: alt.en }, locale: 'en', overrideAccess: false, user })
      return NextResponse.json({ doc: viewDocument(created as Data, section) }, { status: 201 })
    }
    const body = await request.json() as Data
    const ar = inputForLocale(body, section, 'ar')
    const created = await payload.create({ collection: section.collection as any, data: ar, locale: 'ar', draft: body._status !== 'published', overrideAccess: false, user })
    const en = inputForLocale(body, section, 'en')
    if (Object.keys(en).length) await payload.update({ collection: section.collection as any, id: created.id, data: en, locale: 'en', draft: body._status !== 'published', overrideAccess: false, user })
    return NextResponse.json({ doc: { id: created.id } }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'تعذر حفظ المحتوى.'
    return NextResponse.json({ error: message.slice(0, 240) }, { status: 400 })
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const loaded = await loadSection(context)
    if ('response' in loaded) return loaded.response
    const { payload, user, section } = loaded
    const body = await request.json() as Data
    if (section.global) {
      const data = inputForLocale(body, section, 'ar')
      const result = await payload.updateGlobal({ slug: section.global as any, data, locale: 'ar', overrideAccess: false, user })
      await payload.updateGlobal({ slug: section.global as any, data: inputForLocale(body, section, 'en'), locale: 'en', overrideAccess: false, user })
      return NextResponse.json({ global: viewDocument(result as Data, section) })
    }
    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'معرّف العنصر مفقود.' }, { status: 400 })
    const ar = inputForLocale(body, section, 'ar')
    if (section.slug === 'pages' && ar.layout) {
      const previous = await payload.findByID({ collection: 'pages', id, locale: 'ar', draft: true, depth: 0, overrideAccess: false, user }) as Data
      ar.layout = preservePageLayout(previous.layout, ar.layout)
      delete ar.hero
    }
    await payload.update({ collection: section.collection as any, id, data: ar, locale: 'ar', draft: body._status !== 'published', overrideAccess: false, user })
    const en = inputForLocale(body, section, 'en')
    if (section.slug === 'pages' && en.layout) {
      const previous = await payload.findByID({ collection: 'pages', id, locale: 'en', draft: true, depth: 0, overrideAccess: false, user }) as Data
      en.layout = preservePageLayout(previous.layout, en.layout)
      delete en.hero
    }
    if (Object.keys(en).length) await payload.update({ collection: section.collection as any, id, data: en, locale: 'en', draft: body._status !== 'published', overrideAccess: false, user })
    return NextResponse.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'تعذر حفظ التعديلات.'
    return NextResponse.json({ error: message.slice(0, 240) }, { status: 400 })
  }
}

function preservePageLayout(existingLayout: any, incomingLayout: any[]) {
  const layout = Array.isArray(existingLayout) ? structuredClone(existingLayout) : []
  const contentIndex = layout.findIndex((block: Data) => block.blockType === 'content')
  if (contentIndex === -1) return [...layout, ...incomingLayout]
  const oldBlock = layout[contentIndex]
  const oldColumns = Array.isArray(oldBlock.columns) ? oldBlock.columns : []
  const incomingColumn = incomingLayout[0]?.columns?.[0]
  if (!oldColumns.length) oldColumns.push({ size: 'full', richText: incomingColumn?.richText })
  else oldColumns[0] = { ...oldColumns[0], richText: incomingColumn?.richText }
  layout[contentIndex] = { ...oldBlock, columns: oldColumns }
  return layout
}

export async function DELETE(request: Request, context: Context) {
  try {
    const loaded = await loadSection(context)
    if ('response' in loaded) return loaded.response
    const { payload, user, section } = loaded
    const id = new URL(request.url).searchParams.get('id')
    if (!id || !section.collection || !section.remove) return NextResponse.json({ error: 'الحذف غير متاح لهذا القسم.' }, { status: 405 })
    await payload.delete({ collection: section.collection as any, id, overrideAccess: false, user })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'تعذر حذف العنصر.' }, { status: 400 })
  }
}
