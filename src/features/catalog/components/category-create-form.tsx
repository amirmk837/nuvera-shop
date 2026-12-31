"use client";

import { useActionState } from "react";
import { AlertCircle, FolderPlus } from "lucide-react";

import { createCategoryAction } from "@/features/catalog/actions";
import { initialCatalogActionState } from "@/features/catalog/action-state";
import { CatalogSubmitButton } from "@/features/catalog/components/catalog-submit-button";

type CategoryOption = { id: string; name: string };

const inputClass =
  "h-11 min-w-0 w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/60 px-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/60 focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10";

export function CategoryCreateForm({ categories }: { categories: CategoryOption[] }) {
  const [state, formAction] = useActionState(createCategoryAction, initialCatalogActionState);

  return (
    <form action={formAction} className="grid gap-4">
      <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
        <FolderPlus size={18} className="text-[var(--primary)]" />
        <h2 className="text-sm font-black">افزودن دسته‌بندی</h2>
      </div>

      {state.status === "error" && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-6 text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {state.message}
        </p>
      )}

      <label className="grid gap-2 text-[13px] font-bold">
        نام دسته‌بندی
        <input name="name" required maxLength={100} placeholder="مثلاً مراقبت پوست" className={inputClass} />
      </label>
      <label className="grid gap-2 text-[13px] font-bold">
        شناسهٔ آدرس (slug)
        <input name="slug" required maxLength={160} dir="ltr" placeholder="skin-care" className={`${inputClass} text-left`} />
      </label>
      <label className="grid gap-2 text-[13px] font-bold">
        دسته‌بندی والد
        <select name="parentId" defaultValue="" className={inputClass}>
          <option value="">دسته‌بندی اصلی</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-[13px] font-bold">
        نشانی تصویر (اختیاری)
        <input name="imageUrl" maxLength={2048} dir="ltr" placeholder="/categories/skin.webp" className={`${inputClass} text-left text-xs`} />
      </label>
      <label className="grid gap-2 text-[13px] font-bold">
        توضیح کوتاه (اختیاری)
        <textarea name="description" rows={3} maxLength={500} className="min-h-20 resize-y rounded-xl border border-[var(--border)] bg-[var(--background)]/60 px-3.5 py-3 text-sm leading-6 outline-none focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10" />
      </label>
      <label className="grid gap-2 text-[13px] font-bold">
        ترتیب نمایش
        <input name="sortOrder" inputMode="numeric" defaultValue="0" className={inputClass} />
      </label>
      <div className="pt-1">
        <CatalogSubmitButton label="ثبت دسته‌بندی" />
      </div>
    </form>
  );
}
