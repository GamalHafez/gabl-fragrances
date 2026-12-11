import { Suspense } from "react";
import type { Metadata } from "next";
import { searchProducts } from "@/server/modules/products/products.queries";

import {
  DEFAULT_FILTERS,
  type GenderOption,
  type SortOption,
} from "@/components/collections/CollectionsFilter";
import {
  CollectionsHero,
  CollectionsGrid,
  CollectionsEmpty,
  CollectionsFilters,
} from "@/components/collections/index";
import { CollectionsSkeleton } from "@/components/skeleton/CollectionsSkeleton";
import Reveal from "@/components/ui/animation/Reveal";
import { Container, PageWrapper } from "@/components/ui/common";

export const metadata: Metadata = { title: "Collections" };

const GENDERS = {
  all: undefined,
  men: "MEN",
  women: "WOMEN",
  unisex: "UNISEX",
} as const;

const SORTS: SortOption[] = ["best-selling", "price-asc", "price-desc"];

type Props = {
  searchParams: Promise<{ q?: string; gender?: string; sort?: string }>;
};

export default async function CollectionsPage({ searchParams }: Props) {
  const raw = await searchParams;

  const query = (raw.q ?? "").slice(0, 100);
  const gender: GenderOption =
    raw.gender && Object.hasOwn(GENDERS, raw.gender)
      ? (raw.gender as GenderOption)
      : DEFAULT_FILTERS.gender;
  const sort: SortOption = SORTS.includes(raw.sort as SortOption)
    ? (raw.sort as SortOption)
    : DEFAULT_FILTERS.sort;

  return (
    <PageWrapper>
      <Container>
        <CollectionsHero />

        <CollectionsFilters query={query} gender={gender} sort={sort} />

        <Suspense
          key={`${query}|${gender}|${sort}`}
          fallback={<CollectionsSkeleton />}
        >
          <CollectionsResults query={query} gender={gender} sort={sort} />
        </Suspense>
      </Container>
    </PageWrapper>
  );
}

async function CollectionsResults({
  query,
  gender,
  sort,
}: {
  query: string;
  gender: GenderOption;
  sort: SortOption;
}) {
  const products = await searchProducts({
    q: query || undefined,
    gender: GENDERS[gender],
    sort,
  });

  if (products.length === 0) return <CollectionsEmpty />;

  return (
    <Reveal>
      <CollectionsGrid products={products} />
    </Reveal>
  );
}
