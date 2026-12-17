import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "profile" ADD COLUMN IF NOT EXISTS "cv_pdf_id" integer`)
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "profile_cv_pdf_idx" ON "profile" USING btree ("cv_pdf_id")`)
  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'profile_cv_pdf_id_media_id_fk'
          AND conrelid = 'profile'::regclass
      ) THEN
        ALTER TABLE "profile"
          ADD CONSTRAINT "profile_cv_pdf_id_media_id_fk"
          FOREIGN KEY ("cv_pdf_id") REFERENCES "media"("id") ON DELETE SET NULL;
      END IF;
    END $$
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "profile" DROP CONSTRAINT IF EXISTS "profile_cv_pdf_id_media_id_fk"`)
  await db.execute(sql`DROP INDEX IF EXISTS "profile_cv_pdf_idx"`)
  await db.execute(sql`ALTER TABLE "profile" DROP COLUMN IF EXISTS "cv_pdf_id"`)
}

export const profileCvUploadMigration = {
  name: '20261217_000000_profile_cv_upload',
  up,
  down,
}
