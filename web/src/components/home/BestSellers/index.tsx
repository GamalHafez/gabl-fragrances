import { Background } from "@/components/ui/common";
import { Eyebrow } from "@/components/ui/home";
import Reveal from "@/components/ui/animation/Reveal";
import { getBestSellers } from "@/server/modules/products/products.queries";
import { BestSellersTabs } from "./BestSellersTabs";

const BestSellers = async () => {
  const [men, women, unisex] = await Promise.all([
    getBestSellers("MEN"),
    getBestSellers("WOMEN"),
    getBestSellers("UNISEX"),
  ]);

  return (
    <section id="best-sellers" className="">
      <Background />

      <Reveal>
        <div className="relative mx-auto max-w-6xl px-6">
          <Eyebrow eyebrow="Our best sellers" className="mb-2" />
          <BestSellersTabs lists={{ MEN: men, WOMEN: women, UNISEX: unisex }} />
        </div>
      </Reveal>
    </section>
  );
};

export default BestSellers;
