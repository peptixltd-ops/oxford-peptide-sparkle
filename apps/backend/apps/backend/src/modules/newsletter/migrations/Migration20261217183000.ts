import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261217183000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "subscriber" add column if not exists "phone" text null;`);
    this.addSql(`alter table if exists "subscriber" add column if not exists "email_consent" boolean not null default false;`);
    this.addSql(`alter table if exists "subscriber" add column if not exists "sms_consent" boolean not null default false;`);
    this.addSql(`alter table if exists "subscriber" add column if not exists "consent_updated_at" timestamptz null;`);
    this.addSql(`alter table if exists "subscriber" add column if not exists "welcome_code" text null;`);
    this.addSql(`alter table if exists "subscriber" add column if not exists "welcome_code_expires_at" timestamptz null;`);
    this.addSql(`alter table if exists "subscriber" alter column "code" set default '';`);
    // Signups made before separate checkboxes agreed to email updates in the form itself.
    this.addSql(`update "subscriber" set "email_consent" = true, "consent_updated_at" = coalesce("consent_updated_at", "created_at") where "welcome_code" is null and "email_consent" = false;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_subscriber_welcome_code_unique" ON "subscriber" ("welcome_code") WHERE deleted_at IS NULL AND welcome_code IS NOT NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index if exists "IDX_subscriber_welcome_code_unique";`);
    this.addSql(`alter table if exists "subscriber" drop column if exists "phone";`);
    this.addSql(`alter table if exists "subscriber" drop column if exists "email_consent";`);
    this.addSql(`alter table if exists "subscriber" drop column if exists "sms_consent";`);
    this.addSql(`alter table if exists "subscriber" drop column if exists "consent_updated_at";`);
    this.addSql(`alter table if exists "subscriber" drop column if exists "welcome_code";`);
    this.addSql(`alter table if exists "subscriber" drop column if exists "welcome_code_expires_at";`);
    this.addSql(`alter table if exists "subscriber" alter column "code" set default 'OXFORDWELCOME10';`);
  }

}
