import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageWrapper } from "@/components/ui/common";
import { ProductTrustInfo } from "@/components/products/ProductTrustInfo";
import { CustomerReviews } from "@/components/products/CustomerReviews";
import { RelatedProducts } from "@/components/products/RelatedProducts";
import { getProductBySlug } from "@/server/modules/products/queries/productDetails";
import { ProductDetailsClient } from "@/components/products/ProductDetailsClient";
import { RelatedProductsSkeleton } from "@/components/skeleton";

type Props = { params: Promise<{ productSlug: string }> };
const getProduct = cache(getProductBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productSlug } = await params;
  const product = await getProduct(productSlug);
  if (!product) return {};

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      images: product.images[0] ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductDetailsPage({ params }: Props) {
  const { productSlug } = await params;

  const product = await getProduct(productSlug);
  if (!product) notFound();

  return (
    <PageWrapper>
      <Container>
        <ProductDetailsClient product={product} reviews={product.reviews} />

        <CustomerReviews reviews={product.reviews} />

        <ProductTrustInfo />

        <Suspense fallback={<RelatedProductsSkeleton />}>
          <RelatedProducts productSlug={productSlug} />
        </Suspense>
      </Container>
    </PageWrapper>
  );
}
