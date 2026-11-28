import {
    createHeroSlide,
    deleteHeroSlide,
    getHeroSlides,
    reorderHeroSlides,
    updateHeroSlide,
    updateHeroSlideStatus,
} from './actions'
import { ContentManager, type ContentItem } from '@/components/admin/content-manager'
import { ErrorPanel, PageHeader } from '@/components/admin/ui'
import { coverUrl } from '@/lib/storage'
import type { HeroSlide } from '@/lib/types'

export default async function AdminHeroSlidesPage() {
    let items: ContentItem[] = []
    let error: string | null = null

    try {
        const slides = (await getHeroSlides()) as HeroSlide[]
        items = slides.map(slide => ({
            id: slide.id,
            title: slide.title,
            body: slide.subtitle,
            imageSrc: coverUrl(slide.image_path),
            isActive: slide.is_active,
            displayOrder: slide.display_order,
        }))
    } catch (e) {
        error = e instanceof Error ? e.message : 'Unable to load hero slides.'
    }

    return (
        <>
            <PageHeader
                title="Hero slides"
                description="The full-screen images at the top of the homepage. Active slides rotate in the order shown."
            />
            {error ? (
                <ErrorPanel message={error} />
            ) : (
                <ContentManager
                    items={items}
                    actions={{
                        create: createHeroSlide,
                        update: updateHeroSlide,
                        setActive: updateHeroSlideStatus,
                        reorder: reorderHeroSlides,
                        remove: deleteHeroSlide,
                    }}
                    config={{
                        noun: 'slide',
                        bodyField: 'subtitle',
                        bodyLabel: 'Subtitle',
                        titleRequired: false,
                        imageRequired: true,
                        imageAspect: 'aspect-[16/10]',
                        imageHint: 'Landscape, at least 2400px wide · up to 50 MB',
                        bodyRows: 2,
                    }}
                />
            )}
        </>
    )
}
