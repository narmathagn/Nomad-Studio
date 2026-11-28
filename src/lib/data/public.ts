// Public, read-only queries used by the website.
// RLS on Supabase only returns published galleries (and their images)
// to anonymous visitors, so these never leak drafts. The explicit
// status filter is kept as a second line of defence.

import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getActiveHeroSlides } from '@/app/admin/(protected)/hero-slides/actions'
import { getActiveServices } from '@/app/admin/(protected)/services/actions'
import { coverUrl, photoUrl } from '@/lib/storage'
import type { Gallery, GalleryImage, GalleryWithImages, HeroSlide, Service } from '@/lib/types'

export type GalleryCard = Gallery & {
    coverSrc: string | null
    imageCount: number
}

type Result<T> = { data: T; error: null } | { data: T; error: string }

async function withCoverFallback(galleries: Gallery[]): Promise<GalleryCard[]> {
    if (galleries.length === 0) return []

    const supabase = await createClient()
    const { data: images } = await supabase
        .from('gallery_images')
        .select('gallery_id, storage_path, display_order, is_featured')
        .in('gallery_id', galleries.map(g => g.id))
        .order('display_order', { ascending: true })

    const byGallery = new Map<string, { first?: string; featured?: string; count: number }>()
    for (const image of (images ?? []) as Pick<GalleryImage, 'gallery_id' | 'storage_path' | 'is_featured'>[]) {
        const entry = byGallery.get(image.gallery_id) ?? { count: 0 }
        entry.count += 1
        entry.first ??= image.storage_path
        if (image.is_featured) entry.featured ??= image.storage_path
        byGallery.set(image.gallery_id, entry)
    }

    return galleries.map(gallery => {
        const entry = byGallery.get(gallery.id)
        const fallback = entry?.featured ?? entry?.first
        return {
            ...gallery,
            coverSrc: coverUrl(gallery.cover_image_path) ?? photoUrl(fallback),
            imageCount: entry?.count ?? 0,
        }
    })
}

export const getPublishedGalleries = cache(async (limit?: number): Promise<Result<GalleryCard[]>> => {
    try {
        const supabase = await createClient()
        let query = supabase
            .from('galleries')
            .select('*')
            .eq('status', 'published')
            .order('event_date', { ascending: false, nullsFirst: false })
            .order('created_at', { ascending: false })

        if (limit) query = query.limit(limit)

        const { data, error } = await query
        if (error) return { data: [], error: error.message }

        return { data: await withCoverFallback((data ?? []) as Gallery[]), error: null }
    } catch (error) {
        console.error('getPublishedGalleries failed:', error)
        return { data: [], error: 'Unable to load galleries.' }
    }
})

export const getPublishedGalleryBySlug = cache(async (slug: string): Promise<GalleryWithImages | null> => {
    const supabase = await createClient()

    const { data: gallery, error } = await supabase
        .from('galleries')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle()

    if (error) throw new Error(error.message)
    if (!gallery) return null

    const { data: images, error: imagesError } = await supabase
        .from('gallery_images')
        .select('*')
        .eq('gallery_id', gallery.id)
        .order('display_order', { ascending: true })

    if (imagesError) throw new Error(imagesError.message)

    return { ...(gallery as Gallery), images: (images ?? []) as GalleryImage[] }
})

export async function getAdjacentGalleries(current: Gallery) {
    const { data } = await getPublishedGalleries()
    const index = data.findIndex(g => g.id === current.id)
    if (index === -1 || data.length < 2) return { next: null }
    return { next: data[(index + 1) % data.length] }
}

export const getHeroSlides = cache(async (): Promise<Result<HeroSlide[]>> => {
    try {
        return { data: (await getActiveHeroSlides()) as HeroSlide[], error: null }
    } catch (error) {
        console.error('getActiveHeroSlides failed:', error)
        return { data: [], error: 'Unable to load hero slides.' }
    }
})

export const getServicesList = cache(async (): Promise<Result<Service[]>> => {
    try {
        return { data: (await getActiveServices()) as Service[], error: null }
    } catch (error) {
        console.error('getActiveServices failed:', error)
        return { data: [], error: 'Unable to load services.' }
    }
})
