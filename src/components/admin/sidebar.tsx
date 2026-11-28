'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { CalendarHeart, ExternalLink, Images, LayoutDashboard, LogOut, Menu, Presentation, Sparkles, X } from 'lucide-react'
import { logout } from '@/app/admin/(protected)/actions'
import { NomadMark } from '@/components/home/logo'

const NAV = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/admin/galleries', label: 'Galleries', icon: Images },
    { href: '/admin/hero-slides', label: 'Hero slides', icon: Presentation },
    { href: '/admin/services', label: 'Services', icon: Sparkles },
    { href: '/admin/bookings', label: 'Bookings', icon: CalendarHeart },
]

export function AdminSidebar({ email, newBookings }: { email: string; newBookings: number }) {
    const pathname = usePathname()
    const [open, setOpen] = useState(false)

    // Close the menu on navigation (state adjusted during render).
    const [lastPath, setLastPath] = useState(pathname)
    if (pathname !== lastPath) {
        setLastPath(pathname)
        setOpen(false)
    }

    const nav = (
        <nav className="flex flex-1 flex-col gap-0.5 px-3" aria-label="Admin">
            {NAV.map(({ href, label, icon: Icon, exact }) => {
                const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-10 items-center gap-3 px-3 text-sm transition-colors ${active ? 'bg-ivory/10 text-ivory' : 'text-ivory/60 hover:bg-ivory/5 hover:text-ivory'}`}
                    >
                        <Icon size={17} strokeWidth={1.6} aria-hidden />
                        <span className="flex-1">{label}</span>
                        {href === '/admin/bookings' && newBookings > 0 && (
                            <span className="min-w-5 bg-clay px-1.5 text-center text-[0.7rem] font-semibold leading-5 text-ivory">
                                {newBookings}
                            </span>
                        )}
                    </Link>
                )
            })}

            <div className="mt-auto space-y-0.5 border-t border-ivory/10 pt-3">
                <Link
                    href="/"
                    target="_blank"
                    className="flex min-h-10 items-center gap-3 px-3 text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory"
                >
                    <ExternalLink size={17} strokeWidth={1.6} aria-hidden /> View website
                </Link>
                <form action={logout}>
                    <button
                        type="submit"
                        className="flex min-h-10 w-full items-center gap-3 px-3 text-left text-sm text-ivory/60 hover:bg-ivory/5 hover:text-ivory"
                    >
                        <LogOut size={17} strokeWidth={1.6} aria-hidden /> Sign out
                    </button>
                </form>
                <p className="truncate px-3 pb-1 pt-3 text-xs text-ivory/40" title={email}>{email}</p>
            </div>
        </nav>
    )

    return (
        <>
            {/* Mobile top bar */}
            <div className="sticky top-0 z-40 flex h-16 items-center justify-between bg-ink px-4 text-ivory lg:hidden">
                <Link href="/admin" className="flex items-center gap-3" aria-label="Admin overview">
                    <NomadMark className="h-10 w-10" />
                    <span className="text-[0.65rem] uppercase tracking-[0.2em] text-ivory/60">Admin</span>
                </Link>
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="-mr-2 flex h-10 w-10 items-center justify-center"
                    aria-label="Open navigation"
                    aria-expanded={open}
                >
                    <Menu size={20} />
                </button>
            </div>

            {/* Mobile drawer */}
            <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
                <div
                    className={`absolute inset-0 bg-ink/50 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setOpen(false)}
                />
                <aside
                    className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-ink pb-4 text-ivory transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}
                >
                    <div className="flex h-14 items-center justify-between px-6">
                        <NomadMark className="h-10 w-10" />
                        <button type="button" onClick={() => setOpen(false)} aria-label="Close navigation" className="-mr-2 p-2">
                            <X size={20} />
                        </button>
                    </div>
                    {nav}
                </aside>
            </div>

            {/* Desktop sidebar */}
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink pb-4 text-ivory lg:flex">
                <Link href="/admin" className="flex items-center gap-3 px-6 py-6" aria-label="Admin overview">
                    <NomadMark className="h-14 w-14" />
                    <span className="text-[0.65rem] uppercase tracking-[0.22em] text-ivory/50">Studio admin</span>
                </Link>
                {nav}
            </aside>
        </>
    )
}
