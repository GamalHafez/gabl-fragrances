import "server-only";

import { prisma } from "@/server/db";

export async function getVariantSales() {
  const rows = await prisma.orderItem.groupBy({
    by: ["productVariantId"],
    where: { order: { status: { not: "CANCELLED" } } },
    _sum: { quantity: true },
  });

  return new Map(rows.map((r) => [r.productVariantId, r._sum.quantity ?? 0]));
}
