CREATE TABLE "customer_cart" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "customer_cart_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX "customer_cart_user_unique" ON "customer_cart" USING btree ("user_id");
--> statement-breakpoint
CREATE TABLE "customer_cart_item" (
  "id" text PRIMARY KEY NOT NULL,
  "cart_id" text NOT NULL,
  "product_id" text NOT NULL,
  "quantity" integer DEFAULT 1 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "customer_cart_item_cart_id_customer_cart_id_fk" FOREIGN KEY ("cart_id") REFERENCES "public"."customer_cart"("id") ON DELETE cascade ON UPDATE no action,
  CONSTRAINT "customer_cart_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX "customer_cart_item_cart_product_unique" ON "customer_cart_item" USING btree ("cart_id","product_id");
--> statement-breakpoint
CREATE INDEX "customer_cart_item_cart_created_idx" ON "customer_cart_item" USING btree ("cart_id","created_at");
--> statement-breakpoint
CREATE INDEX "customer_cart_item_product_idx" ON "customer_cart_item" USING btree ("product_id");
