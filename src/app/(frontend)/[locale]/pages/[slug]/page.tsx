import { notFound } from 'next/navigation'

import { PageBody, PageIntro } from '@/components/InnerPage'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { findPublishedPage } from '@/lib/cms'
import { isLocale, type Locale } from '@/lib/copy'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale: rawLocale, slug } = await params
  if (!isLocale(rawLocale)) return {}
  const page = await findPublishedPage(slug, rawLocale as Locale)
  if (!page) return {}
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description || undefined,
    alternates: { canonical: `/${rawLocale}/pages/${slug}` },
  }
}

export default async function CustomPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params
  if (!isLocale(rawLocale)) notFound()
  const page = await findPublishedPage(slug, rawLocale)
  if (!page) notFound()
  const blocks = Array.isArray(page.layout) ? page.layout : []

  return <>
    <PageIntro locale={rawLocale} title={page.title} description={page.meta?.description || ''} />
    <PageBody><RenderBlocks blocks={blocks} /></PageBody>
  </>
}
