"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/shadcn/carousel";
import { SectionHeader } from "@/components/ui/home/SectionHeader";
import { useFeaturedProducts } from "@/hooks/products";
import { FeaturedProductsSkeleton } from "@/components/skeleton";
import { ProductCard } from "@/components/collections";
import Link from "next/link";
import { DataError } from "@/components/ui/errors/DataError";

const FEATURED_PRODUCTS_HEADER = {
  eyebrow: "Shop Now",
  title: "Featured Products",
  description: "",
};

const FeaturedProducts = () => {
  const {
    data: featuredProducts,
    isPending,
    isError,
    refetch,
  } = useFeaturedProducts(8);

  return (
    <section
      id="featured-products"
      aria-labelledby="featured-products-heading"
      className="mx-auto mt-14 max-w-6xl px-6 pb-28 md:mt-18"
    >
      <SectionHeader content={FEATURED_PRODUCTS_HEADER} />

      {isPending ? (
        <FeaturedProductsSkeleton />
      ) : isError ? (
        <DataError
          message="Couldn't load featured products."
          isHomeLink={false}
          onRetry={() => refetch()}
        />
      ) : !featuredProducts?.length ? null : (
        <Carousel opts={{ align: "start" }}>
          <CarouselContent className="mt-8 pb-4 md:mt-6 md:pb-8">
            {featuredProducts.map((product) => (
              <CarouselItem
                key={product.id}
                className="basis-full px-10 md:basis-1/2 lg:basis-1/3"
              >
                <Link href={`/products/${product.slug}`} className="block">
                  <ProductCard
                    product={{
                      id: product.id,
                      slug: product.slug,
                      name: product.name,
                      gender: product.gender,
                      images: product.images,
                      variant: product.variant,
                    }}
                  />
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      )}
    </section>
  );
};

export default FeaturedProducts;
