"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { previewCart } from "@/server/modules/cart/cart.actions";
import type { DiscountPreview, StoredCartItem } from "@/types";

export const useCartData = (
  items: StoredCartItem[],
  discount: DiscountPreview | null,
) =>
  useQuery({
    queryKey: ["cart", items, discount?.code],
    queryFn: () => previewCart({ items, discountCode: discount?.code }),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
  });
