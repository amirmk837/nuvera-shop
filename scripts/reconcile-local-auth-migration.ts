import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { config } from "dotenv";
import postgres from "postgres";

config({ path: ".env.local" });

const confirmationFlag = "--confirm-local-development-db";
const legacyMigrationTimestamp = "1798644878094";
const legacyMigrationHash =
  "14b75cc7f6eeb4d433e5359f01999cffed6f1e912cf0cdc3be66fe4adcafae45";

function sha256(value: string) {
  return createHash("sha256").update(value.replace(/\r\n/g, "\n")).digest("hex");
}

function fail(message: string): never {
  throw new Error(message);
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    fail("DATABASE_URL is missing. Check .env.local.");
  }

  if (process.env.NODE_ENV === "production") {
    fail("Refusing to run while NODE_ENV=production.");
  }

  if (!process.argv.includes(confirmationFlag)) {
    fail(
      `Explicit confirmation required. Run with ${confirmationFlag}.`,
    );
  }

  const parsedUrl = new URL(databaseUrl);
  const databaseHost = parsedUrl.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  const databaseName = decodeURIComponent(parsedUrl.pathname.replace(/^\/+/, ""));

  if (
    !["localhost", "127.0.0.1", "::1"].includes(databaseHost) ||
    databaseName !== "nuvera"
  ) {
    fail(
      `Refusing non-local database target: ${databaseHost}/${databaseName}. Expected localhost/nuvera.`,
    );
  }

  const journal = JSON.parse(
    await readFile("drizzle/meta/_journal.json", "utf8"),
  ) as {
    entries: Array<{ idx: number; when: number; tag: string }>;
  };

  const initialEntry = journal.entries.find(
    (entry) => entry.tag === "0000_typical_master_mold",
  );
  const authEntry = journal.entries.find(
    (entry) => entry.tag === "0001_add_username_and_roles",
  );

  if (!initialEntry || !authEntry || authEntry.when !== 1798655400000) {
    fail("The Drizzle journal does not match the expected Nuvera auth migration history.");
  }

  const initialSql = await readFile(
    "drizzle/0000_typical_master_mold.sql",
    "utf8",
  );
  const authSql = await readFile(
    "drizzle/0001_add_username_and_roles.sql",
    "utf8",
  );
  const initialHash = sha256(initialSql);
  const authHash = sha256(authSql);

  const db = postgres(databaseUrl, {
    max: 1,
    connect_timeout: 10,
  });

  try {
    const outcome = await db.begin(async (tx) => {
      await tx`SELECT pg_advisory_xact_lock(7162026, 3012)`;

      const [migrationTable] = await tx`
        SELECT to_regclass('drizzle.__drizzle_migrations') IS NOT NULL AS present
      `;

      if (!migrationTable?.present) {
        fail("Drizzle migration history table does not exist.");
      }

      await tx`LOCK TABLE public."user" IN ACCESS EXCLUSIVE MODE`;

      const history = await tx`
        SELECT id::text AS id, hash, created_at::text AS created_at
        FROM drizzle.__drizzle_migrations
        ORDER BY id::bigint ASC
      `;

      const observedMigrationIds = history
        .slice(0, 4)
        .map((entry) => entry.id)
        .join(",");
      console.log(
        `AUTH_RECONCILE_HISTORY_COUNT=${history.length}; FIRST_IDS=${observedMigrationIds || "none"}`,
      );

      if (history.length < 2 || history[0]?.id !== "1" || history[1]?.id !== "2") {
        fail(
          `Unexpected migration history. Found ${history.length} rows with first IDs [${observedMigrationIds}]; expected base migration IDs 1 and 2. No changes were made.`,
        );
      }

      const [first, second] = history;

      if (
        first.hash !== initialHash ||
        first.created_at !== String(initialEntry.when)
      ) {
        fail("The initial migration history does not match the repository. No changes were made.");
      }

      const isLegacyState =
        second.hash === legacyMigrationHash &&
        second.created_at === legacyMigrationTimestamp;

      const isCurrentState =
        second.hash === authHash &&
        second.created_at === String(authEntry.when);

      if (!isLegacyState && !isCurrentState) {
        fail("The second migration history entry is neither the known legacy state nor the current repository state. No changes were made.");
      }

      const columns = await tx`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'user'
          AND column_name IN ('username', 'role')
      `;

      const usernameColumn = columns.find(
        (column) => column.column_name === "username",
      );

      if (!usernameColumn || usernameColumn.data_type !== "text") {
        fail('Expected public."user".username to exist as text. No changes were made.');
      }

      const constraints = await tx`
        SELECT conname, pg_get_constraintdef(oid) AS definition
        FROM pg_constraint
        WHERE conrelid = 'public."user"'::regclass
          AND conname = 'user_username_unique'
          AND contype = 'u'
      `;

      if (constraints.length !== 1) {
        fail("Expected the existing user_username_unique constraint. No changes were made.");
      }

      const roleColumn = columns.find(
        (column) => column.column_name === "role",
      );

      if (
        roleColumn &&
        (
          roleColumn.data_type !== "text" ||
          roleColumn.is_nullable !== "NO" ||
          !String(roleColumn.column_default).includes("'customer'")
        )
      ) {
        fail('The existing "role" column does not match the expected customer default. No changes were made.');
      }

      const indexes = await tx`
        SELECT indexname, indexdef
        FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename = 'user'
          AND indexname IN ('user_username_unique', 'user_role_idx')
      `;

      const usernameIndex = indexes.find(
        (index) => index.indexname === "user_username_unique",
      );

      if (
        !usernameIndex ||
        !usernameIndex.indexdef.toLowerCase().includes("unique") ||
        !usernameIndex.indexdef.toLowerCase().includes("(username)")
      ) {
        fail("The expected unique username index is missing or has an unexpected definition. No changes were made.");
      }

      const roleIndex = indexes.find(
        (index) => index.indexname === "user_role_idx",
      );

      if (
        roleIndex &&
        !roleIndex.indexdef.toLowerCase().includes("using btree (role)")
      ) {
        fail("The existing user_role_idx has an unexpected definition. No changes were made.");
      }

      if (isCurrentState && (!roleColumn || !roleIndex)) {
        fail("Migration history is current but the role column or index is missing. Manual review is required; no changes were made.");
      }

      if (isLegacyState) {
        if (!roleColumn) {
          await tx`
            ALTER TABLE public."user"
            ADD COLUMN "role" text DEFAULT 'customer' NOT NULL
          `;
        }

        if (!roleIndex) {
          await tx`
            CREATE INDEX "user_role_idx"
            ON public."user" USING btree ("role")
          `;
        }

        const updated = await tx`
          UPDATE drizzle.__drizzle_migrations
          SET hash = ${authHash},
              created_at = ${authEntry.when}
          WHERE id = 2
            AND hash = ${legacyMigrationHash}
            AND created_at::text = ${legacyMigrationTimestamp}
          RETURNING id
        `;

        if (updated.length !== 1) {
          fail("Could not safely reconcile the legacy migration history row.");
        }
      }

      const [finalRole] = await tx`
        SELECT data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'user'
          AND column_name = 'role'
      `;

      const [finalIndex] = await tx`
        SELECT indexdef
        FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename = 'user'
          AND indexname = 'user_role_idx'
      `;

      const [finalHistory] = await tx`
        SELECT hash, created_at::text AS created_at
        FROM drizzle.__drizzle_migrations
        WHERE id = 2
      `;

      if (
        !finalRole ||
        finalRole.data_type !== "text" ||
        finalRole.is_nullable !== "NO" ||
        !String(finalRole.column_default).includes("'customer'") ||
        !finalIndex?.indexdef.toLowerCase().includes("using btree (role)") ||
        finalHistory?.hash !== authHash ||
        finalHistory.created_at !== String(authEntry.when)
      ) {
        fail("Post-reconciliation verification failed. The transaction will be rolled back.");
      }

      return {
        action: isLegacyState ? "reconciled-legacy-history" : "already-current",
        roleColumn: "verified",
        roleIndex: "verified",
        migrationHistory: "verified",
      };
    });

    console.log("AUTH_MIGRATION_RECONCILIATION=PASS");
    console.log(`DATABASE=${databaseHost}/${databaseName}`);
    console.log(`ACTION=${outcome.action}`);
    console.log("ROLE_COLUMN=verified");
    console.log("ROLE_INDEX=verified");
    console.log("MIGRATION_HISTORY=aligned");
    console.log("USER_ROWS=unchanged");
  } finally {
    await db.end();
  }

}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
