"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Linkedin, Instagram, Github, Mail, MapPin, Sun, Moon } from "lucide-react";
import Image from "next/image";

const EMAIL = "hello@mathewyamin.space";

type Track = { title: string; src: string };

export default function HomePage() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [themeReady, setThemeReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Now Playing state
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const triggerToast = (message: string) => {
    setToast(message);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToast(null), 2000);
  };

  // Load saved or system theme preference
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialDark = saved ? saved === "dark" : prefersDark;
    setDark(initialDark);
    setThemeReady(true);
  }, []);

  useEffect(() => {
  if (!themeReady) return;
  document.documentElement.classList.toggle("dark", dark);
}, [dark, themeReady]);


  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  // Load tracks dynamically from public/audio/
  useEffect(() => {
  fetch("/api/tracks")
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data: Track[]) => {
      if (Array.isArray(data)) setTracks(data);
    })
    .catch(() => triggerToast("Could not load audio tracks"));
}, []);

  const currentTrack = tracks[trackIndex];

  // Play/pause when isPlaying or track changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
        triggerToast("Playback blocked or failed");
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, trackIndex, currentTrack]);

  const togglePlay = () => {
    if (!tracks.length) {
      triggerToast("No .mp3 files found in public/audio/");
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const nextTrack = () => {
    if (!tracks.length) return;
    setTrackIndex((prev) => (prev + 1) % tracks.length);
  };

  // Keyboard shortcuts: A (About), W (Work), R (Resume)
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
      if (key === "a") {
        triggerToast("Navigating to About...");
        router.push("/about");
      } else if (key === "w") {
        triggerToast("Opening Work archive...");
        router.push("/work");
      } else if (key === "r") {
        triggerToast("Opening Resume / CV...");
        router.push("/resume");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  // Cleanup pending timers and audio on unmount
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
      audioRef.current?.pause();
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
      data-theme={dark ? "dark" : "light"}
      className={`relative h-screen w-screen overflow-hidden transition-colors duration-300 select-none ${
        dark ? "bg-[#0f1011] text-neutral-100" : "bg-[#f9f9f7] text-neutral-900"
      }`}
    >
      <audio
        ref={audioRef}
        src={currentTrack?.src}
        onEnded={nextTrack}
        preload="metadata"
      />

      {/* Swiss Grid Overlay Lines (Original Row 2 Geometry) */}
      <div className="pointer-events-none fixed inset-0 z-0 grid grid-cols-[1fr_minmax(0,680px)_1fr] grid-rows-[64px_1fr_minmax(0,420px)_1fr_56px]">
        <div className={`col-span-3 border-b ${border}`} />
        <div className={`border-r ${border}`} />
        <div className={`border-r ${border}`} />
        <div />
        <div className={`relative border-t border-b border-r ${border}`}>
          <Crosshair pos="-top-[7px] -right-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />
        </div>
        <div className={`relative border-t border-b border-r ${border}`}>
          <Crosshair pos="-top-[7px] -right-[7px]" dark={dark} />
          <Crosshair pos="-bottom-[7px] -right-[7px]" dark={dark} />
        </div>
        <div className={`border-t border-b ${border}`} />
        <div className={`border-r ${border}`} />
        <div className={`border-r ${border}`} />
        <div />
        <div className={`col-span-3 border-t ${border}`} />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 flex h-16 items-center justify-between px-6 sm:px-8">
        <div className="flex items-center gap-4">
          <span className="text-base font-bold tracking-tight">M.Y.</span>

          {/* Now Playing Component */}
          <div
            id="now-playing"
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-all select-none hover:border-neutral-400/30 ${
              isPlaying
                ? dark
                  ? "border-neutral-700 bg-neutral-800/50"
                  : "border-neutral-300/50 bg-neutral-100/80"
                : "border-transparent"
            } ${dark ? "text-neutral-100" : "text-neutral-900"}`}
            role="button"
            tabIndex={0}
            onClick={togglePlay}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                togglePlay();
              } else if (e.key === "ArrowRight") {
                nextTrack();
              }
            }}
            title="Toggle ambient preview (ArrowRight for next)"
          >
            <div className="flex h-[11px] w-[11px] items-end gap-[1.5px]">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`w-full rounded-[1px] transition-colors ${
                    isPlaying
                      ? "animate-now-playing-eq bg-blue-500"
                      : "bg-neutral-500"
                  }`}
                  style={{
                    height: isPlaying ? "11px" : [5, 9, 4, 7][i] + "px",
                    animationDelay: isPlaying
                      ? [0, 0.18, 0.36, 0.12][i] + "s"
                      : "0s",
                  }}
                />
              ))}
            </div>
            <svg
              className={isPlaying ? "text-blue-500" : "text-neutral-500"}
              viewBox="0 0 16 16"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                d="M6 12.5V4.2l7-1.7v8.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="4.25" cy="12.5" r="1.75" />
              <circle cx="11.25" cy="10.8" r="1.75" />
            </svg>
            <span className="max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap sm:max-w-[220px]">
              {currentTrack ? currentTrack.title : "No audio files"}
            </span>
          </div>
        </div>

        {/* Minimal Swiss Theme Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            aria-pressed={dark}
            className={`swiss-theme-toggle group relative inline-grid h-[30px] cursor-pointer grid-cols-[1fr_auto_1fr] items-center gap-[2px] rounded-full border p-[3px] font-mono backdrop-blur-md transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              dark
                ? "border-white/12 bg-neutral-900/75 hover:border-white/30"
                : "border-neutral-900/12 bg-white/75 hover:border-neutral-900/30"
            }`}
          >
            {/* Sliding Thumb */}
            <span
              aria-hidden="true"
              className={`swiss-thumb pointer-events-none absolute top-[3px] left-[3px] z-0 h-[22px] w-[24px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.35,0.64,1)] ${
                dark
                  ? "translate-x-[35px] bg-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.08)] group-active:w-[26px] group-active:translate-x-[33px]"
                  : "translate-x-0 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)] group-active:w-[26px]"
              }`}
            />

            {/* Sun */}
            <Sun
              className={`relative z-10 h-[20px] w-[22px] place-items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                !themeReady || !dark
                  ? "rotate-0 scale-100 text-neutral-900"
                  : "rotate-45 scale-90 text-neutral-100/35"
              }`}
            />

            {/* Divider */}
            <span
              aria-hidden="true"
              className={`relative z-10 px-[1px] text-[11px] leading-none transition-colors duration-300 ${
                dark ? "text-white/22" : "text-neutral-900/22"
              }`}
            >
              /
            </span>

            {/* Moon */}
            <Moon
              className={`relative z-10 h-[20px] w-[22px] place-items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                dark
                  ? "rotate-0 scale-100 text-neutral-100"
                  : "-rotate-[18deg] scale-90 text-neutral-900/35"
              }`}
            />
          </button>
        </div>
      </header>

      {/* Minimal Inline Keyboard Shortcut Menu */}
      <div
        aria-label="Keyboard shortcuts"
        className={`fixed right-6 bottom-[4.25rem] z-10 hidden items-center gap-2 font-mono text-[11px] lg:flex sm:right-8 ${muted}`}
      >
        <ShortcutMenuItem
          k="A"
          label="About"
          dark={dark}
          onClick={() => router.push("/about")}
        />
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <ShortcutMenuItem
          k="W"
          label="Work"
          dark={dark}
          onClick={() => router.push("/work")}
        />
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <ShortcutMenuItem
          k="R"
          label="Resume"
          dark={dark}
          onClick={() => router.push("/resume")}
        />
      </div>

      {/* Grid-Aligned Content Layer */}
      <div className="relative z-10 grid h-[calc(100vh-120px)] grid-cols-[1fr_minmax(0,680px)_1fr] grid-rows-[1fr_minmax(0,420px)_1fr]">
        {/* Top-Center Grid Box (col-2, row-1): Duplicated Portrait + Text */}
        <div className="relative col-start-2 row-start-1 overflow-hidden">
          {/* Duplicated Hero Portrait */}
          <div className="pointer-events-none absolute right-0 bottom-0 z-0 h-full w-[320px]">
            <Image
              src="/profile.webp"
              alt=""
              aria-hidden="true"
              fill
              className={`origin-bottom-right scale-[1.0] object-contain object-right-bottom opacity-100 transition-all duration-300 ${
                dark ? "brightness-95 contrast-105" : "contrast-105"
              }`}
              style={{
                maskImage:
                  "linear-gradient(to bottom, black 78%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 78%, transparent 100%)",
              }}
            />
          </div>

          {/* Name, Bio & Location */}
          <div className="relative z-10 flex h-full flex-col items-start justify-center px-6 text-left">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Mathew Yamin
            </h1>

            <p className={`mt-2.5 max-w-md text-xs leading-relaxed sm:text-sm ${muted}`}>
              Graphic Designer &amp; Creative Content Creator crafting bold brands,
              visuals, and digital experiences.
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${cardBg}`}
              >
                <MapPin className="h-3 w-3 opacity-70" />
                Kerala, India / Remote
              </span>
            </div>
          </div>
        </div>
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

        <div className="group relative">
          <div
            className={`pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap opacity-0 shadow-sm transition-all group-hover:opacity-100 ${
              dark
                ? "border-neutral-700 bg-neutral-800 text-neutral-100"
                : "border-neutral-200 bg-white text-neutral-800"
            }`}
          >
            Click to copy email • {EMAIL}
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label="Copy Email"
            className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
              dark
                ? "border-neutral-700 hover:bg-neutral-800"
                : "border-neutral-200/80 hover:bg-neutral-100"
            }`}
          >
            {copied ? (
              <Mail className="h-4 w-4 text-emerald-500" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-blue-600" />
          </button>
        </div>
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
        className={`fixed right-0 bottom-0 left-0 z-10 flex h-14 items-center justify-between px-6 font-mono text-[11px] font-medium sm:px-8 ${muted}`}
      >
        <span>© 2026 Mathew Yamin</span>
        <span>mathewyamin.space</span>
      </footer>

      <style jsx global>{`
        @keyframes now-playing-eq {
          0%,
          100% {
            height: 3px;
          }
          50% {
            height: 11px;
          }
        }
        .animate-now-playing-eq {
          animation: now-playing-eq 1.1s ease-in-out infinite;
        }
      `}</style>
    </main>
  );
}

function Crosshair({ pos, dark }: { pos: string; dark: boolean }) {
  return (
    <span
      className={`pointer-events-none absolute ${pos} flex h-3.5 w-3.5 items-center justify-center font-mono text-xs leading-none ${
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