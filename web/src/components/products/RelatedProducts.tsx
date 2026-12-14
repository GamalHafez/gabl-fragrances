import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/shadcn/carousel";
import { MainHeading } from "@/components/ui/common";
import Link from "next/link";
import { ProductCard } from "../collections";
import { getRelatedProducts } from "@/server/modules/products/products.queries";

export const RelatedProducts = async ({
  productSlug,
}: {
  productSlug: string;
}) => {
  const relatedProducts = await getRelatedProducts(productSlug);
  if (!relatedProducts.length) return null;

  return (
    <section
      id="related-products"
      className="mt-20 mb-18 flex flex-col lg:mt-30"
    >
      <MainHeading title="Related Fragrances" className="md:self-start" />

      <Carousel opts={{ align: "start" }}>
        <CarouselContent className="mt-8 pb-4 md:mt-6 md:pb-8">
          {relatedProducts.map((p) => (
            <CarouselItem
              key={p.id}
              className="basis-full px-10 md:basis-1/2 lg:basis-1/3"
            >
              <Link href={`/products/${p.slug}`} className="block">
                <ProductCard product={p} />
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </section>
  );
};
