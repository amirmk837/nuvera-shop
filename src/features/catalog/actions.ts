"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { requirePermission } from "@/lib/authorization";
import { appendAdminAuditLog } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { adminAuditLog } from "@/lib/db/auth-schema";
import { category, product } from "@/lib/db/store-schema";
import type { CatalogActionState } from "@/features/catalog/action-state";
import { categoryFormSchema, productFormSchema } from "@/features/catalog/validation";

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function firstValidationMessage(error: { issues: Array<{ message: string }> }): string {
  return error.issues[0]?.message ?? "اطلاعات واردشده معتبر نیست.";
}

function productAuditSnapshot(value: {
  id: string;
  title: string;
  slug: string;
  sku: string;
  status: string;
  categoryId: string | null;
  priceToman: bigint;
  discountedPriceToman: bigint | null;
  stockQuantity: number;
}) {
  return {
    id: value.id,
    title: value.title,
    slug: value.slug,
    sku: value.sku,
    status: value.status,
    categoryId: value.categoryId,
    priceToman: value.priceToman.toString(),
    discountedPriceToman: value.discountedPriceToman?.toString() ?? null,
    stockQuantity: value.stockQuantity,
  };
}

export async function saveProductAction(
  _previousState: CatalogActionState,
  formData: FormData,
): Promise<CatalogActionState> {
  const id = formString(formData, "id").trim();
  const actor = await requirePermission(id ? "products.update" : "products.create");

  const parsed = productFormSchema.safeParse({
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    sku: formString(formData, "sku"),
    brand: formString(formData, "brand"),
    categoryId: formString(formData, "categoryId"),
    shortDescription: formString(formData, "shortDescription"),
    description: formString(formData, "description"),
    priceToman: formString(formData, "priceToman"),
    discountedPriceToman: formString(formData, "discountedPriceToman"),
    stockQuantity: formString(formData, "stockQuantity"),
    images: formString(formData, "images"),
    status: formString(formData, "status"),
    isFeatured: formData.get("isFeatured") === "on",
  });

  if (!parsed.success) {
    return { status: "error", message: firstValidationMessage(parsed.error) };
  }

  const data = parsed.data;

  if (data.categoryId) {
    const [selectedCategory] = await db
      .select({ id: category.id, isActive: category.isActive })
      .from(category)
      .where(eq(category.id, data.categoryId))
      .limit(1);

    if (!selectedCategory) {
      return { status: "error", message: "دسته‌بندی انتخاب‌شده وجود ندارد." };
    }

    if (data.status === "PUBLISHED" && !selectedCategory.isActive) {
      return { status: "error", message: "برای انتشار محصول، دسته‌بندی فعال انتخاب کنید." };
    }
  }

  if (id && id.length > 100) {
    return { status: "error", message: "شناسهٔ محصول معتبر نیست." };
  }

  try {
    const result = await db.transaction(async (tx) => {
      if (id) {
        const [existing] = await tx
          .select()
          .from(product)
          .where(eq(product.id, id))
          .limit(1);

        if (!existing) return "missing" as const;

        await tx
          .update(product)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(product.id, id));

        await appendAdminAuditLog(
          (values) => tx.insert(adminAuditLog).values(values),
          {
            actorUserId: actor.id,
            action: "catalog.product.updated",
            resourceType: "product",
            resourceId: id,
            beforeData: productAuditSnapshot(existing),
            afterData: productAuditSnapshot({ id, ...data }),
          },
        );

        return "updated" as const;
      }

      const createdId = randomUUID();
      await tx.insert(product).values({ id: createdId, ...data });
      await appendAdminAuditLog(
        (values) => tx.insert(adminAuditLog).values(values),
        {
          actorUserId: actor.id,
          action: "catalog.product.created",
          resourceType: "product",
          resourceId: createdId,
          afterData: productAuditSnapshot({ id: createdId, ...data }),
        },
      );

      return "created" as const;
    });

    if (result === "missing") {
      return { status: "error", message: "محصول موردنظر پیدا نشد." };
    }
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return {
        status: "error",
        message: "کد محصول یا شناسهٔ آدرس تکراری است؛ مقدار دیگری وارد کنید.",
      };
    }
    console.error("[catalog] Product save failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return { status: "error", message: "ذخیرهٔ محصول انجام نشد. دوباره تلاش کنید." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");
  redirect(id ? "/admin/products?updated=1" : "/admin/products?created=1");
}

export async function createCategoryAction(
  _previousState: CatalogActionState,
  formData: FormData,
): Promise<CatalogActionState> {
  const actor = await requirePermission("categories.manage");

  const parsed = categoryFormSchema.safeParse({
    name: formString(formData, "name"),
    slug: formString(formData, "slug"),
    description: formString(formData, "description"),
    imageUrl: formString(formData, "imageUrl"),
    parentId: formString(formData, "parentId"),
    sortOrder: formString(formData, "sortOrder") || "0",
  });

  if (!parsed.success) {
    return { status: "error", message: firstValidationMessage(parsed.error) };
  }

  const data = parsed.data;

  if (data.parentId) {
    const [parent] = await db
      .select({ id: category.id, isActive: category.isActive })
      .from(category)
      .where(eq(category.id, data.parentId))
      .limit(1);

    if (!parent) {
      return { status: "error", message: "دسته‌بندی والد انتخاب‌شده پیدا نشد." };
    }
    if (!parent.isActive) {
      return { status: "error", message: "فقط می‌توانید از دسته‌بندی والد فعال استفاده کنید." };
    }
  }

  const createdId = randomUUID();
  try {
    await db.transaction(async (tx) => {
      await tx.insert(category).values({
        id: createdId,
        ...data,
        isActive: true,
      });

      await appendAdminAuditLog(
        (values) => tx.insert(adminAuditLog).values(values),
        {
          actorUserId: actor.id,
          action: "catalog.category.created",
          resourceType: "category",
          resourceId: createdId,
          afterData: {
            id: createdId,
            name: data.name,
            slug: data.slug,
            parentId: data.parentId,
            sortOrder: data.sortOrder,
            isActive: true,
          },
        },
      );
    });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return { status: "error", message: "این شناسهٔ آدرس قبلاً ثبت شده است." };
    }
    console.error("[catalog] Category create failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    return { status: "error", message: "ثبت دسته‌بندی انجام نشد. دوباره تلاش کنید." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/categories?created=1");
}
