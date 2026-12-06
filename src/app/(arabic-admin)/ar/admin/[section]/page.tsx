import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getAuthenticatedAdmin } from '@/utilities/getAuthenticatedAdmin'
import { getAdminSection } from '@/lib/admin-content'
import ArabicAdminSection from '@/components/ArabicAdminSection'

export default async function ArabicAdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section: slug } = await params
  const section = getAdminSection(slug)
  if (!section) redirect('/ar/admin')
  const session = await getAuthenticatedAdmin(new Request('http://localhost', { headers: await headers() }))
  if (!session) redirect('/ar/admin')
  return <ArabicAdminSection section={section} />
}
