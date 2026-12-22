"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";
import { useTheme } from "@/context/theme/useTheme";

type CategoryCardProps = {
  name: string;
  description: string;
  image: string;
};

export const CategoryCard = ({
  name,
  description,
  image,
}: CategoryCardProps) => {
  const { isDark } = useTheme();

  return (
    <article
      className={clsx(
        "group relative aspect-4/5 overflow-hidden rounded-4xl shadow-xl transition-all duration-500",
        isDark
          ? "bg-zinc-900 ring-1 shadow-black/40 ring-white/10"
          : "bg-zinc-100 ring-1 shadow-zinc-900/20 ring-zinc-900/10",
      )}
    >
      {/* Background */}
      <Image
        src={image}
        alt={`${name} fragrance collection`}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* Overlay */}
      <div
        className={clsx(
          "absolute inset-0 transition-colors duration-500",
          isDark
            ? "bg-linear-to-t from-black via-black/55 to-black/5"
            : "bg-linear-to-t from-zinc-950/85 via-zinc-900/35 to-transparent",
        )}
      />

      {/* Hover Overlay */}
      <div
        className={clsx(
          "absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100",
          isDark ? "bg-brand-500/15" : "bg-brand-500/10",
        )}
      />

      {/* Content */}
      <div className="relative flex h-full flex-col justify-end p-8">
        <span className="text-brand-300 mb-2 text-xs font-semibold tracking-[0.35em] uppercase">
          Collection
        </span>

        <h3 className="mb-3 text-5xl font-bold text-white">{name}</h3>

        <p className="max-w-xs text-zinc-300">{description}</p>

        <div className="mt-8 flex items-center justify-between">
          <span className="group-hover:text-brand-300 text-sm font-semibold tracking-[0.3em] text-white uppercase transition-colors duration-300">
            Shop Collection
          </span>

          <div
            className={clsx(
              "flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 group-hover:translate-x-1 group-hover:scale-110",
              isDark
                ? "group-hover:bg-brand-500 border-white/30 bg-white/10"
                : "group-hover:bg-brand-500 border-white/50 bg-white/20",
            )}
          >
            <ArrowRight className="h-5 w-5 text-white" />
          </div>
        </div>
      </div>

      {/* Border */}
      <div
        className={clsx(
          "pointer-events-none absolute inset-0 rounded-4xl ring-1 transition-colors duration-500",
          isDark
            ? "group-hover:ring-brand-400/50 ring-white/10"
            : "group-hover:ring-brand-500/50 ring-zinc-900/10",
        )}
      />
    </article>
  );
};
