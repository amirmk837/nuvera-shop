import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { phoneNumber, username } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { eq, or } from "drizzle-orm";
import { createHash } from "node:crypto";

import { sendAuthEmail } from "@/lib/email";
import { db } from "@/lib/db";
import * as authSchema from "@/lib/db/auth-schema";
import { registrationDetailsSchema } from "@/features/auth/registration-validation";

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const trustedOrigins = Array.from(
  new Set([
    baseURL,
    ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS || "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  ]),
);

const googleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: authSchema,
  }),

  baseURL,
  trustedOrigins,

  emailAndPassword: {
    enabled: true,
    disableSignUp: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: false,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      void sendAuthEmail({
        to: user.email,
        subject: "بازیابی رمز عبور نوورا",
        heading: "درخواست بازیابی رمز عبور",
        message:
          "برای انتخاب رمز عبور جدید، از دکمه زیر استفاده کنید. این پیوند پس از مدت محدودی منقضی می‌شود.",
        actionLabel: "تغییر رمز عبور",
        url,
      }).catch((error: unknown) => {
        console.error("[auth-email] Password reset email could not be sent.", {
          reason: error instanceof Error ? error.message : "UNKNOWN",
        });
      });
    },
  },

  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      try {
        await sendAuthEmail({
          to: user.email,
          subject: "تأیید آدرس ایمیل نوورا",
          heading: "ایمیل خود را تأیید کنید",
          message:
            "تأیید آدرس ایمیل اختیاری است. برای تأیید مالکیت ایمیل خود، پیوند زیر را باز کنید.",
          actionLabel: "تأیید ایمیل",
          url,
        });
      } catch (error) {
        console.error(
          "[auth-email] Optional verification email could not be sent.",
          {
            reason: error instanceof Error ? error.message : "UNKNOWN",
          },
        );
      }
    },
    sendOnSignUp: true,
    sendOnSignIn: false,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60,
  },

  socialProviders: googleConfigured
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          requireEmailVerification: true,
        },
      }
    : {},

  account: {
    accountLinking: {
      enabled: true,
      disableImplicitLinking: true,
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const parsed = registrationDetailsSchema.safeParse({
        firstName: ctx.body?.firstName,
        lastName: ctx.body?.lastName,
        contactPhone: ctx.body?.contactPhone,
      });

      if (!parsed.success) {
        throw new APIError("BAD_REQUEST", {
          message:
            "نام، نام خانوادگی و شماره موبایل معتبر برای ثبت‌نام الزامی است.",
        });
      }

      const [phoneOwner] = await db
        .select({ id: authSchema.user.id })
        .from(authSchema.user)
        .where(
          or(
            eq(authSchema.user.contactPhone, parsed.data.contactPhone),
            eq(authSchema.user.phoneNumber, parsed.data.contactPhone),
          ),
        )
        .limit(1);

      if (phoneOwner) {
        throw new APIError("BAD_REQUEST", {
          message: "این شماره موبایل برای حساب دیگری ثبت شده است.",
        });
      }

      return {
        context: {
          ...ctx,
          body: {
            ...ctx.body,
            name: parsed.data.firstName + " " + parsed.data.lastName,
            ...parsed.data,
          },
        },
      };
    }),
  },

  user: {
    additionalFields: {
      firstName: { type: "string", required: false, input: true },
      lastName: { type: "string", required: false, input: true },
      contactPhone: { type: "string", required: false, input: true },
      adminRoleId: { type: "string", required: false, input: false },
      role: {
        type: ["customer", "support", "manager", "admin"],
        required: false,
        defaultValue: "customer",
        input: false,
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
    freshAge: 60 * 60 * 24,
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
      "/request-password-reset": { window: 60, max: 3 },
      "/send-verification-email": { window: 60, max: 3 },
    },
  },

  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },

  plugins: [
    username({
      immutableUsername: true,
      displayUsername: false,
      minUsernameLength: 8,
      maxUsernameLength: 15,
      usernameValidator: (value) => /^\d{8,15}$/.test(value),
    }),
    phoneNumber({
      sendOTP: () => {
        throw new Error("SMS provider is not configured yet.");
      },
      signUpOnVerification: {
        getTempEmail: (phoneNumber) => {
          const hash = createHash("sha256").update(phoneNumber).digest("hex");
          return hash + "@phone.nuvera.invalid";
        },
        getTempName: () => "کاربر Nuvera",
      },
    }),
  ],
});
