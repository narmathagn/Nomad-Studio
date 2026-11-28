// Row shapes for the existing Supabase tables.

export type GalleryStatus = 'draft' | 'published'

export type Gallery = {
    id: string
    title: string
    slug: string
    category: string | null
    couple_names: string | null
    location: string | null
    event_date: string | null
    description: string | null
    status: GalleryStatus
    cover_image_path: string | null
    created_at: string
    updated_at: string | null
}

export type GalleryImage = {
    id: string
    gallery_id: string
    storage_path: string
    display_order: number
    is_featured: boolean
    alt_text: string | null
    created_at: string
}

export type HeroSlide = {
    id: string
    title: string | null
    subtitle: string | null
    image_path: string
    display_order: number
    is_active: boolean
    created_at: string
}

export type Service = {
    id: string
    title: string
    description: string | null
    image_path: string | null
    display_order: number
    is_active: boolean
    created_at: string
}

export type GalleryWithImages = Gallery & { images: GalleryImage[] }
