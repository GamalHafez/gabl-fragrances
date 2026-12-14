"use client";

import { useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { useTheme } from "@/context/theme/useTheme";
import { ProductInfo } from "@/components/products/ProductInfo";

type Product = React.ComponentProps<typeof ProductInfo>["product"];
type Reviews = React.ComponentProps<typeof ProductInfo>["reviews"];

export function ProductDetailsClient({
  product,
  reviews,
}: {
  product: Product;
  reviews: Reviews;
}) {
  const { isDark } = useTheme();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );

  // Variants arrive sorted by price: first in stock, else cheapest
  const mainVariant =
    product.variants.find((v) => v.stock > 0) ?? product.variants[0] ?? null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? mainVariant;

  const mainImage = product.images.find((i) => i.isMain) ?? product.images[0];
  const isSample = selectedVariant?.sizeML === 5;
  const src = isSample ? "/images/sample-5ml.webp" : mainImage?.url;

  return (
    <section className="grid gap-10 md:py-10 lg:grid-cols-2 lg:items-start">
      <div
        className={clsx(
          "relative mx-auto aspect-square w-4/5 overflow-hidden rounded-2xl border p-4 shadow-xl backdrop-blur-xl md:w-full md:p-8",
          isDark
            ? "border-zinc-700/30 bg-zinc-900/30"
            : "border-white/20 bg-white/10",
        )}
      >
        {src && (
          <Image
            src={src}
            alt={
              isSample ? "5ML sample" : (mainImage?.description ?? product.name)
            }
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 90vw"
            className="object-cover"
          />
        )}
      </div>

      {selectedVariant && (
        <ProductInfo
          product={product}
          reviews={reviews}
          selectedVariant={selectedVariant}
          setSelectedVariantId={setSelectedVariantId}
        />
      )}
    </section>
  );
}
