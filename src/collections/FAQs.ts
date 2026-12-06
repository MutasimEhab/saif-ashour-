import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidatePublicContentAfterChange, revalidatePublicContentAfterDelete } from '@/hooks/revalidatePublicContent'

export const FAQs: CollectionConfig<'faqs'> = {
  slug: 'faqs',
  access: { create: authenticated, delete: authenticated, read: authenticatedOrPublished, update: authenticated },
  admin: { useAsTitle: 'question', defaultColumns: ['question', 'sortOrder', '_status'], group: 'Website content' },
  fields: [
    { name: 'question', type: 'text', localized: true, required: true },
    { name: 'answer', type: 'richText', localized: true, required: true },
    { name: 'category', type: 'text', localized: true },
    { name: 'sortOrder', type: 'number', defaultValue: 0 },
  ],
  hooks: { afterChange: [revalidatePublicContentAfterChange], afterDelete: [revalidatePublicContentAfterDelete] },
  versions: { drafts: true, maxPerDoc: 30 },
  timestamps: true,
}
