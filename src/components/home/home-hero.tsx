'use client'

/* eslint-disable @next/next/no-img-element */

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'

export type HeroGallery = {
    id: string
    slug: string
    title: string
    subtitle: string | null
    src: string | null
}

const INTERVAL = 6000
const TOUCH_RESUME_DELAY = 5000
const NAVIGATE_DELAY = 450

export function HomeHero({ galleries, fallbackSrc }: { galleries: HeroGallery[]; fallbackSrc: string | null }) {
    const router = useRouter()
    const count = galleries.length
    const [active, setActive] = useState(0)
    const [hovered, setHovered] = useState(false)
    const [interacting, setInteracting] = useState(false)
    const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set())
    const [metrics, setMetrics] = useState({ step: 0, max: 0 })

    const viewportRef = useRef<HTMLDivElement>(null)
    const trackRef = useRef<HTMLOListElement>(null)
    const resumeTimer = useRef<number | undefined>(undefined)
    const navTimer = useRef<number | undefined>(undefined)
    const touch = useRef<{ x: number; y: number } | null>(null)

    const paused = hovered || interacting

    const go = useCallback(
        (next: number) => setActive(((next % count) + count) % count),
        [count]
    )

    // Single autoplay timer: restarted whenever the active card or pause state changes.
    useEffect(() => {
        if (count < 2 || paused) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const timer = window.setTimeout(() => setActive(a => (a + 1) % count), INTERVAL)
        return () => window.clearTimeout(timer)
    }, [active, paused, count])

    useEffect(() => () => {
        window.clearTimeout(resumeTimer.current)
        window.clearTimeout(navTimer.current)
    }, [])

    // Measure card step and maximum track offset (responsive card widths).
    useLayoutEffect(() => {
        const viewport = viewportRef.current
        const track = trackRef.current
        if (!viewport || !track) return
        const measure = () => {
            const cards = track.children
            if (cards.length === 0) return
            const first = cards[0] as HTMLElement
            const second = cards[1] as HTMLElement | undefined
            const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth
            const max = Math.max(0, track.scrollWidth - viewport.clientWidth)
            setMetrics(prev => (prev.step === step && prev.max === max ? prev : { step, max }))
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(viewport)
        return () => observer.disconnect()
    }, [count])

    const offset = Math.min(active * metrics.step, metrics.max)

    const pauseForTouch = () => {
        window.clearTimeout(resumeTimer.current)
        setInteracting(true)
    }
    const resumeAfterTouch = () => {
        window.clearTimeout(resumeTimer.current)
        resumeTimer.current = window.setTimeout(() => setInteracting(false), TOUCH_RESUME_DELAY)
    }

    const markFailed = (id: string) =>
        setFailed(prev => (prev.has(id) ? prev : new Set(prev).add(id)))

    function openGallery(e: MouseEvent<HTMLAnchorElement>, index: number, href: string) {
        // Let modified clicks (new tab, etc.) behave normally.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        setActive(index)
        setInteracting(true)
        window.clearTimeout(navTimer.current)
        navTimer.current = window.setTimeout(() => router.push(href), NAVIGATE_DELAY)
    }

    const current = galleries[active]

    return (
        <section
            className="relative isolate h-[100svh] min-h-[640px] w-full overflow-hidden bg-night text-ivory"
            aria-label="Nomad Studio, wedding and event photography"
        >
            {/* Background: one layer per gallery, crossfaded */}
            <div className="absolute inset-0 -z-10" aria-hidden>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,#4a3420_0%,#1d150e_55%,#120f0b_100%)]" />
                {count === 0 && fallbackSrc && (
                    <img src={fallbackSrc} alt="" className="absolute inset-0 h-full w-full object-cover" />
                )}
                {galleries.map((gallery, i) =>
                    gallery.src && !failed.has(gallery.id) ? (
                        <img
                            key={gallery.id}
                            src={gallery.src}
                            alt=""
                            loading={i === 0 ? 'eager' : 'lazy'}
                            fetchPriority={i === 0 ? 'high' : 'auto'}
                            decoding="async"
                            onError={() => markFailed(gallery.id)}
                            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-[var(--ease-soft)] ${i === active ? 'animate-slow-zoom opacity-100' : 'opacity-0'}`}
                        />
                    ) : null
                )}
                {/* Readability scrims */}
                <div className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/45 to-night/5 max-md:from-night/55 max-md:via-night/35 max-md:to-night/25" />
                <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-night/70 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-night via-night/80 to-transparent md:h-1/2 md:via-night/30" />
            </div>

            <div className="relative mx-auto flex h-full max-w-[80rem] flex-col justify-end px-5 pb-6 md:px-10 md:pb-8 xl:justify-start xl:px-16 xl:pt-[clamp(7.5rem,15vh,9.5rem)]">
                {/* Copy */}
                <div className="max-w-[27rem] animate-fade-up md:max-w-[30rem] xl:max-w-[27rem]">
                    <p className="flex items-center gap-3 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-gold-soft md:text-[0.78rem]">
                        <span className="h-0.5 w-7 bg-gold md:w-10" aria-hidden />
                        Wedding &amp; Event Photography
                    </p>
                    <h1 className="mt-3 font-serif text-[2.6rem] font-medium uppercase leading-[0.98] tracking-[0.01em] sm:text-5xl xl:text-[clamp(2.8rem,3.7vw,3.6rem)]">
                        Weddings,
                        <br />
                        Told
                        <br />
                        Beautifully
                    </h1>
                    <p className="mt-5 max-w-[24rem] text-[0.95rem] leading-relaxed text-ivory/85 md:text-base">
                        Honest moments. Beautifully crafted stories. Photography for weddings,
                        celebrations and everything worth remembering.
                    </p>
                    <Link
                        href="/galleries"
                        className="group mt-6 inline-flex items-center gap-3 rounded-[3px] border border-gold px-5 py-3 text-[0.8rem] font-medium uppercase tracking-[0.06em] text-gold-soft transition-colors duration-300 hover:bg-gold hover:text-night md:text-[0.88rem]"
                    >
                        Explore our stories
                        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </Link>
                </div>

                {/* Gallery card carousel */}
                {count === 0 ? (
                    <div className="mt-8 max-w-sm border-l-2 border-gold/70 py-1 pl-4 text-sm text-ivory/75 xl:absolute xl:bottom-14 xl:right-16 xl:mt-0">
                        Our latest stories are being edited.{' '}
                        <Link href="/book" className="text-gold-soft underline-offset-4 hover:underline">Enquire about your date</Link>
                    </div>
                ) : (
                    <div
                        className="-mx-5 mt-7 md:mx-0 xl:absolute xl:bottom-[clamp(1.5rem,5vh,3.25rem)] xl:left-[31%] xl:right-16 xl:mt-0"
                        aria-roledescription="carousel"
                        aria-label="Featured stories"
                        onMouseEnter={() => setHovered(true)}
                        onMouseLeave={() => setHovered(false)}
                        onFocus={() => setHovered(true)}
                        onBlur={e => {
                            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false)
                        }}
                    >
                        <div className="flex items-center gap-2 md:gap-3">
                            {count > 1 && (
                                <div className="hidden shrink-0 md:block">
                                    <ArrowButton label="Previous story" onClick={() => go(active - 1)} direction="prev" />
                                </div>
                            )}
                            <div
                                ref={viewportRef}
                                className="min-w-0 flex-1 overflow-hidden py-3 [touch-action:pan-y]"
                                onTouchStart={e => {
                                    pauseForTouch()
                                    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
                                }}
                                onTouchEnd={e => {
                                    const start = touch.current
                                    touch.current = null
                                    resumeAfterTouch()
                                    if (!start) return
                                    const dx = e.changedTouches[0].clientX - start.x
                                    const dy = e.changedTouches[0].clientY - start.y
                                    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1))
                                }}
                            >
                                <ol
                                    ref={trackRef}
                                    className="flex gap-3 px-6 transition-transform duration-700 ease-[var(--ease-soft)] will-change-transform md:gap-4 md:px-4"
                                    style={{ transform: `translate3d(${-offset}px,0,0)` }}
                                >
                                    {galleries.map((gallery, i) => {
                                        const isActive = i === active
                                        const href = `/galleries/${gallery.slug}`
                                        return (
                                            <li
                                                key={gallery.id}
                                                className="w-[42vw] max-w-[11.5rem] shrink-0 sm:w-[12rem] sm:max-w-none md:w-[12.5rem] xl:w-[clamp(10rem,11.2vw,12.5rem)]"
                                                aria-roledescription="slide"
                                                aria-label={`${i + 1} of ${count}`}
                                            >
                                                <Link
                                                    href={href}
                                                    onClick={e => openGallery(e, i, href)}
                                                    aria-current={isActive ? 'true' : undefined}
                                                    className={[
                                                        'group relative block aspect-[1/0.92] -skew-x-[9deg] overflow-hidden rounded-[10px] border transition-[border-color,box-shadow,transform] duration-500',
                                                        isActive
                                                            ? 'border-gold shadow-[0_0_0_1px_rgba(217,171,82,0.45),0_0_26px_rgba(217,171,82,0.4)]'
                                                            : 'border-ivory/15 hover:border-gold/60',
                                                    ].join(' ')}
                                                >
                                                    {/* Counter-skew so the photo and text stay upright */}
                                                    <div className="absolute inset-0 scale-[1.22] skew-x-[9deg]">
                                                        {gallery.src && !failed.has(gallery.id) ? (
                                                            <img
                                                                src={gallery.src}
                                                                alt=""
                                                                loading={i < 4 ? 'eager' : 'lazy'}
                                                                decoding="async"
                                                                onError={() => markFailed(gallery.id)}
                                                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3a2a1b] to-night font-serif text-4xl text-gold/60">
                                                                {gallery.title.charAt(0)}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="absolute inset-0 bg-gradient-to-t from-night/95 via-night/30 to-transparent" />
                                                    <div className="absolute inset-x-0 bottom-0 skew-x-[9deg] px-4 pb-3.5 md:px-5">
                                                        <p className="truncate text-[0.88rem] font-medium leading-tight text-ivory md:text-[0.95rem]">{gallery.title}</p>
                                                        {gallery.subtitle && (
                                                            <p className="mt-1 truncate text-[0.74rem] text-ivory/75 md:text-[0.8rem]">{gallery.subtitle}</p>
                                                        )}
                                                        <span aria-hidden className={`mt-2 block h-0.5 bg-gold transition-all duration-500 ${isActive ? 'w-9' : 'w-6 opacity-80'}`} />
                                                    </div>
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ol>
                            </div>

                            {count > 1 && (
                                <div className="hidden shrink-0 md:block">
                                    {active === count - 1 ? (
                                        <ViewAllLink />
                                    ) : (
                                        <ArrowButton label="Next story" onClick={() => go(active + 1)} direction="next" />
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Phones have no arrows: offer "View all" once the last card is reached */}
                        {count > 1 && active === count - 1 && (
                            <div className="flex justify-end px-6 md:hidden">
                                <ViewAllLink />
                            </div>
                        )}

                        <p className="sr-only" aria-live={paused ? 'polite' : 'off'}>
                            {current ? `Showing ${current.title}` : ''}
                        </p>
                    </div>
                )}
            </div>
        </section>
    )
}

function ArrowButton({ label, onClick, direction }: { label: string; onClick: () => void; direction: 'next' | 'prev' }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/80 text-ivory transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-night"
        >
            <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                    d={direction === 'next' ? 'M5 2l5 5-5 5' : 'M9 2L4 7l5 5'}
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </button>
    )
}

function ViewAllLink() {
    return (
        <Link
            href="/galleries"
            className="inline-flex h-10 animate-fade-up items-center gap-2 whitespace-nowrap rounded-full border border-gold px-4 text-[0.78rem] font-medium uppercase tracking-[0.08em] text-gold-soft transition-colors duration-300 [animation-duration:0.4s] hover:bg-gold hover:text-night"
        >
            View all <span aria-hidden>→</span>
        </Link>
    )
}
