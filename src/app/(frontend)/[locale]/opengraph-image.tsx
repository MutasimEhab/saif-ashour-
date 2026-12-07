import { ImageResponse } from 'next/og'

import { isLocale } from '@/lib/copy'

export const alt = 'Saif Shaaban Mahmoud Ashour — Academic and Professional Platform'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const isArabic = isLocale(raw) ? raw === 'ar' : true
  const name = isArabic ? 'سيف شعبان محمود عاشور' : 'Saif Shaaban Mahmoud Ashour'
  const title = isArabic
    ? 'محاضر جامعي ومدرب في النقل والخدمات اللوجستية وسلاسل الإمداد'
    : 'University Lecturer and Trainer in Transport, Logistics & Supply Chains'
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '68px 76px', backgroundColor: '#112b46', color: '#fff', fontFamily: 'Arial, sans-serif', direction: isArabic ? 'rtl' : 'ltr' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 58, height: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #c6a56a', borderRadius: 16, color: '#c6a56a', fontSize: 30 }}>س</div>
        <div style={{ fontSize: 24, letterSpacing: 2, color: '#d7dfE7' }}>{isArabic ? 'منصة أكاديمية ومهنية' : 'ACADEMIC & PROFESSIONAL PLATFORM'}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 1000 }}>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.15 }}>{name}</div>
        <div style={{ width: 96, height: 5, backgroundColor: '#c6a56a' }} />
        <div style={{ fontSize: 31, lineHeight: 1.45, color: '#d7dfe7' }}>{title}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#c6a56a', fontSize: 22 }}>
        <span>{isArabic ? 'معرفة عملية، وأثر يمتد' : 'Practical knowledge. Lasting impact.'}</span>
        <span>saifashour</span>
      </div>
      <div style={{ position: 'absolute', insetInlineEnd: -95, top: -160, width: 420, height: 420, border: '1px solid #39536b', borderRadius: 999 }} />
      <div style={{ position: 'absolute', insetInlineEnd: -10, top: -76, width: 250, height: 250, border: '1px solid #39536b', borderRadius: 999 }} />
    </div>,
    size,
  )
}
