import "server-only";
import { prisma } from "@/server/db";

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      isActive: true,
    },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      gender: true,
      inspiredBy: true,
      topNotes: true,
      midNotes: true,
      baseNotes: true,
      vibes: true,
      bestSeasons: true,
      isBestSeller: true,
      isNew: true,

      images: true,
      variants: true,

      reviews: true,
    },
  });

  if (!product) return null;

  return {
    ...product,
    variants: product.variants.map((v) => ({
      ...v,
      price: v.price.toString(),
      compareAtPrice: v.compareAtPrice?.toString() ?? null,
    })),
    reviews: product.reviews.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}
