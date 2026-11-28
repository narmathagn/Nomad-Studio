import Link from 'next/link'
import { Photo } from './photo'
import { formatDate } from '@/lib/format'
import type { GalleryCard as GalleryCardData } from '@/lib/data/public'

export function GalleryCard({
    gallery,
    aspect = 'aspect-[4/5]',
    priority,
    size = 'md',
}: {
    gallery: GalleryCardData
    aspect?: string
    priority?: boolean
    size?: 'md' | 'lg'
}) {
    const date = formatDate(gallery.event_date, { month: 'long', year: 'numeric' })
    const meta = [gallery.location, date].filter(Boolean).join(' · ')

    return (
        <Link href={`/galleries/${gallery.slug}`} className="group block">
            <div className={`relative overflow-hidden rounded-[10px] border border-line bg-paper transition-colors duration-500 group-hover:border-gold/60 ${aspect}`}>
                <Photo
                    src={gallery.coverSrc}
                    alt={gallery.couple_names ? `${gallery.couple_names} wedding` : gallery.title}
                    fill
                    priority={priority}
                    className="transition-transform duration-[1200ms] ease-[var(--ease-soft)] group-hover:scale-[1.03]"
                />
                {gallery.category && (
                    <span className="eyebrow absolute left-4 top-4 rounded-[3px] bg-night/75 px-3 py-1.5 text-[0.625rem] text-gold-soft">
                        {gallery.category}
                    </span>
                )}
            </div>
            <div className="mt-5 flex items-start justify-between gap-6">
                <div>
                    <h3 className={`font-serif font-light leading-tight ${size === 'lg' ? 'text-3xl md:text-4xl' : 'text-2xl md:text-[1.7rem]'}`}>
                        {gallery.couple_names || gallery.title}
                    </h3>
                    {meta && <p className="mt-2 text-sm text-stone">{meta}</p>}
                </div>
                <span
                    aria-hidden
                    className="eyebrow mt-2 shrink-0 translate-x-[-4px] text-stone opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
                >
                    View →
                </span>
            </div>
        </Link>
    )
}
