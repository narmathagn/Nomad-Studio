import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getGalleries, getGalleryImageCounts } from './actions'
import { Badge, EmptyPanel, ErrorPanel, PageHeader, buttonPrimary } from '@/components/admin/ui'
import { formatDate } from '@/lib/format'
import { coverUrl } from '@/lib/storage'
import type { Gallery } from '@/lib/types'

export default async function AdminGalleriesPage() {
    let galleries: Gallery[] = []
    let counts: Record<string, number> = {}
    let error: string | null = null

    try {
        ;[galleries, counts] = await Promise.all([getGalleries() as Promise<Gallery[]>, getGalleryImageCounts()])
    } catch (e) {
        error = e instanceof Error ? e.message : 'Unable to load galleries.'
    }

    return (
        <>
            <PageHeader
                title="Galleries"
                description="Create wedding stories, upload photographs and choose what’s public."
                actions={<Link href="/admin/galleries/new" className={buttonPrimary}><Plus size={16} /> New gallery</Link>}
            />

            {error ? (
                <ErrorPanel message={error} />
            ) : galleries.length === 0 ? (
                <EmptyPanel
                    title="No galleries yet"
                    action={<Link href="/admin/galleries/new" className={buttonPrimary}><Plus size={16} /> Create your first gallery</Link>}
                >
                    Each gallery becomes its own page on the website once published.
                </EmptyPanel>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {galleries.map(gallery => {
                        const cover = coverUrl(gallery.cover_image_path)
                        const count = counts[gallery.id] ?? 0
                        return (
                            <li key={gallery.id}>
                                <Link href={`/admin/galleries/${gallery.id}`} className="group flex h-full flex-col border border-line bg-white transition-colors hover:border-ink">
                                    <div className="relative aspect-[3/2] overflow-hidden bg-paper">
                                        {cover ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
                                        ) : (
                                            <span className="absolute inset-0 flex items-center justify-center text-xs text-stone">No cover yet</span>
                                        )}
                                        <span className="absolute left-3 top-3">
                                            <Badge tone={gallery.status === 'published' ? 'success' : 'neutral'}>{gallery.status}</Badge>
                                        </span>
                                    </div>
                                    <div className="flex flex-1 flex-col p-4">
                                        <p className="font-serif text-xl leading-tight">{gallery.title}</p>
                                        <p className="mt-1 text-xs text-stone">
                                            {[gallery.couple_names, gallery.location, formatDate(gallery.event_date, { month: 'short', year: 'numeric' })].filter(Boolean).join(' · ') || `/${gallery.slug}`}
                                        </p>
                                        <p className="mt-auto pt-4 text-xs text-stone">{count} photograph{count === 1 ? '' : 's'}</p>
                                    </div>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            )}
        </>
    )
}
