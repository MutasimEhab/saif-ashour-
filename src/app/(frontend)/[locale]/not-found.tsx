import Link from 'next/link'

export default function LocaleNotFound() {
  return (
    <section className="not-found">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1>الصفحة غير موجودة</h1>
        <p>قد يكون الرابط تغيّر أو أن الصفحة لم تُنشر.</p>
        <Link className="button button-primary" href="/ar">العودة إلى الرئيسية</Link>
      </div>
    </section>
  )
}
