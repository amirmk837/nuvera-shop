export function isSameOriginMutation(
  request: Request,
  configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL,
): boolean {
  let expectedOrigin: string;

  try {
    expectedOrigin = configuredAppUrl
      ? new URL(configuredAppUrl).origin
      : new URL(request.url).origin;
  } catch {
    return false;
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  // Same-origin fetches can omit Origin. Fetch Metadata, CORS preflight
  // protection for JSON requests, and the session cookie SameSite policy
  // remain in force when no browser origin metadata is supplied.
  return true;
}
