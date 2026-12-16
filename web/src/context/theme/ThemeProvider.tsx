"use client";

import { setItem } from "@/utils";
import { createContext, useSyncExternalStore } from "react";

const getTheme = () => localStorage.getItem("theme") === "true";

const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);

  return () => window.removeEventListener("storage", callback);
};

const getServerSnapshot = () => false;

const ThemeContext = createContext<{
  isDark: boolean;
  toggle: () => void;
}>({
  isDark: false,
  toggle: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const isDark = useSyncExternalStore(subscribe, getTheme, getServerSnapshot);

  const toggle = () => {
    setItem("theme", !isDark);
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
};

export { ThemeContext };
