import "server-only";

export type ZarinpalEnvironment = "SANDBOX" | "PRODUCTION";

type ZarinpalApiData = {
  code?: number;
  message?: string;
  authority?: string;
  ref_id?: number | string;
};

type ZarinpalApiResponse = {
  data?: ZarinpalApiData;
  errors?: Array<{ code?: number; message?: string }> | { code?: number; message?: string };
};

export type ZarinpalConfig = {
  environment: ZarinpalEnvironment;
  merchantId: string;
  requestUrl: string;
  verifyUrl: string;
  paymentUrl: string;
  callbackUrl: string;
};

export type ZarinpalRequestResult =
  | { ok: true; authority: string; code: number; message: string | null }
  | { ok: false; code: number | null; message: string };

export type ZarinpalVerifyResult =
  | { ok: true; referenceId: string; code: 100; message: string | null }
  | { ok: false; code: number | null; message: string };

function parseEnvironment(value: string | undefined): ZarinpalEnvironment {
  if (value === "sandbox") return "SANDBOX";
  if (value === "production") return "PRODUCTION";
  throw new Error("ZARINPAL_MODE must be sandbox or production.");
}

export function getZarinpalConfig(
  expectedEnvironment?: ZarinpalEnvironment,
): ZarinpalConfig {
  const environment = parseEnvironment(process.env.ZARINPAL_MODE);
  if (expectedEnvironment && environment !== expectedEnvironment) {
    throw new Error("ZARINPAL_ENVIRONMENT_MISMATCH");
  }

  const merchantId = (
    environment === "SANDBOX"
      ? process.env.ZARINPAL_SANDBOX_MERCHANT_ID
      : process.env.ZARINPAL_MERCHANT_ID
  )?.trim();
  if (!merchantId) throw new Error("ZARINPAL_MERCHANT_ID is not configured.");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!appUrl) throw new Error("NEXT_PUBLIC_APP_URL is not configured.");

  let origin: URL;
  try {
    origin = new URL(appUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_APP_URL must be an absolute URL.");
  }

  if (
    environment === "PRODUCTION" &&
    (origin.protocol !== "https:" || origin.hostname === "localhost")
  ) {
    throw new Error("Production Zarinpal callback must use the registered HTTPS domain.");
  }

  const apiBase =
    environment === "SANDBOX"
      ? "https://sandbox.zarinpal.com"
      : "https://api.zarinpal.com";
  const paymentBase =
    environment === "SANDBOX"
      ? "https://sandbox.zarinpal.com/pg/StartPay/"
      : "https://www.zarinpal.com/pg/StartPay/";

  return {
    environment,
    merchantId,
    requestUrl: apiBase + "/pg/v4/payment/request.json",
    verifyUrl: apiBase + "/pg/v4/payment/verify.json",
    paymentUrl: paymentBase,
    callbackUrl: new URL("/api/payments/zarinpal/callback", origin).toString(),
  };
}

function toSafeAmount(amountRial: bigint) {
  if (amountRial <= BigInt(0) || amountRial > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("ZARINPAL_AMOUNT_OUT_OF_RANGE");
  }
  return Number(amountRial);
}

async function readResponse(response: Response): Promise<ZarinpalApiResponse> {
  if (!response.ok) throw new Error("ZARINPAL_HTTP_" + response.status);
  const value: unknown = await response.json();
  if (!value || typeof value !== "object") {
    throw new Error("ZARINPAL_INVALID_RESPONSE");
  }
  return value as ZarinpalApiResponse;
}

function errorDetails(result: ZarinpalApiResponse) {
  const firstError = Array.isArray(result.errors)
    ? result.errors[0]
    : result.errors;
  return {
    code:
      typeof result.data?.code === "number"
        ? result.data.code
        : typeof firstError?.code === "number"
          ? firstError.code
          : null,
    message:
      result.data?.message ??
      firstError?.message ??
      "Zarinpal returned an unrecognized response.",
  };
}

export async function requestZarinpalPayment(input: {
  amountRial: bigint;
  callbackUrl?: string;
  description: string;
  email?: string;
  mobile?: string;
}): Promise<ZarinpalRequestResult> {
  const config = getZarinpalConfig();
  const amount = toSafeAmount(input.amountRial);

  try {
    const response = await fetch(config.requestUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "Nuvera-Shop/1.0",
      },
      body: JSON.stringify({
        merchant_id: config.merchantId,
        amount,
        callback_url: input.callbackUrl ?? config.callbackUrl,
        description: input.description.slice(0, 255),
        metadata: {
          ...(input.email ? { email: input.email } : {}),
          ...(input.mobile ? { mobile: input.mobile } : {}),
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    const result = await readResponse(response);
    const authority = result.data?.authority?.trim();
    if (result.data?.code !== 100 || !authority) {
      const details = errorDetails(result);
      return { ok: false, code: details.code, message: details.message };
    }
    return {
      ok: true,
      authority,
      code: 100,
      message: result.data.message ?? null,
    };
  } catch (error) {
    return {
      ok: false,
      code: null,
      message: error instanceof Error ? error.message : "ZARINPAL_REQUEST_FAILED",
    };
  }
}

export async function verifyZarinpalPayment(input: {
  environment: ZarinpalEnvironment;
  amountRial: bigint;
  authority: string;
}): Promise<ZarinpalVerifyResult> {
  const config = getZarinpalConfig(input.environment);
  const amount = toSafeAmount(input.amountRial);

  try {
    const response = await fetch(config.verifyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "Nuvera-Shop/1.0",
      },
      body: JSON.stringify({
        merchant_id: config.merchantId,
        amount,
        authority: input.authority,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    const result = await readResponse(response);
    if (result.data?.code !== 100) {
      const details = errorDetails(result);
      return { ok: false, code: details.code, message: details.message };
    }

    const referenceId = result.data.ref_id;
    if (referenceId === undefined || referenceId === null || String(referenceId).length === 0) {
      return { ok: false, code: 100, message: "Verification response omitted ref_id." };
    }

    return {
      ok: true,
      referenceId: String(referenceId),
      code: 100,
      message: result.data.message ?? null,
    };
  } catch (error) {
    return {
      ok: false,
      code: null,
      message: error instanceof Error ? error.message : "ZARINPAL_VERIFY_FAILED",
    };
  }
}

export function getZarinpalPaymentUrl(
  environment: ZarinpalEnvironment,
  authority: string,
) {
  if (!/^[A-Za-z0-9_-]{6,128}$/.test(authority)) {
    throw new Error("ZARINPAL_AUTHORITY_INVALID");
  }
  const config = getZarinpalConfig(environment);
  return config.paymentUrl + encodeURIComponent(authority);
}
