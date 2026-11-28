'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { CalendarDays, ChevronDown, Mail, MapPin, Phone, Search } from 'lucide-react'
import { deleteBooking, updateBookingStatus, type Booking } from '@/app/admin/(protected)/bookings/actions'
import { BOOKING_STATUSES, bookingStatusMeta } from '@/lib/bookings'
import { formatDate, formatDateTime } from '@/lib/format'
import { ConfirmButton, Spinner, notify } from './controls'
import { Badge, EmptyPanel, inputClass } from './ui'

export function BookingsManager({ bookings }: { bookings: Booking[] }) {
    const router = useRouter()
    const [list, setList] = useState(bookings)
    const [filter, setFilter] = useState<string>('all')
    const [query, setQuery] = useState('')
    const [expanded, setExpanded] = useState<string | null>(null)

    const [prevBookings, setPrevBookings] = useState(bookings)
    if (bookings !== prevBookings) {
        setPrevBookings(bookings)
        setList(bookings)
    }

    // Open a booking linked from the overview (/admin/bookings#id).
    useEffect(() => {
        const frame = window.requestAnimationFrame(() => {
            const id = window.location.hash.slice(1)
            if (id && bookings.some(b => b.id === id)) {
                setExpanded(id)
                document.getElementById(id)?.scrollIntoView({ block: 'center' })
            }
        })
        return () => window.cancelAnimationFrame(frame)
    }, [bookings])

    const counts = useMemo(() => {
        const map: Record<string, number> = { all: list.length }
        for (const b of list) {
            const key = bookingStatusMeta(b.status).value === 'pending' ? 'new' : bookingStatusMeta(b.status).value
            map[key] = (map[key] ?? 0) + 1
        }
        return map
    }, [list])

    const visible = list.filter(b => {
        const status = bookingStatusMeta(b.status).value
        const normalized = status === 'pending' ? 'new' : status
        if (filter !== 'all' && normalized !== filter) return false
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return [b.customer_name, b.email, b.phone, b.location, b.event_type, b.message].some(v => v?.toLowerCase().includes(q))
    })

    if (list.length === 0) {
        return <EmptyPanel title="No enquiries yet">New booking enquiries from the website will appear here.</EmptyPanel>
    }

    return (
        <div>
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter by status">
                    {[{ value: 'all', label: 'All' }, ...BOOKING_STATUSES].map(s => (
                        <button
                            key={s.value}
                            type="button"
                            role="tab"
                            aria-selected={filter === s.value}
                            onClick={() => setFilter(s.value)}
                            className={`shrink-0 border px-3 py-1.5 text-xs font-medium transition-colors ${filter === s.value ? 'border-ink bg-ink text-ivory' : 'border-line bg-white text-umber hover:border-ink'}`}
                        >
                            {s.label} <span className="ml-1 tabular-nums opacity-60">{counts[s.value] ?? 0}</span>
                        </button>
                    ))}
                </div>
                <label className="relative block lg:w-72">
                    <span className="sr-only">Search enquiries</span>
                    <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone" />
                    <input
                        type="search"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search name, email, venue…"
                        className={`${inputClass} pl-9`}
                    />
                </label>
            </div>

            {visible.length === 0 ? (
                <EmptyPanel title="No matching enquiries">Try another filter or search term.</EmptyPanel>
            ) : (
                <ul className="divide-y divide-line border border-line bg-white">
                    {visible.map(booking => (
                        <BookingRow
                            key={booking.id}
                            booking={booking}
                            open={expanded === booking.id}
                            onToggle={() => setExpanded(expanded === booking.id ? null : booking.id)}
                            onStatus={status => setList(prev => prev.map(b => (b.id === booking.id ? { ...b, status } : b)))}
                            onDeleted={() => {
                                setList(prev => prev.filter(b => b.id !== booking.id))
                                router.refresh()
                            }}
                        />
                    ))}
                </ul>
            )}
        </div>
    )
}

function BookingRow({
    booking,
    open,
    onToggle,
    onStatus,
    onDeleted,
}: {
    booking: Booking
    open: boolean
    onToggle: () => void
    onStatus: (status: string) => void
    onDeleted: () => void
}) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const status = bookingStatusMeta(booking.status)
    const known = BOOKING_STATUSES.some(s => s.value === status.value)

    return (
        <li id={booking.id} className="scroll-mt-24">
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-4 text-left transition-colors hover:bg-ivory/70 md:grid-cols-[1.4fr_1fr_1fr_auto_auto] md:px-5"
            >
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{booking.customer_name}</p>
                    <p className="truncate text-xs text-stone">{booking.email}</p>
                </div>
                <div className="col-start-1 row-start-2 min-w-0 text-xs text-stone md:col-start-auto md:row-start-auto">
                    <span className="text-umber">{booking.event_type ?? 'Enquiry'}</span>
                    {booking.event_date && <> · {formatDate(booking.event_date)}</>}
                </div>
                <p className="hidden truncate text-xs text-stone md:block">{booking.location ?? '—'}</p>
                <div className="col-start-2 row-span-2 row-start-1 flex flex-col items-end gap-1 md:col-start-auto md:row-span-1 md:row-start-auto">
                    <Badge tone={status.tone}>{status.label}</Badge>
                    <span className="text-[0.7rem] text-stone md:hidden">{formatDateTime(booking.created_at)}</span>
                </div>
                <div className="hidden items-center gap-3 md:flex">
                    <span className="text-xs text-stone">{formatDateTime(booking.created_at)}</span>
                    <ChevronDown size={16} className={`text-stone transition-transform ${open ? 'rotate-180' : ''}`} />
                </div>
            </button>

            {open && (
                <div className="grid gap-6 border-t border-line bg-ivory/60 px-4 py-5 md:grid-cols-3 md:px-5">
                    <dl className="space-y-3 text-sm">
                        <Detail icon={<Mail size={14} />} label="Email">
                            <a href={`mailto:${booking.email}`} className="underline-offset-2 hover:underline">{booking.email}</a>
                        </Detail>
                        <Detail icon={<Phone size={14} />} label="Phone">
                            {booking.phone ? <a href={`tel:${booking.phone}`} className="underline-offset-2 hover:underline">{booking.phone}</a> : '—'}
                        </Detail>
                        <Detail icon={<CalendarDays size={14} />} label="Event date">{formatDate(booking.event_date) ?? '—'}</Detail>
                        <Detail icon={<MapPin size={14} />} label="Location">{booking.location ?? '—'}</Detail>
                    </dl>

                    <div className="md:col-span-2">
                        <p className="text-xs font-medium uppercase tracking-[0.14em] text-stone">Message</p>
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-umber">
                            {booking.message || <span className="text-stone">No message provided.</span>}
                        </p>

                        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <label className="flex items-center gap-2 text-sm">
                                <span className="text-xs font-medium uppercase tracking-[0.14em] text-stone">Status</span>
                                <select
                                    value={status.value === 'pending' ? 'new' : status.value}
                                    disabled={pending}
                                    onChange={e => {
                                        const next = e.target.value
                                        const previous = booking.status
                                        onStatus(next)
                                        startTransition(async () => {
                                            const ok = notify(await updateBookingStatus(booking.id, next))
                                            if (!ok) onStatus(previous)
                                            router.refresh()
                                        })
                                    }}
                                    className={`${inputClass} w-auto py-2`}
                                >
                                    {BOOKING_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    {!known && status.value !== 'pending' && <option value={status.value}>{status.label}</option>}
                                </select>
                                {pending && <Spinner />}
                            </label>
                            <div className="flex gap-2">
                                <a
                                    href={`mailto:${booking.email}?subject=${encodeURIComponent('Your enquiry with Nomad Studio')}`}
                                    className="inline-flex min-h-9 items-center gap-1.5 border border-line bg-white px-3 text-sm hover:border-ink"
                                >
                                    <Mail size={14} /> Reply
                                </a>
                                <ConfirmButton
                                    label="Delete"
                                    confirmLabel="Delete enquiry?"
                                    onConfirm={async () => {
                                        if (notify(await deleteBooking(booking.id))) onDeleted()
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </li>
    )
}

function Detail({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
    return (
        <div className="flex gap-3">
            <span className="mt-0.5 text-stone" aria-hidden>{icon}</span>
            <div className="min-w-0">
                <dt className="text-[0.7rem] uppercase tracking-[0.14em] text-stone">{label}</dt>
                <dd className="break-words">{children}</dd>
            </div>
        </div>
    )
}
