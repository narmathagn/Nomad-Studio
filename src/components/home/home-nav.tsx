'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { NomadLogo } from './logo'

// Pages that don't exist yet point at the closest existing route.
export const HOME_NAV: { href: string; label: string; match?: (path: string) => boolean }[] = [
    { href: '/', label: 'Home', match: p => p === '/' },
    { href: '/galleries', label: 'Weddings', match: p => p.startsWith('/galleries') },
    { href: '/services', label: 'Events', match: p => p.startsWith('/services') },
    { href: '/services', label: 'About' },
]

export function HomeNav() {
    const pathname = usePathname()
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!open) return
        document.body.style.overflow = 'hidden'
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
        window.addEventListener('keydown', onKey)
        return () => {
            document.body.style.overflow = ''
            window.removeEventListener('keydown', onKey)
        }
    }, [open])

    return (
        <>
            <header className="absolute inset-x-0 top-0 z-30">
                <div className="mx-auto flex max-w-[80rem] items-center justify-between px-5 pt-5 md:px-10 md:pt-6 xl:px-16">
                    <NomadLogo />

                    <nav aria-label="Main" className="hidden items-center gap-7 lg:flex xl:gap-8">
                        {HOME_NAV.map(item => {
                            const active = item.match?.(pathname) ?? false
                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`relative py-2 text-[0.9rem] transition-colors ${active ? 'text-ivory' : 'text-ivory/80 hover:text-gold-soft'}`}
                                >
                                    {item.label}
                                    <span
                                        aria-hidden
                                        className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-gold transition-transform duration-300 ${active ? 'scale-x-100' : 'scale-x-0'}`}
                                    />
                                </Link>
                            )
                        })}
                        <Link
                            href="/book"
                            className="ml-2 rounded-[3px] border border-gold px-4 py-2 text-[0.9rem] text-gold-soft transition-colors duration-300 hover:bg-gold hover:text-night"
                        >
                            Book a Shoot
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3 lg:hidden">
                        <Link href="/book" className="rounded-[3px] border border-gold px-3 py-2 text-sm text-gold-soft">
                            Book a Shoot
                        </Link>
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-label="Open menu"
                            aria-expanded={open}
                            aria-controls="home-menu"
                            className="-mr-2 flex h-11 w-11 flex-col items-center justify-center gap-[5px] text-ivory"
                        >
                            <span className="block h-0.5 w-6 bg-current" />
                            <span className="block h-0.5 w-6 bg-current" />
                            <span className="block h-0.5 w-6 bg-current" />
                        </button>
                    </div>
                </div>
            </header>

            <div
                id="home-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                hidden={!open}
                className="fixed inset-0 z-50 flex flex-col bg-night/97 text-ivory backdrop-blur-sm lg:hidden"
            >
                <div className="flex items-center justify-between px-5 pt-5">
                    <NomadLogo />
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Close menu"
                        className="-mr-2 flex h-11 w-11 items-center justify-center text-2xl text-ivory"
                    >
                        ✕
                    </button>
                </div>
                <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center gap-1 px-8">
                    {HOME_NAV.map((item, i) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className={`animate-fade-up py-2 font-serif text-4xl ${item.match?.(pathname) ? 'text-gold-soft' : 'text-ivory'}`}
                            style={{ animationDelay: `${i * 50}ms` }}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="px-8 pb-10">
                    <Link
                        href="/book"
                        onClick={() => setOpen(false)}
                        className="block rounded-[3px] bg-gold py-4 text-center text-sm font-semibold uppercase tracking-[0.18em] text-night"
                    >
                        Book a Shoot
                    </Link>
                </div>
            </div>
        </>
    )
}
