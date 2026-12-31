CREATE TABLE "category" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text,
  "image_url" text,
  "parent_id" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "category_parent_id_category_id_fk"
    FOREIGN KEY ("parent_id") REFERENCES "public"."category"("id")
    ON DELETE restrict ON UPDATE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX "category_slug_unique" ON "category" USING btree ("slug");
--> statement-breakpoint
CREATE INDEX "category_parent_sort_idx" ON "category" USING btree ("parent_id", "sort_order");
--> statement-breakpoint
CREATE INDEX "category_active_sort_idx" ON "category" USING btree ("is_active", "sort_order");
--> statement-breakpoint
CREATE TABLE "product" (
  "id" text PRIMARY KEY NOT NULL,
  "sku" text NOT NULL,
  "title" text NOT NULL,
  "slug" text NOT NULL,
  "brand" text NOT NULL,
  "short_description" text,
  "description" text,
  "price_toman" bigint NOT NULL,
  "discounted_price_toman" bigint,
  "stock_quantity" integer DEFAULT 0 NOT NULL,
  "images" text[],
  "specifications" jsonb,
  "category_id" text,
  "status" text DEFAULT 'DRAFT' NOT NULL,
  "is_featured" boolean DEFAULT false NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "product_category_id_category_id_fk"
    FOREIGN KEY ("category_id") REFERENCES "public"."category"("id")
    ON DELETE set null ON UPDATE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX "product_sku_unique" ON "product" USING btree ("sku");
--> statement-breakpoint
CREATE UNIQUE INDEX "product_slug_unique" ON "product" USING btree ("slug");
--> statement-breakpoint
CREATE INDEX "product_category_status_idx" ON "product" USING btree ("category_id", "status");
--> statement-breakpoint
CREATE INDEX "product_status_created_idx" ON "product" USING btree ("status", "created_at");
