import type { Prisma } from "@/generated/prisma/client";

// Shared select for every product card query
export const cardSelect = {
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

export const bestSellerSelect = {
  ...cardSelect,
  description: true,
} satisfies Prisma.ProductSelect;

export type CardRow = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;
export type VariantRow = CardRow["variants"][number];
