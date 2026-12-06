import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidatePublicContentAfterChange, revalidatePublicContentAfterDelete } from '@/hooks/revalidatePublicContent'

export const Achievements: CollectionConfig<'achievements'> = {
  slug: 'achievements',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'date', '_status'],
    group: 'Website content',
    description: 'Publish verified achievements and figures only. Add supporting evidence before publishing.',
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Achievement', value: 'achievement' },
        { label: 'Certificate', value: 'certificate' },
        { label: 'Award', value: 'award' },
        { label: 'Milestone', value: 'milestone' },
      ],
    },
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'description', type: 'textarea', localized: true, maxLength: 600 },
    { name: 'issuer', type: 'text', localized: true },
    { name: 'date', type: 'date', required: true },
    { name: 'proof', type: 'upload', relationTo: 'media' },
    { name: 'publicUrl', type: 'text' },
    { name: 'metricValue', type: 'number', admin: { description: 'Leave empty unless this figure has been verified.' } },
    { name: 'metricLabel', type: 'text', localized: true },
    { name: 'metricSuffix', type: 'text' },
    { name: 'showOnHome', type: 'checkbox', defaultValue: false },
    { name: 'sortOrder', type: 'number', defaultValue: 0 },
  ],
  hooks: { afterChange: [revalidatePublicContentAfterChange], afterDelete: [revalidatePublicContentAfterDelete] },
  versions: { drafts: { autosave: { interval: 1000 } }, maxPerDoc: 30 },
  timestamps: true,
}
