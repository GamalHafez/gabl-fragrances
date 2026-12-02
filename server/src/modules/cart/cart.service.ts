import { prisma } from '@/config/db.js';
import {
  CartRepresentation,
  CartVariant,
  DiscountPreview,
  StoredCartItem,
} from '@/shared/types/cart.js';

export const cartService = {
  async getCartData(
    items: StoredCartItem[],
    discount?: DiscountPreview,
  ): Promise<CartRepresentation> {
    const cartItems = await Promise.all(
      items.map(async (item): Promise<CartVariant | null> => {
        const variant = await prisma.productVariant.findFirst({
          where: {
            id: item.productVariantId,
            isActive: true,
            product: {
              isActive: true,
            },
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
                  where: {
                    isMain: true,
                  },
                  select: {
                    url: true,
                    description: true,
                  },
                  take: 1,
                },
              },
            },
          },
        });

        if (!variant) {
          return null;
        }

        return {
          productVariantId: variant.id,
          sizeML: variant.sizeML,
          price: variant.price.toString(),
          quantity: item.quantity,
          stock: variant.stock,
          product: {
            id: variant.product.id,
            name: variant.product.name,
            slug: variant.product.slug,
            image: variant.product.images[0] ?? null,
          },
        };
      }),
    );

    const validItems = cartItems.filter(
      (item): item is NonNullable<typeof item> => item !== null,
    );

    const availableItems = validItems.filter((item) => item.stock > 0);

    const totalQuantity = availableItems.reduce(
      (acc, item) => acc + item.quantity,
      0,
    );

    const subtotal = availableItems
      .reduce((acc, item) => acc + Number(item.price) * item.quantity, 0)
      .toFixed(2);

    // Revalidate the persisted discount using the server's data.
    const freshDiscount = discount
      ? await prisma.discount.findUnique({
          where: {
            code: discount.code,
          },
          select: {
            code: true,
            type: true,
            value: true,
            isActive: true,
          },
        })
      : null;

    const validDiscount = freshDiscount?.isActive ? freshDiscount : null;

    const discountValue = Number(validDiscount?.value ?? 0);

    const rawDiscountAmount = !validDiscount
      ? 0
      : validDiscount.type === 'FIXED'
        ? discountValue
        : (Number(subtotal) * discountValue) / 100;

    const discountAmount = Math.min(rawDiscountAmount, Number(subtotal));

    const total = Number(subtotal) - discountAmount;

    return {
      items: validItems,
      totalQuantity,
      subtotal,

      discount: validDiscount
        ? {
            code: validDiscount.code,
            type: validDiscount.type,
            value: validDiscount.value.toString(),
            amount: discountAmount.toFixed(2),
          }
        : null,

      total: total.toFixed(2),
    };
  },
};
