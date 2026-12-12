import "server-only";

import { prisma } from "@/server/db";
import { Gender } from "@/types/enums";
import { cardSelect } from "../products.select";
import { toCard } from "../products.mappers";
import { bestSellerSelect } from "../products.select";

export async function getBestSellers(gender?: Gender) {
  const rows = await prisma.product.findMany({
    where: {
      isActive: true,
      isBestSeller: true,
      variants: { some: { isActive: true } },
      ...(gender && { gender }),
    },
    take: 4,
    orderBy: { createdAt: "desc" },
    select: bestSellerSelect,
  });

  return rows.map(toCard);
}
