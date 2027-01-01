ALTER TABLE "customer_order" DROP CONSTRAINT "customer_order_status_valid";
--> statement-breakpoint
ALTER TABLE "customer_order" ADD CONSTRAINT "customer_order_status_valid" CHECK ("customer_order"."status" IN ('PENDING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'EXPIRED', 'REFUNDED', 'PAYMENT_REVIEW_REQUIRED'));
--> statement-breakpoint
ALTER TABLE "customer_order" DROP CONSTRAINT "customer_order_payment_status_valid";
--> statement-breakpoint
ALTER TABLE "customer_order" ADD CONSTRAINT "customer_order_payment_status_valid" CHECK ("customer_order"."payment_status" IN ('UNPAID', 'PAID', 'FAILED', 'REFUNDED', 'PAID_REVIEW'));
--> statement-breakpoint
CREATE TABLE "customer_payment" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"user_id" text,
	"provider" text NOT NULL,
	"environment" text NOT NULL,
	"status" text DEFAULT 'REQUESTING' NOT NULL,
	"idempotency_key" text NOT NULL,
	"amount_toman" bigint NOT NULL,
	"amount_rial" bigint NOT NULL,
	"authority" text,
	"reference_id" text,
	"callback_status" text,
	"provider_code" integer,
	"provider_message" text,
	"requested_at" timestamp DEFAULT now() NOT NULL,
	"verified_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customer_payment_amounts_positive" CHECK ("customer_payment"."amount_toman" > 0 AND "customer_payment"."amount_rial" = "customer_payment"."amount_toman" * 10),
	CONSTRAINT "customer_payment_provider_valid" CHECK ("customer_payment"."provider" = 'ZARINPAL'),
	CONSTRAINT "customer_payment_environment_valid" CHECK ("customer_payment"."environment" IN ('SANDBOX', 'PRODUCTION')),
	CONSTRAINT "customer_payment_status_valid" CHECK ("customer_payment"."status" IN ('REQUESTING', 'PENDING', 'VERIFYING', 'PAID', 'FAILED', 'CANCELLED', 'PAID_REVIEW', 'VERIFY_ERROR'))
);
--> statement-breakpoint
ALTER TABLE "customer_payment" ADD CONSTRAINT "customer_payment_order_id_customer_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."customer_order"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_payment" ADD CONSTRAINT "customer_payment_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "customer_payment_order_idempotency_unique" ON "customer_payment" USING btree ("order_id","idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "customer_payment_authority_unique" ON "customer_payment" USING btree ("authority") WHERE "customer_payment"."authority" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "customer_payment_order_created_idx" ON "customer_payment" USING btree ("order_id","created_at");--> statement-breakpoint
CREATE INDEX "customer_payment_user_created_idx" ON "customer_payment" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "customer_payment_status_created_idx" ON "customer_payment" USING btree ("status","created_at");
