import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'

export const Inquiries: CollectionConfig<'inquiries'> = {
  slug: 'inquiries',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'type', 'email', 'status', 'createdAt'], group: 'Inbox' },
  fields: [
    { name: 'type', type: 'select', required: true, options: [
      { label: 'General contact', value: 'contact' },
      { label: 'Consulting or training', value: 'consulting' },
      { label: 'Jobs or collaboration', value: 'collaboration' },
      { label: 'Free course registration', value: 'course' },
    ] },
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'email', required: true },
    { name: 'organization', type: 'text', maxLength: 160 },
    { name: 'subject', type: 'text', maxLength: 180 },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000 },
    { name: 'locale', type: 'select', options: [{ label: 'Arabic', value: 'ar' }, { label: 'English', value: 'en' }] },
    { name: 'privacyConsent', type: 'checkbox', required: true },
    { name: 'status', type: 'select', defaultValue: 'new', options: [
      { label: 'New', value: 'new' },
      { label: 'In progress', value: 'in_progress' },
      { label: 'Closed', value: 'closed' },
    ], admin: { position: 'sidebar' } },
    { name: 'adminNotes', type: 'textarea', admin: { position: 'sidebar' } },
    { name: 'ipHash', type: 'text', admin: { hidden: true }, access: { read: () => false, update: () => false } },
  ],
  timestamps: true,
}
