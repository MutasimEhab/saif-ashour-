import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "username" varchar`)
  await db.execute(sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatar_id" integer`)
  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS "users_username_idx" ON "users" USING btree ("username")`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP INDEX IF EXISTS "users_username_idx"`)
  await db.execute(sql`ALTER TABLE "users" DROP COLUMN IF EXISTS "avatar_id"`)
  await db.execute(sql`ALTER TABLE "users" DROP COLUMN IF EXISTS "username"`)
}

export const adminUserAccountMigration = { name: '20261206_000000_admin_user_account', up, down }
