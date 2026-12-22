import "server-only";
import { prisma } from "@/server/db";
import { cardSelect } from "../products.select";
import { toCard } from "../products.mappers";

export async function getRelatedProducts(slug: string, limit = 8) {
  const current = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: { id: true, gender: true },
  });

  if (!current) return [];

  const rows = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: current.id },
      gender: current.gender,
      variants: { some: { isActive: true } },
    },
    take: limit,
    orderBy: { createdAt: "desc" },
    select: cardSelect,
  });

  return rows.map(toCard);
}
