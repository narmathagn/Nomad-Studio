import Link from 'next/link'
import { ArrowRight, CalendarHeart, Images, Plus, Presentation, Sparkles } from 'lucide-react'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { getGalleries } from './galleries/actions'
import { getHeroSlides } from './hero-slides/actions'
import { getServices } from './services/actions'
import { getBookings } from './bookings/actions'
import { Badge, EmptyPanel, ErrorPanel, PageHeader, Panel, buttonPrimary, buttonSecondary } from '@/components/admin/ui'
import { bookingStatusMeta, isOpenBooking } from '@/lib/bookings'
import { formatDate, formatDateTime } from '@/lib/format'
import { coverUrl } from '@/lib/storage'
import type { Gallery, HeroSlide, Service } from '@/lib/types'

export default async function AdminPage() {
    const user = await requireAdmin()

    const [galleries, slides, services, bookingsResult] = await Promise.all([
        settle<Gallery[]>(getGalleries()),
        settle<HeroSlide[]>(getHeroSlides()),
        settle<Service[]>(getServices()),
        getBookings(),
    ])

    const bookings = bookingsResult.data ?? []
    const published = galleries.data.filter(g => g.status === 'published').length
    const openBookings = bookings.filter(b => isOpenBooking(b.status)).length
    const errors = [galleries.error, slides.error, services.error, bookingsResult.error].filter(Boolean)

    const stats = [
        { label: 'Galleries', value: galleries.data.length, detail: `${published} published`, href: '/admin/galleries', icon: Images },
        { label: 'Hero slides', value: slides.data.length, detail: `${slides.data.filter(s => s.is_active).length} active`, href: '/admin/hero-slides', icon: Presentation },
        { label: 'Services', value: services.data.length, detail: `${services.data.filter(s => s.is_active).length} active`, href: '/admin/services', icon: Sparkles },
        { label: 'Enquiries', value: bookings.length, detail: `${openBookings} awaiting reply`, href: '/admin/bookings', icon: CalendarHeart },
    ]

    const greetingName = user.email?.split('@')[0]

    return (
        <>
            <PageHeader
                title={`Welcome back${greetingName ? `, ${greetingName}` : ''}`}
                description="Here is what’s happening across the website."
                actions={
                    <>
                        <Link href="/admin/galleries/new" className={buttonPrimary}><Plus size={16} /> New gallery</Link>
                        <Link href="/admin/bookings" className={buttonSecondary}>View enquiries</Link>
                    </>
                }
            />

            {errors.length > 0 && (
                <div className="mb-6"><ErrorPanel message={`Some data could not be loaded: ${errors.join(' · ')}`} /></div>
            )}

            <div className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
                {stats.map(({ label, value, detail, href, icon: Icon }) => (
                    <Link key={label} href={href} className="group bg-white p-5 transition-colors hover:bg-ivory">
                        <div className="flex items-center justify-between text-stone">
                            <span className="text-xs font-medium uppercase tracking-[0.14em]">{label}</span>
                            <Icon size={16} strokeWidth={1.6} />
                        </div>
                        <p className="mt-4 font-serif text-4xl tabular-nums">{value}</p>
                        <p className="mt-1 text-xs text-stone">{detail}</p>
                    </Link>
                ))}
            </div>

            <div className="mt-8 grid gap-8 xl:grid-cols-5">
                <Panel
                    title="Latest enquiries"
                    className="xl:col-span-3"
                    actions={<Link href="/admin/bookings" className="inline-flex items-center gap-1 text-xs text-stone hover:text-ink">All <ArrowRight size={13} /></Link>}
                >
                    {bookings.length === 0 ? (
                        <p className="py-6 text-center text-sm text-stone">No enquiries yet. They’ll appear here as soon as someone submits the booking form.</p>
                    ) : (
                        <ul className="-my-3 divide-y divide-line">
                            {bookings.slice(0, 6).map(booking => {
                                const status = bookingStatusMeta(booking.status)
                                return (
                                    <li key={booking.id}>
                                        <Link href={`/admin/bookings#${booking.id}`} className="flex items-center justify-between gap-4 py-3 hover:opacity-80">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">{booking.customer_name}</p>
                                                <p className="truncate text-xs text-stone">
                                                    {[booking.event_type, formatDate(booking.event_date), booking.location].filter(Boolean).join(' · ') || booking.email}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 flex-col items-end gap-1">
                                                <Badge tone={status.tone}>{status.label}</Badge>
                                                <span className="text-[0.7rem] text-stone">{formatDateTime(booking.created_at)}</span>
                                            </div>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </Panel>

                <Panel
                    title="Recent galleries"
                    className="xl:col-span-2"
                    actions={<Link href="/admin/galleries" className="inline-flex items-center gap-1 text-xs text-stone hover:text-ink">All <ArrowRight size={13} /></Link>}
                >
                    {galleries.data.length === 0 ? (
                        <EmptyPanel title="No galleries yet" action={<Link href="/admin/galleries/new" className={buttonPrimary}>Create one</Link>} />
                    ) : (
                        <ul className="-my-2 divide-y divide-line">
                            {galleries.data.slice(0, 5).map(gallery => (
                                <li key={gallery.id}>
                                    <Link href={`/admin/galleries/${gallery.id}`} className="flex items-center gap-3 py-2.5 hover:opacity-80">
                                        <div className="relative h-11 w-11 shrink-0 overflow-hidden bg-paper">
                                            {gallery.cover_image_path && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={coverUrl(gallery.cover_image_path) ?? ''} alt="" className="h-full w-full object-cover" loading="lazy" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">{gallery.title}</p>
                                            <p className="truncate text-xs text-stone">{gallery.couple_names ?? gallery.slug}</p>
                                        </div>
                                        <Badge tone={gallery.status === 'published' ? 'success' : 'neutral'}>{gallery.status}</Badge>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </>
    )
}

async function settle<T>(promise: Promise<unknown>): Promise<{ data: T; error: string | null }> {
    try {
        return { data: ((await promise) ?? []) as T, error: null }
    } catch (error) {
        return { data: [] as unknown as T, error: error instanceof Error ? error.message : 'Unknown error' }
    }
}
