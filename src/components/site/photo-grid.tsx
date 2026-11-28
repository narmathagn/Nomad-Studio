'use client'

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export type GridPhoto = { id: string; src: string | null; alt: string }

const TILE =
    'group relative block w-full cursor-zoom-in overflow-hidden rounded-[10px] border border-[#ecc97f]/20 bg-[#1d1813] transition-colors duration-500 hover:border-[#d9ab52]/70'

/**
 * Editorial gallery layout: a feature mosaic (one large + two stacked)
 * beside the story details, a strip of six, then the remaining photographs
 * in a grid. Every tile opens the shared full-screen viewer.
 */
export function GalleryMosaic({ photos, children }: { photos: GridPhoto[]; children?: ReactNode }) {
    const [openIndex, setOpenIndex] = useState<number | null>(null)
    const triggers = useRef<(HTMLButtonElement | null)[]>([])

    const close = useCallback(() => {
        setOpenIndex(current => {
            if (current !== null) triggers.current[current]?.focus()
            return null
        })
    }, [])

    const tile = (index: number, className: string) => {
        const photo = photos[index]
        if (!photo) return null
        return (
            <button
                key={photo.id}
                ref={el => { triggers.current[index] = el }}
                type="button"
                onClick={() => setOpenIndex(index)}
                className={`${TILE} ${className}`}
                aria-label={`Open photograph ${index + 1} of ${photos.length}`}
            >
                <Tile photo={photo} eager={index < 3} />
            </button>
        )
    }

    const featured = photos.length > 2 ? 3 : 1
    const strip = photos.slice(featured, featured + 6)
    const rest = photos.slice(featured + 6)

    return (
        <>
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
                {children && <div className="lg:col-span-4 lg:self-center">{children}</div>}
                {/* Feature mosaic: one large photograph and two stacked */}
                <div className={children ? 'lg:col-span-8' : 'lg:col-span-12'}>
                    {photos.length > 0 ? (
                        <div className="grid grid-cols-[1.9fr_1fr] grid-rows-2 gap-2.5 md:gap-3">
                            {tile(0, `row-span-2 ${photos.length > 2 ? 'aspect-[4/3.1]' : 'col-span-2 aspect-[16/9]'}`)}
                            {photos.length > 2 && tile(1, 'h-full min-h-0')}
                            {photos.length > 2 && tile(2, 'h-full min-h-0')}
                        </div>
                    ) : null}
                </div>
            </div>

            {strip.length > 0 && (
                <div className="mt-2.5 grid grid-cols-3 gap-2.5 md:mt-3 md:gap-3 lg:grid-cols-6">
                    {strip.map((_, i) => tile(i + featured, 'aspect-[4/3.3]'))}
                </div>
            )}

            {rest.length > 0 && (
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:mt-3 md:gap-3 lg:grid-cols-4">
                    {rest.map((_, i) => tile(i + featured + 6, 'aspect-[4/5]'))}
                </div>
            )}

            {openIndex !== null && (
                <Lightbox photos={photos} index={openIndex} onIndex={setOpenIndex} onClose={close} />
            )}
        </>
    )
}

function Tile({ photo, eager }: { photo: GridPhoto; eager: boolean }) {
    const [failed, setFailed] = useState(false)
    if (!photo.src || failed) {
        return <span className="absolute inset-0 bg-gradient-to-br from-[#3a2a1b] to-[#120f0b]" aria-hidden />
    }
    return (
        <img
            src={photo.src}
            alt={photo.alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.03]"
        />
    )
}

function Lightbox({
    photos,
    index,
    onIndex,
    onClose,
}: {
    photos: GridPhoto[]
    index: number
    onIndex: (i: number) => void
    onClose: () => void
}) {
    const count = photos.length
    const dialogRef = useRef<HTMLDivElement>(null)
    const stripRef = useRef<HTMLDivElement>(null)
    const touchX = useRef<number | null>(null)

    const go = useCallback((delta: number) => onIndex((index + delta + count) % count), [index, count, onIndex])

    useEffect(() => {
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        dialogRef.current?.focus()
        return () => { document.body.style.overflow = previous }
    }, [])

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
            if (e.key === 'ArrowRight') go(1)
            if (e.key === 'ArrowLeft') go(-1)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [go, onClose])

    useEffect(() => {
        for (const offset of [1, -1]) {
            const src = photos[(index + offset + count) % count]?.src
            if (src) { const img = new Image(); img.src = src }
        }
        stripRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
    }, [index, count, photos])

    const photo = photos[index]

    return (
        <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Photograph viewer"
            tabIndex={-1}
            className="fixed inset-0 z-[70] flex flex-col bg-[#0d0b08]/[0.98] text-[#f6f2ec] outline-none animate-fade-up [animation-duration:0.35s]"
            onTouchStart={e => { touchX.current = e.touches[0].clientX }}
            onTouchEnd={e => {
                if (touchX.current === null) return
                const delta = e.changedTouches[0].clientX - touchX.current
                if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1)
                touchX.current = null
            }}
        >
            <div className="flex h-16 shrink-0 items-center justify-between px-4 md:px-8">
                <button type="button" onClick={onClose} className="-ml-2 p-3 text-xl text-[#f6f2ec]/85 hover:text-[#ecc97f]" aria-label="Close viewer">
                    ✕
                </button>
                <span className="text-sm tabular-nums text-[#f6f2ec]/75">
                    {index + 1} / {count}
                </span>
                <span className="w-11" aria-hidden />
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20">
                <img
                    key={photo.id}
                    src={photo.src ?? ''}
                    alt={photo.alt}
                    className="max-h-full max-w-full select-none rounded-[6px] object-contain animate-fade-up [animation-duration:0.5s]"
                    draggable={false}
                />
                {count > 1 && (
                    <>
                        <LightboxArrow side="left" onClick={() => go(-1)} />
                        <LightboxArrow side="right" onClick={() => go(1)} />
                    </>
                )}
            </div>

            {count > 1 && (
                <div ref={stripRef} className="flex shrink-0 gap-2 overflow-x-auto px-4 py-4 md:justify-center md:px-8">
                    {photos.map((p, i) => (
                        <button
                            key={p.id}
                            data-index={i}
                            type="button"
                            onClick={() => onIndex(i)}
                            aria-label={`Show photograph ${i + 1}`}
                            aria-current={i === index}
                            className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-[6px] border-2 transition-colors md:h-16 md:w-24 ${i === index ? 'border-[#d9ab52]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        >
                            {p.src && <img src={p.src} alt="" loading="lazy" className="h-full w-full object-cover" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

function LightboxArrow({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={side === 'left' ? 'Previous photograph' : 'Next photograph'}
            className={`absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-[#f6f2ec] backdrop-blur transition-colors hover:bg-[#d9ab52] hover:text-[#120f0b] ${side === 'left' ? 'left-3 md:left-6' : 'right-3 md:right-6'}`}
        >
            <svg aria-hidden width="16" height="16" viewBox="0 0 14 14" fill="none">
                <path d={side === 'right' ? 'M5 2l5 5-5 5' : 'M9 2L4 7l5 5'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </button>
    )
}
