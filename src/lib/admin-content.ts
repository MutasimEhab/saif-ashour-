export type AdminFieldType = 'text' | 'textarea' | 'number' | 'date' | 'email' | 'url' | 'select' | 'checkbox' | 'list' | 'richtext' | 'publish' | 'upload'

export type AdminField = {
  name: string
  label: string
  type: AdminFieldType
  localized?: boolean
  required?: boolean
  help?: string
  options?: { label: string; value: string }[]
  accept?: string
}

export type AdminSection = {
  slug: string
  title: string
  description: string
  collection?: string
  global?: string
  create?: boolean
  edit?: boolean
  remove?: boolean
  fields: AdminField[]
  primary: string
  secondary?: string
}

const publication: AdminField = { name: '_status', label: 'حالة النشر', type: 'publish' }

export const adminSections: AdminSection[] = [
  {
    slug: 'profile', title: 'الملف الشخصي', description: 'بيانات التعريف التي تظهر في الصفحة الرئيسية والسيرة الذاتية.', global: 'profile', create: false, remove: false, primary: 'displayName', secondary: 'professionalTitle',
    fields: [
      { name: 'displayName', label: 'الاسم الظاهر', type: 'text', localized: true, required: true },
      { name: 'professionalTitle', label: 'المسمى المهني', type: 'text', localized: true, required: true },
      { name: 'introduction', label: 'نبذة تعريفية', type: 'textarea', localized: true },
      { name: 'qualification', label: 'المؤهل العلمي', type: 'text', localized: true },
      { name: 'portrait', label: 'الصورة الشخصية التي تظهر في الموقع', type: 'upload', accept: 'image/*', help: 'ارفع صورة مناسبة وواضحة.' },
      { name: 'cvPdf', label: 'ملف السيرة الذاتية PDF', type: 'upload', accept: 'application/pdf', help: 'يظهر رابط تحميله في صفحة السيرة الذاتية.' },
      { name: 'teachingStartYear', label: 'سنة بدء التدريس', type: 'number' },
      { name: 'universityCoursesTaught', label: 'عدد المساقات الجامعية', type: 'number' },
      { name: 'verifiedDoctoralTitle', label: 'المؤهل الدكتوراه موثّق', type: 'checkbox', help: 'فعّل هذا الخيار فقط بعد التحقق من المؤهل.' },
      { name: 'email', label: 'البريد الإلكتروني للتواصل', type: 'email' },
      { name: 'whatsapp', label: 'رقم واتساب بصيغة دولية', type: 'text' },
      { name: 'socialLinks', label: 'روابط التواصل', type: 'textarea', help: 'كل سطر بهذا الشكل: الاسم بالعربي | الاسم بالإنجليزي | الرابط' },
      { name: 'seoTitle', label: 'عنوان محركات البحث', type: 'text', localized: true },
      { name: 'seoDescription', label: 'وصف محركات البحث', type: 'textarea', localized: true },
    ],
  },
  {
    slug: 'pages', title: 'صفحات إضافية', description: 'أنشئ صفحات مستقلة إضافية. محتوى المشاريع والإنجازات والمكتبة يُدار من أقسامه الخاصة.', collection: 'pages', create: true, primary: 'title', secondary: 'slug',
    fields: [
      { name: 'title', label: 'عنوان الصفحة', type: 'text', localized: true, required: true },
      { name: 'slug', label: 'رابط الصفحة المختصر', type: 'text', required: true, help: 'اكتب أحرفًا إنجليزية صغيرة وأرقامًا وشرطة.' },
      { name: 'contentText', label: 'محتوى الصفحة', type: 'richtext', localized: true },
      { name: 'seoTitle', label: 'عنوان محركات البحث', type: 'text', localized: true },
      { name: 'seoDescription', label: 'وصف محركات البحث', type: 'textarea', localized: true },
      publication,
    ],
  },
  {
    slug: 'projects', title: 'المشاريع', description: 'أضف أعمالًا ومشاريع مهنية لتظهر في الموقع.', collection: 'projects', create: true, primary: 'title', secondary: 'summary',
    fields: [
      { name: 'title', label: 'اسم المشروع', type: 'text', localized: true, required: true },
      { name: 'slug', label: 'الرابط المختصر', type: 'text', required: true },
      { name: 'summary', label: 'ملخص المشروع', type: 'textarea', localized: true, required: true },
      { name: 'description', label: 'تفاصيل المشروع', type: 'richtext', localized: true },
      { name: 'category', label: 'التصنيف', type: 'text', localized: true },
      { name: 'year', label: 'السنة', type: 'number' },
      { name: 'role', label: 'الدور في المشروع', type: 'text', localized: true },
      { name: 'technologies', label: 'الموضوعات أو المهارات', type: 'list', help: 'افصل كل عنصر بفاصلة.' },
      { name: 'cover', label: 'صورة المشروع', type: 'upload', accept: 'image/*', help: 'ارفع صورة تمثّل هذا المشروع.' },
      { name: 'isFeatured', label: 'إظهاره كمشروع بارز', type: 'checkbox' },
      publication,
    ],
  },
  {
    slug: 'achievements', title: 'الإنجازات', description: 'أضف شهادات أو جوائز أو إنجازات موثّقة.', collection: 'achievements', create: true, primary: 'title', secondary: 'issuer',
    fields: [
      { name: 'type', label: 'نوع الإنجاز', type: 'select', required: true, options: [{ label: 'إنجاز', value: 'achievement' }, { label: 'شهادة', value: 'certificate' }, { label: 'جائزة', value: 'award' }, { label: 'محطة مهنية', value: 'milestone' }] },
      { name: 'title', label: 'عنوان الإنجاز', type: 'text', localized: true, required: true },
      { name: 'description', label: 'التفاصيل', type: 'textarea', localized: true },
      { name: 'issuer', label: 'الجهة المانحة', type: 'text', localized: true },
      { name: 'date', label: 'التاريخ', type: 'date', required: true },
      { name: 'publicUrl', label: 'رابط إثبات أو مرجع', type: 'url' },
      { name: 'proof', label: 'صورة الشهادة أو الإثبات', type: 'upload', accept: 'image/*,application/pdf' },
      { name: 'metricValue', label: 'قيمة رقمية موثقة (اختياري)', type: 'number' },
      { name: 'metricLabel', label: 'وصف الرقم', type: 'text', localized: true },
      { name: 'metricSuffix', label: 'لاحقة الرقم', type: 'text' },
      { name: 'showOnHome', label: 'إظهاره في الصفحة الرئيسية', type: 'checkbox' },
      { name: 'sortOrder', label: 'ترتيب العرض', type: 'number' },
    ],
  },
  {
    slug: 'library-items', title: 'المكتبة', description: 'أضف كتابًا أو مرجعًا أو مادة تعليمية مرخّصة.', collection: 'library-items', create: true, primary: 'title', secondary: 'author',
    fields: [
      { name: 'title', label: 'عنوان المورد', type: 'text', localized: true, required: true },
      { name: 'slug', label: 'الرابط المختصر', type: 'text', required: true },
      { name: 'author', label: 'المؤلف', type: 'text', localized: true },
      { name: 'summary', label: 'نبذة عن المورد', type: 'textarea', localized: true, required: true },
      { name: 'description', label: 'تفاصيل إضافية', type: 'richtext', localized: true },
      { name: 'type', label: 'نوع المورد', type: 'select', required: true, options: [{ label: 'كتاب', value: 'book' }, { label: 'مرجع', value: 'reference' }, { label: 'بحث', value: 'paper' }, { label: 'مادة تعليمية', value: 'course-material' }] },
      { name: 'course', label: 'المساق', type: 'text', localized: true },
      { name: 'language', label: 'لغة المورد', type: 'select', required: true, options: [{ label: 'العربية', value: 'ar' }, { label: 'الإنجليزية', value: 'en' }, { label: 'أخرى', value: 'other' }] },
      { name: 'year', label: 'السنة', type: 'number' },
      { name: 'sourceType', label: 'مصدر المورد', type: 'select', required: true, options: [{ label: 'رابط خارجي', value: 'link' }, { label: 'ملف مرخّص', value: 'file' }] },
      { name: 'externalUrl', label: 'رابط المورد', type: 'url', help: 'حاليًا استخدم رابطًا خارجيًا. إدارة رفع الملفات ستظهر ضمن قسم الوسائط.' },
      { name: 'cover', label: 'غلاف الكتاب أو المورد', type: 'upload', accept: 'image/*' },
      { name: 'file', label: 'ملف الكتاب أو المادة (PDF)', type: 'upload', accept: 'application/pdf', help: 'ارفع فقط الملفات التي تملك حق مشاركتها.' },
      { name: 'rightsConfirmed', label: 'أؤكد امتلاك حق النشر أو المشاركة', type: 'checkbox', required: true },
      { name: 'showDownloadCount', label: 'إظهار عدد التنزيلات', type: 'checkbox' },
      publication,
    ],
  },
  {
    slug: 'videos', title: 'المحاضرات والفيديوهات', description: 'أضف فيديو يوتيوب أو محاضرة إلى الموقع.', collection: 'videos', create: true, primary: 'title', secondary: 'course',
    fields: [
      { name: 'title', label: 'عنوان المحاضرة', type: 'text', localized: true, required: true },
      { name: 'description', label: 'وصف المحاضرة', type: 'textarea', localized: true },
      { name: 'youtubeId', label: 'معرّف فيديو YouTube', type: 'text', required: true },
      { name: 'thumbnail', label: 'صورة غلاف الفيديو', type: 'upload', accept: 'image/*' },
      { name: 'course', label: 'المساق', type: 'text', localized: true },
      { name: 'series', label: 'السلسلة', type: 'text', localized: true },
      { name: 'viewCount', label: 'عدد المشاهدات (اختياري)', type: 'number' },
      { name: 'sortOrder', label: 'ترتيب العرض', type: 'number' },
      publication,
    ],
  },
  {
    slug: 'cv-entries', title: 'السيرة الذاتية', description: 'أضف المؤهلات والمناصب والأبحاث والخبرات، وستظهر في القسم المناسب من السيرة الذاتية.', collection: 'cv-entries', create: true, primary: 'title', secondary: 'organization',
    fields: [
      { name: 'section', label: 'القسم', type: 'select', required: true, options: [{ label: 'المؤهلات العلمية', value: 'education' }, { label: 'المناصب والدرجات الوظيفية', value: 'positions' }, { label: 'الخبرة الأكاديمية والتدريس', value: 'teaching' }, { label: 'الخبرة المهنية والعملية', value: 'experience' }, { label: 'أبحاث المؤتمرات العلمية', value: 'conference-research' }, { label: 'التدريب', value: 'training' }, { label: 'المهارات', value: 'skills' }, { label: 'الشهادات', value: 'certificates' }, { label: 'اللغات', value: 'languages' }] },
      { name: 'title', label: 'المسمى أو المؤهل', type: 'text', localized: true, required: true },
      { name: 'organization', label: 'المؤسسة', type: 'text', localized: true },
      { name: 'location', label: 'الموقع', type: 'text', localized: true },
      { name: 'startDate', label: 'تاريخ البداية', type: 'date' },
      { name: 'endDate', label: 'تاريخ النهاية', type: 'date' },
      { name: 'description', label: 'التفاصيل', type: 'textarea', localized: true },
      { name: 'sortOrder', label: 'ترتيب العرض', type: 'number' },
      publication,
    ],
  },
  {
    slug: 'faqs', title: 'الأسئلة الشائعة', description: 'أضف الأسئلة والأجوبة التي يحتاجها زوار الموقع.', collection: 'faqs', create: true, primary: 'question', secondary: 'category',
    fields: [
      { name: 'question', label: 'السؤال', type: 'text', localized: true, required: true },
      { name: 'answer', label: 'الإجابة', type: 'richtext', localized: true, required: true },
      { name: 'category', label: 'التصنيف', type: 'text', localized: true },
      { name: 'sortOrder', label: 'ترتيب العرض', type: 'number' },
      publication,
    ],
  },
  {
    slug: 'inquiries', title: 'رسائل التواصل', description: 'راجع الرسائل وغيّر حالة متابعة كل استفسار.', collection: 'inquiries', create: false, remove: false, primary: 'name', secondary: 'email',
    fields: [
      { name: 'name', label: 'الاسم', type: 'text' }, { name: 'email', label: 'البريد', type: 'email' },
      { name: 'organization', label: 'المؤسسة', type: 'text' }, { name: 'subject', label: 'الموضوع', type: 'text' },
      { name: 'message', label: 'الرسالة', type: 'textarea' },
      { name: 'status', label: 'حالة المتابعة', type: 'select', options: [{ label: 'جديدة', value: 'new' }, { label: 'قيد المتابعة', value: 'in_progress' }, { label: 'مغلقة', value: 'closed' }] },
      { name: 'adminNotes', label: 'ملاحظات داخلية', type: 'textarea' },
    ],
  },
  {
    slug: 'media', title: 'الصور والملفات', description: 'ارفع الصور والملفات الحقيقية لاستخدامها في الموقع.', collection: 'media', create: true, edit: true, remove: true, primary: 'filename', secondary: 'filename',
    fields: [],
  },
]

export const getAdminSection = (slug: string) => adminSections.find((section) => section.slug === slug)
