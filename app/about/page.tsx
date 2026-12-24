"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Sun,
} from "lucide-react";

const EMAIL = "hello@mathewyamin.space";

const PILLARS = [
  {
    index: "01",
    label: "PRACTICE",
    title: "Identity, visuals & digital craft.",
    body: "Graphic designer and creative content creator working across brand systems, editorial typography, packaging, and web interfaces built to stay legible under real constraints.",
  },
  {
    index: "02",
    label: "METHOD",
    title: "Clarity before decoration.",
    body: "I treat layout like architecture: explicit tokens, disciplined spacing, and intentional routing. Every surface earns its keep instead of competing for attention.",
  },
  {
    index: "03",
    label: "BASE",
    title: "Kerala, India / Remote.",
    body: "Comfortable collaborating asynchronously across time zones, from early concept framing and art direction through final handoff.",
  },
] as const;

const CAPABILITIES = [
  "Brand & Visual Identity",
  "Editorial & Print Systems",
  "Packaging & Campaign Assets",
  "Web & Design-System UI",
  "Motion & Content Direction",
] as const;

export default function AboutPage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dark = mounted && resolvedTheme === "dark";

  const triggerToast = (message: string) => {
    setToast(message);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToast(null), 2000);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(dark ? "light" : "dark");
  };

  // Keyboard shortcuts: H / Esc (Home), W (Work), R (Resume)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === "h" || key === "escape") {
        router.push("/");
      } else if (key === "w") {
        triggerToast("Opening Work archive...");
        router.push("/showcase");
      } else if (key === "r") {
        triggerToast("Opening Resume / CV...");
        router.push("/resume");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      triggerToast(`Copied ${EMAIL}`);
      setCopied(true);
      if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
      copiedTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      triggerToast("Could not copy email");
    }
  };

  const border = dark ? "border-neutral-800" : "border-neutral-200/80";
  const cardBg = dark
    ? "bg-neutral-900/70 border-neutral-800 hover:border-neutral-700"
    : "bg-white/80 border-neutral-200/90 hover:border-neutral-300";
  const muted = dark ? "text-neutral-400" : "text-neutral-500";

  return (
    <main
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${
        dark ? "bg-[#0f1011] text-neutral-100" : "bg-[#f9f9f7] text-neutral-900"
      }`}
    >
      {/* Swiss Grid Overlay Lines (Fixed 3-column geometry) */}
      <div className="pointer-events-none fixed inset-0 z-0 grid grid-cols-[1fr_minmax(0,680px)_1fr] grid-rows-[64px_1fr_56px]">
        {/* Header bar line */}
        <div className={`col-span-3 border-b ${border}`} />

        {/* Vertical rails */}
        <div className={`border-r ${border}`} />
        <div className={`border-r ${border}`} />
        <div />

        {/* Footer bar line */}
        <div className={`col-span-3 border-t ${border}`} />
      </div>

      {/* Top Bar */}
      <header
        className={`sticky top-0 z-20 flex h-16 items-center justify-between border-b px-6 backdrop-blur-md transition-colors sm:px-8 ${
          dark
            ? "border-neutral-800 bg-[#0f1011]/85"
            : "border-neutral-200/80 bg-[#f9f9f7]/85"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-base font-bold tracking-tight transition-opacity hover:opacity-70"
          >
            M.Y.
          </Link>
          <span className="opacity-30">/</span>
          <span className={`font-mono text-[11px] font-medium tracking-[0.14em] uppercase ${muted}`}>
            01 About
          </span>
        </div>

        {/* Single-circle theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          aria-pressed={dark}
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            dark
              ? "border-neutral-800 bg-neutral-900 text-neutral-200 hover:border-neutral-600"
              : "border-neutral-200 bg-white/80 text-neutral-700 hover:border-neutral-400"
          }`}
        >
          {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </header>

      {/* Center Column Content (Aligns exactly to minmax(0,680px) Swiss rail) */}
      <div className="relative z-10 mx-auto w-full max-w-[680px] pb-24">
        {/* Box 1: Hero Portrait + Name & Bio */}
        <section className={`relative overflow-hidden border-b ${border}`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          {/* Portrait anchored right with fade mask */}
          <div className="pointer-events-none absolute right-0 bottom-0 z-0 h-full w-[220px] sm:w-[270px]">
            <Image
              src="/profile.webp"
              alt="Yamin Mathew"
              fill
              priority
              className={`origin-bottom-right object-contain object-right-bottom opacity-95 transition-all duration-300 ${
                dark ? "brightness-95 contrast-105" : "contrast-105"
              }`}
              style={{
                maskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 78%, transparent 100%)",
              }}
            />
          </div>

          <div className="relative z-10 flex min-h-[240px] flex-col items-start justify-center px-6 py-10 text-left sm:min-h-[260px] sm:px-8">
            <span className={`font-mono text-[10px] font-medium tracking-[0.16em] uppercase ${muted}`}>
              Profile — 01
            </span>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Yamin Mathew
            </h1>
            <p className={`mt-3 max-w-[330px] text-xs leading-relaxed sm:max-w-[360px] sm:text-sm ${muted}`}>
              Graphic Designer &amp; Creative Content Creator crafting bold brands,
              visuals, and digital experiences.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${cardBg}`}
              >
                <MapPin className="h-3 w-3 opacity-70" />
                Kerala, India / Remote
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${cardBg}`}
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3 opacity-70" />
                )}
                {copied ? "Copied" : EMAIL}
              </button>
            </div>
          </div>
        </section>

        {/* Box 2: Pillars Grid */}
        <section className={`relative border-b ${border}`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          <div className={`divide-y ${dark ? "divide-neutral-800" : "divide-neutral-200/80"}`}>
            {PILLARS.map((item) => (
              <div key={item.index} className="grid grid-cols-1 gap-2 px-6 py-7 sm:grid-cols-12 sm:gap-4 sm:px-8">
                <div className="flex items-baseline gap-2.5 sm:col-span-4">
                  <span className="font-mono text-[11px] font-semibold text-neutral-400 tabular-nums">
                    {item.index}
                  </span>
                  <span className={`font-mono text-[10px] font-medium tracking-[0.14em] uppercase ${muted}`}>
                    {item.label}
                  </span>
                </div>
                <div className="sm:col-span-8">
                  <h2 className="text-base font-bold tracking-tight sm:text-lg">
                    {item.title}
                  </h2>
                  <p className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${muted}`}>
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Box 3: Capabilities Matrix */}
        <section className={`relative border-b ${border}`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          <div className="px-6 py-6 sm:px-8">
            <div className="flex items-center justify-between pb-4">
              <span className={`font-mono text-[10px] font-medium tracking-[0.14em] uppercase ${muted}`}>
                04 — Capabilities
              </span>
              <span className={`font-mono text-[10px] tabular-nums ${muted}`}>
                01–05
              </span>
            </div>

            <div className={`grid grid-cols-1 divide-y border-t sm:grid-cols-2 sm:divide-y-0 ${dark ? "divide-neutral-800 border-neutral-800" : "divide-neutral-200/80 border-neutral-200/80"}`}>
              {CAPABILITIES.map((cap, i) => (
                <div
                  key={cap}
                  className={`flex items-center justify-between py-3 text-xs font-medium sm:text-sm ${
                    i % 2 === 0 ? `sm:border-r sm:pr-4 ${border}` : "sm:pl-4"
                  } ${border} sm:border-b`}
                >
                  <span className="flex items-center gap-3">
                    <span className={`font-mono text-[10px] tabular-nums ${muted}`}>
                      0{i + 1}
                    </span>
                    {cap}
                  </span>
                  <span className="opacity-30">+</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Box 4: Routing Doors */}
        <section className={`relative grid grid-cols-2 divide-x ${dark ? "divide-neutral-800" : "divide-neutral-200/80"}`}>
          <Link
            href="/showcase"
            className={`group flex items-center justify-between px-6 py-6 transition-colors sm:px-8 ${
              dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
            }`}
          >
            <div>
              <span className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                Next [W]
              </span>
              <div className="mt-1 text-base font-bold tracking-tight">Work Archive</div>
            </div>
            <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </Link>

          <Link
            href="/resume"
            className={`group flex items-center justify-between px-6 py-6 transition-colors sm:px-8 ${
              dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
            }`}
          >
            <div>
              <span className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}>
                View [R]
              </span>
              <div className="mt-1 text-base font-bold tracking-tight">Resume / CV</div>
            </div>
            <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </Link>
        </section>
      </div>

      {/* Inline Keyboard Shortcut Menu (matches original) */}
      <div
        aria-label="Keyboard shortcuts"
        className={`fixed right-6 bottom-[4.25rem] z-20 hidden items-center gap-2 font-mono text-[11px] lg:flex sm:right-8 ${muted}`}
      >
        <ShortcutMenuItem k="H" label="Home" dark={dark} onClick={() => router.push("/")} />
        <span aria-hidden="true" className="opacity-40">·</span>
        <ShortcutMenuItem k="W" label="Work" dark={dark} onClick={() => router.push("/showcase")} />
        <span aria-hidden="true" className="opacity-40">·</span>
        <ShortcutMenuItem k="R" label="Resume" dark={dark} onClick={() => router.push("/resume")} />
      </div>

      {/* Bottom Floating Social Dock */}
      <nav
        aria-label="Social links"
        className={`fixed bottom-12 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-2xl border p-1.5 shadow-lg backdrop-blur-md transition-colors ${
          dark
            ? "border-neutral-800 bg-neutral-900/90"
            : "border-neutral-200/90 bg-white/95"
        }`}
      >
        <DockIcon href="https://linkedin.com" label="LinkedIn" dark={dark}>
          <Linkedin className="h-4 w-4" />
        </DockIcon>
        <DockIcon href="https://instagram.com" label="Instagram" dark={dark}>
          <Instagram className="h-4 w-4" />
        </DockIcon>
        <DockIcon href="https://github.com" label="GitHub" dark={dark}>
          <Github className="h-4 w-4" />
        </DockIcon>
        <DockIcon href="https://wa.me/919876543210" label="WhatsApp" dark={dark}>
          <MessageCircle className="h-4 w-4" />
        </DockIcon>

        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label="Copy Email"
          className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
            dark
              ? "border-neutral-700 hover:bg-neutral-800"
              : "border-neutral-200/80 hover:bg-neutral-100"
          }`}
        >
          {copied ? (
            <Check className="h-4 w-4 text-emerald-500" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
          <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-blue-600" />
        </button>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-1.5 text-xs font-medium shadow-lg ${
            dark ? "bg-white text-neutral-900" : "bg-neutral-900 text-white"
          }`}
        >
          {toast}
        </div>
      )}

      {/* Footer */}
      <footer
        className={`fixed right-0 bottom-0 left-0 z-10 flex h-14 items-center justify-between px-6 font-mono text-[11px] font-medium backdrop-blur-sm sm:px-8 ${muted} ${
          dark ? "bg-[#0f1011]/80" : "bg-[#f9f9f7]/80"
        }`}
      >
        <span>© 2026 Yamin Mathew</span>
        <span>mathewyamin.space</span>
      </footer>
    </main>
  );
}

function Crosshair({ pos, dark }: { pos: string; dark: boolean }) {
  return (
    <span
      className={`pointer-events-none absolute ${pos} z-20 flex h-3.5 w-3.5 items-center justify-center font-mono text-xs leading-none ${
        dark ? "text-neutral-700" : "text-neutral-300"
      }`}
    >
      +
    </span>
  );
}

function DockIcon({
  href,
  label,
  dark,
  children,
}: {
  href: string;
  label: string;
  dark: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
        dark ? "hover:bg-neutral-800" : "hover:bg-neutral-100"
      }`}
    >
      {children}
    </a>
  );
}

function ShortcutMenuItem({
  k,
  label,
  dark,
  onClick,
}: {
  k: string;
  label: string;
  dark: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex cursor-pointer items-center gap-1.5 transition-colors ${
        dark ? "hover:text-neutral-100" : "hover:text-neutral-900"
      }`}
    >
      <kbd
        className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
          dark
            ? "border-neutral-800 bg-neutral-900/80 text-neutral-300 group-hover:border-neutral-600"
            : "border-neutral-200 bg-white/80 text-neutral-700 group-hover:border-neutral-400"
        }`}
      >
        {k}
      </kbd>
      <span>{label}</span>
    </button>
  );
}