import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import postgres from "postgres";

import {
  createPendingOrder,
  expirePendingOrderReservations,
} from "../src/features/orders/service";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required for PostgreSQL integration tests.");

const sql = postgres(databaseUrl, { max: 1, prepare: false, connect_timeout: 10 });

after(async () => {
  await sql.end();
});

test("pending orders snapshot buyer and address, reserve stock once, and release it after expiry", async () => {
  const userId = randomUUID();
  const categoryId = randomUUID();
  const productId = randomUUID();
  const addressId = randomUUID();
  const orderIdempotencyKey = randomUUID();
  const sku = "ORDER-" + productId;
  const slug = "order-" + productId;
  const email = userId + "@orders.example.test";
  const previousShipping = await sql`
    SELECT is_enabled, fee_toman, free_shipping_threshold_toman, updated_by
    FROM shipping_config
    WHERE id = 'default'
  `;

  try {
    await sql`
      INSERT INTO "user" (
        id, name, email, email_verified, role, first_name, last_name, contact_phone
      ) VALUES (
        ${userId}, 'Order integration', ${email}, false, 'customer',
        'آزمایش', 'سفارش', '+989121234567'
      )
    `;

    await sql`
      INSERT INTO category (id, name, slug, is_active)
      VALUES (${categoryId}, 'Order integration', ${slug}, true)
    `;

    await sql`
      INSERT INTO product (
        id, sku, title, slug, brand, price_toman, stock_quantity,
        category_id, status, images
      ) VALUES (
        ${productId}, ${sku}, 'محصول آزمایشی سفارش', ${slug}, 'Nuvera',
        100000, 5, ${categoryId}, 'PUBLISHED', ARRAY['https://example.test/order.png']
      )
    `;

    await sql`
      INSERT INTO customer_address (
        id, user_id, recipient_name, phone_number, province, city,
        address_line, postal_code, is_default, is_active
      ) VALUES (
        ${addressId}, ${userId}, 'گیرنده آزمایشی', '+989121234567',
        'تهران', 'تهران', 'خیابان آزمایش، پلاک ۱۲', '1234567890', true, true
      )
    `;

    await sql`
      INSERT INTO shipping_config (
        id, is_enabled, fee_toman, free_shipping_threshold_toman
      ) VALUES ('default', true, 70000, 1000000)
      ON CONFLICT (id) DO UPDATE SET
        is_enabled = EXCLUDED.is_enabled,
        fee_toman = EXCLUDED.fee_toman,
        free_shipping_threshold_toman = EXCLUDED.free_shipping_threshold_toman
    `;

    await sql`
      INSERT INTO customer_cart_item (id, user_id, product_id, quantity)
      VALUES (${randomUUID()}, ${userId}, ${productId}, 2)
    `;

    const created = await createPendingOrder(userId, orderIdempotencyKey);
    assert.equal(created.ok, true);
    if (!created.ok) return;

    assert.equal(created.replayed, false);
    assert.equal(created.order.status, "PENDING_PAYMENT");
    assert.equal(created.order.paymentStatus, "UNPAID");
    assert.equal(created.order.subtotalToman, "200000");
    assert.equal(created.order.shippingFeeToman, "70000");
    assert.equal(created.order.totalToman, "270000");

    const orderRows = await sql`
      SELECT
        buyer_name, buyer_email, shipping_address_line,
        shipping_postal_code, status, inventory_released_at
      FROM customer_order
      WHERE id = ${created.order.id}
    `;
    assert.equal(orderRows[0].buyer_name, "آزمایش سفارش");
    assert.equal(orderRows[0].buyer_email, email);
    assert.equal(orderRows[0].shipping_address_line, "خیابان آزمایش، پلاک ۱۲");
    assert.equal(orderRows[0].shipping_postal_code, "1234567890");

    const itemRows = await sql`
      SELECT product_title, product_sku, quantity, unit_price_toman, line_total_toman
      FROM customer_order_item
      WHERE order_id = ${created.order.id}
    `;
    assert.equal(itemRows.length, 1);
    assert.equal(itemRows[0].product_title, "محصول آزمایشی سفارش");
    assert.equal(itemRows[0].product_sku, sku);
    assert.equal(itemRows[0].quantity, 2);
    assert.equal(itemRows[0].unit_price_toman, "100000");
    assert.equal(itemRows[0].line_total_toman, "200000");

    const stockAfterReserve = await sql`
      SELECT stock_quantity FROM product WHERE id = ${productId}
    `;
    assert.equal(stockAfterReserve[0].stock_quantity, 3);

    const cartAfterOrder = await sql`
      SELECT id FROM customer_cart_item WHERE user_id = ${userId}
    `;
    assert.equal(cartAfterOrder.length, 0, "the account cart is cleared only after order snapshots are saved");

    const replay = await createPendingOrder(userId, orderIdempotencyKey);
    assert.equal(replay.ok, true);
    if (!replay.ok) return;
    assert.equal(replay.replayed, true);
    assert.equal(replay.order.id, created.order.id);

    const stockAfterReplay = await sql`
      SELECT stock_quantity FROM product WHERE id = ${productId}
    `;
    assert.equal(stockAfterReplay[0].stock_quantity, 3, "idempotent replay must not reserve stock twice");

    await sql`
      UPDATE customer_order
      SET expires_at = NOW() - INTERVAL '1 second'
      WHERE id = ${created.order.id}
    `;
    const expiredCount = await expirePendingOrderReservations();
    assert.ok(expiredCount >= 1);

    const expiredOrder = await sql`
      SELECT status, inventory_released_at
      FROM customer_order
      WHERE id = ${created.order.id}
    `;
    assert.equal(expiredOrder[0].status, "EXPIRED");
    assert.ok(expiredOrder[0].inventory_released_at instanceof Date);

    const restoredStock = await sql`
      SELECT stock_quantity FROM product WHERE id = ${productId}
    `;
    assert.equal(restoredStock[0].stock_quantity, 5, "expired reservation must restore available stock exactly once");

    const expiredReplay = await createPendingOrder(userId, orderIdempotencyKey);
    assert.equal(expiredReplay.ok, true);
    if (!expiredReplay.ok) return;
    assert.equal(expiredReplay.replayed, true);
    assert.equal(expiredReplay.order.id, created.order.id);
    assert.equal(expiredReplay.order.status, "EXPIRED");
  } finally {
    await sql`DELETE FROM customer_order WHERE user_id = ${userId}`;
    await sql`DELETE FROM customer_cart_item WHERE user_id = ${userId}`;
    await sql`DELETE FROM customer_address WHERE id = ${addressId}`;
    await sql`DELETE FROM product WHERE id = ${productId}`;
    await sql`DELETE FROM category WHERE id = ${categoryId}`;
    await sql`DELETE FROM "user" WHERE id = ${userId}`;

    if (previousShipping.length > 0) {
      const previous = previousShipping[0];
      await sql`
        UPDATE shipping_config
        SET is_enabled = ${previous.is_enabled},
            fee_toman = ${previous.fee_toman},
            free_shipping_threshold_toman = ${previous.free_shipping_threshold_toman},
            updated_by = ${previous.updated_by}
        WHERE id = 'default'
      `;
    } else {
      await sql`DELETE FROM shipping_config WHERE id = 'default'`;
    }
  }
});
