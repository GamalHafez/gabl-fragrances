"use client";

import { useTheme } from "@/context/theme/useTheme";
import { cn } from "@/utils";

export const Eyebrow = ({
  eyebrow,
  className,
}: {
  eyebrow: string;
  className?: string;
}) => {
  const { isDark } = useTheme();

  return (
    <p
      className={cn(
        "text-center text-sm font-medium tracking-widest uppercase lg:text-base",
        isDark ? "text-brand-100" : "text-brand-500",
        className,
      )}
    >
      {eyebrow}
    </p>
  );
};
