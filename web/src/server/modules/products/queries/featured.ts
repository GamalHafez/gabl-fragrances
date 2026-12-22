import "server-only";
import { prisma } from "@/server/db";
import { cardSelect } from "../products.select";
import { toCardVariant } from "../products.mappers";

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
