"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

function Crosshair({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute flex h-3.5 w-3.5 items-center justify-center font-mono text-xs leading-none text-neutral-300 select-none dark:text-neutral-700 ${className}`}
    >
      +
    </span>
  );
}

export function SwissSubpageFrame({
  code,
  active,
  children,
}: {
  code: string;
  active: "about" | "work" | "resume";
  children: React.ReactNode;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="relative min-h-dvh w-full bg-[#f9f9f7] text-neutral-900 transition-colors duration-300 dark:bg-[#0f1011] dark:text-neutral-100 print:bg-white print:text-black">
      {/* Scoped Swiss Rail Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 grid grid-cols-[1fr_minmax(0,680px)_1fr] print:hidden"
      >
        <div className="border-r border-neutral-200/70 dark:border-neutral-800/70" />
        <div className="relative border-r border-neutral-200/70 dark:border-neutral-800/70">
          <Crosshair className="top-16 -right-[7px]" />
          <Crosshair className="bottom-14 -right-[7px]" />
        </div>
        <div />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-neutral-200/90 bg-[#f9f9f7]/90 backdrop-blur-md dark:border-neutral-800/90 dark:bg-[#0f1011]/90 print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-bold tracking-tight sm:text-base">
              M.Y.
            </Link>
            <span className="text-neutral-300 dark:text-neutral-700">/</span>
            <span className="font-[family-name:var(--font-inter)] text-[11px] font-medium tracking-[0.14em] text-neutral-500 uppercase dark:text-neutral-400">
              {code}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <nav aria-label="Section navigation" className="hidden items-center gap-5 sm:flex">
              {(
                [
                  ["about", "About", "/about"],
                  ["work", "Work", "/work"],
                  ["resume", "Resume", "/resume"],
                ] as const
              ).map(([key, label, href]) => (
                <Link
                  key={key}
                  href={href}
                  className={`font-[family-name:var(--font-inter)] text-xs transition-colors ${
                    active === key
                      ? "font-semibold text-neutral-950 dark:text-white"
                      : "font-medium text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle color theme"
              aria-pressed={isDark}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white/80 text-neutral-700 transition-colors hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-600"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-8">{children}</div>
    </div>
  );
}