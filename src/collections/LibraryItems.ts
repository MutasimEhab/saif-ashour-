import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { revalidatePublicContentAfterChange, revalidatePublicContentAfterDelete } from '@/hooks/revalidatePublicContent'

export const LibraryItems: CollectionConfig<'library-items'> = {
  slug: 'library-items',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'course', '_status'],
    group: 'Website content',
    description: 'Confirm distribution rights and file permissions before publishing a resource.',
  },
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'author', type: 'text', localized: true },
    { name: 'summary', type: 'textarea', localized: true, required: true },
    { name: 'description', type: 'richText', localized: true },
    { name: 'type', type: 'select', required: true, options: [
      { label: 'Book', value: 'book' },
      { label: 'Reference', value: 'reference' },
      { label: 'Paper', value: 'paper' },
      { label: 'Course material', value: 'course-material' },
    ] },
    { name: 'course', type: 'text', localized: true },
    { name: 'language', type: 'select', required: true, options: [
      { label: 'Arabic', value: 'ar' },
      { label: 'English', value: 'en' },
      { label: 'Other', value: 'other' },
    ] },
    { name: 'year', type: 'number', min: 1900, max: 2200 },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'sourceType', type: 'select', required: true, defaultValue: 'link', options: [
      { label: 'Authorized file', value: 'file' },
      { label: 'External source', value: 'link' },
    ] },
    { name: 'file', type: 'upload', relationTo: 'media', admin: { description: 'Only upload files you are authorized to distribute.' } },
    { name: 'externalUrl', type: 'text' },
    { name: 'rightsConfirmed', type: 'checkbox', defaultValue: false, admin: { description: 'Required before this item is published.' } },
    { name: 'showDownloadCount', type: 'checkbox', defaultValue: false },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidatePublicContentAfterChange],
    afterDelete: [revalidatePublicContentAfterDelete],
    beforeChange: [
      ({ data }) => {
        if (data?.sourceType === 'file' && !data?.file) throw new Error('Choose an authorized file or change the source type to External source.')
        if (data?.sourceType === 'link' && !data?.externalUrl) throw new Error('Add the external source URL before saving.')
        if (data?._status === 'published' && !data?.rightsConfirmed) throw new Error('Confirm distribution rights before publishing this resource.')
        return data
      },
    ],
  },
  versions: { drafts: { autosave: { interval: 1000 }, schedulePublish: true }, maxPerDoc: 30 },
  timestamps: true,
}
