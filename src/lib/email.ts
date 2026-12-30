type AuthEmailInput = {
  to: string;
  subject: string;
  heading: string;
  message: string;
  actionLabel: string;
  url: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendAuthEmail(input: AuthEmailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    const localEmailLoggingEnabled =
      process.env.NODE_ENV === "development" &&
      process.env.AUTH_DEV_EMAIL_LOG === "true" &&
      !apiKey &&
      !from;

    if (localEmailLoggingEnabled) {
      console.info("[auth-email][development-only] Email delivery is disabled; use this local link for testing.");
      console.info(
        `[auth-email][development-only] Recipient: ${input.to} | ${input.actionLabel}: ${input.url}`
      );
      return;
    }

    throw new Error("EMAIL_PROVIDER_NOT_CONFIGURED");
  }

  const html = [
    '<!doctype html><html lang="fa" dir="rtl"><body style="margin:0;padding:32px;background:#fffaf9;font-family:Arial,sans-serif;color:#35252c">',
    '<main style="max-width:560px;margin:0 auto;padding:32px;border:1px solid #f0dce3;border-radius:20px;background:#ffffff">',
    '<div style="font-size:13px;font-weight:700;letter-spacing:3px;color:#c66f87">NUVERA</div>',
    '<h1 style="margin:24px 0 12px;font-size:22px;line-height:1.6">',
    escapeHtml(input.heading),
    '</h1><p style="font-size:15px;line-height:2;color:#705e66">',
    escapeHtml(input.message),
    '</p><p style="margin:28px 0"><a href="',
    escapeHtml(input.url),
    '" style="display:inline-block;padding:13px 22px;border-radius:12px;background:#c66f87;color:#ffffff;text-decoration:none;font-weight:700">',
    escapeHtml(input.actionLabel),
    '</a></p><p style="font-size:12px;line-height:2;color:#8b7b82">اگر این درخواست از طرف شما نبوده است، این ایمیل را نادیده بگیرید.</p>',
    '</main></body></html>'
  ].join("");

  const text = [
    input.heading,
    "",
    input.message,
    "",
    input.actionLabel + ": " + input.url,
    "",
    "اگر این درخواست از طرف شما نبوده است، این ایمیل را نادیده بگیرید."
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html,
      text
    })
  });

  if (!response.ok) {
    console.error("[auth-email] Provider rejected a transactional email.", {
      status: response.status
    });
    throw new Error("EMAIL_DELIVERY_FAILED");
  }
}
