ALTER TABLE "user" ADD COLUMN "first_name" text;
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "last_name" text;
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "contact_phone" text;
--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_contact_phone_unique" UNIQUE("contact_phone");
--> statement-breakpoint
UPDATE "user"
SET
  "first_name" = NULLIF(split_part(trim("name"), ' ', 1), ''),
  "last_name" = NULLIF(regexp_replace(trim("name"), '^\S+\s*', ''), ''),
  "contact_phone" = "phone_number"
WHERE "first_name" IS NULL OR "last_name" IS NULL OR "contact_phone" IS NULL;
--> statement-breakpoint
ALTER TABLE "customer_address" ADD COLUMN "is_active" boolean DEFAULT true NOT NULL;
--> statement-breakpoint
WITH ranked_addresses AS (
  SELECT
    "id",
    row_number() OVER (
      PARTITION BY "user_id"
      ORDER BY "is_default" DESC, "created_at" DESC, "id" ASC
    ) AS position
  FROM "customer_address"
)
UPDATE "customer_address" AS address
SET
  "is_active" = (ranked_addresses.position = 1),
  "is_default" = (ranked_addresses.position = 1)
FROM ranked_addresses
WHERE address."id" = ranked_addresses."id";
--> statement-breakpoint
CREATE UNIQUE INDEX "customer_address_active_user_unique"
  ON "customer_address" USING btree ("user_id")
  WHERE "is_active" = true;
