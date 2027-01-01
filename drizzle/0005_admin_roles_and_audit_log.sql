CREATE TABLE "admin_role" (
  "id" text PRIMARY KEY NOT NULL,
  "role_key" text NOT NULL,
  "name" text NOT NULL,
  "description" text,
  "is_system" boolean DEFAULT false NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "admin_role_key_unique" ON "admin_role" USING btree ("role_key");
--> statement-breakpoint
CREATE INDEX "admin_role_active_idx" ON "admin_role" USING btree ("is_active");
--> statement-breakpoint
CREATE TABLE "admin_role_permission" (
  "id" text PRIMARY KEY NOT NULL,
  "role_id" text NOT NULL,
  "permission_code" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "admin_role_permission_role_id_admin_role_id_fk"
    FOREIGN KEY ("role_id") REFERENCES "admin_role"("id") ON DELETE CASCADE
);
--> statement-breakpoint
CREATE UNIQUE INDEX "admin_role_permission_role_code_unique"
  ON "admin_role_permission" USING btree ("role_id", "permission_code");
--> statement-breakpoint
CREATE INDEX "admin_role_permission_role_idx"
  ON "admin_role_permission" USING btree ("role_id");
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "admin_role_id" text;
--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_admin_role_id_admin_role_id_fk"
  FOREIGN KEY ("admin_role_id") REFERENCES "admin_role"("id") ON DELETE RESTRICT;
--> statement-breakpoint
CREATE INDEX "user_admin_role_id_idx" ON "user" USING btree ("admin_role_id");
--> statement-breakpoint
CREATE TABLE "admin_audit_log" (
  "id" text PRIMARY KEY NOT NULL,
  "actor_user_id" text,
  "action" text NOT NULL,
  "resource_type" text NOT NULL,
  "resource_id" text,
  "before_data" jsonb,
  "after_data" jsonb,
  "metadata" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "admin_audit_log_actor_user_id_user_id_fk"
    FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE SET NULL
);
--> statement-breakpoint
CREATE INDEX "admin_audit_log_actor_created_idx"
  ON "admin_audit_log" USING btree ("actor_user_id", "created_at");
--> statement-breakpoint
CREATE INDEX "admin_audit_log_resource_idx"
  ON "admin_audit_log" USING btree ("resource_type", "resource_id");
--> statement-breakpoint
CREATE INDEX "admin_audit_log_created_idx"
  ON "admin_audit_log" USING btree ("created_at");
--> statement-breakpoint
INSERT INTO "admin_role" (
  "id", "role_key", "name", "description", "is_system", "is_active"
) VALUES
  ('system-support', 'support', 'پشتیبانی', 'دسترسی‌های پایهٔ پشتیبانی؛ قابل تنظیم توسط مدیر اصلی.', true, true),
  ('system-manager', 'manager', 'مدیر اجرایی', 'دسترسی‌های پایهٔ مدیریت فروشگاه؛ قابل تنظیم توسط مدیر اصلی.', true, true);
--> statement-breakpoint
INSERT INTO "admin_role_permission" ("id", "role_id", "permission_code")
SELECT
  'system-support-' || permission_code,
  'system-support',
  permission_code
FROM (VALUES
  ('profile.read.self'),
  ('profile.update.self'),
  ('orders.read.self'),
  ('support.create'),
  ('orders.read'),
  ('orders.update'),
  ('users.read'),
  ('reviews.read'),
  ('support.read'),
  ('support.reply')
) AS permissions(permission_code);
--> statement-breakpoint
INSERT INTO "admin_role_permission" ("id", "role_id", "permission_code")
SELECT
  'system-manager-' || permission_code,
  'system-manager',
  permission_code
FROM (VALUES
  ('profile.read.self'),
  ('profile.update.self'),
  ('orders.read.self'),
  ('support.create'),
  ('products.read'),
  ('products.create'),
  ('products.update'),
  ('products.delete'),
  ('categories.manage'),
  ('orders.read'),
  ('orders.update'),
  ('orders.cancel'),
  ('users.read'),
  ('users.update'),
  ('payments.read'),
  ('payments.reconcile'),
  ('shipping.manage'),
  ('reviews.read'),
  ('reviews.moderate'),
  ('promotions.manage'),
  ('support.read'),
  ('support.reply'),
  ('settings.manage')
) AS permissions(permission_code);
--> statement-breakpoint
UPDATE "user"
SET "admin_role_id" = CASE
  WHEN "role" = 'support' THEN 'system-support'
  WHEN "role" = 'manager' THEN 'system-manager'
  ELSE "admin_role_id"
END
WHERE "role" IN ('support', 'manager')
  AND "admin_role_id" IS NULL;
