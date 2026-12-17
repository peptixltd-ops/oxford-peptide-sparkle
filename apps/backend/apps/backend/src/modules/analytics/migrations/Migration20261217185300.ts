import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261217185300 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "storefront_event" ("id" text not null, "event_type" text not null, "visitor_id" text not null, "session_id" text not null, "path" text null, "referrer" text null, "utm_source" text null, "utm_medium" text null, "utm_campaign" text null, "product_id" text null, "variant_id" text null, "quantity" integer null, "value_gbp" real null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "storefront_event_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_storefront_event_event_type_created_at" ON "storefront_event" ("event_type", "created_at");`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_storefront_event_visitor_id_created_at" ON "storefront_event" ("visitor_id", "created_at");`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_storefront_event_created_at" ON "storefront_event" ("created_at");`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_storefront_event_session_type" ON "storefront_event" ("session_id", "event_type") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_storefront_event_deleted_at" ON "storefront_event" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "storefront_event" cascade;`);
  }

}
