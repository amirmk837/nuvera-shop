ALTER TABLE "customer_payment" DROP CONSTRAINT "customer_payment_status_valid";
--> statement-breakpoint
ALTER TABLE "customer_payment" ADD CONSTRAINT "customer_payment_status_valid" CHECK ("customer_payment"."status" IN ('REQUESTING', 'PENDING', 'VERIFYING', 'PAID', 'FAILED', 'CANCELLED', 'PAID_REVIEW', 'VERIFY_ERROR', 'REQUEST_UNKNOWN'));
