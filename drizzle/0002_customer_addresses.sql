CREATE TABLE "customer_address" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "recipient_name" text NOT NULL,
  "phone_number" text NOT NULL,
  "province" text NOT NULL,
  "city" text NOT NULL,
  "address_line" text NOT NULL,
  "postal_code" text NOT NULL,
  "building_number" text,
  "unit" text,
  "delivery_note" text,
  "is_default" boolean DEFAULT false NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "customer_address_user_id_user_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "public"."user"("id")
    ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX "customer_address_user_idx"
  ON "customer_address" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "customer_address_user_created_idx"
  ON "customer_address" USING btree ("user_id", "created_at");
