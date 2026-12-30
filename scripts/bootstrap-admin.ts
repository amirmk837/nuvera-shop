import { config } from "dotenv";
import postgres from "postgres";

config({ path: ".env.local" });

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: npm run auth:bootstrap-admin -- verified-user@example.com");
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const sql = postgres(connectionString, {
    max: 1,
    prepare: false,
    connect_timeout: 10
  });

  try {
    const result = await sql.begin(async (transaction) => {
      await transaction`SELECT pg_advisory_xact_lock(hashtext('nuvera-bootstrap-initial-admin'))`;

      const administrators = await transaction`
        SELECT email
        FROM "user"
        WHERE role = 'admin'
        ORDER BY created_at ASC
        LIMIT 1
      `;

      if (administrators.length > 0) {
        const currentAdmin = String(administrators[0].email).toLowerCase();

        if (currentAdmin === email) {
          return { email, alreadyAdmin: true };
        }

        throw new Error("INITIAL_ADMIN_ALREADY_EXISTS");
      }

      const promoted = await transaction`
        UPDATE "user"
        SET role = 'admin', updated_at = NOW()
        WHERE lower(email) = ${email}
          AND email_verified = TRUE
        RETURNING email
      `;

      if (promoted.length === 0) {
        throw new Error("VERIFIED_USER_NOT_FOUND");
      }

      return {
        email: String(promoted[0].email),
        alreadyAdmin: false
      };
    });

    console.log(
      result.alreadyAdmin
        ? "The verified account is already the initial administrator."
        : "The initial administrator role was assigned successfully."
    );
  } finally {
    await sql.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
  console.error("Admin bootstrap failed:", message);
  process.exitCode = 1;
});
