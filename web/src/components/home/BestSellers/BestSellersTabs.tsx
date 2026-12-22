"use client";

import { useState } from "react";
import {
  Tabs,
  TabsContents,
} from "@/components/animate-ui/components/animate/tabs";
import { TabsContent } from "@/components/animate-ui/primitives/animate/tabs";
import { CategoriesTabs } from "./CategoriesTabs";
import CategoryShowcase from "./CategoryShowcase";
import type { Gender } from "@/types/enums";

const CATEGORIES: Gender[] = ["MEN", "WOMEN", "UNISEX"];

type Props = {
  // use the return type of getBestSellers if you have it exported
  lists: Record<
    Gender,
    React.ComponentProps<typeof CategoryShowcase>["bestSellers"]
  >;
};

export function BestSellersTabs({ lists }: Props) {
  const [selected, setSelected] = useState<Gender>("MEN");

  return (
    <Tabs value={selected} onValueChange={(v) => setSelected(v as Gender)}>
      <CategoriesTabs categories={CATEGORIES} />

      <TabsContents>
        {CATEGORIES.map((category) => (
          <TabsContent key={category} value={category}>
            <CategoryShowcase bestSellers={lists[category]} />
          </TabsContent>
        ))}
      </TabsContents>
    </Tabs>
  );
}
