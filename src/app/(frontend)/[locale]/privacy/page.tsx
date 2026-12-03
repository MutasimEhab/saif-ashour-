import { PageIntro, PageBody } from '@/components/InnerPage'
import { copy, isLocale, type Locale } from '@/lib/copy'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'ar'
  return { title: copy[locale].page.privacy.title, description: copy[locale].page.privacy.intro, alternates: { canonical: `/${locale}/privacy`, languages: { ar: '/ar/privacy', en: '/en/privacy' } } }
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) return null
  const ar = raw === 'ar'
  return <><PageIntro locale={raw} title={copy[raw].page.privacy.title} description={copy[raw].page.privacy.intro} /><PageBody>
    <article className="prose-page">
      <h2>{ar ? 'الاستفسارات' : 'Inquiries'}</h2>
      <p>{ar ? 'يُستخدم الاسم والبريد الإلكتروني والتفاصيل التي ترسلها للرد على استفسارك وإدارته. لا ترسل معلومات سرية أو ملفات خاصة ضمن نموذج التواصل.' : 'Your name, email address, and inquiry details are used to respond to and manage your request. Do not send confidential information or private files through the contact form.'}</p>
      <h2>{ar ? 'الاحتفاظ بالبيانات' : 'Data retention'}</h2>
      <p>{ar ? 'تُحفظ الاستفسارات في لوحة الإدارة، وتُراجع وتُحذف وفق سياسة الاحتفاظ المعتمدة من صاحب الموقع. يمكن طلب حذف بيانات الاستفسار عبر الرد على رسالة التأكيد الإلكترونية.' : 'Inquiries are stored in the administration dashboard and reviewed or deleted under the site owner’s retention policy. You may request deletion by replying to the acknowledgment email.'}</p>
      <h2>{ar ? 'الزيارات' : 'Site visits'}</h2>
      <p>{ar ? 'لا تُفعّل أدوات تحليل الزيارات أو ملفات تعريف الارتباط الإعلانية في النسخة الحالية. قد تسجل خدمة الاستضافة سجلات تقنية تشغيلية.' : 'This version does not enable visitor analytics or advertising cookies. The hosting provider may collect operational technical logs.'}</p>
      <h2>{ar ? 'التحديثات والتواصل' : 'Updates and contact'}</h2>
      <p>{ar ? 'تُحدّث هذه السياسة عند تغيير طريقة معالجة البيانات. ستظهر بيانات التواصل العامة هنا بعد اعتمادها من صاحب الموقع.' : 'This notice will be updated if data handling changes. Public contact details will be added after the site owner approves them.'}</p>
    </article>
  </PageBody></>
}
