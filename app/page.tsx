"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Linkedin, Instagram, Github, Mail, MapPin, Sun, Moon, Check, MessageCircle } from "lucide-react";

const EMAIL = "hello@mathewyamin.space";

const DOORS = [
  { key: "a", kbd: "A", label: "About", href: "/about", toast: "Navigating to About..." },
  { key: "w", kbd: "W", label: "Work", href: "/showcase", toast: "Opening Showcase..." },
  { key: "r", kbd: "R", label: "Resume", href: "/resume", toast: "Opening Resume / CV..." },
] as const;

type Track = { title: string; src: string };

export default function HomePage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Now Playing state
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isDark = mounted && resolvedTheme === "dark";

  const triggerToast = (message: string) => {
    setToast(message);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToast(null), 2000);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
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
      const match = DOORS.find((d) => d.key === e.key.toLowerCase());
      if (match) {
        triggerToast(match.toast);
        router.push(match.href);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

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

  return (
    <main className="relative grid min-h-dvh w-full grid-rows-[auto_1fr_auto] bg-[#f9f9f7] text-neutral-900 transition-colors duration-300 dark:bg-[#0f1011] dark:text-neutral-100">
      <audio
        ref={audioRef}
        src={currentTrack?.src}
        onEnded={nextTrack}
        preload="metadata"
      />

      {/* Top Bar */}
      <header className="flex h-16 items-center justify-between px-6 sm:px-8">
        <div className="flex items-center gap-3.5">
          <span className="text-sm font-bold tracking-tight sm:text-base">M.Y.</span>

          <button
            id="now-playing"
            type="button"
            onClick={togglePlay}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                nextTrack();
              }
            }}
            title="Toggle ambient preview (ArrowRight for next)"
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-1 font-[family-name:var(--font-inter)] text-[11px] transition-colors select-none ${
              isPlaying
                ? "border-neutral-300 bg-neutral-100/90 dark:border-neutral-700 dark:bg-neutral-800/70"
                : "border-transparent hover:border-neutral-300/70 dark:hover:border-neutral-800"
            }`}
          >
            <div className="flex h-[11px] w-[11px] items-end gap-[1.5px]">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-[11px] w-full rounded-[1px] transition-colors ${
                    isPlaying ? "animate-now-playing-eq bg-blue-500" : "bg-neutral-400 dark:bg-neutral-500"
                  }`}
                  style={{
                    transform: isPlaying ? undefined : `scaleY(${[5, 9, 4, 7][i] / 11})`,
                    transformOrigin: "bottom",
                    animationDelay: isPlaying ? `${[0, 0.18, 0.36, 0.12][i]}s` : "0s",
                  }}
                />
              ))}
            </div>
            <span className="max-w-[140px] truncate sm:max-w-[240px]">
              {currentTrack ? currentTrack.title : "No audio files"}
            </span>
          </button>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          aria-pressed={isDark}
          className="group relative inline-grid h-[30px] cursor-pointer grid-cols-[1fr_auto_1fr] items-center gap-[2px] rounded-full border border-neutral-900/12 bg-white/80 p-[3px] font-[family-name:var(--font-inter)] backdrop-blur-md transition-colors hover:border-neutral-900/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-white/12 dark:bg-neutral-900/80 dark:hover:border-white/30"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-[3px] left-[3px] h-[22px] w-[24px] rounded-full transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.35,0.64,1)] ${
              isDark
                ? "translate-x-[35px] bg-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
                : "translate-x-0 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
            }`}
          />
          <Sun
            className={`relative z-10 h-[20px] w-[22px] transition-[transform,opacity] duration-300 ${
              !isDark
                ? "scale-100 text-neutral-900"
                : "scale-90 text-neutral-100/35"
            }`}
          />
          <span aria-hidden="true" className="relative z-10 px-[1px] text-[11px] opacity-25">
            /
          </span>
          <Moon
            className={`relative z-10 h-[20px] w-[22px] transition-[transform,opacity] duration-300 ${
              isDark
                ? "scale-100 text-neutral-100"
                : "scale-90 text-neutral-900/35"
            }`}
          />
        </button>
      </header>

      {/* Centered Lobby Anchor (optically balanced lower) */}
      <section className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center px-6 pt-10 pb-6 text-center sm:pt-30 sm:pb-8">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-[4.25rem] md:leading-[1.05]">
          Yamin Mathew
        </h1>

        <p className="mt-4 max-w-lg font-[family-name:var(--font-inter)] text-base leading-relaxed text-neutral-600 sm:text-[17px] dark:text-neutral-400">
          Explore, experiment, design, build, and occasionally get carried away by an idea that just might work.
        </p>

        <div className="mt-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200/90 bg-white/85 px-4 py-1.5 font-[family-name:var(--font-inter)] text-xs font-medium text-neutral-700 sm:text-[13px] dark:border-neutral-800 dark:bg-neutral-900/75 dark:text-neutral-300">
            <MapPin className="h-3.5 w-3.5 opacity-70" />
            Kerala, India / Remote
          </span>
        </div>

        {/* Lobby Doors */}
        <nav
          aria-label="Primary sections"
          className="mt-10 flex items-center gap-4 sm:gap-6"
        >
          {DOORS.map((door, idx) => (
            <div key={door.key} className="flex items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => {
                  triggerToast(door.toast);
                  router.push(door.href);
                }}
                className="group flex cursor-pointer flex-col items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                <kbd className="flex h-8 w-8 items-center justify-center rounded-[11px] border border-neutral-200/90 bg-gradient-to-b from-white to-[#f6f6f4] font-[family-name:var(--font-inter)] text-[13px] leading-none font-semibold text-neutral-800 shadow-[0_3px_8px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.95)] transition-transform duration-150 group-hover:-translate-y-0.5 group-active:translate-y-[1px] group-active:shadow-[0_1px_2px_rgba(0,0,0,0.08),inset_0_1px_2px_rgba(0,0,0,0.08)] dark:border-neutral-700/80 dark:from-neutral-800 dark:to-neutral-900 dark:text-neutral-100 dark:shadow-[0_4px_10px_rgba(0,0,0,0.45),0_1px_2px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]">
                  {door.kbd}
                </kbd>
                <span className="font-[family-name:var(--font-inter)] text-[12px] font-normal tracking-[-0.01em] text-neutral-500 transition-colors group-hover:text-neutral-900 dark:text-neutral-400 dark:group-hover:text-neutral-100">
                  {door.label}
                </span>
              </button>

              {idx < DOORS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="mb-5 font-[family-name:var(--font-inter)] text-xs text-neutral-300 select-none dark:text-neutral-700"
                >
                  ·
                </span>
              )}
            </div>
          ))}
        </nav>
      </section>

      {/* Bottom Dock + Footer */}
      <div className="flex flex-col items-center gap-6 pb-2">
        <nav
          aria-label="Social links"
          className="flex items-center gap-1.5 rounded-2xl border border-neutral-200/90 bg-white/95 p-1.5 shadow-lg backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/90"
        >
          <DockIcon href="https://linkedin.com" label="LinkedIn">
            <Linkedin className="h-4 w-4" />
          </DockIcon>
          <DockIcon href="https://instagram.com" label="Instagram">
            <Instagram className="h-4 w-4" />
          </DockIcon>
          <DockIcon href="https://github.com" label="GitHub">
            <Github className="h-4 w-4" />
          </DockIcon>
          <DockIcon href="https://wa.me/919876543210" label="WhatsApp">
            <MessageCircle className="h-4 w-4" />
          </DockIcon>

          <div className="group relative">
            <div className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-neutral-800 opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100">
              Click to copy email • {EMAIL}
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy Email"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-200/80 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Mail className="h-4 w-4" />
              )}
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-blue-600" />
            </button>
          </div>
        </nav>

        <footer className="flex h-12 w-full items-center justify-between px-6 font-[family-name:var(--font-inter)] text-[11px] font-medium text-neutral-500 sm:px-8 dark:text-neutral-400">
          <span>© 2026 Yamin Mathew</span>
          <span>mathewyamin.space</span>
        </footer>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-white dark:text-neutral-900">
          {toast}
        </div>
      )}

      <style jsx global>{`
        @keyframes now-playing-eq {
          0%, 100% { transform: scaleY(0.27); }
          50% { transform: scaleY(1); }
        }
        .animate-now-playing-eq {
          animation: now-playing-eq 1.1s ease-in-out infinite;
          transform-origin: bottom;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-now-playing-eq {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}

function DockIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
    >
      {children}
    </a>
  );
}