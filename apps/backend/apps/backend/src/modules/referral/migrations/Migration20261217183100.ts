import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261217183100 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "referral_account" ("id" text not null, "email" text not null, "email_key" text not null, "customer_id" text null, "code" text not null, "phone" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "referral_account_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_referral_account_email_unique" ON "referral_account" ("email") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_referral_account_code_unique" ON "referral_account" ("code") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_account_email_key" ON "referral_account" ("email_key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_account_deleted_at" ON "referral_account" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "referral_redemption" ("id" text not null, "friend_email" text not null, "friend_email_key" text not null, "friend_phone" text null, "friend_code" text not null, "friend_code_expires_at" timestamptz not null, "friend_promo_id" text null, "status" text check ("status" in ('pending', 'qualified', 'rejected', 'rewarded', 'void', 'capped')) not null default 'pending', "order_id" text null, "ordered_at" timestamptz null, "reward_due_at" timestamptz null, "reward_code" text null, "reward_expires_at" timestamptz null, "reward_promo_id" text null, "reward_issued_at" timestamptz null, "rejection_reason" text null, "shipping_postcode" text null, "shipping_fingerprint" text null, "account_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "referral_redemption_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_referral_redemption_friend_code_unique" ON "referral_redemption" ("friend_code") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_referral_redemption_reward_code_unique" ON "referral_redemption" ("reward_code") WHERE deleted_at IS NULL AND reward_code IS NOT NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_redemption_friend_email" ON "referral_redemption" ("friend_email") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_redemption_friend_email_key" ON "referral_redemption" ("friend_email_key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_redemption_account_id" ON "referral_redemption" ("account_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_redemption_status" ON "referral_redemption" ("status") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_redemption_order_id" ON "referral_redemption" ("order_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_redemption_reward_due_at" ON "referral_redemption" ("reward_due_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_referral_redemption_deleted_at" ON "referral_redemption" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`alter table if exists "referral_redemption" add constraint "referral_redemption_account_id_foreign" foreign key ("account_id") references "referral_account" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "referral_redemption" drop constraint if exists "referral_redemption_account_id_foreign";`);
    this.addSql(`drop table if exists "referral_redemption" cascade;`);
    this.addSql(`drop table if exists "referral_account" cascade;`);
  }

}
