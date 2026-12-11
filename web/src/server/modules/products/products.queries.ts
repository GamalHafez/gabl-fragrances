import "server-only";
import { prisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import { SearchProductsParams } from "@/types/product";

// Shared select for every product card query
const cardSelect = {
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
} satisfies Prisma.ProductSelect;

type CardRow = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;
type VariantRow = CardRow["variants"][number];

function toCardVariant(variants: VariantRow[]) {
  const main = variants.find((v) => v.stock > 0) ?? variants[0] ?? null;
  return (
    main && {
      id: main.id,
      price: main.price.toString(),
      compareAtPrice: main.compareAtPrice?.toString() ?? null,
      sizeML: main.sizeML,
      stock: main.stock,
    }
  );
}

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
    const variant = toCardVariant(variants);

    return {
      product: { ...product, variant },
      price: Number(variant?.price ?? 0),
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

export async function getFeaturedProducts(limit = 8) {
  const rows = await prisma.product.findMany({
    where: {
      isActive: true,
      variants: { some: { isActive: true, stock: { gt: 0 } } },
    },
    take: limit,
    orderBy: { createdAt: "desc" },
    select: cardSelect,
  });

  return rows
    .map(({ variants, ...product }) => ({
      ...product,
      variant: toCardVariant(variants),
    }))
    .filter((product) => product.variant && product.variant.stock > 0);
}
