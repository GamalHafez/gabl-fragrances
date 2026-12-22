"use client";

import clsx from "clsx";
import { ProductCardSkeleton } from "./ProductCardSkeleton";

export const FeaturedProductsSkeleton = () => {
  return (
    <section
      id="featured-products"
      aria-busy="true"
      aria-label="Loading featured products"
      className="mx-auto max-w-6xl px-6 pt-20 pb-28"
    >
      {/* Product cards (same breakpoints as the real carousel) */}
      <div className="flex gap-6 overflow-hidden pb-4 md:pb-8">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className={clsx(
              "w-full shrink-0 px-10 md:w-1/2 md:px-0 lg:w-1/3",
              index === 1 && "hidden md:block",
              index === 2 && "hidden lg:block",
            )}
          >
            <ProductCardSkeleton />
          </div>
        ))}
      </div>
    </section>
  );
};
