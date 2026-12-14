import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261104190711 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "email_suppression" drop constraint if exists "email_suppression_email_unique";`);
    this.addSql(`alter table if exists "email_send" drop constraint if exists "email_send_key_unique";`);
    this.addSql(`create table if not exists "email_send" ("id" text not null, "key" text not null, "flow" text not null, "template" text not null, "email" text not null, "ref_id" text null, "status" text check ("status" in ('pending', 'sent', 'skipped', 'failed')) not null default 'pending', "reason" text null, "sent_at" timestamptz null, "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "email_send_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_email_send_key_unique" ON "email_send" ("key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_email_send_flow" ON "email_send" ("flow") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_email_send_email" ON "email_send" ("email") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_email_send_deleted_at" ON "email_send" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "email_suppression" ("id" text not null, "email" text not null, "reason" text not null default 'unsubscribe', "source" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "email_suppression_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_email_suppression_email_unique" ON "email_suppression" ("email") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_email_suppression_deleted_at" ON "email_suppression" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "email_send" cascade;`);

    this.addSql(`drop table if exists "email_suppression" cascade;`);
  }

}
