"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { customerAddress } from "@/lib/db/store-schema";
import { user } from "@/lib/db/auth-schema";
import { db } from "@/lib/db";
import { requireCustomer } from "@/features/account/access";

export type AccountActionState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialAccountActionState: AccountActionState = {
  status: "idle",
  message: "",
};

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

const profileSchema = z.object({
  name: z.string().trim().min(2, "نام باید حداقل ۲ نویسه باشد.").max(100, "نام بیش از حد طولانی است."),
  phoneNumber: z
    .string()
    .trim()
    .transform(toLatinDigits)
    .refine(
      (value) => value === "" || /^(09\d{9}|\+?989\d{9})$/.test(value),
      "شماره همراه را با قالب 09xxxxxxxxx وارد کنید.",
    ),
});

export async function updateCustomerProfile(
  _previousState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const customer = await requireCustomer();
  const parsed = profileSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    phoneNumber: String(formData.get("phoneNumber") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "لطفاً اطلاعات مشخص‌شده را اصلاح کنید.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await db
      .update(user)
      .set({
        name: parsed.data.name,
        phoneNumber: parsed.data.phoneNumber || null,
        updatedAt: new Date(),
      })
      .where(eq(user.id, customer.id));
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return {
        status: "error",
        message: "این شماره همراه قبلاً برای حساب دیگری ثبت شده است.",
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
  isDefault: z.boolean(),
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
    isDefault: formData.get("isDefault") === "on",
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

      const currentAddresses = await tx
        .select({ id: customerAddress.id })
        .from(customerAddress)
        .where(eq(customerAddress.userId, customer.id));

      const isEditing = Boolean(raw.id);
      if (isEditing && !currentAddresses.some((item) => item.id === raw.id)) {
        return false;
      }

      const makeDefault = data.isDefault || (!isEditing && currentAddresses.length === 0);
      if (makeDefault) {
        await tx
          .update(customerAddress)
          .set({ isDefault: false, updatedAt: new Date() })
          .where(eq(customerAddress.userId, customer.id));
      }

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
        isDefault: makeDefault,
        updatedAt: new Date(),
      };

      if (raw.id) {
        await tx
          .update(customerAddress)
          .set(values)
          .where(and(eq(customerAddress.id, raw.id), eq(customerAddress.userId, customer.id)));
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
      return { status: "error", message: "نشانی موردنظر پیدا نشد. صفحه را تازه‌سازی کنید." };
    }
  } catch (error) {
    console.error("[account] Address save failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return { status: "error", message: "ذخیره نشانی انجام نشد. دوباره تلاش کنید." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { status: "success", message: raw.id ? "نشانی ویرایش شد." : "نشانی جدید ثبت شد." };
}

export async function setDefaultCustomerAddress(
  _previousState: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const customer = await requireCustomer();
  const addressId = String(formData.get("id") ?? "").trim();

  if (!addressId || addressId.length > 100) {
    return { status: "error", message: "نشانی انتخاب‌شده معتبر نیست." };
  }

  const changed = await db.transaction(async (tx) => {
    await tx.select({ id: user.id }).from(user).where(eq(user.id, customer.id)).for("update");

    const target = await tx
      .select({ id: customerAddress.id })
      .from(customerAddress)
      .where(and(eq(customerAddress.id, addressId), eq(customerAddress.userId, customer.id)))
      .limit(1);

    if (target.length === 0) return false;

    await tx
      .update(customerAddress)
      .set({ isDefault: false, updatedAt: new Date() })
      .where(eq(customerAddress.userId, customer.id));

    await tx
      .update(customerAddress)
      .set({ isDefault: true, updatedAt: new Date() })
      .where(and(eq(customerAddress.id, addressId), eq(customerAddress.userId, customer.id)));

    return true;
  });

  if (!changed) {
    return { status: "error", message: "نشانی انتخاب‌شده پیدا نشد." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { status: "success", message: "نشانی پیش‌فرض تغییر کرد." };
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

  const deleted = await db.transaction(async (tx) => {
    await tx.select({ id: user.id }).from(user).where(eq(user.id, customer.id)).for("update");

    const [target] = await tx
      .select({ id: customerAddress.id, isDefault: customerAddress.isDefault })
      .from(customerAddress)
      .where(and(eq(customerAddress.id, addressId), eq(customerAddress.userId, customer.id)))
      .limit(1);

    if (!target) return false;

    await tx
      .delete(customerAddress)
      .where(and(eq(customerAddress.id, addressId), eq(customerAddress.userId, customer.id)));

    if (target.isDefault) {
      const [nextAddress] = await tx
        .select({ id: customerAddress.id })
        .from(customerAddress)
        .where(eq(customerAddress.userId, customer.id))
        .orderBy(asc(customerAddress.createdAt))
        .limit(1);

      if (nextAddress) {
        await tx
          .update(customerAddress)
          .set({ isDefault: true, updatedAt: new Date() })
          .where(eq(customerAddress.id, nextAddress.id));
      }
    }

    return true;
  });

  if (!deleted) {
    return { status: "error", message: "نشانی انتخاب‌شده پیدا نشد." };
  }

  revalidatePath("/account");
  revalidatePath("/account/addresses");
  return { status: "success", message: "نشانی حذف شد." };
}
