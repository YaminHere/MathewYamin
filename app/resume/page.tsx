"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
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

const EXPERIENCE = [
  {
    period: "2024 — PRESENT",
    role: "Independent Graphic Designer & Web Developer",
    company: "Self-Employed / Freelance",
    location: "Kerala, India / Remote",
    points: [
      "Designing brand identities, packaging systems, billboard campaigns, and responsive commercial websites for regional and remote clients.",
      "Building front-end interfaces with Next.js, Astro, React, and Tailwind CSS anchored by explicit design-token systems.",
      "Managing end-to-end delivery from visual direction and prototyping through deployment and handoff.",
    ],
  },
  {
    period: "CONTRACT",
    role: "Creative & Design Contractor",
    company: "Filmframes Media",
    location: "Kerala, India",
    points: [
      "Collaborating on campaign visuals, brand collateral, and creative production across client briefs.",
    ],
  },
  {
    period: "PREVIOUS",
    role: "Graphic Designer & Creative Content Creator",
    company: "Kites Foundation",
    location: "Kerala, India",
    points: [
      "Produced graphic design assets, campaign creatives, and digital content aligned with organizational initiatives.",
    ],
  },
] as const;

const DISCIPLINES = [
  {
    index: "01",
    category: "DESIGN",
    items: [
      "Brand & Visual Identity",
      "Swiss & Editorial Grids",
      "Packaging & Print Collateral",
      "Campaign & Billboard Art Direction",
      "Motion Graphics (After Effects)",
    ],
  },
  {
    index: "02",
    category: "ENGINEERING",
    items: [
      "Next.js / React / TypeScript",
      "Astro & Tailwind CSS",
      "Design Systems & Tokens",
      "Figma to Production Workflows",
      "Responsive Web Performance",
    ],
  },
  {
    index: "03",
    category: "TOOLS",
    items: [
      "Figma",
      "Adobe Photoshop / Illustrator",
      "After Effects & CapCut",
      "VS Code / Git",
      "Anytype / Obsidian",
    ],
  },
] as const;

export default function ResumePage() {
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

  // Keyboard shortcuts: H / Esc (Home), A (About), W (Work)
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
      } else if (key === "a") {
        triggerToast("Navigating to About...");
        router.push("/about");
      } else if (key === "w") {
        triggerToast("Opening Work archive...");
        router.push("/showcase");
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
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 print:bg-white print:text-black ${
        dark ? "bg-[#0f1011] text-neutral-100" : "bg-[#f9f9f7] text-neutral-900"
      }`}
    >
      {/* Swiss Grid Overlay Lines */}
      <div className="pointer-events-none fixed inset-0 z-0 grid grid-cols-[1fr_minmax(0,680px)_1fr] grid-rows-[64px_1fr_56px] print:hidden">
        <div className={`col-span-3 border-b ${border}`} />
        <div className={`border-r ${border}`} />
        <div className={`border-r ${border}`} />
        <div />
        <div className={`col-span-3 border-t ${border}`} />
      </div>

      {/* Top Bar */}
      <header
        className={`sticky top-0 z-20 flex h-16 items-center justify-between border-b px-6 backdrop-blur-md transition-colors sm:px-8 print:hidden ${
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
          <span
            className={`font-mono text-[11px] font-medium tracking-[0.14em] uppercase ${muted}`}
          >
            03 Resume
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

      {/* Center Column Content (680px Swiss rail) */}
      <div className="relative z-10 mx-auto w-full max-w-[680px] pb-24 print:max-w-none print:pb-0">
        {/* Box 1: Masthead */}
        <section className={`relative border-b ${border} print:py-6`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          <div className="flex flex-col justify-between gap-6 px-6 py-9 sm:flex-row sm:items-end sm:px-8">
            <div>
              <span
                className={`font-mono text-[10px] font-medium tracking-[0.16em] uppercase ${muted}`}
              >
                Curriculum Vitae — 2026
              </span>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Yamin Mathew
              </h1>
              <p className={`mt-2.5 max-w-md text-xs leading-relaxed sm:text-sm ${muted}`}>
                Graphic Designer &amp; Creative Content Creator working across brand
                identity, editorial systems, and front-end web execution.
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
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors print:hidden ${cardBg}`}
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

            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-[11px] font-medium transition-opacity hover:opacity-90 print:hidden ${
                dark
                  ? "border-white bg-white text-neutral-950"
                  : "border-neutral-900 bg-neutral-900 text-white"
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              Save PDF
            </button>
          </div>
        </section>

        {/* Box 2: Experience Ledger */}
        <section className={`relative border-b ${border}`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          <div className={`flex items-center justify-between border-b px-6 py-3.5 sm:px-8 ${border}`}>
            <span
              className={`font-mono text-[10px] font-medium tracking-[0.14em] uppercase ${muted}`}
            >
              01 — Experience
            </span>
            <span className={`font-mono text-[10px] tabular-nums ${muted}`}>
              0{EXPERIENCE.length} Roles
            </span>
          </div>

          <div
            className={`divide-y ${
              dark ? "divide-neutral-800" : "divide-neutral-200/80"
            }`}
          >
            {EXPERIENCE.map((item) => (
              <div
                key={`${item.company}-${item.role}`}
                className="grid grid-cols-1 gap-3 px-6 py-7 sm:grid-cols-12 sm:gap-5 sm:px-8"
              >
                <div className="sm:col-span-4">
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-neutral-400 uppercase tabular-nums">
                    {item.period}
                  </p>
                  <p className={`mt-1 text-xs ${muted}`}>{item.location}</p>
                </div>

                <div className="sm:col-span-8">
                  <h2 className="text-base font-bold tracking-tight sm:text-lg">
                    {item.role}
                  </h2>
                  <p className={`mt-0.5 text-xs font-medium sm:text-sm ${muted}`}>
                    {item.company}
                  </p>
                  <ul className={`mt-3.5 space-y-2 text-xs leading-relaxed sm:text-sm ${muted}`}>
                    {item.points.map((point) => (
                      <li key={point} className="flex gap-2.5">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-neutral-400 dark:bg-neutral-600" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Box 3: Disciplines & Tools Matrix */}
        <section className={`relative border-b ${border}`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          <div
            className={`grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0 ${
              dark ? "divide-neutral-800" : "divide-neutral-200/80"
            }`}
          >
            {DISCIPLINES.map((group) => (
              <div key={group.index} className="px-6 py-6 sm:px-6">
                <div className="flex items-baseline gap-2 border-b pb-2.5 border-inherit">
                  <span className="font-mono text-[10px] font-semibold text-neutral-400 tabular-nums">
                    {group.index}
                  </span>
                  <span
                    className={`font-mono text-[10px] font-medium tracking-[0.14em] uppercase ${muted}`}
                  >
                    {group.category}
                  </span>
                </div>

                <ul className="mt-3.5 space-y-2 text-xs leading-relaxed">
                  {group.items.map((skill) => (
                    <li key={skill} className={muted}>
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Box 4: Routing Doors */}
        <section
          className={`relative grid grid-cols-2 divide-x print:hidden ${
            dark ? "divide-neutral-800" : "divide-neutral-200/80"
          }`}
        >
          <Link
            href="/about"
            className={`group flex items-center justify-between px-6 py-6 transition-colors sm:px-8 ${
              dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
            }`}
          >
            <div>
              <span
                className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}
              >
                Back [A]
              </span>
              <div className="mt-1 text-base font-bold tracking-tight">About</div>
            </div>
            <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </Link>

          <Link
            href="/showcase"
            className={`group flex items-center justify-between px-6 py-6 transition-colors sm:px-8 ${
              dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
            }`}
          >
            <div>
              <span
                className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}
              >
                View [W]
              </span>
              <div className="mt-1 text-base font-bold tracking-tight">Work Archive</div>
            </div>
            <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </Link>
        </section>
      </div>

      {/* Inline Keyboard Shortcut Menu */}
      <div
        aria-label="Keyboard shortcuts"
        className={`fixed right-6 bottom-[4.25rem] z-20 hidden items-center gap-2 font-mono text-[11px] lg:flex sm:right-8 print:hidden ${muted}`}
      >
        <ShortcutMenuItem k="H" label="Home" dark={dark} onClick={() => router.push("/")} />
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <ShortcutMenuItem k="A" label="About" dark={dark} onClick={() => router.push("/about")} />
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <ShortcutMenuItem k="W" label="Work" dark={dark} onClick={() => router.push("/showcase")} />
      </div>

      {/* Bottom Floating Social Dock */}
      <nav
        aria-label="Social links"
        className={`fixed bottom-12 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-2xl border p-1.5 shadow-lg backdrop-blur-md transition-colors print:hidden ${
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
          className={`fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-1.5 text-xs font-medium shadow-lg print:hidden ${
            dark ? "bg-white text-neutral-900" : "bg-neutral-900 text-white"
          }`}
        >
          {toast}
        </div>
      )}

      {/* Footer */}
      <footer
        className={`fixed right-0 bottom-0 left-0 z-10 flex h-14 items-center justify-between px-6 font-mono text-[11px] font-medium backdrop-blur-sm sm:px-8 print:hidden ${muted} ${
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