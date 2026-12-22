import "server-only";
import { prisma } from "@/server/db";
import { Prisma } from "@/generated/prisma/client";

type CartInput = { productVariantId: string; quantity: number };

export async function getCartData(items: CartInput[], discountCode?: string) {
  // Merge duplicate variants
  const quantities = new Map<string, number>();
  for (const i of items) {
    quantities.set(
      i.productVariantId,
      Math.min((quantities.get(i.productVariantId) ?? 0) + i.quantity, 100),
    );
  }

  const variants = await prisma.productVariant.findMany({
    where: {
      id: { in: [...quantities.keys()] },
      isActive: true,
      product: { isActive: true },
    },
    select: {
      id: true,
      sizeML: true,
      price: true,
      stock: true,
      product: {
        select: {
          id: true,
          slug: true,
          name: true,
          images: {
            where: { isMain: true },
            select: { url: true, description: true },
            take: 1,
          },
        },
      },
    },
  });

  // Keep the cart's original order
  const byId = new Map(variants.map((v) => [v.id, v]));
  const rows = [...quantities.entries()].flatMap(([id, quantity]) => {
    const v = byId.get(id);
    return v ? [{ v, quantity }] : [];
  });

  const available = rows.filter(({ v }) => v.stock > 0);

  const subtotal = available.reduce(
    (acc, { v, quantity }) => acc.plus(v.price.mul(quantity)),
    new Prisma.Decimal(0),
  );

  const discount = discountCode
    ? await prisma.discount.findUnique({
        where: { code: discountCode },
        select: { code: true, type: true, value: true, isActive: true },
      })
    : null;
  const validDiscount = discount?.isActive ? discount : null;

  const raw = !validDiscount
    ? new Prisma.Decimal(0)
    : validDiscount.type === "FIXED"
      ? validDiscount.value
      : subtotal.mul(validDiscount.value).div(100);
  const discountAmount = Prisma.Decimal.min(raw, subtotal);

  return {
    items: rows.map(({ v, quantity }) => ({
      productVariantId: v.id,
      sizeML: v.sizeML,
      price: v.price.toString(),
      quantity,
      stock: v.stock,
      product: {
        id: v.product.id,
        name: v.product.name,
        slug: v.product.slug,
        image: v.product.images[0] ?? null,
      },
    })),
    totalQuantity: available.reduce((acc, { quantity }) => acc + quantity, 0),
    subtotal: subtotal.toFixed(2),
    discount: validDiscount && {
      code: validDiscount.code,
      type: validDiscount.type,
      value: validDiscount.value.toString(),
      amount: discountAmount.toFixed(2),
    },
    total: subtotal.minus(discountAmount).toFixed(2),
  };
}
