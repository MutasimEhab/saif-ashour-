import type { GlobalConfig } from 'payload'

import { authenticated } from '@/access/authenticated'
import { revalidateProfile } from './hooks/revalidateProfile'

export const Profile: GlobalConfig = {
  slug: 'profile',
  access: {
    read: () => true,
    update: authenticated,
  },
  label: 'Profile and site settings',
  admin: { group: 'Profile and CV' },
  hooks: { afterChange: [revalidateProfile] },
  fields: [
    { name: 'displayName', type: 'text', localized: true, required: true },
    { name: 'professionalTitle', type: 'text', localized: true, required: true },
    { name: 'introduction', type: 'textarea', localized: true, maxLength: 500 },
    { name: 'qualification', type: 'text', localized: true },
    { name: 'portrait', type: 'upload', relationTo: 'media', admin: { description: 'Use an approved portrait and add alternative text.' } },
    { name: 'cvPdf', type: 'upload', relationTo: 'media', admin: { description: 'Upload the PDF displayed as a downloadable CV on the CV page.' } },
    {
      name: 'verifiedDoctoralTitle',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Only enable after the owner confirms and provides a verified doctoral qualification.' },
    },
    { name: 'teachingStartYear', type: 'number', min: 1900, max: 2200 },
    { name: 'universityCoursesTaught', type: 'number', min: 0, admin: { description: 'Enter only a verified figure.' } },
    { name: 'email', type: 'email' },
    { name: 'whatsapp', type: 'text', admin: { description: 'International format, digits only.' } },
    {
      name: 'socialLinks',
      type: 'array',
      maxRows: 8,
      fields: [
        { name: 'label', type: 'text', localized: true, required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'enabled', type: 'checkbox', defaultValue: true },
      ],
    },
    { name: 'seoTitle', type: 'text', localized: true },
    { name: 'seoDescription', type: 'textarea', localized: true, maxLength: 200 },
  ],
}
