"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/shadcn/carousel";
import { MainHeading } from "@/components/ui/common";
import { RelatedProductsSkeleton } from "../skeleton";
import { useRelatedProducts } from "@/hooks/products";
import { getMainProductVariant } from "@/utils/products";
import Link from "next/link";
import { ProductCard } from "../collections";

type RelatedProductsProps = {
  productSlug: string;
};

export const RelatedProducts = ({ productSlug }: RelatedProductsProps) => {
  const {
    data: relatedProducts,
    isPending,
    isFetching,
    isError,
  } = useRelatedProducts(productSlug);

  if (isPending || isFetching) {
    return <RelatedProductsSkeleton />;
  }

  if (isError || !relatedProducts?.length) {
    return null;
  }

  return (
    <section
      id="related-products"
      className="mt-20 mb-18 flex flex-col lg:mt-30"
    >
      <MainHeading title="Related Fragrances" className="md:self-start" />

      <Carousel>
        <CarouselContent className="mt-8 pb-4 md:mt-6 md:pb-8">
          {relatedProducts.map((p) => {
            const mainVariant = getMainProductVariant(p.variants);

            return (
              <CarouselItem
                key={p.id}
                className="basis-1/1 px-10 md:basis-1/2 lg:mx-auto lg:basis-1/3"
              >
                <Link href={`/products/${p.slug}`} className="block">
                  <ProductCard
                    product={{
                      id: p.id,
                      slug: p.slug,
                      name: p.name,
                      gender: p.gender,
                      images: p.images.map(
                        // Todo: Edit the image type
                        (img: { url: string; description: string }) => ({
                          url: img.url,
                          description: img.description ?? null,
                        }),
                      ),
                      variant: mainVariant
                        ? {
                            id: mainVariant.id,
                            price: mainVariant.price,
                            compareAtPrice: mainVariant.compareAtPrice,
                            sizeML: mainVariant.sizeML,
                            stock: mainVariant.stock,
                          }
                        : null,
                    }}
                  />
                </Link>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </section>
  );
};
