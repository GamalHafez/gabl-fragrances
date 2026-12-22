"use client";

import clsx from "clsx";
import { Skeleton } from "@/components/ui/shadcn/skeleton";
import { useTheme } from "@/context/theme/useTheme";

export const TestimonialsSkeleton = () => {
  const { isDark } = useTheme();

  const block = isDark ? "bg-white/10" : "bg-zinc-200";
  const accentBlock = isDark ? "bg-white/15" : "bg-zinc-300/80";

  return (
    <div
      aria-busy="true"
      aria-label="Loading reviews"
      className="mt-10 mb-4 flex justify-center gap-4 overflow-hidden"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className={clsx(
            "w-72 shrink-0 space-y-4 rounded-2xl border p-5",
            isDark
              ? "border-white/10 bg-zinc-900/50"
              : "border-zinc-200 bg-white",
            index === 1 && "hidden md:block",
            index === 2 && "hidden lg:block",
          )}
        >
          {/* Stars */}
          <Skeleton className={clsx("h-4 w-24 rounded-full", block)} />

          {/* Review text */}
          <div className="space-y-2">
            <Skeleton className={clsx("h-3 w-full rounded-md", block)} />
            <Skeleton className={clsx("h-3 w-full rounded-md", block)} />
            <Skeleton className={clsx("h-3 w-2/3 rounded-md", block)} />
          </div>

          {/* Reviewer */}
          <Skeleton className={clsx("h-4 w-28 rounded-md", accentBlock)} />
        </div>
      ))}
    </div>
  );
};
