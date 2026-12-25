
"use client";

import { useEffect, useRef } from "react";

const SWARM_CONFIG = {
  cursorCount: 10,
  minCursorCount: 1,
  maxCursorCount: 40,
  entryDelay: 20,
  interactionDelay: 300,
  regroupDelay: 500,
};

const SWARM_COLORS = [
  "#4388ff",
  "#a477ff",
  "#35c995",
  "#f0a35e",
  "#ed7298",
  "#36b9c5",
  "#b18aeb",
  "#e5b84f",
];

type SwarmTask = {
  id: string;
  group: string;
  selector: string;
  weight: number;
  type: "assemble" | "place" | "reveal" | "draw" | "type" | "words";
};

const SWARM_TARGETS: SwarmTask[] = [
  // Header
  { id: "header-brand", group: "header", selector: '[data-swarm-part="header-brand"]', weight: 1.5, type: "reveal" },
  { id: "header-audio", group: "header", selector: '[data-swarm-part="header-audio"]', weight: 1.2, type: "assemble" },
  { id: "audio-equalizer", group: "header", selector: '[data-swarm-part="audio-equalizer"]', weight: 1, type: "place" },
  { id: "audio-track", group: "header", selector: '[data-swarm-part="audio-track"]', weight: 1, type: "reveal" },

  // Theme toggle
  { id: "theme-surface", group: "theme", selector: '[data-swarm-part="theme-surface"]', weight: 1.5, type: "assemble" },
  { id: "theme-icon", group: "theme", selector: '[data-swarm-part="theme-icon"]', weight: 1.2, type: "place" },

  // Hero
  { id: "title", group: "hero", selector: '[data-swarm="title"]', weight: 3, type: "type" },
  { id: "description", group: "hero", selector: '[data-swarm="description"]', weight: 2, type: "words" },

  // Location
  { id: "location-surface", group: "location", selector: '[data-swarm="location"]', weight: 1.5, type: "assemble" },
  { id: "location-icon", group: "location", selector: '[data-swarm-part="location-icon"]', weight: 1.2, type: "place" },
  { id: "location-text", group: "location", selector: '[data-swarm-part="location-text"]', weight: 1, type: "reveal" },

  // Navigation
  { id: "door-a-key", group: "door-a", selector: '[data-swarm-door="a"] [data-swarm-part="door-key"]', weight: 1.5, type: "assemble" },
  { id: "door-a-label", group: "door-a", selector: '[data-swarm-door="a"] [data-swarm-part="door-label"]', weight: 1, type: "reveal" },
  { id: "door-w-key", group: "door-w", selector: '[data-swarm-door="w"] [data-swarm-part="door-key"]', weight: 2, type: "assemble" },
  { id: "door-w-label", group: "door-w", selector: '[data-swarm-door="w"] [data-swarm-part="door-label"]', weight: 1.2, type: "reveal" },
  { id: "door-r-key", group: "door-r", selector: '[data-swarm-door="r"] [data-swarm-part="door-key"]', weight: 1.5, type: "assemble" },
  { id: "door-r-label", group: "door-r", selector: '[data-swarm-door="r"] [data-swarm-part="door-label"]', weight: 1, type: "reveal" },

  // Social dock
  { id: "dock-linkedin-surface", group: "dock-linkedin", selector: '[data-swarm-dock="linkedin"]', weight: 1, type: "assemble" },
  { id: "dock-linkedin-icon", group: "dock-linkedin", selector: '[data-swarm-dock="linkedin"] [data-swarm-part="dock-icon"]', weight: 1, type: "place" },
  { id: "dock-instagram-surface", group: "dock-instagram", selector: '[data-swarm-dock="instagram"]', weight: 1, type: "assemble" },
  { id: "dock-instagram-icon", group: "dock-instagram", selector: '[data-swarm-dock="instagram"] [data-swarm-part="dock-icon"]', weight: 1, type: "place" },
  { id: "dock-github-surface", group: "dock-github", selector: '[data-swarm-dock="github"]', weight: 1, type: "assemble" },
  { id: "dock-github-icon", group: "dock-github", selector: '[data-swarm-dock="github"] [data-swarm-part="dock-icon"]', weight: 1, type: "place" },
  { id: "dock-whatsapp-surface", group: "dock-whatsapp", selector: '[data-swarm-dock="whatsapp"]', weight: 1, type: "assemble" },
  { id: "dock-whatsapp-icon", group: "dock-whatsapp", selector: '[data-swarm-dock="whatsapp"] [data-swarm-part="dock-icon"]', weight: 1, type: "place" },
  { id: "dock-email-surface", group: "dock-email", selector: '[data-swarm-dock="email"]', weight: 1.2, type: "assemble" },
  { id: "dock-email-icon", group: "dock-email", selector: '[data-swarm-dock="email"] [data-swarm-part="dock-icon"]', weight: 1, type: "place" },
  { id: "dock-email-indicator", group: "dock-email", selector: '[data-swarm-part="dock-indicator"]', weight: 1, type: "place" },

  // Footer
  { id: "footer-copyright", group: "footer", selector: '[data-swarm-part="footer-copyright"]', weight: 1, type: "reveal" },
  { id: "footer-domain", group: "footer", selector: '[data-swarm-part="footer-domain"]', weight: 1, type: "reveal" },
];

function getSwarmTarget(task: SwarmTask): HTMLElement | null {
  return document.querySelector<HTMLElement>(task.selector);
}

function selectSwarmTargets(): SwarmTask[] {
  const stages: SwarmTask["type"][] = [
    "assemble",
    "place",
    "type",
    "words",
    "reveal",
    "draw",
  ];

  const grouped = new Map<string, SwarmTask[]>();

  SWARM_TARGETS.forEach((task) => {
    const group = grouped.get(task.group) ?? [];
    group.push(task);
    grouped.set(task.group, group);
  });

  const groupQueues = Array.from(grouped.values()).map((tasks) =>
    stages.flatMap((stage) =>
      tasks
        .filter((task) => task.type === stage)
        .map((task) => ({
          task,
          priority: Math.pow(Math.random(), 1 / task.weight),
        }))
        .sort((a, b) => b.priority - a.priority)
        .map(({ task }) => task)
    )
  );

  for (let i = groupQueues.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [groupQueues[i], groupQueues[j]] = [
      groupQueues[j],
      groupQueues[i],
    ];
  }

  const result: SwarmTask[] = [];

  while (groupQueues.some((queue) => queue.length > 0)) {
    groupQueues.forEach((queue) => {
      const task = queue.shift();
      if (task) result.push(task);
    });
  }

  return result;
}

export default function HomepageSwarm() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let cancelled = false;

    const frames = new Set<number>();
    const scheduleFrame = (callback: FrameRequestCallback) => {
      let id = 0;

      id = requestAnimationFrame((now) => {
        frames.delete(id);
        callback(now);
      });

      frames.add(id);
      return id;
    };
    const timers = new Map<ReturnType<typeof setTimeout>, () => void>();
    const activeTargets = new Set<HTMLElement>();
    const targetVisits = new Map<string, number>();
    const completedEffects = new Set<string>();

    const originalAgentColors = new Map<
      HTMLElement,
      { value: string; priority: string }
    >();

    const originalRevealStyles = new Map<
      HTMLElement,
      { clipPath: string; transition: string }
    >();

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          resolve();
        }, ms);

        timers.set(timer, resolve);
      });

    const moveCursor = (
      cursor: HTMLElement,
      from: { x: number; y: number },
      to: { x: number; y: number },
      duration: number
    ) =>
      new Promise<void>((resolve) => {
        const start = performance.now();

        const dx = to.x - from.x;
        const dy = to.y - from.y;

        const bend = Math.min(120, Math.abs(dx) * 0.16);
        const direction = dy >= 0 ? -1 : 1;

        const control = {
          x: from.x + dx * 0.5,
          y: from.y + dy * 0.5 + bend * direction,
        };

        const frame = (now: number) => {
          if (cancelled) return resolve();

          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const inverse = 1 - eased;

          const x =
            inverse * inverse * from.x +
            2 * inverse * eased * control.x +
            eased * eased * to.x;

          const y =
            inverse * inverse * from.y +
            2 * inverse * eased * control.y +
            eased * eased * to.y;

          cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;

          if (progress < 1) {
            scheduleFrame(frame);
          } else {
            resolve();
          }
        };

        scheduleFrame(frame);
      });

    const claimNextTask = async (
      targetQueue: SwarmTask[],
      activeGroups: Set<string>
    ): Promise<SwarmTask | null> => {
      while (!cancelled) {
        const index = targetQueue.findIndex(
          (task) => !activeGroups.has(task.group)
        );

        if (index !== -1) {
          const [task] = targetQueue.splice(index, 1);
          activeGroups.add(task.group);
          return task;
        }

        if (targetQueue.length === 0) return null;

        await wait(40);
      }

      return null;
    };

    const runSwarmCursor = async (
      cursor: HTMLElement,
      index: number,
      targetQueue: SwarmTask[],
      activeGroups: Set<string>
    ) => {
      const center = {
  x: window.innerWidth / 2,
  y: window.innerHeight * 0.48,
};

// Start from one of the four screen edges.
const edge = index % 4;
const lane = 0.2 + Math.random() * 0.6;

let position =
  edge === 0
    ? { x: -60, y: window.innerHeight * lane }
    : edge === 1
      ? { x: window.innerWidth + 60, y: window.innerHeight * lane }
      : edge === 2
        ? { x: window.innerWidth * lane, y: -60 }
        : { x: window.innerWidth * lane, y: window.innerHeight + 60 };

cursor.style.opacity = "1";
cursor.style.transform =
  `translate3d(${position.x}px, ${position.y}px, 0)`;

if (cancelled) return;

      while (!cancelled) {
        const task = await claimNextTask(targetQueue, activeGroups);
        if (!task) break;

        const cursorImage = cursor.querySelector<HTMLImageElement>(
          "[data-cursor-image]"
        );

        if (cursorImage) {
          cursorImage.src =
            task.type === "type" || task.type === "words"
              ? "/cursor-typing.svg"
              : "/Cursor.svg";
        }

        try {
          const target = getSwarmTarget(task);
          if (!target) continue;

          const rect = target.getBoundingClientRect();
          if (!rect.width || !rect.height) continue;

          const visitIndex = targetVisits.get(task.id) ?? 0;
          targetVisits.set(task.id, visitIndex + 1);

          const angle = visitIndex * 2.4;
          const spread = 22 + visitIndex * 7;

          const destination = {
            x: rect.left + rect.width / 2 + Math.cos(angle) * spread,
            y: rect.top + rect.height / 2 + Math.sin(angle) * spread,
          };

          const scatterAngle = Math.atan2(
            position.y - window.innerHeight * 0.48,
            position.x - window.innerWidth / 2
          );

          const scatterDistance = 90 + Math.random() * 100;

          const scatterPoint = {
            x: position.x + Math.cos(scatterAngle) * scatterDistance,
            y: position.y + Math.sin(scatterAngle) * scatterDistance,
          };

          await wait(Math.random() * 250);

          await moveCursor(cursor, position, scatterPoint, 300);

          if (cancelled) return;

          position = scatterPoint;

          const latestRect = target.getBoundingClientRect();

          if (!latestRect.width || !latestRect.height) continue;

          const latestDestination = {
            x: latestRect.left + latestRect.width / 2 + Math.cos(angle) * spread,
            y: latestRect.top + latestRect.height / 2 + Math.sin(angle) * spread,
          };

          await moveCursor(cursor, position, latestDestination, 650);

          if (cancelled) return;

          position = latestDestination;
          activeTargets.add(target);

          if (!completedEffects.has(task.id)) {
            completedEffects.add(task.id);

            if (task.type === "type") {
            const text = target.textContent ?? "";

            if (!target.hasAttribute("aria-label")) {
              target.setAttribute("aria-label", text);
            }

            let characters = Array.from(
              target.querySelectorAll<HTMLElement>("[data-swarm-char]")
            );

            // Create character spans only once.
            if (characters.length === 0) {
              characters = Array.from(text).map((character) => {
                const span = document.createElement("span");

                span.dataset.swarmChar = "true";
                span.textContent = character;
                span.style.opacity = "0";
                span.style.filter = "blur(3px)";
                span.style.transition =
                  "opacity 120ms ease, filter 120ms ease";

                return span;
              });

              target.replaceChildren(...characters);
            }

            // Reset characters if the animation is restarted.
            characters.forEach((character) => {
              character.style.opacity = "0";
              character.style.filter = "blur(3px)";
            });

            const fragments = target.querySelector<HTMLElement>(".swarm-fragments");

              if (target.id === "now-playing" && fragments) {
                fragments.classList.remove("swarm-fragments-active");

                // Restart the fragment animation.
                void fragments.offsetWidth;

                fragments.classList.add("swarm-fragments-active");

                setTimeout(() => {
                  fragments.classList.remove("swarm-fragments-active");
                }, 650);
              }

            target.classList.add("swarm-constructed");

            for (const character of characters) {
              if (cancelled) return;

              // Spaces retain their layout but don't need cursor movement.
              if (!character.textContent?.trim()) {
                character.style.opacity = "1";
                character.style.filter = "none";
                continue;
              }

              const rect = character.getBoundingClientRect();

              const destination = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              };

              await moveCursor(cursor, position, destination, 55);

              if (cancelled) return;

              position = destination;

              character.style.opacity = "1";
              character.style.filter = "none";
            }
          } else if (task.type === "words") {
            const text = target.textContent ?? "";

            if (!target.hasAttribute("aria-label")) {
              target.setAttribute("aria-label", text);
            }

            let words = Array.from(
              target.querySelectorAll<HTMLElement>("[data-swarm-word]")
            );

            // Split into words and whitespace while preserving the original layout.
            if (words.length === 0) {
              const tokens = text.match(/\S+|\s+/g) ?? [];

              const spans = tokens.map((token) => {
                const span = document.createElement("span");

                span.dataset.swarmWord = "true";
                span.textContent = token;
                span.style.opacity = "0";
                span.style.filter = "blur(3px)";
                span.style.transition =
                  "opacity 180ms ease, filter 180ms ease";

                return span;
              });

              target.replaceChildren(...spans);

              words = spans;
            }

            words.forEach((word) => {
              word.style.opacity = "0";
              word.style.filter = "blur(3px)";
            });

            target.classList.add("swarm-constructed");

            for (const word of words) {
              if (cancelled) return;

              // Preserve spaces without moving the cursor over them.
              if (!word.textContent?.trim()) {
                word.style.opacity = "1";
                word.style.filter = "none";
                continue;
              }

              const rect = word.getBoundingClientRect();

              const destination = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              };

              await moveCursor(cursor, position, destination, 100);

              if (cancelled) return;

              position = destination;

              word.style.opacity = "1";
              word.style.filter = "none";
            }
          } else if (task.type === "reveal") {
              const revealRect = target.getBoundingClientRect();
              const centerY = revealRect.top + revealRect.height / 2;
              const start = { x: revealRect.left - 12, y: centerY };
              const end = { x: revealRect.right + 12, y: centerY };

              originalRevealStyles.set(target, {
                clipPath: target.style.clipPath,
                transition: target.style.transition,
              });

              await moveCursor(cursor, position, start, 250);

              if (cancelled) return;

              position = start;

              target.style.transition = "none";
              target.style.clipPath = "inset(0 100% 0 0)";
              void target.offsetWidth;

              target.classList.add("swarm-constructed");

              target.style.transition =
                "clip-path 850ms cubic-bezier(0.2, 0.7, 0.3, 1)";

              const movement = moveCursor(cursor, position, end, 850);

              scheduleFrame(() => {
                if (!cancelled) {
                  target.style.clipPath = "inset(0 0 0 0)";
                }
              });

              await movement;

              if (cancelled) return;

              const original = originalRevealStyles.get(target);

              if (original) {
                target.style.clipPath = original.clipPath;
                target.style.transition = original.transition;
                originalRevealStyles.delete(target);
              }

              position = end;
            } else if (task.type === "assemble") {
              const previousColor = {
                value: target.style.getPropertyValue("--swarm-agent-color"),
                priority: target.style.getPropertyPriority("--swarm-agent-color"),
              };

              originalAgentColors.set(target, previousColor);

              const agentColor = getComputedStyle(cursor)
                .getPropertyValue("--agent-color")
                .trim();

              if (agentColor) {
                target.style.setProperty("--swarm-agent-color", agentColor);
              }

              target.classList.add("swarm-constructed");
              target.classList.add("swarm-assemble");

              await wait(650);

              if (cancelled) return;

              target.classList.remove("swarm-assemble");

              if (previousColor.value) {
                target.style.setProperty(
                  "--swarm-agent-color",
                  previousColor.value,
                  previousColor.priority
                );
              } else {
                target.style.removeProperty("--swarm-agent-color");
              }

              originalAgentColors.delete(target);
            } else if (task.type === "place") {
              target.classList.add("swarm-constructed");
              target.classList.add("swarm-place");

              await wait(450);

              if (cancelled) return;

              target.classList.remove("swarm-place");
            } else if (task.type === "draw") {
              target.classList.add("swarm-constructed");
              target.classList.add("swarm-draw");

              const drawRect = target.getBoundingClientRect();

              const end = {
                x: drawRect.right + 12,
                y: drawRect.top + drawRect.height / 2,
              };

              await moveCursor(cursor, position, end, 650);

              if (cancelled) return;

              position = end;

              await wait(200);

              target.classList.remove("swarm-draw");
            }
          } else {
            await wait(180);
          }
        } finally {
          if (cursorImage) {
            cursorImage.src = "/Cursor.svg";
          }
          activeGroups.delete(task.group);
        }
      }

      if (cancelled) return;

      // Preserve the existing exit behaviour.
      const exit = {
        x: index % 2 === 0
          ? window.innerWidth + 80
          : -80,
        y: position.y + (Math.random() - 0.5) * 100,
      };

      await moveCursor(cursor, position, exit, 500);

      cursor.style.opacity = "0";
    };

    const start = async () => {
      // Wait for the browser and homepage assets to finish loading.
      if (document.readyState !== "complete") {
        await new Promise<void>((resolve) => {
          window.addEventListener("load", () => resolve(), {
            once: true,
          });
        });
      }

      await document.fonts.ready;

      // Wait for non-lazy images to decode.
      const images = Array.from(document.images).filter(
        (image) => image.loading !== "lazy"
      );

      await Promise.all(
        images.map((image) =>
          image.decode().catch(() => undefined)
        )
      );

      // Allow the final layout to settle.
      await new Promise<void>((resolve) => {
        if (
          cancelled ||
          document.documentElement.dataset.homepageLoadingComplete === "true"
        ) {
          return resolve();
        }

        window.addEventListener(
          "homepage-loading-complete",
          () => resolve(),
          { once: true }
        );
      });

      if (cancelled) return;

      await wait(SWARM_CONFIG.entryDelay);

      if (cancelled) return;

      const cursors = Array.from(
        root.querySelectorAll<HTMLElement>("[data-cursor]")
      );

      const targetQueue = selectSwarmTargets();
      const activeGroups = new Set<string>();

      await Promise.all(
        cursors.map((cursor, index) =>
          runSwarmCursor(cursor, index, targetQueue, activeGroups)
        )
      );

      if (!cancelled) {
        root.style.opacity = "0";
        document.documentElement.removeAttribute("data-homepage-swarm");
      }
    };

    start();

    return () => {
      cancelled = true;

      frames.forEach(cancelAnimationFrame);
      frames.clear();

      timers.forEach((resolve, timer) => {
        clearTimeout(timer);
        resolve();
      });

      timers.clear();

      activeTargets.forEach((target) => {
        target.classList.remove(
          "swarm-focus",
          "swarm-assemble",
          "swarm-draw",
          "swarm-place"
        );
      });

      originalAgentColors.forEach((original, target) => {
        if (original.value) {
          target.style.setProperty(
            "--swarm-agent-color",
            original.value,
            original.priority
          );
        } else {
          target.style.removeProperty("--swarm-agent-color");
        }
      });

      originalRevealStyles.forEach((original, target) => {
        target.style.clipPath = original.clipPath;
        target.style.transition = original.transition;
      });
    };
  }, []);

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden="true"
        className="homepage-swarm"
      >
        {Array.from(
          { length: SWARM_CONFIG.cursorCount },
          (_, index) => (
            <div
              key={index}
              data-cursor={index}
              className="homepage-swarm-cursor"
              style={{
                "--agent-color":
                  SWARM_COLORS[index % SWARM_COLORS.length],
              } as React.CSSProperties}
            >
              <img
                src="/Cursor.svg"
                alt=""
                aria-hidden="true"
                draggable={false}
                className="homepage-swarm-pointer"
                data-cursor-image
              />
            </div>
          )
        )}
      </div>

      <style jsx global>{`
        .homepage-swarm {
          position: fixed;
          inset: 0;
          z-index: 60;
          pointer-events: none;
          overflow: hidden;
          opacity: 1;
          transition: opacity 500ms ease;
        }

        .homepage-swarm-cursor {
          position: fixed;
          top: 0;
          left: 0;
          display: flex;
          align-items: center;
          gap: 7px;
          opacity: 0;
          will-change: transform;
          color: var(--agent-color);
          filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.12));
        }

        .homepage-swarm-pointer {
          display: block;
          width: 15px;
          height: 16px;
          flex: none;
          object-fit: contain;
          user-select: none;
        }

        .homepage-swarm-cursor:has(img[src="/cursor-typing.svg"]) .homepage-swarm-pointer {
          width: 24px;
          height: 24px;
        }

        .homepage-swarm-label {
          padding: 4px 8px;
          border-radius: 5px;
          background: var(--agent-color);
          color: white;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.02em;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
        }

        /* Physical fragments that converge into the audio control. */
        .swarm-fragments {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          border-radius: inherit;
          opacity: 0;
        }

        .swarm-fragment {
          position: absolute;
          width: 25%;
          height: 100%;
          border: 1px solid var(--swarm-agent-color, #e5b84f);
          border-radius: 999px;
          opacity: 0;
        }

        .swarm-fragment-1 {
          left: 0;
        }

        .swarm-fragment-2 {
          left: 25%;
        }

        .swarm-fragment-3 {
          left: 50%;
        }

        .swarm-fragment-4 {
          left: 75%;
        }

        .swarm-fragments.swarm-fragments-active {
          opacity: 1;
        }

        .swarm-fragments-active .swarm-fragment {
          animation: swarm-fragment-assemble 650ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        .swarm-fragments-active .swarm-fragment-1 {
          --fragment-x: -35px;
          --fragment-y: -18px;
        }

        .swarm-fragments-active .swarm-fragment-2 {
          --fragment-x: 20px;
          --fragment-y: 25px;
        }

        .swarm-fragments-active .swarm-fragment-3 {
          --fragment-x: -20px;
          --fragment-y: -25px;
        }

        .swarm-fragments-active .swarm-fragment-4 {
          --fragment-x: 35px;
          --fragment-y: 18px;
        }

        @keyframes swarm-fragment-assemble {
          0% {
            transform: translate(var(--fragment-x), var(--fragment-y)) scale(0.65) rotate(12deg);
            opacity: 0;
          }

          35% {
            opacity: 1;
          }

          100% {
            transform: translate(0, 0) scale(1) rotate(0);
            opacity: 0;
          }
        }

        /* Animate the angle of the perimeter trace. */
        @property --swarm-angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }

        /* Assemble actual DOM surfaces without overriding transforms. */
        .swarm-assemble {
          position: relative;
          animation: swarm-assemble-in 650ms ease-out both;
        }

        .swarm-assemble::after {
          content: "";
          position: absolute;
          inset: -3px;
          padding: 1px;
          border-radius: inherit;
          pointer-events: none;

          background: conic-gradient(
            from var(--swarm-angle),
            transparent 0deg 300deg,
            var(--swarm-agent-color) 330deg 360deg
          );

          -webkit-mask:
            linear-gradient(#fff 0 0) content-box,
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;

          mask:
            linear-gradient(#fff 0 0) content-box,
            linear-gradient(#fff 0 0);
          mask-composite: exclude;

          animation: swarm-perimeter-trace 650ms linear both;
        }

        @keyframes swarm-perimeter-trace {
          from {
            --swarm-angle: 0deg;
            opacity: 1;
          }

          to {
            --swarm-angle: 360deg;
            opacity: 0;
          }
        }

        @keyframes swarm-assemble-in {
          0% {
            opacity: 0.55;
            filter: blur(1.5px);
          }

          70% {
            opacity: 1;
            filter: blur(0);
          }

          100% {
            opacity: 1;
            filter: none;
          }
        }

        /* Place components without overriding their existing transforms. */
        .swarm-place {
          animation: swarm-place-in 450ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        @keyframes swarm-place-in {
          0% {
            opacity: 0.2;
            clip-path: inset(0 45% 0 45%);
            filter: blur(2px);
          }

          70% {
            opacity: 1;
            clip-path: inset(0 0 0 0);
            filter: blur(0);
          }

          100% {
            opacity: 1;
            clip-path: inset(0 0 0 0);
            filter: none;
          }
        }

        /* Decorative details draw across their actual element. */
        .swarm-draw {
          animation: swarm-draw-in 650ms ease-out both;
        }

        @keyframes swarm-draw-in {
          from {
            opacity: 0.35;
            clip-path: inset(0 100% 0 0);
          }

          to {
            opacity: 1;
            clip-path: inset(0 0 0 0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .homepage-swarm {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
