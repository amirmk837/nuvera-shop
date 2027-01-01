"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requirePermission } from "@/lib/authorization";
import { appendAdminAuditLog } from "@/lib/admin-audit";
import { adminAuditLog } from "@/lib/db/auth-schema";
import { db } from "@/lib/db";
import { shippingConfig } from "@/lib/db/store-schema";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function parseToman(value: string): bigint | null {
  const normalized = value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replaceAll(",", "")
    .replaceAll("٬", "");
  if (!/^\d{1,15}$/.test(normalized)) return null;
  const amount = BigInt(normalized);
  return amount <= 1_000_000_000_000_000n ? amount : null;
}

export async function updateShippingConfigAction(formData: FormData): Promise<void> {
  const actor = await requirePermission("shipping.manage");
  const feeRaw = readString(formData, "feeToman");
  const thresholdRaw = readString(formData, "freeShippingThresholdToman");
  const feeToman = parseToman(feeRaw);
  const freeShippingThresholdToman = thresholdRaw ? parseToman(thresholdRaw) : null;
  const isEnabled = formData.get("isEnabled") === "on";

  if (
    feeToman === null ||
    (thresholdRaw && freeShippingThresholdToman === null) ||
    (isEnabled && feeToman < 0n)
  ) {
    redirect("/admin/shipping?error=validation");
  }

  try {
    await db.transaction(async (tx) => {
      const [previous] = await tx
        .select()
        .from(shippingConfig)
        .where(eq(shippingConfig.id, "default"))
        .limit(1);

      const values = {
        isEnabled,
        feeToman,
        freeShippingThresholdToman,
        updatedBy: actor.id,
        updatedAt: new Date(),
      };

      await tx
        .insert(shippingConfig)
        .values({ id: "default", ...values })
        .onConflictDoUpdate({
          target: shippingConfig.id,
          set: values,
        });

      await appendAdminAuditLog(
        (auditValues) => tx.insert(adminAuditLog).values(auditValues),
        {
          actorUserId: actor.id,
          action: "admin.shipping.config_updated",
          resourceType: "shipping_config",
          resourceId: "default",
          beforeData: previous
            ? {
                isEnabled: previous.isEnabled,
                feeToman: previous.feeToman.toString(),
                freeShippingThresholdToman:
                  previous.freeShippingThresholdToman?.toString() ?? null,
              }
            : null,
          afterData: {
            isEnabled,
            feeToman: feeToman.toString(),
            freeShippingThresholdToman:
              freeShippingThresholdToman?.toString() ?? null,
          },
        },
      );
    });
  } catch (error) {
    console.error("[shipping] Config update failed.", {
      reason: error instanceof Error ? error.message : "UNKNOWN",
    });
    redirect("/admin/shipping?error=save");
  }

  revalidatePath("/admin/shipping");
  revalidatePath("/checkout");
  redirect("/admin/shipping?updated=1");
}
