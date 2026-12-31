import { z } from "zod";

export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export function isSafeImageUrl(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

const slugSchema = z
  .string()
  .trim()
  .min(2, "شناسهٔ آدرس باید حداقل ۲ نویسه باشد.")
  .max(160, "شناسهٔ آدرس بیش از حد طولانی است.")
  .regex(/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u, "برای شناسهٔ آدرس فقط حروف، عدد و خط تیره استفاده کنید.");

const optionalUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => value === "" || isSafeImageUrl(value), "نشانی تصویر باید یک مسیر محلی یا پیوند HTTPS معتبر باشد.")
  .transform((value) => value || null);

const priceSchema = z
  .string()
  .trim()
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^[1-9]\d{0,14}$/, "قیمت باید عدد صحیح مثبت و به تومان باشد."))
  .transform((value) => BigInt(value));

const optionalPriceSchema = z
  .string()
  .trim()
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^(?:|[1-9]\d{0,14})$/, "قیمت تخفیف باید عدد صحیح مثبت باشد."))
  .transform((value) => (value ? BigInt(value) : null));

const stockSchema = z
  .string()
  .trim()
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^\d{1,7}$/, "موجودی باید عدد صحیح صفر یا بیشتر باشد."))
  .transform(Number);

const imageListSchema = z
  .string()
  .max(16000, "فهرست تصاویر بیش از حد طولانی است.")
  .transform((value) => [...new Set(value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean))])
  .pipe(
    z.array(
      z.string().max(2048).refine(isSafeImageUrl, "هر تصویر باید مسیر محلی یا پیوند HTTPS معتبر داشته باشد."),
    ).max(8, "حداکثر ۸ تصویر برای هر محصول ثبت کنید."),
  );

export const productFormSchema = z
  .object({
    title: z.string().trim().min(2, "عنوان محصول را کامل وارد کنید.").max(180),
    slug: slugSchema,
    sku: z
      .string()
      .trim()
      .min(2, "کد محصول را وارد کنید.")
      .max(64)
      .regex(/^[A-Za-z0-9_-]+$/, "کد محصول فقط می‌تواند شامل حروف انگلیسی، عدد، خط تیره و زیرخط باشد.")
      .transform((value) => value.toUpperCase()),
    brand: z.string().trim().min(2, "نام برند را وارد کنید.").max(100),
    categoryId: z.string().trim().max(100).transform((value) => value || null),
    shortDescription: z.string().trim().max(300).transform((value) => value || null),
    description: z.string().trim().max(12000).transform((value) => value || null),
    priceToman: priceSchema,
    discountedPriceToman: optionalPriceSchema,
    stockQuantity: stockSchema,
    images: imageListSchema,
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
    isFeatured: z.boolean(),
  })
  .refine(
    (value) => value.discountedPriceToman === null || value.discountedPriceToman < value.priceToman,
    { path: ["discountedPriceToman"], message: "قیمت تخفیف‌خورده باید از قیمت اصلی کمتر باشد." },
  )
  .refine(
    (value) => value.status !== "PUBLISHED" || (Boolean(value.categoryId) && value.images.length > 0),
    { message: "برای انتشار محصول، دسته‌بندی و دست‌کم یک تصویر لازم است." },
  );

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "نام دسته‌بندی را وارد کنید.").max(100),
  slug: slugSchema,
  description: z.string().trim().max(500).transform((value) => value || null),
  imageUrl: optionalUrlSchema,
  parentId: z.string().trim().max(100).transform((value) => value || null),
  sortOrder: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^\d{1,4}$/, "ترتیب نمایش باید عددی بین ۰ تا ۹۹۹۹ باشد."))
    .transform(Number),
});
