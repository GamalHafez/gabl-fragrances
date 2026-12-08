import "server-only";
import { prisma } from "@/server/db";

export type SearchProductsParams = {
  q?: string;
  gender?: "MEN" | "WOMEN" | "UNISEX";
  sort: "best-selling" | "price-asc" | "price-desc";
};

// Units sold per variant. ASSUMPTION: cancelled orders don't count.
// Replace with your Express getVariantSales if it differs.
async function getVariantSales() {
  const rows = await prisma.orderItem.groupBy({
    by: ["productVariantId"],
    where: { order: { status: { not: "CANCELLED" } } },
    _sum: { quantity: true },
  });

  return new Map(rows.map((r) => [r.productVariantId, r._sum.quantity ?? 0]));
}

export async function searchProducts({
  q,
  gender,
  sort,
}: SearchProductsParams) {
  const rows = await prisma.product.findMany({
    where: {
      isActive: true,
      variants: { some: { isActive: true } },
      ...(gender && { gender }),
      ...(q && {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { inspiredBy: { contains: q, mode: "insensitive" } },
        ],
      }),
    },
    select: {
      id: true,
      slug: true,
      name: true,
      gender: true,
      inspiredBy: true,
      isNew: true,
      images: {
        where: { isMain: true },
        select: { id: true, url: true, description: true },
      },
      variants: {
        where: { isActive: true },
        orderBy: { price: "asc" },
        select: {
          id: true,
          price: true,
          compareAtPrice: true,
          sizeML: true,
          stock: true,
        },
      },
    },
  });

  const sales = sort === "best-selling" ? await getVariantSales() : null;

  const entries = rows.map(({ variants, ...product }) => {
    // Variants are already sorted by price asc: first in stock, else cheapest
    const main = variants.find((v) => v.stock > 0) ?? variants[0] ?? null;

    return {
      product: {
        ...product,
        // Decimal can't cross the server/client boundary, so send strings
        variant: main && {
          id: main.id,
          price: main.price.toString(),
          compareAtPrice: main.compareAtPrice?.toString() ?? null,
          sizeML: main.sizeML,
          stock: main.stock,
        },
      },
      price: Number(main?.price ?? 0),
      sold: variants.reduce((sum, v) => sum + (sales?.get(v.id) ?? 0), 0),
    };
  });

  entries.sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    return b.sold - a.sold || a.product.name.localeCompare(b.product.name);
  });

  return entries.map((e) => e.product);
}
