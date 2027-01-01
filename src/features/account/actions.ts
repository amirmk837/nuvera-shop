"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq, ne, or } from "drizzle-orm";
import { z } from "zod";

import { customerAddress } from "@/lib/db/store-schema";
import { user } from "@/lib/db/auth-schema";
import { db } from "@/lib/db";
import { requireCustomer } from "@/features/account/access";
import { registrationDetailsSchema } from "@/features/auth/registration-validation";

import type { AccountActionState } from "@/features/account/action-state";

function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function optionalValue(value: FormDataEntryValue | null): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

const profileSchema = registrationDetailsSchema;

export async function updateCustomerProfile(
  _previousState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const customer = await requireCustomer();
  const parsed = profileSchema.safeParse({
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    contactPhone: String(formData.get("contactPhone") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "لطفاً نام، نام خانوادگی و شماره موبایل را بررسی کنید.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const [phoneOwner] = await db
    .select({ id: user.id })
    .from(user)
    .where(
      and(
        ne(user.id, customer.id),
        or(eq(user.contactPhone, data.contactPhone), eq(user.phoneNumber, data.contactPhone)),
      ),
    )
    .limit(1);

  if (phoneOwner) {
    return { status: "error", message: "این شماره موبایل برای حساب دیگری ثبت شده است." };
  }

  try {
    await db
      .update(user)
      .set({
        name: data.firstName + " " + data.lastName,
        firstName: data.firstName,
        lastName: data.lastName,
        contactPhone: data.contactPhone,
        updatedAt: new Date(),
      })
      .where(eq(user.id, customer.id));
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return {
        status: "error",
        message: "این شماره موبایل قبلاً برای حساب دیگری ثبت شده است.",
      };
    }
    console.error("[account] Profile update failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return { status: "error", message: "ذخیره اطلاعات انجام نشد. دوباره تلاش کنید." };
  }

  revalidatePath("/account");
  revalidatePath("/account/profile");
  return { status: "success", message: "اطلاعات حساب ذخیره شد." };
}

const addressSchema = z.object({
  recipientName: z.string().trim().min(2, "نام گیرنده را وارد کنید.").max(100),
  phoneNumber: z
    .string()
    .trim()
    .transform(toLatinDigits)
    .refine((value) => /^(09\d{9}|\+?989\d{9})$/.test(value), "شماره همراه معتبر وارد کنید."),
  province: z.string().trim().min(2, "استان را وارد کنید.").max(80),
  city: z.string().trim().min(2, "شهر را وارد کنید.").max(80),
  addressLine: z.string().trim().min(10, "نشانی را کامل‌تر وارد کنید.").max(500),
  postalCode: z
    .string()
    .trim()
    .transform(toLatinDigits)
    .refine((value) => /^\d{10}$/.test(value), "کد پستی باید ۱۰ رقم باشد."),
  buildingNumber: z.string().trim().max(30),
  unit: z.string().trim().max(30),
  deliveryNote: z.string().trim().max(400, "توضیحات بیش از حد طولانی است."),
});

function readAddressForm(formData: FormData) {
  return {
    id: optionalValue(formData.get("id")),
    recipientName: String(formData.get("recipientName") ?? ""),
    phoneNumber: String(formData.get("phoneNumber") ?? ""),
    province: String(formData.get("province") ?? ""),
    city: String(formData.get("city") ?? ""),
    addressLine: String(formData.get("addressLine") ?? ""),
    postalCode: String(formData.get("postalCode") ?? ""),
    buildingNumber: String(formData.get("buildingNumber") ?? "").trim(),
    unit: String(formData.get("unit") ?? "").trim(),
    deliveryNote: String(formData.get("deliveryNote") ?? "").trim(),
  };
}

export async function saveCustomerAddress(
  _previousState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const customer = await requireCustomer();
  const raw = readAddressForm(formData);
  const parsed = addressSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      status: "error",
      message: "اطلاعات نشانی را بررسی کنید.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    const saved = await db.transaction(async (tx) => {
      await tx.select({ id: user.id }).from(user).where(eq(user.id, customer.id)).for("update");

      const [activeAddress] = await tx
        .select({ id: customerAddress.id })
        .from(customerAddress)
        .where(and(eq(customerAddress.userId, customer.id), eq(customerAddress.isActive, true)))
        .limit(1);

      const isEditing = Boolean(raw.id);
      if (isEditing && activeAddress?.id !== raw.id) return false;
      if (!isEditing && activeAddress) return false;

      const values = {
        recipientName: data.recipientName,
        phoneNumber: data.phoneNumber,
        province: data.province,
        city: data.city,
        addressLine: data.addressLine,
        postalCode: data.postalCode,
        buildingNumber: data.buildingNumber || null,
        unit: data.unit || null,
        deliveryNote: data.deliveryNote || null,
        isDefault: true,
        isActive: true,
        updatedAt: new Date(),
      };

      if (raw.id) {
        await tx
          .update(customerAddress)
          .set(values)
          .where(
            and(
              eq(customerAddress.id, raw.id),
              eq(customerAddress.userId, customer.id),
              eq(customerAddress.isActive, true),
            ),
          );
      } else {
        await tx.insert(customerAddress).values({
          id: randomUUID(),
          userId: customer.id,
          ...values,
        });
      }

      return true;
    });

    if (!saved) {
      return {
        status: "error",
        message: "برای هر حساب فقط یک نشانی فعال وجود دارد. صفحه را تازه‌سازی کنید.",
      };
    }
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return {
        status: "error",
        message: "نشانی فعال دیگری برای این حساب ثبت شده است. صفحه را تازه‌سازی کنید.",
      };
    }
    console.error("[account] Address save failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return { status: "error", message: "ذخیره نشانی انجام نشد. دوباره تلاش کنید." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { status: "success", message: raw.id ? "نشانی پیش‌فرض به‌روزرسانی شد." : "نشانی پیش‌فرض ثبت شد." };
}

export async function deleteCustomerAddress(
  _previousState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const customer = await requireCustomer();
  const addressId = String(formData.get("id") ?? "").trim();

  if (!addressId || addressId.length > 100) {
    return { status: "error", message: "نشانی انتخاب‌شده معتبر نیست." };
  }

  const archived = await db.transaction(async (tx) => {
    await tx.select({ id: user.id }).from(user).where(eq(user.id, customer.id)).for("update");

    const [target] = await tx
      .select({ id: customerAddress.id })
      .from(customerAddress)
      .where(
        and(
          eq(customerAddress.id, addressId),
          eq(customerAddress.userId, customer.id),
          eq(customerAddress.isActive, true),
        ),
      )
      .limit(1);

    if (!target) return false;

    await tx
      .update(customerAddress)
      .set({ isActive: false, isDefault: false, updatedAt: new Date() })
      .where(eq(customerAddress.id, target.id));

    return true;
  });

  if (!archived) {
    return { status: "error", message: "نشانی فعال موردنظر پیدا نشد." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { status: "success", message: "نشانی از حساب شما حذف شد." };
}
