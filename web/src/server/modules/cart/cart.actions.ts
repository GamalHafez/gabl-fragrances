"use server";

import { z } from "zod";
import { getCartData } from "./cart.queries";

const previewSchema = z.object({
  items: z
    .array(
      z.object({
        productVariantId: z.string().trim().min(1).max(64),
        quantity: z.number().int().min(1).max(100),
      }),
    )
    .max(50),
  discountCode: z.string().trim().min(1).max(50).optional(),
});

export async function previewCart(input: unknown) {
  const { items, discountCode } = previewSchema.parse(input);
  return getCartData(items, discountCode);
}
