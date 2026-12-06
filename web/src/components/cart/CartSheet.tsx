"use client";

import { Sheet, SheetContent } from "@/components/ui/shadcn/sheet";
import { CartHeader, CartItem, EmptyCart, CartFooter } from "@/components/cart";
import clsx from "clsx";
import { useTheme } from "@/context/theme/useTheme";
import { useCartData } from "@/hooks/cart/useCartData";
import { useCart } from "@/context/cart/useCart";
import { CartItemSkeleton } from "@/components/skeleton";
import { DataError } from "@/components/ui/errors/DataError";
import { useEffect } from "react";
import { CartVariant } from "@/types";

type CartSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const CartSheet = ({ open, onOpenChange }: CartSheetProps) => {
  const { isDark } = useTheme();
  const { items, discount, handleRemoveDiscount } = useCart();
  const {
    data: cartData,
    isPending,
    isError,
    refetch,
  } = useCartData(items, discount);

  useEffect(() => {
    if (!discount || isPending || isError || !cartData) {
      return;
    }

    if (!cartData.discount) {
      handleRemoveDiscount();
    }
  }, [discount, cartData, isPending, isError, handleRemoveDiscount]);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className={clsx(
          "font-inter flex flex-col",
          isDark ? "bg-zinc-900" : "bg-zinc-100",
        )}
      >
        <CartHeader />

        <div className="min-h-0 flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <EmptyCart onOpenChange={onOpenChange} />
          ) : isPending && !cartData ? (
            Array.from({ length: 3 }).map((_, index) => (
              <CartItemSkeleton key={index} />
            ))
          ) : isError ? (
            <DataError
              message="We couldn't load your cart right now. Please try again in a moment."
              onRetry={refetch}
              isHomeLink={false}
            />
          ) : !cartData ? (
            <DataError
              message="We couldn't load your cart right now. Please try again in a moment."
              onRetry={refetch}
              isHomeLink={false}
            />
          ) : (
            cartData.items.map((item: CartVariant) => (
              <CartItem key={item.productVariantId} cartItem={item} />
            ))
          )}
        </div>

        {items.length > 0 && (
          <CartFooter
            subtotal={cartData?.subtotal ?? "0"}
            discount={cartData?.discount ?? null}
            totalQuantity={cartData?.totalQuantity ?? 0}
            total={cartData?.total ?? "0"}
          />
        )}
      </SheetContent>
    </Sheet>
  );
};
