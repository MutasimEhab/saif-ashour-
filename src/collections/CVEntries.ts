import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidatePublicContentAfterChange, revalidatePublicContentAfterDelete } from '@/hooks/revalidatePublicContent'

export const CVEntries: CollectionConfig<'cv-entries'> = {
  slug: 'cv-entries',
  access: { create: authenticated, delete: authenticated, read: authenticatedOrPublished, update: authenticated },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'section', 'startDate', '_status'], group: 'Profile and CV' },
  fields: [
    { name: 'section', type: 'select', required: true, options: [
      { label: 'Education', value: 'education' },
      { label: 'Positions and job titles', value: 'positions' },
      { label: 'Professional experience', value: 'experience' },
      { label: 'Teaching', value: 'teaching' },
      { label: 'Conference research', value: 'conference-research' },
      { label: 'Training', value: 'training' },
      { label: 'Skills', value: 'skills' },
      { label: 'Certificates', value: 'certificates' },
      { label: 'Languages', value: 'languages' },
    ] },
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'organization', type: 'text', localized: true },
    { name: 'location', type: 'text', localized: true },
    { name: 'startDate', type: 'date' },
    { name: 'endDate', type: 'date' },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'sortOrder', type: 'number', defaultValue: 0 },
  ],
  hooks: { afterChange: [revalidatePublicContentAfterChange], afterDelete: [revalidatePublicContentAfterDelete] },
  versions: { drafts: true, maxPerDoc: 30 },
  timestamps: true,
}
