CREATE TABLE "customer_cart_item" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "product_id" text NOT NULL,
  "quantity" integer NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_cart_merge" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "merge_key" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "customer_cart_item" ADD CONSTRAINT "customer_cart_item_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "customer_cart_item" ADD CONSTRAINT "customer_cart_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "customer_cart_merge" ADD CONSTRAINT "customer_cart_merge_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "customer_cart_item_user_product_unique" ON "customer_cart_item" USING btree ("user_id","product_id");
--> statement-breakpoint
CREATE INDEX "customer_cart_item_user_updated_idx" ON "customer_cart_item" USING btree ("user_id","updated_at");
--> statement-breakpoint
CREATE INDEX "customer_cart_item_product_idx" ON "customer_cart_item" USING btree ("product_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "customer_cart_merge_user_key_unique" ON "customer_cart_merge" USING btree ("user_id","merge_key");
--> statement-breakpoint
CREATE INDEX "customer_cart_merge_created_idx" ON "customer_cart_merge" USING btree ("created_at");
