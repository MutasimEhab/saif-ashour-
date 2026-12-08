import type { ReactNode } from 'react'
import './admin.css'

export const metadata = {
  title: 'لوحة إدارة موقع سيف شعبان محمود عاشور',
  robots: { index: false, follow: false },
}

export default function ArabicAdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  )
}
