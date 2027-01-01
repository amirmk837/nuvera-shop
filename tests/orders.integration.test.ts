import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required for PostgreSQL integration tests.");

const sql = postgres(databaseUrl, { max: 1, prepare: false, connect_timeout: 10 });

after(async () => {
  await sql.end();
});

test("order snapshots survive address and product changes and enforce persisted totals", async () => {
  const rollback = new Error("ROLLBACK_ORDER_SNAPSHOT_TEST");
  const userId = randomUUID();
  const categoryId = randomUUID();
  const productId = randomUUID();
  const addressId = randomUUID();
  const orderId = randomUUID();
  const orderItemId = randomUUID();
  const paymentId = randomUUID();
  const paymentIdempotencyKey = randomUUID();
  const paymentAuthority = "A0000000000000000000000000000000" + paymentId.slice(0, 4);
  const email = userId + "@orders.example.test";
  const sku = "ORDER-" + productId;

  await assert.rejects(
    sql.begin(async (tx) => {
      await tx.unsafe(
        "INSERT INTO category (id, name, slug, is_active) VALUES ($1, $2, $3, true)",
        [categoryId, "Order snapshot integration", "order-" + categoryId],
      );
      await tx.unsafe(
        "INSERT INTO product (id, sku, title, slug, brand, price_toman, stock_quantity, category_id, status) VALUES ($1, $2, $3, $4, $5, $6, 5, $7, 'PUBLISHED')",
        [productId, sku, "محصول آزمایشی سفارش", "order-" + productId, "Nuvera", "100000", categoryId],
      );
      await tx.unsafe(
        'INSERT INTO "user" (id, name, email, role) VALUES ($1, $2, $3, $4)',
        [userId, "Order snapshot user", email, "customer"],
      );
      await tx.unsafe(
        "INSERT INTO customer_address (id, user_id, recipient_name, phone_number, province, city, address_line, postal_code, is_default, is_active) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, true)",
        [addressId, userId, "گیرنده آزمایشی", "+989121234567", "تهران", "تهران", "خیابان آزمایش، پلاک ۱۲", "1234567890"],
      );

      await tx.unsafe(
        "INSERT INTO customer_order (id, order_number, user_id, idempotency_key, buyer_name, buyer_email, buyer_phone, customer_address_id, shipping_recipient_name, shipping_phone, shipping_province, shipping_city, shipping_address_line, shipping_postal_code, subtotal_toman, shipping_fee_toman, total_toman, expires_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 200000, 70000, 270000, NOW() + INTERVAL '15 minutes')",
        [orderId, "NV-ORDER-" + orderId, userId, randomUUID(), "آزمایش سفارش", email, "+989121234567", addressId, "گیرنده آزمایشی", "+989121234567", "تهران", "تهران", "خیابان آزمایش، پلاک ۱۲", "1234567890"],
      );
      await tx.unsafe(
        "INSERT INTO customer_payment (id, order_id, user_id, provider, environment, status, idempotency_key, amount_toman, amount_rial, authority) VALUES ($1, $2, $3, 'ZARINPAL', 'SANDBOX', 'PENDING', $4, 270000, 2700000, $5)",
        [paymentId, orderId, userId, paymentIdempotencyKey, paymentAuthority],
      );
      const paymentSnapshot = await tx.unsafe(
        "SELECT provider, environment, status, amount_toman, amount_rial, authority FROM customer_payment WHERE id = $1",
        [paymentId],
      );
      assert.equal(paymentSnapshot[0].provider, "ZARINPAL");
      assert.equal(paymentSnapshot[0].environment, "SANDBOX");
      assert.equal(paymentSnapshot[0].status, "PENDING");
      assert.equal(paymentSnapshot[0].amount_toman, "270000");
      assert.equal(paymentSnapshot[0].amount_rial, "2700000");
      assert.equal(paymentSnapshot[0].authority, paymentAuthority);

      await tx.unsafe(
        "INSERT INTO customer_order_item (id, order_id, product_id, product_sku, product_title, product_brand, product_slug, quantity, unit_price_toman, line_total_toman) VALUES ($1, $2, $3, $4, $5, $6, $7, 2, 100000, 200000)",
        [orderItemId, orderId, productId, sku, "محصول آزمایشی سفارش", "Nuvera", "order-" + productId],
      );

      const totals = await tx.unsafe(
        "SELECT subtotal_toman, shipping_fee_toman, total_toman FROM customer_order WHERE id = $1",
        [orderId],
      );
      assert.equal(totals[0].subtotal_toman, "200000");
      assert.equal(totals[0].shipping_fee_toman, "70000");
      assert.equal(totals[0].total_toman, "270000");

      // Historical order data must remain readable after the source address and
      // catalogue product are removed or changed.
      await tx.unsafe("DELETE FROM customer_address WHERE id = $1", [addressId]);
      await tx.unsafe("DELETE FROM product WHERE id = $1", [productId]);

      const orderSnapshot = await tx.unsafe(
        "SELECT customer_address_id, shipping_recipient_name, shipping_address_line, shipping_postal_code, buyer_name FROM customer_order WHERE id = $1",
        [orderId],
      );
      assert.equal(orderSnapshot[0].customer_address_id, null);
      assert.equal(orderSnapshot[0].shipping_recipient_name, "گیرنده آزمایشی");
      assert.equal(orderSnapshot[0].shipping_address_line, "خیابان آزمایش، پلاک ۱۲");
      assert.equal(orderSnapshot[0].shipping_postal_code, "1234567890");
      assert.equal(orderSnapshot[0].buyer_name, "آزمایش سفارش");

      const itemSnapshot = await tx.unsafe(
        "SELECT product_id, product_sku, product_title, product_brand, quantity, unit_price_toman, line_total_toman FROM customer_order_item WHERE id = $1",
        [orderItemId],
      );
      assert.equal(itemSnapshot[0].product_id, null);
      assert.equal(itemSnapshot[0].product_sku, sku);
      assert.equal(itemSnapshot[0].product_title, "محصول آزمایشی سفارش");
      assert.equal(itemSnapshot[0].product_brand, "Nuvera");
      assert.equal(itemSnapshot[0].quantity, 2);
      assert.equal(itemSnapshot[0].unit_price_toman, "100000");
      assert.equal(itemSnapshot[0].line_total_toman, "200000");

      throw rollback;
    }),
    (error) => error === rollback,
  );

  const persisted = await sql.unsafe(
    'SELECT (SELECT count(*)::int FROM "user" WHERE id = $1) AS users, (SELECT count(*)::int FROM customer_order WHERE id = $2) AS orders, (SELECT count(*)::int FROM customer_order_item WHERE id = $3) AS order_items, (SELECT count(*)::int FROM customer_payment WHERE id = $6) AS payments, (SELECT count(*)::int FROM product WHERE id = $4) AS products, (SELECT count(*)::int FROM category WHERE id = $5) AS categories',
    [userId, orderId, orderItemId, productId, categoryId, paymentId],
  );
  assert.deepEqual(persisted[0], {
    users: 0,
    orders: 0,
    order_items: 0,
    payments: 0,
    products: 0,
    categories: 0,
  });
});
