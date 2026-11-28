import { HomeHero, type HeroGallery } from '@/components/home/home-hero'
import { getHeroSlides, getPublishedGalleries } from '@/lib/data/public'
import { coverUrl } from '@/lib/storage'
import { formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

// Galleries have no separate hero image, so each card and the background
// both use the gallery cover (falling back to its first photograph).
const MAX_STORIES = 8

export default async function HomePage() {
    const { data } = await getPublishedGalleries(MAX_STORIES)

    const galleries: HeroGallery[] = data.map(gallery => ({
        id: gallery.id,
        slug: gallery.slug,
        title: gallery.couple_names || gallery.title,
        subtitle:
            gallery.category ||
            (gallery.couple_names && gallery.title !== gallery.couple_names ? gallery.title : null) ||
            gallery.location ||
            formatDate(gallery.event_date, { month: 'long', year: 'numeric' }),
        src: gallery.coverSrc,
    }))

    // With no published galleries yet, fall back to the first active hero slide.
    let fallbackSrc: string | null = null
    if (galleries.length === 0) {
        const slides = await getHeroSlides()
        fallbackSrc = coverUrl(slides.data[0]?.image_path)
    }

    return <HomeHero galleries={galleries} fallbackSrc={fallbackSrc} />
}
