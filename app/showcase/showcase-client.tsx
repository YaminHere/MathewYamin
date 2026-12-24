"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { CanvasPreview } from "@/app/work/canvas-preview";
import type { CanvasProject } from "@/app/work/project-library";
import {
  ArrowUpRight,
  Check,
  Github,
  Instagram,
  Layers,
  Linkedin,
  Mail,
  MessageCircle,
  Moon,
  Sun,
} from "lucide-react";

const EMAIL = "hello@mathewyamin.space";

type FeaturedProject = {
  index: string;
  slug: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  highlight: string;
};

const FEATURED_WORKS: FeaturedProject[] = [
  {
    index: "01",
    slug: "footbae-campaign",
    title: "Footbae",
    category: "Featured Campaign",
    year: "2026",
    role: "Art Direction & Outdoor Systems",
    summary:
      "Large-format billboard direction and bilingual footwear concepts across Pala and Thodupuzha, anchored by high-contrast typography.",
    highlight: "40×25 Landscape Billboard",
  },
  {
    index: "02",
    slug: "xaviers-design",
    title: "Xaviers Design",
    category: "Featured Web System",
    year: "2026",
    role: "UI Architecture & Token System",
    summary:
      "Responsive web presence built around a DESIGN.md token set, interactive service finders, and structured inquiry flows.",
    highlight: "Astro + Tokenized UI",
  },
  {
    index: "03",
    slug: "mattel-estate-coffee",
    title: "Mattel Estate",
    category: "Featured Packaging",
    year: "2026",
    role: "Packaging, Copy & Brew Guide",
    summary:
      "Estate coffee packaging direction balancing tactile shelf presence, narrative restraint, and clear preparation steps.",
    highlight: "Packaging & Editorial",
  },
];

export function ShowcaseClient({
  initialProjects,
  featuredProjects: initialFeaturedProjects,
}: {
  initialProjects: CanvasProject[];
  featuredProjects: CanvasProject[];
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [canvasProjects, setCanvasProjects] =
    useState<CanvasProject[]>(initialProjects);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [featuredProjects, setFeaturedProjects] =
  useState<CanvasProject[]>(initialFeaturedProjects);

  const featuredCards = featuredProjects.map((project, index) => {
  const content = FEATURED_WORKS.find(
    (item) => item.slug === project.id
  );

  return {
    index: String(index + 1).padStart(2, "0"),
    slug: project.id,
    title: project.title,
    category:
      content?.category ??
      project.classifications?.[0] ??
      "Featured Work",
    year: String(project.year),
    role: content?.role ?? "Design & Development",
    summary:
      content?.summary ??
      project.homepage?.description ??
      project.description ??
      "",
    highlight:
      content?.highlight ??
      project.classifications?.join(" · ") ??
      "Selected Project",
      thumbnail: project.thumbnail,
  };
});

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

  // Optional background refresh from R2 API after initial SSR hydration
  useEffect(() => {
    let active = true;
    fetch("/api/work/projects")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { projects?: CanvasProject[] } | null) => {
  if (!active || !data?.projects) return;

  setFeaturedProjects(
    data.projects.filter(
      (project) => project.homepage?.featured === true
    )
  );

  const filtered = data.projects.filter(
    (project) => project.thumbnail?.src
  );

  if (filtered.length > 0) {
    setCanvasProjects(filtered);
  }
})
      .catch(() => {
        // Keep initialProjects if refresh fails
      });
    return () => {
      active = false;
    };
  }, []);

  // Keyboard shortcuts: H / Esc (Home), A (About), C (Canvas / Showcase), R (Resume)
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
      } else if (key === "c") {
        triggerToast("Opening infinite canvas...");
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
  const muted = dark ? "text-neutral-400" : "text-neutral-500";

  return (
    <main
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 ${
        dark ? "bg-[#0f1011] text-neutral-100" : "bg-[#f9f9f7] text-neutral-900"
      }`}
    >
      {/* Wide Swiss Grid Overlay Lines */}
      <div className="pointer-events-none fixed inset-0 z-0 grid grid-cols-[1fr_minmax(0,1152px)_1fr] grid-rows-[64px_1fr_56px]">
        <div className={`col-span-3 border-b ${border}`} />
        <div className={`border-r ${border}`} />
        <div className={`border-r ${border}`} />
        <div />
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
          <span
            className={`font-mono text-[11px] font-medium tracking-[0.14em] uppercase ${muted}`}
          >
            02 Featured Work
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/work?from=home"
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-medium transition-colors sm:inline-flex ${
              dark
                ? "border-neutral-800 bg-neutral-900/80 text-neutral-300 hover:border-neutral-600 hover:text-white"
                : "border-neutral-200 bg-white/80 text-neutral-700 hover:border-neutral-400 hover:text-neutral-950"
            }`}
          >
            <Layers className="h-3 w-3 opacity-70" />
            All Work Canvas
          </Link>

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
        </div>
      </header>

      {/* Wide Center Column Content (1152px Swiss rail) */}
      <div className="relative z-10 mx-auto w-full max-w-6xl pb-24">
        {/* Box 1: Masthead */}
        <section className={`relative border-b ${border}`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          <div className="flex flex-col justify-between gap-6 px-6 py-10 sm:flex-row sm:items-end sm:px-10">
            <div>
              <span
                className={`font-mono text-[10px] font-medium tracking-[0.16em] uppercase ${muted}`}
              >
                Selection — 03 Case Studies
              </span>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-6xl">
                Featured Work
              </h1>
            </div>

            <div className="flex flex-col gap-3 sm:items-end sm:text-right">
              <p className={`max-w-sm text-xs leading-relaxed sm:text-sm ${muted}`}>
                A deliberate shortlist before the full archive. Looking for every
                experiment and study?
              </p>
              <Link
                href="/work?from=home"
                className={`inline-flex items-center gap-2 font-mono text-[11px] font-medium transition-opacity hover:opacity-75 ${
                  dark ? "text-neutral-200" : "text-neutral-900"
                }`}
              >
                <span>Explore infinite canvas</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Box 2: Featured 3-Column Grid */}
        <section className={`relative border-b @container ${border}`}>
          <Crosshair pos="-bottom-[7px] -left-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />

          <div
            className={`grid grid-cols-1 lg:grid-cols-3 ${
            dark ? "divide-neutral-800" : "divide-neutral-200/80"
            }`}
          >
            {featuredCards.map((project) => (
              <Link
                key={project.slug}
                href={`/work/${project.slug}`}
                className={`group flex flex-col justify-between p-6 transition-colors sm:p-8 ${
                  dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                    <span className="text-neutral-400 tabular-nums">
                      {project.index}
                    </span>
                    <span className={muted}>{project.category}</span>
                  </div>

                 <div
                    className={`mt-5 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border ${
                        dark
                        ? "border-neutral-800 bg-neutral-900/80"
                        : "border-neutral-200/80 bg-neutral-100/80"
                    }`}
                    >
                    {project.thumbnail?.src ? (
                        project.thumbnail.type === "video" ? (
                        <video
                        src={project.thumbnail.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                        />
                        ) : (
                        <img
                            src={project.thumbnail.src}
                            alt={project.title}
                            className="h-full w-full object-cover"
                        />
                        )
                    ) : (
                        <span className="font-mono text-[10px] tracking-[0.16em] text-neutral-400 uppercase dark:text-neutral-500">
                        {project.highlight}
                        </span>
                    )}
                    </div>

                  <div className="mt-6 flex items-baseline justify-between gap-3">
                    <h2 className="text-2xl font-bold tracking-tight">
                      {project.title}
                    </h2>
                    <ArrowUpRight className="h-4 w-4 shrink-0 opacity-45 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </div>

                  <p className={`mt-2.5 text-sm leading-relaxed ${muted}`}>
                    {project.summary}
                  </p>
                </div>

                <div
                  className={`mt-7 flex items-center justify-between border-t pt-4 font-mono text-[10px] ${border} ${muted}`}
                >
                  <span>{project.role}</span>
                  <span className="tabular-nums">{project.year}</span>
                </div>
              </Link>
            ))}
            <div
            className="relative mt-[3.6875rem] mr-6 h-[calc(75cqw-2.25rem)] overflow-hidden sm:mt-[4.1875rem] sm:mr-8 sm:h-[calc(75cqw-3rem)] lg:h-[calc(25cqw-3rem)]"
            style={{
                gridColumn:
                featuredCards.length % 3 === 1
                    ? "span 2"
                    : featuredCards.length % 3 === 2
                    ? "span 1"
                    : "span 3",
            }}
            >
            <CanvasPreview projects={canvasProjects} />
            </div>
          </div>
        </section>

        {/* Box 3: Routing Doors */}
        <section
          className={`relative grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0 ${
            dark ? "divide-neutral-800" : "divide-neutral-200/80"
          }`}
        >
          <Link
            href="/about"
            className={`group flex items-center justify-between px-6 py-7 transition-colors sm:px-8 ${
              dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
            }`}
          >
            <div>
              <span
                className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}
              >
                Back [A]
              </span>
              <div className="mt-1 text-lg font-bold tracking-tight">About</div>
            </div>
            <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </Link>

          <Link
            href="/work?from=home"
            className={`group flex items-center justify-between px-6 py-7 transition-colors sm:px-8 ${
              dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
            }`}
          >
            <div>
              <span
                className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}
              >
                Canvas [C]
              </span>
              <div className="mt-1 text-lg font-bold tracking-tight">All Work</div>
            </div>
            <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </Link>

          <Link
            href="/resume"
            className={`group flex items-center justify-between px-6 py-7 transition-colors sm:px-8 ${
              dark ? "hover:bg-neutral-900/60" : "hover:bg-white/80"
            }`}
          >
            <div>
              <span
                className={`font-mono text-[10px] tracking-[0.14em] uppercase ${muted}`}
              >
                View [R]
              </span>
              <div className="mt-1 text-lg font-bold tracking-tight">Resume / CV</div>
            </div>
            <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </Link>
        </section>
      </div>

      {/* Inline Keyboard Shortcut Menu */}
      <div
        aria-label="Keyboard shortcuts"
        className={`fixed right-6 bottom-[4.25rem] z-20 hidden items-center gap-2 font-mono text-[11px] lg:flex sm:right-8 ${muted}`}
      >
        <ShortcutMenuItem k="H" label="Home" dark={dark} onClick={() => router.push("/")} />
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <ShortcutMenuItem k="A" label="About" dark={dark} onClick={() => router.push("/about")} />
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <ShortcutMenuItem k="C" label="Canvas" dark={dark} onClick={() => router.push("/showcase")} />
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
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