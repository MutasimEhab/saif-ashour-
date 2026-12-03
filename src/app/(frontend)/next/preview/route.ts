import { draftMode } from 'next/headers'
import { NextResponse } from 'next/server'

export type PreviewSearchParams = { path: string; previewSecret: string }

export async function GET(request: Request) {
  const url = new URL(request.url)
  const path = url.searchParams.get('path') || ''
  const secret = process.env.PREVIEW_SECRET
  if (!secret || url.searchParams.get('previewSecret') !== secret) {
    return NextResponse.json({ error: 'Invalid preview credentials.' }, { status: 401 })
  }
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    return NextResponse.json({ error: 'Invalid preview path.' }, { status: 400 })
  }
  const draft = await draftMode()
  draft.enable()
  return NextResponse.redirect(new URL(path, url.origin))
}
