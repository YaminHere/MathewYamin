'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef } from 'react'
import type { CanvasProject } from './project-library'

const PREVIEW_WIDTH = 1100
const PREVIEW_HEIGHT = 520
const PADDING = 80

export function CanvasPreview({
    projects,
    href = '/work?from=home',
}: {
    projects: CanvasProject[]
    href?: string
}) {
    const projectRefs = useRef<Record<string, HTMLDivElement | null>>({})
    const previewRef = useRef<HTMLDivElement | null>(null)

    const validProjects = useMemo(
        () =>
            projects.filter(
                (project) =>
                    Boolean(project.thumbnail?.src) &&
                    Number.isFinite(project.position?.x) &&
                    Number.isFinite(project.position?.y)
            ),
        [projects]
    )

    useEffect(() => {
        if (!validProjects.length) return
        const preview = previewRef.current
        if (!preview) return

        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches

        let animationFrame: number | null = null
        let elapsed = 0
        let lastTime = 0

        const applyTransforms = (timeSeconds: number) => {
            validProjects.forEach((project, index) => {
                const element = projectRefs.current[project.id]
                if (!element) return

                const offset = index * 1.73
                const speed = 0.22 + (index % 4) * 0.035

                const x =
                    Math.sin(timeSeconds * speed + offset) *
                    (18 + (index % 3) * 5)
                const y =
                    Math.cos(timeSeconds * speed * 0.72 + offset) *
                    (14 + (index % 4) * 4)
                const rotation =
                    Math.sin(timeSeconds * speed * 0.55 + offset) * 1

                element.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) rotate(${rotation}deg)`
            })
        }

        applyTransforms(0)
        if (reducedMotion) return

        const animate = (now: number) => {
            if (!lastTime) {
                lastTime = now
            } else {
                elapsed += now - lastTime
            }
            lastTime = now

            applyTransforms(elapsed / 1000)
            animationFrame = requestAnimationFrame(animate)
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                if (animationFrame === null) {
                    lastTime = 0
                    animationFrame = requestAnimationFrame(animate)
                }
            } else if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame)
                animationFrame = null
                lastTime = 0
            }
        })

        observer.observe(preview)

        return () => {
            observer.disconnect()
            if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame)
            }
        }
    }, [validProjects])

    if (!validProjects.length) {
        return (
            <div className="flex h-[240px] w-full items-center justify-center rounded-2xl border border-dashed border-zinc-300 font-mono text-[11px] text-zinc-500 md:h-[420px] dark:border-zinc-800">
                No canvas nodes with thumbnails available
            </div>
        )
    }

    const xs = validProjects.map((p) => p.position.x)
    const ys = validProjects.map((p) => p.position.y)

    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)

    const sourceWidth = Math.max(maxX - minX, 1)
    const sourceHeight = Math.max(maxY - minY, 1)

    const scaleX = (PREVIEW_WIDTH - PADDING * 2) / sourceWidth
    const scaleY = (PREVIEW_HEIGHT - PADDING * 2) / sourceHeight
    const previewScale = Math.min(scaleX, scaleY, 0.75)

    const scaledWidth = sourceWidth * previewScale
    const scaledHeight = sourceHeight * previewScale

    return (
        <Link
            href={href}
            className="group block h-full w-full overflow-hidden rounded-lg border border-zinc-200/70 bg-zinc-50 dark:border-zinc-800/70 dark:bg-zinc-950"
        >
            <div
                ref={previewRef}
                className="relative h-full min-h-[240px] overflow-hidden"
            >
                <div
                    className="absolute"
                    style={{
                        width: PREVIEW_WIDTH,
                        height: PREVIEW_HEIGHT,
                        left: `calc(50% - ${PREVIEW_WIDTH / 2}px)`,
                        top: `calc(50% - ${PREVIEW_HEIGHT / 2}px)`,
                    }}
                >
                    {validProjects.map((project) => {
                        const thumbnail = project.thumbnail!
                        const baseX =
                            (project.position.x - minX) * previewScale +
                            (PREVIEW_WIDTH - scaledWidth) / 2
                        const baseY =
                            (project.position.y - minY) * previewScale +
                            (PREVIEW_HEIGHT - scaledHeight) / 2

                        return (
                            <div
                                key={project.id}
                                ref={(element) => {
                                    projectRefs.current[project.id] = element
                                }}
                                className="absolute w-[90px] overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm transition-shadow duration-500 group-hover:shadow-md md:w-[165px] dark:border-white/10 dark:bg-zinc-900"
                                style={{
                                    left: baseX,
                                    top: baseY,
                                    transform: 'translate3d(-50%, -50%, 0)',
                                }}
                            >
                                {thumbnail.type === 'video' ? (
                                    <video
                                        src={thumbnail.src}
                                        preload="metadata"
                                        muted
                                        playsInline
                                        className="aspect-video w-full object-cover"
                                    />
                                ) : (
                                    <img
                                        src={thumbnail.src}
                                        alt={project.title}
                                        loading="eager"
                                        decoding="async"
                                        className="aspect-video w-full object-cover"
                                    />
                                )}

                                <div className="px-2 py-1.5">
                                    <p className="truncate text-[8px] uppercase tracking-[0.1em] text-black/40 dark:text-white/40">
                                        {project.title}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="pointer-events-none absolute right-5 bottom-5 rounded-full bg-black px-3 py-1.5 text-[9px] uppercase tracking-[0.12em] text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    Explore full portfolio ↗
                </div>
            </div>
        </Link>
    )
}