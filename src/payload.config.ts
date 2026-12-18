import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Users } from './collections/Users'
import { Projects } from './collections/Projects'
import { Achievements } from './collections/Achievements'
import { LibraryItems } from './collections/LibraryItems'
import { Videos } from './collections/Videos'
import { CVEntries } from './collections/CVEntries'
import { FAQs } from './collections/FAQs'
import { Inquiries } from './collections/Inquiries'
import { Profile } from './Profile/config'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { adminUserAccountMigration } from './migrations/20261206_000000_admin_user_account'
import { profileCvUploadMigration } from './migrations/20261217_000000_profile_cv_upload'
import { mediaAltOptionalMigration } from './migrations/20261218_000000_media_alt_optional'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const blobReadWriteToken = process.env.SITE_BLOB_READ_WRITE_TOKEN

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      connectionTimeoutMillis: 8000,
    },
    // Apply the versioned production migrations; never push an inferred schema during a build.
    push: false,
    prodMigrations: [adminUserAccountMigration, profileCvUploadMigration, mediaAltOptionalMigration],
  }),
  collections: [Pages, Posts, Projects, Achievements, LibraryItems, Videos, CVEntries, FAQs, Inquiries, Media, Categories, Users],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer, Profile],
  localization: {
    defaultLocale: 'ar',
    locales: [
      { code: 'ar', label: 'العربية', rtl: true },
      { code: 'en', label: 'English' },
    ],
    fallback: true,
  },
  i18n: {
    fallbackLanguage: 'ar',
    supportedLanguages: { ar, en },
  },
  plugins: [
    ...plugins,
    vercelBlobStorage({
      enabled: Boolean(blobReadWriteToken),
      collections: { media: { prefix: 'saif/media' } },
      token: blobReadWriteToken,
      clientUploads: true,
    }),
  ],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
