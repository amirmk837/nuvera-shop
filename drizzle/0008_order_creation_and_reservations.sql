CREATE TABLE "customer_order" (
	"id" text PRIMARY KEY NOT NULL,
	"order_number" text NOT NULL,
	"user_id" text,
	"idempotency_key" text NOT NULL,
	"status" text DEFAULT 'PENDING_PAYMENT' NOT NULL,
	"payment_status" text DEFAULT 'UNPAID' NOT NULL,
	"buyer_name" text NOT NULL,
	"buyer_email" text NOT NULL,
	"buyer_phone" text NOT NULL,
	"customer_address_id" text,
	"shipping_recipient_name" text NOT NULL,
	"shipping_phone" text NOT NULL,
	"shipping_province" text NOT NULL,
	"shipping_city" text NOT NULL,
	"shipping_address_line" text NOT NULL,
	"shipping_postal_code" text NOT NULL,
	"shipping_building_number" text,
	"shipping_unit" text,
	"shipping_delivery_note" text,
	"subtotal_toman" bigint NOT NULL,
	"shipping_fee_toman" bigint NOT NULL,
	"total_toman" bigint NOT NULL,
	"expires_at" timestamp NOT NULL,
	"inventory_released_at" timestamp,
	"paid_at" timestamp,
	"cancelled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customer_order_amounts_nonnegative" CHECK ("customer_order"."subtotal_toman" >= 0 AND "customer_order"."shipping_fee_toman" >= 0 AND "customer_order"."total_toman" >= 0),
	CONSTRAINT "customer_order_total_matches_breakdown" CHECK ("customer_order"."total_toman" = "customer_order"."subtotal_toman" + "customer_order"."shipping_fee_toman"),
	CONSTRAINT "customer_order_status_valid" CHECK ("customer_order"."status" IN ('PENDING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'EXPIRED', 'REFUNDED')),
	CONSTRAINT "customer_order_payment_status_valid" CHECK ("customer_order"."payment_status" IN ('UNPAID', 'PAID', 'FAILED', 'REFUNDED'))
);
--> statement-breakpoint
CREATE TABLE "customer_order_item" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"product_id" text,
	"product_sku" text NOT NULL,
	"product_title" text NOT NULL,
	"product_brand" text NOT NULL,
	"product_slug" text NOT NULL,
	"product_image_url" text,
	"quantity" integer NOT NULL,
	"unit_price_toman" bigint NOT NULL,
	"line_total_toman" bigint NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customer_order_item_quantity_positive" CHECK ("customer_order_item"."quantity" > 0),
	CONSTRAINT "customer_order_item_amounts_nonnegative" CHECK ("customer_order_item"."unit_price_toman" >= 0 AND "customer_order_item"."line_total_toman" >= 0),
	CONSTRAINT "customer_order_item_total_matches_quantity" CHECK ("customer_order_item"."line_total_toman" = "customer_order_item"."unit_price_toman" * "customer_order_item"."quantity")
);
--> statement-breakpoint
ALTER TABLE "customer_order" ADD CONSTRAINT "customer_order_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_order" ADD CONSTRAINT "customer_order_customer_address_id_customer_address_id_fk" FOREIGN KEY ("customer_address_id") REFERENCES "public"."customer_address"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_order_item" ADD CONSTRAINT "customer_order_item_order_id_customer_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."customer_order"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_order_item" ADD CONSTRAINT "customer_order_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "customer_order_number_unique" ON "customer_order" USING btree ("order_number");--> statement-breakpoint
CREATE UNIQUE INDEX "customer_order_user_idempotency_unique" ON "customer_order" USING btree ("user_id","idempotency_key") WHERE "customer_order"."user_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "customer_order_user_created_idx" ON "customer_order" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "customer_order_status_expires_idx" ON "customer_order" USING btree ("status","expires_at");--> statement-breakpoint
CREATE INDEX "customer_order_item_order_idx" ON "customer_order_item" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "customer_order_item_product_idx" ON "customer_order_item" USING btree ("product_id");
