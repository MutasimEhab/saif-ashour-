'use client'

import { useState, type FormEvent } from 'react'
import { Check, CircleAlert, Send } from 'lucide-react'

import { copy, type Locale } from '@/lib/copy'
import { TurnstileField } from '@/components/TurnstileField'

export function ContactForm({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [formType, setFormType] = useState('contact')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const values = Object.fromEntries(form.entries())
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, type: formType, locale }),
      })
      if (!response.ok) throw new Error('Inquiry submission failed')
      formElement.reset()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>{t.form.type}</span>
        <select value={formType} onChange={(event) => setFormType(event.target.value)}>
          {Object.entries(t.form.options).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
      </label>
      <div className="form-grid">
        <label className="field"><span>{t.form.name}</span><input name="name" autoComplete="name" required maxLength={120} /></label>
        <label className="field"><span>{t.form.email}</span><input name="email" type="email" dir="ltr" autoComplete="email" required /></label>
      </div>
      <label className="field"><span>{t.form.organization}</span><input name="organization" maxLength={160} /></label>
      <label className="field"><span>{t.form.subject}</span><input name="subject" maxLength={180} /></label>
      <label className="field"><span>{t.form.message}</span><textarea name="message" rows={5} required maxLength={2000} /></label>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <TurnstileField />
      <label className="consent-field"><input name="privacyConsent" type="checkbox" value="true" required /><span>{t.form.consent}</span></label>
      <button className="button button-primary" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? (locale === 'ar' ? 'جارٍ الإرسال…' : 'Sending…') : t.form.submit}<Send size={16} />
      </button>
      {status === 'success' && <p className="form-status success-status" role="status"><Check size={17} />{t.form.success}</p>}
      {status === 'error' && <p className="form-status error-status" role="alert"><CircleAlert size={17} />{t.form.error}</p>}
    </form>
  )
}
