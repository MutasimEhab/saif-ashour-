import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidatePublicContentAfterChange, revalidatePublicContentAfterDelete } from '@/hooks/revalidatePublicContent'

export const Projects: CollectionConfig<'projects'> = {
  slug: 'projects',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'updatedAt'],
    group: 'Website content',
    description: 'Academic, training, and professional projects. Publish only verified information.',
  },
  hooks: { afterChange: [revalidatePublicContentAfterChange], afterDelete: [revalidatePublicContentAfterDelete] },
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'slug', type: 'text', unique: true, required: true, index: true },
    { name: 'summary', type: 'textarea', localized: true, required: true, maxLength: 260 },
    { name: 'description', type: 'richText', localized: true },
    { name: 'category', type: 'text', localized: true },
    { name: 'year', type: 'number', min: 1900, max: 2200 },
    { name: 'role', type: 'text', localized: true },
    {
      name: 'technologies',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
      maxRows: 12,
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Add an owner-approved image and alternative text.' },
    },
    {
      name: 'gallery',
      type: 'array',
      maxRows: 12,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text', localized: true },
      ],
    },
    {
      name: 'links',
      type: 'array',
      maxRows: 5,
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'isFeatured', type: 'checkbox', defaultValue: false },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
  versions: { drafts: { autosave: { interval: 1000 }, schedulePublish: true }, maxPerDoc: 30 },
  timestamps: true,
}
