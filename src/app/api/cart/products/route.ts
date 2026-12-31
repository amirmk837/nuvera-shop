import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { category, product } from "@/lib/db/store-schema";

export const dynamic = "force-dynamic";

const responseHeaders = { "Cache-Control": "private, no-store, max-age=0" };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = Array.from(new Set(url.searchParams.getAll("id").flatMap((value) => value.split(","))));

  if (ids.length > 100 || ids.some((id) => !id || id.length > 128)) {
    return Response.json(
      { error: "فهرست محصولات معتبر نیست." },
      { status: 400, headers: responseHeaders },
    );
  }

  if (ids.length === 0) {
    return Response.json({ items: [] }, { headers: responseHeaders });
  }

  const records = await db
    .select({
      id: product.id,
      title: product.title,
      slug: product.slug,
      brand: product.brand,
      priceToman: product.priceToman,
      discountedPriceToman: product.discountedPriceToman,
      stockQuantity: product.stockQuantity,
      images: product.images,
      categoryName: category.name,
    })
    .from(product)
    .innerJoin(category, eq(product.categoryId, category.id))
    .where(
      and(
        inArray(product.id, ids),
        eq(product.status, "PUBLISHED"),
        eq(category.isActive, true),
      ),
    );

  return Response.json(
    {
      items: records.map((item) => ({
        ...item,
        priceToman: item.priceToman.toString(),
        discountedPriceToman: item.discountedPriceToman?.toString() ?? null,
      })),
    },
    { headers: responseHeaders },
  );
}
