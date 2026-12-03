import { createHmac } from 'node:crypto'
import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

const allowedTypes = new Set(['contact', 'consulting', 'collaboration', 'course'])
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    if (text(body.website, 200)) return NextResponse.json({ ok: true })

    const name = text(body.name, 120)
    const email = text(body.email, 254).toLowerCase()
    const organization = text(body.organization, 160)
    const subject = text(body.subject, 180)
    const message = text(body.message, 2000)
    const type = text(body.type, 30)
    const locale = body.locale === 'en' ? 'en' : 'ar'
    const privacyConsent = body.privacyConsent === 'true' || body.privacyConsent === true
    if (!name || !emailPattern.test(email) || !message || !allowedTypes.has(type) || !privacyConsent) {
      return NextResponse.json({ error: 'Please complete the required fields.' }, { status: 400 })
    }

    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY
    const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    if (turnstileSecret && turnstileSiteKey) {
      const token = text(body.turnstileToken, 2048)
      if (!token) return NextResponse.json({ error: 'Spam check is required.' }, { status: 400 })
      const form = new URLSearchParams({ secret: turnstileSecret, response: token })
      const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      if (forwarded) form.set('remoteip', forwarded)
      const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: form,
        cache: 'no-store',
      })
      const result = (await verification.json()) as { success?: boolean }
      if (!verification.ok || !result.success) return NextResponse.json({ error: 'Spam check failed.' }, { status: 400 })
    }
    if (Boolean(turnstileSecret) !== Boolean(turnstileSiteKey)) {
      return NextResponse.json({ error: 'Spam protection is not configured correctly.' }, { status: 503 })
    }

    const hashSecret = process.env.INQUIRY_HASH_SECRET
    if (!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET || !hashSecret) {
      return NextResponse.json({ error: 'Contact form is not configured yet.' }, { status: 503 })
    }

    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    const clientAddress = forwarded || request.headers.get('x-real-ip') || 'unknown'
    const ipHash = createHmac('sha256', hashSecret).update(clientAddress).digest('hex')
    const payload = await getPayload({ config: configPromise })
    const recent = await payload.find({
      collection: 'inquiries',
      where: {
        and: [
          { ipHash: { equals: ipHash } },
          { createdAt: { greater_than: new Date(Date.now() - 60 * 60 * 1000).toISOString() } },
        ],
      },
      limit: 5,
      pagination: false,
      overrideAccess: true,
    })
    if (recent.totalDocs >= 5) return NextResponse.json({ error: 'Please try again later.' }, { status: 429 })

    await payload.create({
      collection: 'inquiries',
      overrideAccess: true,
      data: { type: type as 'contact' | 'consulting' | 'collaboration' | 'course', name, email, organization, subject, message, locale, privacyConsent, ipHash },
    })

    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.INQUIRY_FROM_EMAIL
    const to = process.env.INQUIRY_TO_EMAIL
    if (apiKey && from && to) {
      const notification = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: [to],
          subject: `Website inquiry: ${subject || type}`,
          text: `Name: ${name}\nEmail: ${email}\nOrganization: ${organization || '-'}\nType: ${type}\n\n${message}`,
          reply_to: email,
        }),
      })
      if (!notification.ok) console.error('Inquiry saved, but email notification failed.')
    }

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (error) {
    console.error('Could not save website inquiry.', error)
    return NextResponse.json({ error: 'Unable to submit the form right now.' }, { status: 500 })
  }
}
