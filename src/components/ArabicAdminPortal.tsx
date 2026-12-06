'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

type User = { name?: string; email?: string } | null
type Section = { title: string; subtitle: string; href: string; slug: string; global?: boolean; count?: number }

export default function ArabicAdminPortal({ user, sections }: { user: User; sections: Section[] }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      if (!response.ok) {
        setError('تعذر تسجيل الدخول. تأكد من البريد الإلكتروني وكلمة المرور ثم أعد المحاولة.')
        return
      }
      setPassword('')
      router.refresh()
    } catch {
      setError('تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مرة أخرى.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'same-origin' })
    router.refresh()
  }

  if (!user) {
    return (
      <main className="arabic-admin arabic-admin--login">
        <section className="admin-login-card">
          <a className="admin-brand" href="/ar" aria-label="العودة إلى الموقع"><span className="admin-brand-mark">س</span><span>سيف عاشور <small>لوحة إدارة الموقع</small></span></a>
          <div className="admin-login-intro"><span className="admin-kicker">مساحة الإدارة الخاصة</span><h1>مرحبًا بعودتك</h1><p>سجّل الدخول لتحديث محتوى الموقع وإدارته.</p></div>
          <form className="admin-login-form" onSubmit={signIn}>
            <label htmlFor="admin-email">البريد الإلكتروني</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" dir="ltr" />
            <label htmlFor="admin-password">كلمة المرور</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            {error && <p className="admin-error" role="alert">{error}</p>}
            <button className="admin-primary-button" type="submit" disabled={busy}>{busy ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}</button>
          </form>
          <a className="admin-login-back" href="/ar">العودة إلى الموقع الرئيسي</a>
        </section>
      </main>
    )
  }

  return (
    <main className="arabic-admin">
      <header className="admin-topbar">
        <a className="admin-brand" href="/ar"><span className="admin-brand-mark">س</span><span>سيف عاشور <small>لوحة الإدارة</small></span></a>
        <div className="admin-top-actions"><span className="admin-user">{user.name || user.email}</span><button className="admin-logout" onClick={signOut}>تسجيل الخروج</button></div>
      </header>
      <div className="admin-content">
        <section className="admin-welcome">
          <div><span className="admin-kicker">مركز إدارة الموقع</span><h1>أهلًا {user.name || 'بك'} 👋</h1><p>حدّث بيانات موقعك من مكان واحد. اختر القسم الذي تريد إدارته.</p></div>
          <a href="/ar" target="_blank" rel="noreferrer" className="admin-preview">معاينة الموقع <span aria-hidden="true">↗</span></a>
          <div className="admin-welcome-seal" aria-hidden="true">س</div>
        </section>
        <div className="admin-heading-row"><div><span className="admin-kicker">المحتوى والإعدادات</span><h2>أقسام الموقع</h2></div><span className="admin-private-label"><i /> دخول خاص وآمن</span></div>
        <section className="admin-section-grid" aria-label="أقسام الإدارة">
          {sections.map((section, index) => (
            <a className="admin-section-card" href={section.href} key={section.slug}>
              <span className="admin-card-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="admin-card-open" aria-hidden="true">↗</span>
              <h3>{section.title}</h3><p>{section.subtitle}</p>
              {typeof section.count === 'number' && <span className="admin-card-count">{section.count} عنصر</span>}
            </a>
          ))}
        </section>
        <footer className="admin-footer"><span>منصة سيف عاشور الأكاديمية والمهنية</span><span>تُحفظ التغييرات في قاعدة بيانات الموقع.</span></footer>
      </div>
    </main>
  )
}
