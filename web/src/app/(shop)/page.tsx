import Hero from "@/components/home/Hero";
import FeaturedCategories from "@/components/home/FeaturedCategories";
import { Container } from "@/components/ui/common";
import FAQ from "@/components/home/FAQ";
import SocialLinks from "@/components/home/SocialLinks";
import BestSellers from "@/components/home/BestSellers";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import { Testimonials } from "@/components/home/Testimonials";
import Reveal from "@/components/ui/animation/Reveal";
import { Metadata } from "next";
import { Suspense } from "react";
import {
  CategoryShowcaseSkeleton,
  FeaturedProductsSkeleton,
  TestimonialsSkeleton,
} from "@/components/skeleton";

export const metadata: Metadata = {
  title: "Gabal Fragrances | Discover Your Signature Scent",
  description:
    "Explore Gabal Fragrances and discover a curated collection of premium fragrances for men and women. Find the scent that defines you.",
};

export default function HomePage() {
  return (
    <>
      <Reveal>
        <Hero />
      </Reveal>

      <Reveal>
        <Suspense fallback={<FeaturedProductsSkeleton />}>
          <FeaturedProducts />
        </Suspense>
      </Reveal>

      <Suspense fallback={<CategoryShowcaseSkeleton />}>
        <BestSellers />
      </Suspense>

      <Container>
        <main className="pag-14 mt-14 flex flex-col md:mt-20 md:gap-20 lg:mt-20 lg:gap-20">
          <Reveal>
            <FeaturedCategories />
          </Reveal>

          <Reveal>
            <Suspense fallback={<TestimonialsSkeleton />}>
              <Testimonials />
            </Suspense>
          </Reveal>

          <Reveal>
            <FAQ />
          </Reveal>
        </main>
      </Container>

      <Reveal>
        <SocialLinks />
      </Reveal>
    </>
  );
}
