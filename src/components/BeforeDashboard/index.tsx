import React from 'react'

import './index.scss'

const contentLinks = [
  { href: '/admin/globals/profile', title: 'الملف الشخصي', description: 'الاسم، النبذة، الصورة وطرق التواصل', icon: '01' },
  { href: '/admin/collections/pages', title: 'صفحات الموقع', description: 'محتوى الصفحات الرئيسية وصفحات الأقسام', icon: '02' },
  { href: '/admin/collections/projects', title: 'المشاريع', description: 'أضف مشروعًا أو حدّث تفاصيل عملك', icon: '03' },
  { href: '/admin/collections/achievements', title: 'الإنجازات', description: 'الشهادات والجوائز والمحطات المهنية', icon: '04' },
  { href: '/admin/collections/library-items', title: 'المكتبة', description: 'الكتب والمراجع والمواد التعليمية', icon: '05' },
  { href: '/admin/collections/videos', title: 'المحاضرات والفيديوهات', description: 'أضف محاضرة أو رابط فيديو', icon: '06' },
  { href: '/admin/collections/cv-entries', title: 'السيرة الذاتية', description: 'التعليم والخبرات والتدريب والمهارات', icon: '07' },
  { href: '/admin/collections/faqs', title: 'الأسئلة الشائعة', description: 'أجب عن الأسئلة التي تهم الزوار', icon: '08' },
  { href: '/admin/collections/inquiries', title: 'الاستفسارات', description: 'راجع الرسائل وطلبات التواصل الواردة', icon: '09' },
  { href: '/admin/collections/media', title: 'الوسائط', description: 'ارفع الصور والملفات المستخدمة بالموقع', icon: '10' },
]

const BeforeDashboard: React.FC = () => (
  <section className="saif-admin" dir="rtl" aria-labelledby="saif-admin-title">
    <div className="saif-admin__hero">
      <div className="saif-admin__hero-copy">
        <span className="saif-admin__eyebrow">لوحة إدارة الموقع</span>
        <h1 id="saif-admin-title">أهلًا بك في منصة سيف شعبان محمود عاشور</h1>
        <p>من هنا تستطيع تحديث محتوى الموقع بنفسك. اختر القسم، عدّل البيانات، ثم احفظها لتظهر للزوار.</p>
      </div>
      <a className="saif-admin__site-link" href="/ar" target="_blank" rel="noreferrer">
        <span aria-hidden="true">↗</span> معاينة الموقع
      </a>
      <div className="saif-admin__ornament" aria-hidden="true">س</div>
    </div>

    <div className="saif-admin__section-heading">
      <div>
        <span className="saif-admin__eyebrow">إدارة المحتوى</span>
        <h2>من أين تبدأ؟</h2>
      </div>
      <p>ابدأ بالملف الشخصي، ثم أضف الأقسام التي تريد عرضها على الموقع.</p>
    </div>

    <div className="saif-admin__grid">
      {contentLinks.map((item) => (
        <a className="saif-admin__card" href={item.href} key={item.href}>
          <span className="saif-admin__card-number">{item.icon}</span>
          <span className="saif-admin__card-arrow" aria-hidden="true">↗</span>
          <strong>{item.title}</strong>
          <span className="saif-admin__card-description">{item.description}</span>
        </a>
      ))}
    </div>

    <div className="saif-admin__note">
      <span className="saif-admin__note-mark" aria-hidden="true">i</span>
      <p><strong>قبل النشر:</strong> اكتب المحتوى بالعربية والإنجليزية عند توفرهما، واحفظ العنصر كمسودة لمراجعته أو انشره ليظهر على الموقع.</p>
      <a href="/en" target="_blank" rel="noreferrer">معاينة النسخة الإنجليزية ↗</a>
    </div>
  </section>
)

export default BeforeDashboard
