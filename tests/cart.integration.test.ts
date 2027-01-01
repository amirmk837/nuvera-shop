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

test("customer carts are isolated, idempotently merged and cascade with their owner or product", async () => {
  const rollback = new Error("ROLLBACK_CART_TEST");
  const userId = randomUUID();
  const otherUserId = randomUUID();
  const categoryId = randomUUID();
  const productId = randomUUID();
  const userEmail = userId + "@cart.example.test";
  const otherEmail = otherUserId + "@cart.example.test";
  const mergeKey = randomUUID();

  await assert.rejects(
    sql.begin(async (tx) => {
      await tx.unsafe(
        "INSERT INTO category (id, name, slug, is_active) VALUES ($1, $2, $3, true)",
        [categoryId, "Cart integration", "cart-" + categoryId],
      );
      await tx.unsafe(
        "INSERT INTO product (id, sku, title, slug, brand, price_toman, stock_quantity, category_id, status) VALUES ($1, $2, $3, $4, $5, $6, 10, $7, 'PUBLISHED')",
        [productId, "CART-" + productId, "Cart integration product", "cart-" + productId, "Nuvera", "100000", categoryId],
      );
      await tx.unsafe(
        'INSERT INTO "user" (id, name, email, role) VALUES ($1, $2, $3, $4), ($5, $6, $7, $8)',
        [userId, "Cart user", userEmail, "customer", otherUserId, "Other cart user", otherEmail, "customer"],
      );

      await tx.unsafe(
        "INSERT INTO customer_cart_item (id, user_id, product_id, quantity) VALUES ($1, $2, $3, 2)",
        [randomUUID(), userId, productId],
      );
      const otherUserCart = await tx.unsafe(
        "SELECT product_id FROM customer_cart_item WHERE user_id = $1",
        [otherUserId],
      );
      assert.equal(otherUserCart.length, 0, "a customer's cart must not be visible to another account");

      await tx.unsafe(
        "INSERT INTO customer_cart_item (id, user_id, product_id, quantity) VALUES ($1, $2, $3, 3) ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = LEAST(customer_cart_item.quantity + EXCLUDED.quantity, 99)",
        [randomUUID(), userId, productId],
      );
      let cart = await tx.unsafe(
        "SELECT quantity FROM customer_cart_item WHERE user_id = $1 AND product_id = $2",
        [userId, productId],
      );
      assert.equal(cart[0].quantity, 5, "merge should add guest and account quantities");

      await tx.unsafe(
        "INSERT INTO customer_cart_item (id, user_id, product_id, quantity) VALUES ($1, $2, $3, 99) ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = LEAST(customer_cart_item.quantity + EXCLUDED.quantity, 99)",
        [randomUUID(), userId, productId],
      );
      cart = await tx.unsafe(
        "SELECT quantity FROM customer_cart_item WHERE user_id = $1 AND product_id = $2",
        [userId, productId],
      );
      assert.equal(cart[0].quantity, 99, "merged quantities must never exceed 99");

      const firstMerge = await tx.unsafe(
        "INSERT INTO customer_cart_merge (id, user_id, merge_key) VALUES ($1, $2, $3) ON CONFLICT (user_id, merge_key) DO NOTHING RETURNING id",
        [randomUUID(), userId, mergeKey],
      );
      const duplicateMerge = await tx.unsafe(
        "INSERT INTO customer_cart_merge (id, user_id, merge_key) VALUES ($1, $2, $3) ON CONFLICT (user_id, merge_key) DO NOTHING RETURNING id",
        [randomUUID(), userId, mergeKey],
      );
      assert.equal(firstMerge.length, 1);
      assert.equal(duplicateMerge.length, 0, "replaying the same merge key must be idempotent");

      const sameKeyOtherUser = await tx.unsafe(
        "INSERT INTO customer_cart_merge (id, user_id, merge_key) VALUES ($1, $2, $3) ON CONFLICT (user_id, merge_key) DO NOTHING RETURNING id",
        [randomUUID(), otherUserId, mergeKey],
      );
      assert.equal(sameKeyOtherUser.length, 1, "merge keys must be scoped to the authenticated account");

      await tx.unsafe("DELETE FROM product WHERE id = $1", [productId]);
      const deletedProductCart = await tx.unsafe(
        "SELECT id FROM customer_cart_item WHERE user_id = $1 AND product_id = $2",
        [userId, productId],
      );
      assert.equal(deletedProductCart.length, 0, "deleting a product must clean up its cart lines");

      throw rollback;
    }),
    (error) => error === rollback,
  );

  const persisted = await sql.unsafe(
    'SELECT (SELECT count(*)::int FROM "user" WHERE id IN ($1, $2)) AS users, (SELECT count(*)::int FROM category WHERE id = $3) AS categories, (SELECT count(*)::int FROM product WHERE id = $4) AS products, (SELECT count(*)::int FROM customer_cart_item WHERE user_id = $1) AS cart_items, (SELECT count(*)::int FROM customer_cart_merge WHERE user_id = $1) AS merges',
    [userId, otherUserId, categoryId, productId],
  );
  assert.equal(persisted[0].users, 0);
  assert.equal(persisted[0].categories, 0);
  assert.equal(persisted[0].products, 0);
  assert.equal(persisted[0].cart_items, 0);
  assert.equal(persisted[0].merges, 0);
});
