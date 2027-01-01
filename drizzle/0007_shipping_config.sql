CREATE TABLE "shipping_config" (
  "id" text PRIMARY KEY NOT NULL,
  "is_enabled" boolean DEFAULT false NOT NULL,
  "fee_toman" bigint DEFAULT 0 NOT NULL,
  "free_shipping_threshold_toman" bigint,
  "updated_by" text,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "shipping_config" ADD CONSTRAINT "shipping_config_updated_by_user_id_fk"
  FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "shipping_config_enabled_idx" ON "shipping_config" USING btree ("is_enabled");
--> statement-breakpoint
CREATE INDEX "shipping_config_updated_idx" ON "shipping_config" USING btree ("updated_at");
