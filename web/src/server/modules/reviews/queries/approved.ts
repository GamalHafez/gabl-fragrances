import "server-only";
import { prisma } from "@/server/db";

const MAX_LIMIT = 20;

export async function getApprovedReviews(limit = 6) {
  const take = Math.min(Math.max(Math.trunc(limit) || 1, 1), MAX_LIMIT);

  const rows = await prisma.review.findMany({
    where: {
      isApproved: true,
    },
    take,
    select: {
      id: true,
      name: true,
      review: true,
      rating: true,
      imageUrl: true,
      createdAt: true,
      product: {
        select: {
          slug: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}
