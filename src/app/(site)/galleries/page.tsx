import type { Metadata } from 'next'
import Link from 'next/link'
import { GalleryCard } from '@/components/site/gallery-card'
import { CtaBand } from '@/components/site/cta-band'
import { Reveal } from '@/components/site/reveal'
import { EmptyState } from '@/components/site/section-heading'
import { getPublishedGalleries } from '@/lib/data/public'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
    title: 'Weddings',
    description: 'A selection of weddings photographed by Nomad Studio.',
}

// Rhythm of aspect ratios so the grid reads like a magazine spread.
const ASPECTS = ['aspect-[4/5]', 'aspect-[4/5] md:mt-28', 'aspect-[3/2]', 'aspect-[4/5]', 'aspect-[4/5] md:-mt-16', 'aspect-[3/2]']

export default async function GalleriesPage(props: PageProps<'/galleries'>) {
    const searchParams = await props.searchParams
    const activeCategory = typeof searchParams.category === 'string' ? searchParams.category : null

    const { data: galleries, error } = await getPublishedGalleries()
    const categories = Array.from(new Set(galleries.map(g => g.category).filter((c): c is string => !!c))).sort()
    const visible = activeCategory ? galleries.filter(g => g.category === activeCategory) : galleries

    return (
        <>
            <section className="container-site pb-14 pt-32 md:pb-20 md:pt-44">
                <div className="grid gap-8 md:grid-cols-12 md:items-end">
                    <div className="md:col-span-8">
                        <p className="eyebrow text-clay">Weddings</p>
                        <h1 className="mt-5 font-serif text-5xl font-light leading-[0.98] tracking-tight md:text-7xl lg:text-8xl">
                            Real days, <em>real</em> people.
                        </h1>
                    </div>
                    <p className="text-sm leading-relaxed text-stone md:col-span-4">
                        A selection of the celebrations we&rsquo;ve photographed. Each gallery is a complete story,
                        told in the order it happened.
                    </p>
                </div>

                {categories.length > 1 && (
                    <nav aria-label="Filter by category" className="-mx-1 mt-12 flex gap-2 overflow-x-auto pb-2">
                        <FilterLink href="/galleries" active={!activeCategory}>All</FilterLink>
                        {categories.map(category => (
                            <FilterLink
                                key={category}
                                href={`/galleries?category=${encodeURIComponent(category)}`}
                                active={activeCategory === category}
                            >
                                {category}
                            </FilterLink>
                        ))}
                    </nav>
                )}
            </section>

            <section className="container-site pb-24 md:pb-36">
                {error && galleries.length === 0 ? (
                    <EmptyState title="Galleries are unavailable right now">Please refresh the page in a moment.</EmptyState>
                ) : visible.length === 0 ? (
                    <EmptyState title={activeCategory ? `No ${activeCategory} galleries yet` : 'New stories are on their way'}>
                        {activeCategory ? (
                            <Link href="/galleries" className="underline underline-offset-4">See all weddings</Link>
                        ) : (
                            'Our latest weddings are being edited. Check back soon.'
                        )}
                    </EmptyState>
                ) : (
                    <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 md:gap-x-12 md:gap-y-24">
                        {visible.map((gallery, i) => (
                            <Reveal key={gallery.id} delay={(i % 2) * 120}>
                                <GalleryCard gallery={gallery} aspect={ASPECTS[i % ASPECTS.length]} priority={i < 2} />
                            </Reveal>
                        ))}
                    </div>
                )}
            </section>

            <CtaBand />
        </>
    )
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            scroll={false}
            aria-current={active ? 'page' : undefined}
            className={`eyebrow shrink-0 rounded-[3px] border px-4 py-2.5 transition-colors ${active ? 'border-gold bg-gold text-night' : 'border-line text-umber hover:border-gold'}`}
        >
            {children}
        </Link>
    )
}
