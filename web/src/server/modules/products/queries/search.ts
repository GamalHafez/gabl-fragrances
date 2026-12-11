import "server-only";

import { SearchProductsParams } from "@/types/product";
import { prisma } from "@/server/db";
import { toCardVariant } from "../products.mappers";
import { getVariantSales } from "./sales";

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
