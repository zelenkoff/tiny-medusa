import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20251110060245 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "tenant" ("id" text not null, "name" text not null, "status" text not null default 'active', "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "tenant_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_tenant_deleted_at" ON "tenant" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "tenant" cascade;`);
  }

}
