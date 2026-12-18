import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "media_locales" ALTER COLUMN "alt" DROP NOT NULL`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`UPDATE "media_locales" SET "alt" = '' WHERE "alt" IS NULL`)
  await db.execute(sql`ALTER TABLE "media_locales" ALTER COLUMN "alt" SET NOT NULL`)
}

export const mediaAltOptionalMigration = {
  name: '20261218_000000_media_alt_optional',
  up,
  down,
}
