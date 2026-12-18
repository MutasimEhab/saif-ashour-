'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Activity, ArrowLeft, ArrowUpLeft, BookOpen, BriefcaseBusiness, Camera, FileImage, FileText, GraduationCap, KeyRound, LayoutDashboard, LifeBuoy, LogOut, Mail, Search, ShieldCheck, Sparkles, UserRound, Video, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type User = { id: number; name?: string | null; email: string; username?: string | null; avatar?: { url?: string | null; alt?: string | null } | null } | null
type Section = { title: string; subtitle: string; href: string; slug: string; global?: boolean; count?: number }
const sectionIcons: Record<string, LucideIcon> = {
  profile: UserRound, pages: FileText, projects: BriefcaseBusiness, achievements: GraduationCap,
  'library-items': BookOpen, videos: Video, 'cv-entries': FileText, faqs: LifeBuoy,
  inquiries: Mail, media: FileImage,
}
const sectionGroups = [
  { title: 'معلومات الموقع', subtitle: 'إعداد الهوية وإنشاء صفحات إضافية', slugs: ['profile', 'pages'] },
  { title: 'الملف الأكاديمي والمهني', subtitle: 'أعمالك وإنجازاتك وخبراتك', slugs: ['projects', 'achievements', 'cv-entries'] },
  { title: 'المكتبة والتواصل', subtitle: 'المواد التعليمية والرسائل الواردة', slugs: ['library-items', 'videos', 'faqs', 'inquiries', 'media'] },
]

export default function ArabicAdminPortal({ user, sections }: { user: User; sections: Section[] }) {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [accountDialog, setAccountDialog] = useState<'profile' | 'password' | null>(null)
  const [accountName, setAccountName] = useState(user?.name || '')
  const [accountUsername, setAccountUsername] = useState(user?.username || '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar?.url || '')
  const [accountMessage, setAccountMessage] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const loginIdentifier = identifier.trim()
      const credentials = loginIdentifier.includes('@')
        ? { email: loginIdentifier, password }
        : { username: loginIdentifier, password }
      const response = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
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
  const visibleGroups = sectionGroups.map((group) => ({ ...group, sections: visibleSections.filter((section) => group.slugs.includes(section.slug)) })).filter((group) => group.sections.length)
  const contentCount = sections.reduce((total, section) => total + (section.global ? 0 : section.count || 0), 0)
  const inquiryCount = sections.find((section) => section.slug === 'inquiries')?.count || 0
  const libraryCount = sections.find((section) => section.slug === 'library-items')?.count || 0

  async function signOut() {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'same-origin' })
    router.refresh()
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setAccountMessage('')
    try {
      const response = await fetch('/api/admin/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: accountName, username: accountUsername }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'تعذر حفظ الملف الشخصي.')
      setAccountMessage('تم حفظ بيانات الملف الشخصي.')
      router.refresh()
    } catch (saveError) {
      setAccountMessage(saveError instanceof Error ? saveError.message : 'تعذر حفظ الملف الشخصي.')
    } finally {
      setBusy(false)
    }
  }

  async function uploadAvatar(file?: File) {
    if (!file) return
    setBusy(true)
    setAccountMessage('')
    try {
      const form = new FormData()
      form.set('avatar', file)
      const response = await fetch('/api/admin/account/avatar', { method: 'POST', body: form })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'تعذر رفع الصورة.')
      setAvatarUrl(result.avatar.url || '')
      setAccountMessage('تم تحديث صورة الحساب.')
      router.refresh()
    } catch (uploadError) {
      setAccountMessage(uploadError instanceof Error ? uploadError.message : 'تعذر رفع الصورة.')
    } finally {
      setBusy(false)
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setAccountMessage('')
    try {
      const response = await fetch('/api/admin/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'تعذر تغيير كلمة المرور.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setAccountMessage('تم تغيير كلمة المرور بنجاح.')
    } catch (passwordError) {
      setAccountMessage(passwordError instanceof Error ? passwordError.message : 'تعذر تغيير كلمة المرور.')
    } finally {
      setBusy(false)
    }
  }

  if (!user) {
    return (
      <main className="arabic-admin arabic-admin--login">
        <div className="admin-login-shell">
          <aside className="admin-login-showcase">
            <span className="admin-ai-orbit" aria-hidden="true"><Sparkles size={30} /></span>
            <span className="admin-login-chip"><Sparkles size={14} /> مساحة إدارة ذكية</span>
            <h1>كل تفاصيل موقعك<br />في مكان واحد</h1>
            <p>حدّث صفحاتك ومشاريعك ومكتبتك بسهولة، وشاهد أثر التغييرات على موقعك.</p>
            <div className="admin-login-features"><span><FileText size={16} /> إدارة المحتوى</span><span><Activity size={16} /> متابعة التحديثات</span><span><ShieldCheck size={16} /> دخول آمن وخاص</span></div>
            <div className="admin-ai-caption"><span className="admin-ai-dot" /> تجربة واضحة تساعدك على البدء خطوة بخطوة</div>
          </aside>
          <section className="admin-login-card">
            <a className="admin-brand" href="/ar" aria-label="العودة إلى الموقع"><span className="admin-brand-mark">س</span><span>سيف شعبان محمود عاشور <small>لوحة إدارة الموقع</small></span></a>
            <div className="admin-login-intro"><span className="admin-kicker">مرحبًا بك مجددًا</span><h2>سجّل الدخول</h2><p>أدخل بياناتك للوصول إلى مساحة إدارة الموقع.</p></div>
            <form className="admin-login-form" onSubmit={signIn}>
              <label htmlFor="admin-identifier">اسم المستخدم أو البريد الإلكتروني</label>
              <input id="admin-identifier" type="text" autoComplete="username" required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="اسم المستخدم أو name@example.com" dir="auto" />
              <label htmlFor="admin-password">كلمة المرور</label>
              <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
              {error && <p className="admin-error" role="alert">{error}</p>}
              <button className="admin-primary-button" type="submit" disabled={busy}>{busy ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}</button>
            </form>
            <a className="admin-login-back" href="/ar">العودة إلى الموقع الرئيسي</a>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="arabic-admin">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/ar"><span className="admin-brand-mark">س</span><span>سيف شعبان محمود عاشور<small>إدارة الموقع</small></span></a>
        <div className="admin-side-label">القائمة الرئيسية</div>
        <a className="admin-side-link admin-side-link--active" href="/ar/admin"><LayoutDashboard size={17} />نظرة عامة</a>
        <div className="admin-side-label admin-side-label--spaced">إدارة الموقع</div>
        <nav className="admin-side-nav" aria-label="أقسام الموقع">
          {sectionGroups.map((group) => <div className="admin-nav-group" key={group.title}><span className="admin-nav-group-title">{group.title}</span>{sections.filter((section) => group.slugs.includes(section.slug)).map((section) => { const Icon = sectionIcons[section.slug] || FileText; return <a className="admin-side-link" href={section.href} key={section.slug}><Icon size={16} /><span>{section.title}</span>{!section.global && <small>{section.count ?? 0}</small>}</a> })}</div>)}
        </nav>
        <div className="admin-sidebar-bottom"><div className="admin-secure-note"><ShieldCheck size={17} /><span>مساحة إدارة خاصة<br /><small>المحتوى محفوظ وآمن</small></span></div><button className="admin-side-logout" onClick={signOut}><LogOut size={16} />تسجيل الخروج</button></div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-breadcrumb">لوحة التحكم <ArrowLeft size={13} /> الرئيسية</span><h1>نظرة عامة</h1></div>
          <div className="admin-top-actions"><label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن قسم…" aria-label="ابحث عن قسم" /></label><a href="/ar" target="_blank" rel="noreferrer" className="admin-preview"><ArrowUpLeft size={15} /> معاينة الموقع</a><div className="admin-account-menu"><button className="admin-avatar" title="إعدادات الحساب" aria-label="إعدادات الحساب" aria-expanded={accountMenuOpen} onClick={() => setAccountMenuOpen(!accountMenuOpen)}>{avatarUrl ? <img src={avatarUrl} alt="" /> : (user.name || user.username || 'س').slice(0, 1)}</button>{accountMenuOpen && <div className="admin-account-dropdown"><div className="admin-dropdown-identity"><strong>{user.name || 'مدير الموقع'}</strong><span dir="ltr">{user.email}</span></div><button onClick={() => { setAccountDialog('profile'); setAccountMenuOpen(false); setAccountMessage('') }}><UserRound size={16} /> الملف الشخصي</button><button onClick={() => { setAccountDialog('password'); setAccountMenuOpen(false); setAccountMessage('') }}><KeyRound size={16} /> تغيير كلمة المرور</button><button className="admin-dropdown-logout" onClick={signOut}><LogOut size={16} /> تسجيل الخروج</button></div>}</div></div>
        </header>
        <div className="admin-content">
          <section className="admin-welcome">
            <div><span className="admin-kicker"><Sparkles size={14} /> مساحة إدارة الموقع</span><h2>أهلًا {user.name || 'بك'}، خلّينا نرتّب موقعك 👋</h2><p>من هون بتحدّث بياناتك، تضيف محتواك، وتراجع الرسائل من مكان واحد.</p></div>
            <div className="admin-welcome-actions"><a href="/ar/admin/profile"><Camera size={16} /> تعديل صورة وبيانات الموقع <ArrowLeft size={15} /></a><a className="admin-welcome-secondary" href="/ar/admin/media"><FileImage size={16} /> ارفع صورة أو ملفًا</a><a className="admin-welcome-secondary" href="/ar/admin/cv-entries"><FileText size={16} /> أضف للسيرة الذاتية</a><a className="admin-welcome-secondary" href="/ar/admin/achievements"><GraduationCap size={16} /> أضف إنجازًا</a><a className="admin-welcome-secondary" href="/ar/admin/library-items"><BookOpen size={16} /> أضف للمكتبة</a><div className="admin-welcome-seal" aria-hidden="true">س</div></div>
          </section>
          <section className="admin-stats" aria-label="إحصائيات الموقع">
            <article className="admin-stat"><span className="admin-stat-icon admin-stat-icon--green"><Activity size={18} /></span><span className="admin-stat-label">إجمالي عناصر المحتوى</span><strong>{contentCount}</strong><small>عبر أقسام الموقع</small></article>
            <article className="admin-stat"><span className="admin-stat-icon admin-stat-icon--gold"><Mail size={18} /></span><span className="admin-stat-label">رسائل التواصل</span><strong>{inquiryCount}</strong><small>استفسار محفوظ</small></article>
            <article className="admin-stat"><span className="admin-stat-icon admin-stat-icon--blue"><BookOpen size={18} /></span><span className="admin-stat-label">موارد المكتبة</span><strong>{libraryCount}</strong><small>كتاب أو مادة تعليمية</small></article>
          </section>
          <div className="admin-dashboard-columns">
            <section className="admin-panel admin-sections-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">المحتوى والإعدادات</span><h2>أقسام الموقع</h2></div><span className="admin-private-label"><i /> محدثة مباشرة</span></div>
              <div className="admin-section-groups" aria-label="أقسام الإدارة">
                {visibleGroups.map((group) => <section className="admin-section-cluster" key={group.title}><div className="admin-cluster-heading"><div><h3>{group.title}</h3><p>{group.subtitle}</p></div><span>{group.sections.length} أقسام</span></div><div className="admin-section-grid">{group.sections.map((section) => { const Icon = sectionIcons[section.slug] || FileText; return <a className="admin-section-card" href={section.href} key={section.slug}><span className="admin-card-icon"><Icon size={19} /></span><span className="admin-card-open" aria-hidden="true">↗</span><h4>{section.title}</h4><p>{section.subtitle}</p>{typeof section.count === 'number' && <span className="admin-card-count">{section.count} عناصر</span>}</a> })}</div></section>)}
                {visibleSections.length === 0 && <p className="admin-empty-search">ما لقينا قسم بهذا الاسم.</p>}
              </div>
            </section>
            <aside className="admin-panel admin-guide-panel"><span className="admin-guide-icon"><Sparkles size={18} /></span><span className="admin-kicker">مسار البدء المقترح</span><h2>خلّي موقعك جاهزًا</h2><p>كل خطوة تفتح لك القسم المناسب. ما عندك بيانات حاليًا؟ أضف بياناتك الحقيقية وسيظهر زر إضافة داخل القائمة.</p><ol><li><span>١</span><a href="/ar/admin/profile">أضف صورتك ونبذتك من الملف الشخصي.</a></li><li><span>٢</span><a href="/ar/admin/cv-entries">أضف التعليم والخبرات في السيرة الذاتية.</a></li><li><span>٣</span><a href="/ar/admin/achievements">أضف الإنجازات وأرقامها الموثقة.</a></li><li><span>٤</span><a href="/ar/admin/library-items">أضف الكتب والمواد إلى المكتبة.</a></li></ol><a href="/ar" target="_blank" rel="noreferrer" className="admin-guide-link">افتح الموقع للمعاينة <ArrowLeft size={15} /></a></aside>
          </div>
          <footer className="admin-footer"><span>منصة سيف شعبان محمود عاشور الأكاديمية والمهنية</span><span>محتواك محفوظ في قاعدة بيانات الموقع</span></footer>
        </div>
      </div>
      {accountDialog && <div className="admin-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountDialog(null) }}><section className="admin-account-dialog" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title"><button className="admin-dialog-close" aria-label="إغلاق" onClick={() => setAccountDialog(null)}><X size={18} /></button>{accountDialog === 'profile' ? <><span className="admin-dialog-icon"><UserRound size={19} /></span><span className="admin-kicker">إعدادات الحساب</span><h2 id="account-dialog-title">الملف الشخصي</h2><p className="admin-dialog-description">عدّل اسمك وصورة الحساب واسم المستخدم.</p><form className="admin-account-form" onSubmit={saveProfile}><label className="admin-avatar-upload">{avatarUrl ? <img src={avatarUrl} alt="صورة الحساب" /> : <span className="admin-avatar-placeholder"><Camera size={21} /></span>}<span><strong>تغيير الصورة</strong><small>JPG أو PNG أو WebP، حتى 5 ميغابايت</small></span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadAvatar(event.target.files?.[0])} /></label><label>الاسم الظاهر<input required minLength={2} maxLength={80} value={accountName} onChange={(event) => setAccountName(event.target.value)} /></label><label>اسم المستخدم<input required minLength={2} maxLength={30} pattern="[A-Za-z0-9][A-Za-z0-9._-]{1,29}" dir="ltr" value={accountUsername} onChange={(event) => setAccountUsername(event.target.value)} /><small className="admin-field-hint">حرفان على الأقل. استخدم الإنجليزية أو الأرقام أو النقطة أو الشرطة.</small></label><label>البريد الإلكتروني<input value={user.email} readOnly dir="ltr" /></label>{accountMessage && <p className="admin-form-message" role="status">{accountMessage}</p>}<button className="admin-primary-button" disabled={busy}>{busy ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}</button></form></> : <><span className="admin-dialog-icon"><KeyRound size={19} /></span><span className="admin-kicker">الحماية</span><h2 id="account-dialog-title">تغيير كلمة المرور</h2><p className="admin-dialog-description">اختر كلمة مرور جديدة لا تقل عن 8 أحرف.</p><form className="admin-account-form" onSubmit={changePassword}><label>كلمة المرور الحالية<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label><label>كلمة المرور الجديدة<input type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label><label>تأكيد كلمة المرور الجديدة<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>{accountMessage && <p className="admin-form-message" role="status">{accountMessage}</p>}<button className="admin-primary-button" disabled={busy}>{busy ? 'جارٍ التحديث…' : 'تحديث كلمة المرور'}</button></form></>}</section></div>}
    </main>
  )
}
