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

test("customer carts are isolated and duplicate carts/items are rejected", async () => {
  const rollback = new Error("ROLLBACK_CART_INTEGRATION_TEST");
  const userId = randomUUID();
  const otherUserId = randomUUID();
  const categoryId = randomUUID();
  const productId = randomUUID();
  const cartId = randomUUID();
  const otherCartId = randomUUID();

  await assert.rejects(
    sql.begin(async (tx) => {
      await tx.unsafe(
        'INSERT INTO "user" (id, name, email, role) VALUES ($1, $2, $3, $4), ($5, $6, $7, $8)',
        [
          userId,
          "Cart integration user",
          userId + "@cart.example.test",
          "customer",
          otherUserId,
          "Other cart user",
          otherUserId + "@cart.example.test",
          "customer",
        ],
      );
      await tx.unsafe(
        "INSERT INTO category (id, name, slug) VALUES ($1, $2, $3)",
        [categoryId, "Cart test category", "cart-test-" + categoryId],
      );
      await tx.unsafe(
        "INSERT INTO product (id, sku, title, slug, brand, price_toman, stock_quantity, category_id, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        [
          productId,
          "CART-" + productId,
          "Cart test product",
          "cart-test-" + productId,
          "Nuvera Test",
          "100000",
          5,
          categoryId,
          "PUBLISHED",
        ],
      );
      await tx.unsafe(
        "INSERT INTO customer_cart (id, user_id) VALUES ($1, $2), ($3, $4)",
        [cartId, userId, otherCartId, otherUserId],
      );
      await tx.unsafe(
        "INSERT INTO customer_cart_item (id, cart_id, product_id, quantity) VALUES ($1, $2, $3, $4)",
        [randomUUID(), cartId, productId, 2],
      );

      const ownItems = await tx.unsafe(
        "SELECT ci.product_id, ci.quantity FROM customer_cart_item AS ci INNER JOIN customer_cart AS c ON c.id = ci.cart_id WHERE c.user_id = $1",
        [userId],
      );
      const otherItems = await tx.unsafe(
        "SELECT ci.product_id FROM customer_cart_item AS ci INNER JOIN customer_cart AS c ON c.id = ci.cart_id WHERE c.user_id = $1",
        [otherUserId],
      );
      assert.equal(ownItems.length, 1);
      assert.equal(ownItems[0].product_id, productId);
      assert.equal(ownItems[0].quantity, 2);
      assert.equal(otherItems.length, 0);

      await tx.unsafe("SAVEPOINT duplicate_customer_cart");
      let duplicateCartCode: string | undefined;
      try {
        await tx.unsafe(
          "INSERT INTO customer_cart (id, user_id) VALUES ($1, $2)",
          [randomUUID(), userId],
        );
      } catch (error) {
        duplicateCartCode = (error as { code?: string }).code;
        await tx.unsafe("ROLLBACK TO SAVEPOINT duplicate_customer_cart");
      }
      assert.equal(duplicateCartCode, "23505");

      await tx.unsafe("SAVEPOINT duplicate_cart_item");
      let duplicateItemCode: string | undefined;
      try {
        await tx.unsafe(
          "INSERT INTO customer_cart_item (id, cart_id, product_id, quantity) VALUES ($1, $2, $3, $4)",
          [randomUUID(), cartId, productId, 1],
        );
      } catch (error) {
        duplicateItemCode = (error as { code?: string }).code;
        await tx.unsafe("ROLLBACK TO SAVEPOINT duplicate_cart_item");
      }
      assert.equal(duplicateItemCode, "23505");

      await tx.unsafe("DELETE FROM product WHERE id = $1", [productId]);
      const orphanedItems = await tx.unsafe(
        "SELECT id FROM customer_cart_item WHERE cart_id = $1",
        [cartId],
      );
      assert.equal(orphanedItems.length, 0);

      throw rollback;
    }),
    (error) => error === rollback,
  );

  const persisted = await sql.unsafe(
    'SELECT (SELECT count(*)::int FROM "user" WHERE id IN ($1, $2)) AS users, (SELECT count(*)::int FROM customer_cart WHERE id IN ($3, $4)) AS carts',
    [userId, otherUserId, cartId, otherCartId],
  );
  assert.equal(persisted[0].users, 0);
  assert.equal(persisted[0].carts, 0);
});
