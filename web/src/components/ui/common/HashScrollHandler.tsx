"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export const HashScrollHandler = () => {
  const pathname = usePathname();

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    let cancelled = false;
    const stop = () => {
      cancelled = true;
    };

    // Stop retrying if the user scrolls manually
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });

    const started = Date.now();
    const tryScroll = () => {
      if (cancelled || Date.now() - started > 3000) return;
      document.getElementById(id)?.scrollIntoView({ block: "start" });
      setTimeout(tryScroll, 200);
    };
    tryScroll();

    return () => {
      stop();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [pathname]);

  return null;
};
