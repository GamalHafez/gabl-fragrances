"use client";

import clsx from "clsx";
import { useTheme } from "@/context/theme/useTheme";
import { Container } from "@/components/ui/common";
import { scrollToTop } from "@/utils";
import { HeaderIconAction } from "@/components/layout/header";
import { LogIn, Moon, Sun } from "lucide-react";
import { useAuth } from "@/context/auth/useAuth";
import { AccountMenu } from "@/components/auth/common";
import Image from "next/image";
import Link from "next/link";

export const CheckoutHeader = () => {
  const { isAuthenticated } = useAuth();
  const { isDark, toggle } = useTheme();

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 w-full border-b py-4 backdrop-blur-md transition-all duration-300",
        isDark
          ? "border-zinc-600 bg-zinc-900/80"
          : "border-b-brand-500 border-zinc-300 bg-white/30",
      )}
    >
      <Container>
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={() => scrollToTop()}
            className={clsx(
              "flex items-center gap-2 text-xl font-semibold capitalize",
              isDark ? "text-zinc-100" : "text-zinc-900",
            )}
          >
            <Image
              src="/images/logo.png"
              alt="Gabal Fragrances"
              width={144}
              height={36}
              priority
              className="h-9 w-auto object-contain"
            />

            <h1
              className={clsx(
                "text-base font-medium tracking-wide",
                isDark ? "text-white" : "text-black",
              )}
            >
              Gabal Fragrances
            </h1>
          </Link>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <AccountMenu />
            ) : (
              <HeaderIconAction tooltip="Sign up" href="/signup">
                <LogIn size={20} />
              </HeaderIconAction>
            )}

            <HeaderIconAction tooltip="Theme" onClick={toggle}>
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </HeaderIconAction>
          </div>
        </div>
      </Container>
    </header>
  );
};
