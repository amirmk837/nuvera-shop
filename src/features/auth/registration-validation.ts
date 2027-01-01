import { z } from "zod";

export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export function normalizeIranianMobile(value: string): string | null {
  const compact = toLatinDigits(value).trim().replace(/[\s()-]/g, "");

  if (/^09\d{9}$/.test(compact)) {
    return "+98" + compact.slice(1);
  }

  if (/^989\d{9}$/.test(compact)) {
    return "+" + compact;
  }

  if (/^\+989\d{9}$/.test(compact)) {
    return compact;
  }

  return null;
}

export const registrationDetailsSchema = z.object({
  firstName: z.string().trim().min(2, "نام باید حداقل ۲ نویسه باشد.").max(80),
  lastName: z.string().trim().min(2, "نام خانوادگی باید حداقل ۲ نویسه باشد.").max(80),
  contactPhone: z
    .string()
    .trim()
    .refine((value) => normalizeIranianMobile(value) !== null, "شماره موبایل معتبر وارد کنید.")
    .transform((value) => normalizeIranianMobile(value)!),
});

export type RegistrationDetails = z.infer<typeof registrationDetailsSchema>;
