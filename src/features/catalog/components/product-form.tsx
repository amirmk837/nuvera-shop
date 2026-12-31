"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, ImagePlus, Package, ShieldCheck } from "lucide-react";

import { initialCatalogActionState } from "@/features/catalog/action-state";
import { saveProductAction } from "@/features/catalog/actions";
import { CatalogSubmitButton } from "@/features/catalog/components/catalog-submit-button";

type CategoryOption = { id: string; name: string };

export type ProductFormValues = {
  id?: string;
  title: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: string | null;
  shortDescription: string | null;
  description: string | null;
  priceToman: string;
  discountedPriceToman: string;
  stockQuantity: string;
  images: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
};

const inputClass =
  "h-12 min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/60 px-3.5 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/60 hover:border-[var(--primary)]/40 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10";

const labelClass = "grid min-w-0 gap-2 text-[13px] font-bold text-[var(--foreground)]";
const hintClass = "text-[11px] font-normal leading-5 text-[var(--muted)]";

export function ProductForm({
  categories,
  initialValues,
}: {
  categories: CategoryOption[];
  initialValues?: ProductFormValues;
}) {
  const [state, formAction] = useActionState(saveProductAction, initialCatalogActionState);
  const isEditing = Boolean(initialValues?.id);

  return (
    <form action={formAction} className="grid min-w-0 gap-5">
      {initialValues?.id && <input type="hidden" name="id" value={initialValues.id} />}

      {state.status === "error" && (
        <p role="alert" className="flex min-w-0 items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span className="min-w-0 text-pretty">{state.message}</span>
        </p>
      )}

      <section className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <Package size={18} className="text-[var(--primary)]" />
          <h2 className="text-sm font-black">اطلاعات اصلی محصول</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className={labelClass}>
            عنوان محصول <span className={hintClass}>نام قابل مشاهده در فروشگاه</span>
            <input name="title" required maxLength={180} defaultValue={initialValues?.title} placeholder="مثلاً سرم آبرسان هیالورونیک" className={inputClass} />
          </label>
          <label className={labelClass}>
            برند
            <input name="brand" required maxLength={100} defaultValue={initialValues?.brand} placeholder="نام برند" className={inputClass} />
          </label>
          <label className={labelClass}>
            شناسهٔ آدرس (slug) <span className={hintClass}>برای مسیر صفحهٔ محصول؛ فارسی یا انگلیسی</span>
            <input name="slug" required maxLength={160} defaultValue={initialValues?.slug} placeholder="hydrating-serum" dir="ltr" className={`${inputClass} text-left`} />
          </label>
          <label className={labelClass}>
            کد محصول (SKU) <span className={hintClass}>باید برای هر محصول یکتا باشد</span>
            <input name="sku" required maxLength={64} defaultValue={initialValues?.sku} placeholder="NV-SERUM-001" dir="ltr" className={`${inputClass} text-left uppercase`} />
          </label>
          <label className={labelClass}>
            دسته‌بندی
            <select name="categoryId" defaultValue={initialValues?.categoryId ?? ""} className={inputClass}>
              <option value="">بدون دسته‌بندی</option>
              {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className={labelClass}>
            وضعیت انتشار
            <select name="status" defaultValue={initialValues?.status ?? "DRAFT"} className={inputClass}>
              <option value="DRAFT">پیش‌نویس</option>
              <option value="PUBLISHED">منتشرشده</option>
              <option value="ARCHIVED">بایگانی‌شده</option>
            </select>
          </label>
        </div>

        <label className={labelClass}>
          توضیح کوتاه
          <input name="shortDescription" maxLength={300} defaultValue={initialValues?.shortDescription ?? ""} placeholder="یک معرفی کوتاه و کاربردی از محصول" className={inputClass} />
        </label>
        <label className={labelClass}>
          توضیحات کامل
          <textarea name="description" rows={5} maxLength={12000} defaultValue={initialValues?.description ?? ""} placeholder="ویژگی‌ها، روش مصرف و نکات مهم محصول..." className="min-h-32 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)]/60 px-3.5 py-3 text-sm leading-7 outline-none transition placeholder:text-[var(--muted)]/60 hover:border-[var(--primary)]/40 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--primary)]/10" />
        </label>
      </section>

      <section className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <ShieldCheck size={18} className="text-[var(--primary)]" />
          <h2 className="text-sm font-black">قیمت و موجودی</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className={labelClass}>
            قیمت اصلی (تومان)
            <input name="priceToman" inputMode="numeric" required defaultValue={initialValues?.priceToman} placeholder="۲۵۰۰۰۰" className={inputClass} />
          </label>
          <label className={labelClass}>
            قیمت با تخفیف (تومان)
            <input name="discountedPriceToman" inputMode="numeric" defaultValue={initialValues?.discountedPriceToman} placeholder="اختیاری" className={inputClass} />
          </label>
          <label className={labelClass}>
            موجودی انبار
            <input name="stockQuantity" inputMode="numeric" required defaultValue={initialValues?.stockQuantity ?? "0"} className={inputClass} />
          </label>
        </div>
        <label className="flex min-w-0 items-start gap-3 rounded-xl bg-[var(--surface-soft)] px-3.5 py-3 text-sm">
          <input type="checkbox" name="isFeatured" defaultChecked={initialValues?.isFeatured ?? false} className="mt-1 size-4 shrink-0 accent-[var(--primary)]" />
          <span className="min-w-0">
            <span className="block font-bold">محصول ویژه</span>
            <span className="mt-1 block text-xs leading-6 text-[var(--muted)]">این گزینه فقط نشان‌گذاری می‌کند؛ نمایش در ویترین عمومی در مرحلهٔ اتصال فروشگاه فعال می‌شود.</span>
          </span>
        </label>
      </section>

      <section className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <ImagePlus size={18} className="text-[var(--primary)]" />
          <h2 className="text-sm font-black">تصاویر محصول</h2>
        </div>
        <label className={labelClass}>
          نشانی تصویرها
          <span className={hintClass}>هر نشانی را در یک خط وارد کنید؛ حداکثر ۸ تصویر. فقط مسیر محلی مثل /products/item.webp یا پیوند HTTPS پذیرفته می‌شود.</span>
          <textarea name="images" rows={4} defaultValue={initialValues?.images} dir="ltr" placeholder={"/products/item-main.webp\nhttps://cdn.example.com/item-side.webp"} className="min-h-28 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)]/60 px-3.5 py-3 text-left text-xs leading-6 outline-none transition placeholder:text-[var(--muted)]/60 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
        </label>
        <p className="text-xs leading-6 text-[var(--muted)]">بارگذاری مستقیم فایل و مدیریت فضای رسانه‌ای در مرحلهٔ بعد اضافه می‌شود. برای انتشار محصول حداقل یک تصویر لازم است.</p>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link href="/admin/products" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--border)] px-5 text-sm font-bold text-[var(--muted)] transition hover:bg-[var(--surface)]">انصراف</Link>
        <CatalogSubmitButton label={isEditing ? "ذخیرهٔ تغییرات" : "ثبت محصول"} />
      </div>
    </form>
  );
}
