'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Activity, ArrowLeft, ArrowUpLeft, BookOpen, BriefcaseBusiness, FileImage, FileText, GraduationCap, LayoutDashboard, LifeBuoy, LogOut, Mail, Search, ShieldCheck, Sparkles, UserRound, Video } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type User = { name?: string; email?: string } | null
type Section = { title: string; subtitle: string; href: string; slug: string; global?: boolean; count?: number }
const sectionIcons: Record<string, LucideIcon> = {
  profile: UserRound, pages: FileText, projects: BriefcaseBusiness, achievements: GraduationCap,
  'library-items': BookOpen, videos: Video, 'cv-entries': FileText, faqs: LifeBuoy,
  inquiries: Mail, media: FileImage,
}

export default function ArabicAdminPortal({ user, sections }: { user: User; sections: Section[] }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')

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

  const visibleSections = sections.filter((section) => `${section.title} ${section.subtitle}`.includes(search.trim()))
  const contentCount = sections.reduce((total, section) => total + (section.global ? 0 : section.count || 0), 0)
  const inquiryCount = sections.find((section) => section.slug === 'inquiries')?.count || 0
  const libraryCount = sections.find((section) => section.slug === 'library-items')?.count || 0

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
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/ar"><span className="admin-brand-mark">س</span><span>سيف عاشور<small>إدارة الموقع</small></span></a>
        <div className="admin-side-label">القائمة الرئيسية</div>
        <a className="admin-side-link admin-side-link--active" href="/ar/admin"><LayoutDashboard size={17} />نظرة عامة</a>
        <div className="admin-side-label admin-side-label--spaced">إدارة المحتوى</div>
        <nav className="admin-side-nav" aria-label="أقسام الموقع">
          {sections.map((section) => {
            const Icon = sectionIcons[section.slug] || FileText
            return <a className="admin-side-link" href={section.href} key={section.slug}><Icon size={16} /><span>{section.title}</span>{!section.global && <small>{section.count ?? '—'}</small>}</a>
          })}
        </nav>
        <div className="admin-sidebar-bottom"><div className="admin-secure-note"><ShieldCheck size={17} /><span>مساحة إدارة خاصة<br /><small>المحتوى محفوظ وآمن</small></span></div><button className="admin-side-logout" onClick={signOut}><LogOut size={16} />تسجيل الخروج</button></div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-breadcrumb">لوحة التحكم <ArrowLeft size={13} /> الرئيسية</span><h1>نظرة عامة</h1></div>
          <div className="admin-top-actions"><label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن قسم…" aria-label="ابحث عن قسم" /></label><a href="/ar" target="_blank" rel="noreferrer" className="admin-preview"><ArrowUpLeft size={15} /> معاينة الموقع</a><span className="admin-avatar" title={user.name || user.email}>{(user.name || 'س').slice(0, 1)}</span></div>
        </header>
        <div className="admin-content">
          <section className="admin-welcome">
            <div><span className="admin-kicker"><Sparkles size={14} /> مركز إدارة الموقع</span><h2>أهلًا {user.name || 'بك'} 👋</h2><p>من هنا تقدر تدير محتوى منصتك وتتابع تفاعل الزوار بكل سهولة.</p></div>
            <div className="admin-welcome-actions"><a href="/admin/collections/projects/create"><span>＋</span> إضافة محتوى جديد</a><div className="admin-welcome-seal" aria-hidden="true">س</div></div>
          </section>
          <section className="admin-stats" aria-label="إحصائيات الموقع">
            <article className="admin-stat"><span className="admin-stat-icon admin-stat-icon--green"><Activity size={18} /></span><span className="admin-stat-label">إجمالي عناصر المحتوى</span><strong>{contentCount}</strong><small>عبر أقسام الموقع</small></article>
            <article className="admin-stat"><span className="admin-stat-icon admin-stat-icon--gold"><Mail size={18} /></span><span className="admin-stat-label">رسائل التواصل</span><strong>{inquiryCount}</strong><small>استفسار محفوظ</small></article>
            <article className="admin-stat"><span className="admin-stat-icon admin-stat-icon--blue"><BookOpen size={18} /></span><span className="admin-stat-label">موارد المكتبة</span><strong>{libraryCount}</strong><small>كتاب أو مادة تعليمية</small></article>
          </section>
          <div className="admin-dashboard-columns">
            <section className="admin-panel admin-sections-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">المحتوى والإعدادات</span><h2>أقسام الموقع</h2></div><span className="admin-private-label"><i /> محدثة مباشرة</span></div>
              <div className="admin-section-grid" aria-label="أقسام الإدارة">
                {visibleSections.map((section) => {
                  const Icon = sectionIcons[section.slug] || FileText
                  return <a className="admin-section-card" href={section.href} key={section.slug}><span className="admin-card-icon"><Icon size={19} /></span><span className="admin-card-open" aria-hidden="true">↗</span><h3>{section.title}</h3><p>{section.subtitle}</p>{typeof section.count === 'number' && <span className="admin-card-count">{section.count} عنصر</span>}</a>
                })}
                {visibleSections.length === 0 && <p className="admin-empty-search">ما لقينا قسم بهذا الاسم.</p>}
              </div>
            </section>
            <aside className="admin-panel admin-guide-panel"><span className="admin-guide-icon"><Sparkles size={18} /></span><h2>خطوات سريعة</h2><p>خلي معلومات الموقع محدثة حتى تظهر للزوار بشكل صحيح.</p><ol><li><span>١</span> حدّث الملف الشخصي وبيانات التواصل.</li><li><span>٢</span> أضف المشاريع والإنجازات والموارد.</li><li><span>٣</span> راجع الرسائل الواردة وتابعها.</li></ol><a href="/admin/globals/profile" className="admin-guide-link">تحديث الملف الشخصي <ArrowLeft size={15} /></a></aside>
          </div>
          <footer className="admin-footer"><span>منصة سيف عاشور الأكاديمية والمهنية</span><span>متصل بقاعدة بيانات الموقع</span></footer>
        </div>
      </div>
    </main>
  )
}
