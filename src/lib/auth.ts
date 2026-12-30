import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { phoneNumber, username } from "better-auth/plugins";
import { createHash } from "node:crypto";

import { db } from "@/lib/db";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  baseURL: process.env.BETTER_AUTH_URL,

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
          return `${hash}@phone.nuvera.invalid`;
        },

        getTempName: () => "کاربر Nuvera",
      },
    }),
  ],
});
