"use client";

import { useTheme } from "@/context/theme/useTheme";
import clsx from "clsx";
import { Eyebrow } from "../ui/home";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export const SamplesCard = () => {
  const { isDark } = useTheme();

  return (
    <article className="group flex cursor-pointer flex-col items-center rounded-3xl">
      {/* Image */}
      <div
        className={clsx(
          "relative aspect-square w-full overflow-hidden rounded-3xl",
          isDark ? "bg-zinc-900" : "bg-zinc-100",
        )}
      >
        <Image
          src="/images/sample-5ml.webp"
          alt="5ML fragrance samples"
          aria-hidden="true"
          sizes="(max-width: 768px) 100vw, 400px"
          fill
          loading="eager"
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Floating Content */}
      <div
        className={clsx(
          "relative z-10 mx-5 -mt-8 w-full rounded-t-lg rounded-b-3xl border p-4 shadow-md backdrop-blur-sm group-hover:shadow-xl md:mx-auto md:-mt-10 md:w-[calc(100%-2rem)] md:rounded-3xl md:p-6",
          isDark
            ? "border-zinc-800 bg-zinc-900/90 group-hover:bg-zinc-800/60"
            : "border-zinc-100 bg-white group-hover:bg-zinc-100",
        )}
      >
        <div
          className={clsx(
            "flex justify-between",
            isDark ? "text-brand-100" : "text-brand-500",
          )}
        >
          <Eyebrow
            eyebrow="Samples"
            className="text-xs tracking-widest lg:text-xs"
          />
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 md:h-5 md:w-5" />
        </div>

        <h2
          className={clsx(
            "font-semibold capitalize transition-colors duration-300 md:text-lg",
            isDark
              ? "group-hover:text-brand-100 text-zinc-100"
              : "group-hover:text-brand-500 text-zinc-900",
          )}
        >
          5ML Samples
        </h2>

        <p
          className={clsx(
            "mt-2 line-clamp-3 text-sm leading-6",
            isDark ? "text-zinc-400" : "text-zinc-500",
          )}
        >
          Try our fragrances in 5ML sizes before full-size
        </p>
      </div>
    </article>
  );
};
