import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidatePublicContentAfterChange, revalidatePublicContentAfterDelete } from '@/hooks/revalidatePublicContent'

export const Videos: CollectionConfig<'videos'> = {
  slug: 'videos',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'course', 'updatedAt'], group: 'Website content' },
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'youtubeId', type: 'text', required: true, unique: true, admin: { description: 'Paste the YouTube video ID, not the full embed code.' } },
    { name: 'course', type: 'text', localized: true },
    { name: 'series', type: 'text', localized: true },
    { name: 'thumbnail', type: 'upload', relationTo: 'media' },
    { name: 'viewCount', type: 'number', min: 0 },
    { name: 'viewCountUpdatedAt', type: 'date' },
    { name: 'sortOrder', type: 'number', defaultValue: 0 },
  ],
  hooks: { afterChange: [revalidatePublicContentAfterChange], afterDelete: [revalidatePublicContentAfterDelete] },
  versions: { drafts: true, maxPerDoc: 20 },
  timestamps: true,
}
