"use client";

import { useRouter, usePathname } from "next/navigation";
import { CollectionsSearch } from "./CollectionsSearch";
import {
  DEFAULT_FILTERS,
  type GenderOption,
  type SortOption,
} from "./CollectionsFilter";

type Props = { query: string; gender: GenderOption; sort: SortOption };

export function CollectionsFilters({ query, gender, sort }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const handleSearch = (next: {
    query: string;
    sort: SortOption;
    gender: GenderOption;
  }) => {
    const p = new URLSearchParams();
    if (next.query) p.set("q", next.query);
    if (next.gender !== "all") p.set("gender", next.gender);
    if (next.sort !== DEFAULT_FILTERS.sort) p.set("sort", next.sort);
    const qs = p.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <CollectionsSearch
      key={`${query}|${gender}|${sort}`} // remount when the URL changes
      initialQuery={query}
      initialFilters={{ sort, gender }}
      onSearch={handleSearch}
    />
  );
}
