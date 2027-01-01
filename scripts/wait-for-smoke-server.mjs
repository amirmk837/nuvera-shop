const baseUrl = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";
const deadline = Date.now() + 60_000;
let lastFailure = "No response received";

while (Date.now() < deadline) {
  try {
    const response = await fetch(new URL("/login", baseUrl), {
      redirect: "manual",
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 200) {
      await response.body?.cancel();
      process.exit(0);
    }
    lastFailure = "HTTP " + response.status;
  } catch (error) {
    lastFailure = error instanceof Error ? error.message : String(error);
  }

  await new Promise((resolve) => setTimeout(resolve, 500));
}

throw new Error("Next.js production server did not become ready: " + lastFailure);
