import { StoredCartItem } from "@/shared/types/cart.js";

export const getCartTotalQuantity = (items: StoredCartItem[]): number => {
  return items?.reduce((total, item) => total + item.quantity, 0);
};
