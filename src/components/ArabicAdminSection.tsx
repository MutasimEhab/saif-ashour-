'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlignLeft, ArrowRight, BarChart3, BriefcaseBusiness, BookOpen, Check, ExternalLink, FileImage, FileText, GraduationCap, Image, LayoutDashboard, LifeBuoy, LoaderCircle, LogOut, Mail, Pencil, Plus, Search, Sparkles, Trash2, UserRound, Video, X } from 'lucide-react'
import type { AdminField, AdminSection } from '@/lib/admin-content'

type RecordValue = Record<string, any>
const emptyValue = (field: AdminField) => field.localized ? { ar: '', en: '' } : field.type === 'checkbox' ? false : field.type === 'publish' ? 'draft' : ''
const sidebarGroups = [
  { title: 'معلومات الموقع', slugs: ['profile', 'pages'] },
  { title: 'المحتوى الأكاديمي والمهني', slugs: ['projects', 'achievements', 'cv-entries'] },
  { title: 'المكتبة والتواصل', slugs: ['library-items', 'videos', 'faqs', 'inquiries', 'media'] },
]
const sidebarItems = [
  { slug: 'profile', label: 'الملف الشخصي', icon: UserRound }, { slug: 'pages', label: 'الصفحات', icon: FileText },
  { slug: 'projects', label: 'المشاريع', icon: BriefcaseBusiness }, { slug: 'achievements', label: 'الإنجازات', icon: GraduationCap },
  { slug: 'cv-entries', label: 'السيرة الذاتية', icon: FileText }, { slug: 'library-items', label: 'المكتبة', icon: BookOpen },
  { slug: 'videos', label: 'المحاضرات', icon: Video }, { slug: 'faqs', label: 'الأسئلة الشائعة', icon: LifeBuoy },
  { slug: 'inquiries', label: 'رسائل التواصل', icon: Mail }, { slug: 'media', label: 'الصور والملفات', icon: FileImage },
]

export default function ArabicAdminSection({ section }: { section: AdminSection }) {
  const router = useRouter()
  const [docs, setDocs] = useState<RecordValue[]>([])
  const [global, setGlobal] = useState<RecordValue | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<RecordValue | null>(null)
  const [editingFieldNames, setEditingFieldNames] = useState<string[] | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploadFiles, setUploadFiles] = useState<Record<string, File>>({})

  async function load() {
    setLoading(true); setError('')
    try {
      const response = await fetch(`/api/admin/content/${section.slug}`, { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'تعذر تحميل القسم.')
      setDocs(result.docs || [])
      setGlobal(result.global || null)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'تعذر تحميل القسم.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [section.slug])

  const shownDocs = useMemo(() => docs.filter((doc) => {
    const primary = doc[section.primary]
    const text = typeof primary === 'object' ? primary?.ar || primary?.en : primary
    return `${text || ''} ${doc[section.secondary || ''] || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  }), [docs, search, section.primary, section.secondary])

  function startNew() {
    const values: RecordValue = { _status: 'draft' }
    for (const field of section.fields) values[field.name] = emptyValue(field)
    setEditing(values); setEditingFieldNames(null); setEditingTitle(''); setFile(null); setUploadFiles({}); setError(''); setNotice('')
  }

  function startEdit(doc: RecordValue, fields?: string[], title = '') {
    const values = fields ? Object.fromEntries(fields.map((name) => [name, doc[name] ?? emptyValue(section.fields.find((field) => field.name === name)!)])) : { ...doc }
    setEditing(values); setEditingFieldNames(fields || null); setEditingTitle(title); setFile(null); setUploadFiles({}); setError(''); setNotice('')
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    setBusy(true); setError(''); setNotice('')
    try {
      const values = { ...editing }
      for (const [fieldName, selectedFile] of Object.entries(uploadFiles)) {
        const form = new FormData()
        const label = selectedFile.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 120) || 'ملف مرفوع'
        form.set('file', selectedFile)
        form.set('altAr', label)
        form.set('altEn', label)
        const mediaResponse = await fetch('/api/admin/content/media', { method: 'POST', body: form })
        const mediaResult = await mediaResponse.json()
        if (!mediaResponse.ok) throw new Error(mediaResult.error || `تعذر رفع الملف: ${selectedFile.name}`)
        values[fieldName] = mediaResult.doc.id
      }

      let response: Response
      if (section.slug === 'media' && file) {
        const form = new FormData()
        form.set('file', file); form.set('altAr', editing.alt?.ar || ''); form.set('altEn', editing.alt?.en || '')
        response = await fetch(`/api/admin/content/${section.slug}`, { method: 'POST', body: form })
      } else {
        const method = section.global ? 'PATCH' : editing.id ? 'PATCH' : 'POST'
        const query = editing.id ? `?id=${encodeURIComponent(editing.id)}` : ''
        response = await fetch(`/api/admin/content/${section.slug}${query}`, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
      }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'تعذر حفظ التعديلات.')
      setNotice('تم حفظ التغييرات بنجاح.')
      setEditing(null); setFile(null); setUploadFiles({}); await load(); router.refresh()
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : 'تعذر حفظ التغييرات.') }
    finally { setBusy(false) }
  }

  async function remove(doc: RecordValue) {
    const primary = doc[section.primary]
    const label = typeof primary === 'object' ? primary?.ar : primary
    if (!window.confirm(`هل تريد حذف «${label || 'هذا العنصر'}»؟`)) return
    setBusy(true); setError('')
    try {
      const response = await fetch(`/api/admin/content/${section.slug}?id=${encodeURIComponent(doc.id)}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'تعذر حذف العنصر.')
      await load()
    } catch (removeError) { setError(removeError instanceof Error ? removeError.message : 'تعذر حذف العنصر.') }
    finally { setBusy(false) }
  }

  function setField(name: string, value: any) { setEditing((current) => current ? { ...current, [name]: value } : current) }
  function renderUpload(field: AdminField, value: any) {
    const selected = uploadFiles[field.name]
    const currentName = value && typeof value === 'object' ? value.filename : ''
    return <div className="section-upload-control">
      {(selected?.name || currentName) && <div className="section-upload-current"><FileImage size={16} /><span>{selected?.name || currentName}</span>{!selected && <button type="button" onClick={() => setField(field.name, null)}>إزالة</button>}</div>}
      <input type="file" accept={field.accept || '*/*'} onChange={(event) => setUploadFiles((current) => ({ ...current, [field.name]: event.target.files?.[0] || current[field.name] }))} />
      <small>{field.help || 'اختر ملفًا من جهازك. الحد الأعلى 15 ميغابايت.'} {selected && 'سيُرفع الملف عند حفظ التغييرات.'}</small>
    </div>
  }
  async function signOut() { await fetch('/api/users/logout', { method: 'POST', credentials: 'same-origin' }); router.push('/ar/admin'); router.refresh() }

  function renderInput(field: AdminField) {
    if (field.type === 'publish') return <label className="section-form-field" key={field.name}><span>{field.label}</span><select value={editing?._status || 'draft'} onChange={(event) => setField('_status', event.target.value)}><option value="draft">مسودة — لا تظهر للزوار</option><option value="published">منشور — يظهر في الموقع</option></select></label>
    if (field.localized) return <fieldset className="section-localized-field" key={field.name}><legend>{field.label}{field.required && <b> *</b>}</legend>{(['ar', 'en'] as const).map((locale) => <label className="section-form-field" key={locale}><span>{locale === 'ar' ? 'العربية' : 'English'}</span>{renderControl(field, editing?.[field.name]?.[locale] ?? '', (value) => setField(field.name, { ...(editing?.[field.name] || {}), [locale]: value }), locale)}</label>)}{field.help && <small>{field.help}</small>}</fieldset>
    return <label className="section-form-field" key={field.name}><span>{field.label}{field.required && <b> *</b>}</span>{renderControl(field, editing?.[field.name] ?? '', (value) => setField(field.name, value), 'ar')}{field.help && <small>{field.help}</small>}</label>
  }

  function renderControl(field: AdminField, value: any, onChange: (value: any) => void, locale: string) {
    if (field.type === 'upload') return renderUpload(field, value)
    if (field.type === 'checkbox') return <span className="section-checkbox"><input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />فعّل هذا الخيار</span>
    if (field.type === 'select') return <select required={field.required} value={value || ''} onChange={(event) => onChange(event.target.value)}><option value="">اختر…</option>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
    const multiline = field.type === 'textarea' || field.type === 'richtext'
    const type = field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'
    return multiline ? <textarea required={field.required} rows={field.type === 'richtext' ? 7 : 4} value={value || ''} onChange={(event) => onChange(event.target.value)} dir={locale === 'ar' ? 'rtl' : 'ltr'} /> : <input required={field.required} type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} dir={locale === 'ar' ? 'auto' : 'ltr'} />
  }

  const profileFields = (fields: string[], title: string) => startEdit(global || {}, fields, title)
  const editableProfile = !loading && !error && Boolean(global)
  const editorFields = editingFieldNames ? section.fields.filter((field) => editingFieldNames.includes(field.name)) : section.fields

  const recordName = (doc: RecordValue) => {
    const value = doc[section.primary]
    if (typeof value === 'object') return value?.ar || value?.en || 'بدون عنوان'
    return value || doc.filename || doc.email || 'عنصر محتوى'
  }

  return <main className="arabic-admin section-admin" dir="rtl">
    <aside className="admin-sidebar"><a className="admin-brand" href="/ar"><span className="admin-brand-mark">س</span><span>سيف شعبان محمود عاشور<small>إدارة الموقع</small></span></a><div className="admin-side-label">القائمة الرئيسية</div><a className="admin-side-link" href="/ar/admin"><LayoutDashboard size={16} />نظرة عامة</a><div className="admin-side-label admin-side-label--spaced">إدارة الموقع</div><nav className="admin-side-nav">{sidebarGroups.map((group) => <div className="admin-nav-group" key={group.title}><span className="admin-nav-group-title">{group.title}</span>{sidebarItems.filter((item) => group.slugs.includes(item.slug)).map(({ slug, label, icon: Icon }) => <a key={slug} className={`admin-side-link${section.slug === slug ? ' admin-side-link--active' : ''}`} href={`/ar/admin/${slug}`}><Icon size={15} /><span>{label}</span></a>)}</div>)}</nav><div className="admin-sidebar-bottom"><div className="admin-secure-note"><Sparkles size={17} /><span>مساحة إدارة خاصة<br /><small>تحرير عربي واضح وآمن</small></span></div><button className="admin-side-logout" onClick={signOut}><LogOut size={15} />تسجيل الخروج</button></div></aside>
    <div className="admin-main"><header className="admin-topbar"><div><span className="admin-breadcrumb"><a href="/ar/admin">لوحة التحكم</a><ArrowRight size={13} /> إدارة المحتوى</span><h1>{section.title}</h1></div><a href="/ar" target="_blank" rel="noreferrer" className="admin-preview"><ExternalLink size={15} /> معاينة الموقع</a></header><div className="admin-content section-content">
      <section className="section-intro"><div><span className="admin-kicker"><Sparkles size={14} /> مساحة تحرير الموقع</span><h2>{section.title}</h2><p>{section.description}</p></div><div className="section-intro-count"><strong>{section.global ? 'إعدادات' : docs.length}</strong><span>{section.global ? 'ملف الموقع' : 'عنصر محفوظ'}</span></div></section>
      {notice && <div className="section-alert section-alert--success"><Check size={16} />{notice}<button onClick={() => setNotice('')} aria-label="إغلاق"><X size={15} /></button></div>}
      {section.global ? <section className="section-panel section-profile-panel">
        <div className="section-panel-heading">
          <div><span className="admin-kicker">بيانات الموقع الأساسية</span><h2>عدّل المعلومات التي تظهر للزوار</h2></div>
          <button className="section-primary" disabled={!editableProfile} onClick={() => startEdit(global || Object.fromEntries(section.fields.map((field) => [field.name, emptyValue(field)])), undefined, 'تعديل كل بيانات الملف الشخصي')}><Pencil size={15} /> تعديل كل البيانات</button>
        </div>
        {loading ? <div className="section-loading"><LoaderCircle className="spin" /> جارٍ تحميل البيانات…</div> : error ? <div className="section-load-error"><p>{error}</p><button className="section-cancel" onClick={() => void load()}>إعادة المحاولة</button></div> : <>
          <div className="section-profile-preview">
            {global?.portrait?.url ? <img src={global.portrait.url} alt={global.portrait.alt || 'الصورة الشخصية'} /> : <div className="section-profile-no-image"><Image size={25} /><span>لم تُرفع صورة شخصية بعد</span></div>}
            <strong>{global?.displayName?.ar || 'أضف اسمك هنا'}</strong><span>{global?.professionalTitle?.ar || 'المسمى المهني'}</span>
            <p>{global?.introduction?.ar || 'أضف نبذة تعريفية قصيرة لتظهر في واجهة الموقع.'}</p>
            {global?.cvPdf?.url ? <a className="section-current-cv" href={global.cvPdf.url} target="_blank" rel="noreferrer"><FileText size={15} /> السيرة الحالية: {global.cvPdf.filename || 'فتح ملف PDF'} <ExternalLink size={13} /></a> : <span className="section-current-cv section-current-cv--empty">لم يُرفع ملف السيرة الذاتية بعد</span>}
          </div>
          <div className="section-profile-actions" aria-label="إجراءات الملف الشخصي">
            <button type="button" onClick={() => profileFields(['portrait'], 'تغيير الصورة الشخصية')}><Image size={19} /><span><strong>الصورة الشخصية</strong><small>{global?.portrait?.filename ? 'تغيير الصورة المعروضة في الموقع' : 'رفع الصورة التي ستظهر في الموقع'}</small></span><Pencil size={15} /></button>
            <button type="button" onClick={() => profileFields(['cvPdf'], 'إدارة السيرة الذاتية PDF')}><FileText size={19} /><span><strong>ملف السيرة الذاتية</strong><small>{global?.cvPdf?.filename ? 'استبدال ملف PDF الحالي' : 'رفع ملف PDF ليكون قابلًا للتنزيل'}</small></span><Pencil size={15} /></button>
            <button type="button" onClick={() => profileFields(['introduction', 'professionalTitle', 'qualification'], 'النبذة والمسمى المهني')}><AlignLeft size={19} /><span><strong>النبذة المختصرة</strong><small>تعديل النبذة والمسمى والمؤهل بالعربية والإنجليزية</small></span><Pencil size={15} /></button>
            <button type="button" onClick={() => profileFields(['teachingStartYear', 'universityCoursesTaught', 'verifiedDoctoralTitle'], 'إحصائيات ومؤهلات الملف')}><BarChart3 size={19} /><span><strong>الإحصائيات والمؤهلات</strong><small>تعديل سنة بدء التدريس وعدد المساقات والتوثيق</small></span><Pencil size={15} /></button>
          </div>
          <p className="section-profile-help">اختر الإجراء المطلوب؛ التغييرات المحفوظة تظهر تلقائيًا على الموقع.</p>
        </>}
      </section> : <section className="section-panel"><div className="section-panel-heading"><div><span className="admin-kicker">المحتوى المحفوظ</span><h2>كل العناصر في هذا القسم</h2></div>{section.create && <button className="section-primary" onClick={startNew}><Plus size={16} /> إضافة عنصر</button>}</div><div className="section-tools"><label className="section-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث في المحتوى…" /></label><span>{docs.length} عنصر</span></div>{loading ? <div className="section-loading"><LoaderCircle className="spin" /> جارٍ تحميل المحتوى…</div> : error ? <div className="section-load-error"><p>تعذر تحميل القائمة: {error}</p><button className="section-cancel" onClick={() => void load()}>إعادة المحاولة</button></div> : shownDocs.length ? <div className="section-record-list">{shownDocs.map((doc) => <article className="section-record" key={doc.id}><div className="section-record-icon">{section.slug === 'media' ? <FileImage size={19} /> : <span>{recordName(doc).slice(0,1)}</span>}</div><div className="section-record-main"><h3>{recordName(doc)}</h3><p>{typeof doc[section.secondary || ''] === 'object' ? doc[section.secondary || '']?.ar || doc[section.secondary || '']?.en : doc[section.secondary || '']}</p><span className={`section-status ${doc._status === 'published' ? 'section-status--published' : ''}`}>{doc._status === 'published' ? 'منشور' : 'مسودة'}</span></div><div className="section-record-actions"><button onClick={() => startEdit(doc)} aria-label="تعديل"><Pencil size={16} /></button>{section.remove && <button className="section-delete" onClick={() => remove(doc)} aria-label="حذف"><Trash2 size={16} /></button>}</div></article>)}</div> : <div className="section-empty"><span><FileImage size={23} /></span><h3>{section.slug === 'inquiries' ? 'ما وصلت رسائل من الزوار لسه' : 'القائمة جاهزة لاستقبال بياناتك'}</h3><p>{section.slug === 'inquiries' ? 'رسائل نموذج التواصل ستظهر تلقائيًا هنا بعد إرسالها من الموقع.' : 'ما في سجلات محفوظة في هذا القسم حاليًا. أضف بياناتك الحقيقية، وأي عنصر تنشره سيظهر للزوار.'}</p>{section.create && <button className="section-primary" onClick={startNew}><Plus size={16} /> إضافة أول عنصر</button>}</div>}</section>}
      <footer className="admin-footer"><a href="/ar/admin">العودة إلى لوحة التحكم</a><span>تُحفظ البيانات في قاعدة بيانات الموقع</span></footer>
    </div></div>
    {editing && <div className="admin-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setEditing(null) }}><section className="section-editor" role="dialog" aria-modal="true" aria-labelledby="section-editor-title"><header className="section-editor-head"><div><span className="admin-kicker">تحرير المحتوى</span><h2 id="section-editor-title">{editingTitle || (section.global ? 'تعديل بيانات الملف الشخصي' : editing.id ? 'تعديل العنصر' : 'إضافة عنصر جديد')}</h2></div><button type="button" onClick={() => setEditing(null)} aria-label="إغلاق"><X size={19} /></button></header><form className="section-editor-form" onSubmit={save}>{section.slug === 'media' && <label className="section-form-field"><span>الملف المراد رفعه *</span><input type="file" required={!editing.id} onChange={(event) => setFile(event.target.files?.[0] || null)} /><small>الحد الأقصى 15 ميغابايت. تأكد من امتلاك حق استخدام هذا الملف.</small></label>}{editorFields.map(renderInput)}{error && <div className="section-alert section-alert--error">{error}</div>}<footer className="section-editor-actions"><button type="button" className="section-cancel" onClick={() => setEditing(null)} disabled={busy}>إلغاء</button><button className="section-primary" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={16} /> جارٍ الحفظ…</> : <><Check size={16} /> حفظ التغييرات</>}</button></footer></form></section></div>}
  </main>
}
