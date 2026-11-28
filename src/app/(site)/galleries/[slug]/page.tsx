import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, MapPin } from 'lucide-react'
import { GalleryMosaic, type GridPhoto } from '@/components/site/photo-grid'
import { Photo } from '@/components/site/photo'
import { EmptyState } from '@/components/site/section-heading'
import { getAdjacentGalleries, getPublishedGalleryBySlug } from '@/lib/data/public'
import { coverUrl, photoUrl } from '@/lib/storage'
import { formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export async function generateMetadata(props: PageProps<'/galleries/[slug]'>): Promise<Metadata> {
    const { slug } = await props.params
    const gallery = await getPublishedGalleryBySlug(slug).catch(() => null)
    if (!gallery) return { title: 'Gallery not found' }

    const cover = coverUrl(gallery.cover_image_path) ?? photoUrl(gallery.images[0]?.storage_path)
    return {
        title: gallery.couple_names || gallery.title,
        description: gallery.description?.slice(0, 160) ?? `${gallery.title}, photographed by Nomad Studio.`,
        openGraph: cover ? { images: [cover] } : undefined,
    }
}

export default async function GalleryPage(props: PageProps<'/galleries/[slug]'>) {
    const { slug } = await props.params
    const gallery = await getPublishedGalleryBySlug(slug)
    if (!gallery) notFound()

    const { next } = await getAdjacentGalleries(gallery)

    const heading = gallery.couple_names || gallery.title
    const subtitle = gallery.couple_names && gallery.title !== gallery.couple_names ? gallery.title : gallery.category
    const date = formatDate(gallery.event_date, { day: 'numeric', month: 'short', year: 'numeric' })

    // The cover leads the mosaic, followed by every gallery photograph.
    const photos: GridPhoto[] = [
        ...(gallery.cover_image_path
            ? [{ id: 'cover', src: coverUrl(gallery.cover_image_path), alt: `${heading}, cover photograph` }]
            : []),
        ...gallery.images.map((image, i) => ({
            id: image.id,
            src: photoUrl(image.storage_path),
            alt: image.alt_text || `${heading}, photograph ${i + 1}`,
        })),
    ]

    const details = (
                <header className="animate-fade-up lg:pr-4">
                    <Link href="/galleries" className="inline-flex items-center gap-2 text-sm text-ink/85 transition-colors hover:text-gold-soft">
                        <ArrowLeft size={16} strokeWidth={1.6} /> Back to Stories
                    </Link>
                    <h1 className="mt-5 font-serif text-[2.6rem] font-normal leading-[1.02] md:text-5xl xl:text-[3.4rem]">
                        {heading}
                    </h1>
                    {subtitle && (
                        <p className="mt-4 flex items-center gap-4 text-[0.95rem] text-gold-soft md:text-base">
                            <span className="h-px w-9 shrink-0 bg-gold" aria-hidden />
                            {subtitle}
                        </p>
                    )}
                    {gallery.description && (
                        <p className="mt-6 max-w-md whitespace-pre-line text-[0.95rem] leading-relaxed text-ink/85">
                            {gallery.description}
                        </p>
                    )}
                    {(date || gallery.location) && (
                        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 text-sm text-ink/90">
                            {date && (
                                <div className="flex items-center gap-2.5">
                                    <dt><CalendarDays size={17} strokeWidth={1.5} className="text-gold-soft" aria-label="Date" /></dt>
                                    <dd>{date}</dd>
                                </div>
                            )}
                            {gallery.location && (
                                <div className="flex items-center gap-2.5">
                                    <dt><MapPin size={17} strokeWidth={1.5} className="text-gold-soft" aria-label="Location" /></dt>
                                    <dd>{gallery.location}</dd>
                                </div>
                            )}
                        </dl>
                    )}
                </header>
    )

    return (
        <article className="container-site pb-20 pt-28 md:pb-28 md:pt-32">
            {photos.length > 0 ? (
                <GalleryMosaic photos={photos}>{details}</GalleryMosaic>
            ) : (
                <div className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-4">{details}</div>
                    <div className="lg:col-span-8">
                        <EmptyState title="Photographs coming soon">This story is still being prepared.</EmptyState>
                    </div>
                </div>
            )}

            {next && (
                <Link href={`/galleries/${next.slug}`} className="group mt-16 flex items-center justify-between gap-6 border-t border-line pt-10 md:mt-24">
                    <div>
                        <p className="flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-gold-soft">
                            <span className="h-px w-7 bg-gold" aria-hidden /> Next story
                        </p>
                        <p className="mt-3 font-serif text-3xl transition-transform duration-500 group-hover:translate-x-1 md:text-5xl">
                            {next.couple_names || next.title} <span aria-hidden className="text-gold">→</span>
                        </p>
                    </div>
                    <div className="relative hidden aspect-[3/2] w-56 shrink-0 overflow-hidden rounded-[10px] border border-line sm:block md:w-72">
                        <Photo src={next.coverSrc} alt="" fill className="transition-transform duration-700 group-hover:scale-[1.04]" />
                    </div>
                </Link>
            )}
        </article>
    )
}
