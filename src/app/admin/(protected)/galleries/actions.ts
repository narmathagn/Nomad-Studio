
'use server'

import { randomUUID } from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { revalidatePath } from 'next/cache'

export type GalleryState = {
    error?: string
    success?: string
}

export async function createGallery(
    _prevState: GalleryState,
    formData: FormData
): Promise<GalleryState> {
    await requireAdmin()

    const title = String(formData.get('title') ?? '').trim()
    const slug = String(formData.get('slug') ?? '').trim()
        .toLowerCase()
    const category = String(formData.get('category') ?? '').trim()
    const coupleNames = String(formData.get('couple_names') ?? '').trim()
    const location = String(formData.get('location') ?? '').trim()
    const eventDate = String(formData.get('event_date') ?? '').trim()
    const description = String(formData.get('description') ?? '').trim()

    if (!title || !slug) {
        return { error: 'Gallery title and slug are required.' }
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        return { error: 'Enter a valid URL slug using lowercase letters, numbers and hyphens.' }
    }

    const supabase = await createClient()

    const { error } = await supabase
        .from('galleries')
        .insert({
            title,
            slug,
            category: category || null,
            couple_names: coupleNames || null,
            location: location || null,
            event_date: eventDate || null,
            description: description || null,
        })

    if (error) {
        if (error.code === '23505') {
            return { error: 'A gallery with this slug already exists.' }
        }

        return { error: error.message }
    }

    revalidatePath('/admin')
    revalidatePath('/admin/galleries')

    return { success: 'Gallery created successfully.' }
}

export async function getGalleries() {
    await requireAdmin()

    const supabase = await createClient()

    const { data, error } = await supabase
        .from('galleries')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

export async function updateGallery(
    id: string,
    formData: FormData
): Promise<GalleryState> {
    await requireAdmin()

    if (!id) return { error: 'Gallery ID is required.' }

    const title = String(formData.get('title') ?? '').trim()
    const slug = String(formData.get('slug') ?? '').trim().toLowerCase()
    const category = String(formData.get('category') ?? '').trim()
    const coupleNames = String(formData.get('couple_names') ?? '').trim()
    const location = String(formData.get('location') ?? '').trim()
    const eventDate = String(formData.get('event_date') ?? '').trim()
    const description = String(formData.get('description') ?? '').trim()

    if (!title || !slug) {
        return { error: 'Gallery title and slug are required.' }
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        return { error: 'Enter a valid URL slug.' }
    }

    const supabase = await createClient()

    const { error } = await supabase
        .from('galleries')
        .update({
            title,
            slug,
            category: category || null,
            couple_names: coupleNames || null,
            location: location || null,
            event_date: eventDate || null,
            description: description || null,
            updated_at: new Date().toISOString(),
        })
        .eq('id', id)

    if (error) {
        if (error.code === '23505') {
            return { error: 'A gallery with this slug already exists.' }
        }

        return { error: error.message }
    }

    revalidatePath('/admin')
    revalidatePath('/admin/galleries')

    return { success: 'Gallery updated successfully.' }
}

export async function updateGalleryStatus(
    id: string,
    status: 'draft' | 'published'
): Promise<GalleryState> {
    await requireAdmin()

    if (!id || !['draft', 'published'].includes(status)) {
        return { error: 'Invalid gallery or status.' }
    }

    const supabase = await createClient()

    const { error } = await supabase
        .from('galleries')
        .update({
            status,
            updated_at: new Date().toISOString(),
        })
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/admin')
    revalidatePath('/admin/galleries')

    return { success: `Gallery ${status} successfully.` }
}


export async function uploadGalleryImages(
    galleryId: string,
    formData: FormData
): Promise<GalleryState> {
    await requireAdmin()

    if (!galleryId) {
        return { error: 'Gallery ID is required.' }
    }

    const files = formData.getAll('images')

    const validFiles = files.filter(
        (item): item is File => item instanceof File && item.size > 0
    )

    if (validFiles.length === 0) {
        return { error: 'Please select at least one image.' }
    }

    if (validFiles.length !== files.length) {
        return { error: 'Invalid image selection.' }
    }

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ]

    for (const file of validFiles) {
        if (!allowedTypes.includes(file.type)) {
            return { error: `${file.name} is not a supported image format.` }
        }

        if (file.size > 10 * 1024 * 1024) {
            return { error: `${file.name} exceeds the 10 MB limit.` }
        }
    }

    const supabase = await createClient()

    // Verify that the gallery exists.
    const { data: gallery, error: galleryError } = await supabase
        .from('galleries')
        .select('id')
        .eq('id', galleryId)
        .maybeSingle()

    if (galleryError || !gallery) {
        return { error: 'Gallery not found or access denied.' }
    }

    const uploadedPaths: string[] = []

    try {
        for (const file of validFiles) {
            const extension = file.type === 'image/jpeg'
                ? 'jpg'
                : file.type === 'image/png'
                    ? 'png'
                    : 'webp'

            const storagePath =
                `${galleryId}/${randomUUID()}.${extension}`

            const { error: uploadError } = await supabase.storage
                .from('wedding-photos')
                .upload(storagePath, file, {
                    contentType: file.type,
                    upsert: false,
                })

            if (uploadError) {
                throw new Error(uploadError.message)
            }

            uploadedPaths.push(storagePath)
        }

        const { data: existingImages, error: countError } = await supabase
            .from('gallery_images')
            .select('display_order')
            .eq('gallery_id', galleryId)
            .order('display_order', { ascending: false })
            .limit(1)

        if (countError) {
            throw new Error(countError.message)
        }

        const nextOrder =
            (existingImages?.[0]?.display_order ?? -1) + 1

        const imageRecords = uploadedPaths.map((path, index) => ({
            gallery_id: galleryId,
            storage_path: path,
            display_order: nextOrder + index,
            is_featured: false,
        }))

        const { error: insertError } = await supabase
            .from('gallery_images')
            .insert(imageRecords)

        if (insertError) {
            throw new Error(insertError.message)
        }

        revalidatePath('/admin/galleries')

        return {
            success: `${uploadedPaths.length} image(s) uploaded successfully.`,
        }
    } catch (error) {
        // Remove files uploaded during this operation if the DB insert fails.
        if (uploadedPaths.length > 0) {
            const { error: cleanupError } = await supabase.storage
                .from('wedding-photos')
                .remove(uploadedPaths)

            if (cleanupError) {
                console.error('Storage cleanup failed:', cleanupError.message)
            }
        }

        console.error('Gallery image upload failed:', error)

        return {
            error: error instanceof Error
                ? error.message
                : 'Image upload failed.',
        }
    }
}


// ---------------------------------------------------------------------------
// Additional admin helpers used by the gallery management UI.
// They follow the same patterns as the actions above (requireAdmin, the
// cookie-based server client and RLS-protected Storage).
// ---------------------------------------------------------------------------

const COVER_BUCKET = 'wedding-covers'
const PHOTO_BUCKET = 'wedding-photos'
const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const COVER_MAX_SIZE = 20 * 1024 * 1024

function refreshGalleryPaths(galleryId?: string) {
    revalidatePath('/')
    revalidatePath('/galleries')
    revalidatePath('/admin')
    revalidatePath('/admin/galleries')
    if (galleryId) revalidatePath(`/admin/galleries/${galleryId}`)
}

export async function getGalleryForAdmin(id: string) {
    await requireAdmin()

    const supabase = await createClient()

    const { data: gallery, error } = await supabase
        .from('galleries')
        .select('*')
        .eq('id', id)
        .maybeSingle()

    // 22P02: the id in the URL is not a valid UUID.
    if (error?.code === '22P02') return null
    if (error) throw new Error(error.message)
    if (!gallery) return null

    const { data: images, error: imagesError } = await supabase
        .from('gallery_images')
        .select('*')
        .eq('gallery_id', id)
        .order('display_order', { ascending: true })

    if (imagesError) throw new Error(imagesError.message)

    return { ...gallery, images: images ?? [] }
}

export async function getGalleryImageCounts(): Promise<Record<string, number>> {
    await requireAdmin()

    const supabase = await createClient()
    const { data, error } = await supabase
        .from('gallery_images')
        .select('gallery_id')

    if (error) throw new Error(error.message)

    const counts: Record<string, number> = {}
    for (const row of data ?? []) {
        counts[row.gallery_id] = (counts[row.gallery_id] ?? 0) + 1
    }
    return counts
}

export async function uploadGalleryCover(
    galleryId: string,
    formData: FormData
): Promise<GalleryState> {
    await requireAdmin()

    if (!galleryId) return { error: 'Gallery ID is required.' }

    const file = formData.get('cover')

    if (!(file instanceof File) || file.size === 0) {
        return { error: 'Please select a cover image.' }
    }

    if (!COVER_TYPES.includes(file.type)) {
        return { error: 'Only JPG, PNG and WebP images are supported.' }
    }

    if (file.size > COVER_MAX_SIZE) {
        return { error: 'Cover image must not exceed 20 MB.' }
    }

    const supabase = await createClient()

    const { data: gallery, error: fetchError } = await supabase
        .from('galleries')
        .select('id, cover_image_path')
        .eq('id', galleryId)
        .maybeSingle()

    if (fetchError || !gallery) {
        return { error: 'Gallery not found or access denied.' }
    }

    const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
    const storagePath = `galleries/${galleryId}/${randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
        .from(COVER_BUCKET)
        .upload(storagePath, file, { contentType: file.type, upsert: false })

    if (uploadError) return { error: uploadError.message }

    const { error: updateError } = await supabase
        .from('galleries')
        .update({ cover_image_path: storagePath, updated_at: new Date().toISOString() })
        .eq('id', galleryId)

    if (updateError) {
        await supabase.storage.from(COVER_BUCKET).remove([storagePath])
        return { error: updateError.message }
    }

    if (gallery.cover_image_path) {
        const { error: cleanupError } = await supabase.storage
            .from(COVER_BUCKET)
            .remove([gallery.cover_image_path])

        if (cleanupError) {
            console.error('Old cover cleanup failed:', cleanupError.message)
        }
    }

    refreshGalleryPaths(galleryId)

    return { success: 'Cover image updated.' }
}

export async function deleteGalleryImage(imageId: string): Promise<GalleryState> {
    await requireAdmin()

    if (!imageId) return { error: 'Image ID is required.' }

    const supabase = await createClient()

    const { data: image, error: fetchError } = await supabase
        .from('gallery_images')
        .select('id, gallery_id, storage_path')
        .eq('id', imageId)
        .maybeSingle()

    if (fetchError || !image) return { error: 'Image not found.' }

    const { error: deleteError } = await supabase
        .from('gallery_images')
        .delete()
        .eq('id', imageId)

    if (deleteError) return { error: deleteError.message }

    const { error: storageError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .remove([image.storage_path])

    refreshGalleryPaths(image.gallery_id)

    if (storageError) {
        console.error('Gallery image cleanup failed:', storageError.message)
        return { success: 'Image removed, but its Storage file could not be deleted.' }
    }

    return { success: 'Image deleted.' }
}

export async function deleteGallery(id: string): Promise<GalleryState> {
    await requireAdmin()

    if (!id) return { error: 'Gallery ID is required.' }

    const supabase = await createClient()

    const { data: gallery, error: fetchError } = await supabase
        .from('galleries')
        .select('id, cover_image_path')
        .eq('id', id)
        .maybeSingle()

    if (fetchError || !gallery) return { error: 'Gallery not found.' }

    const { data: images, error: imagesError } = await supabase
        .from('gallery_images')
        .select('storage_path')
        .eq('gallery_id', id)

    if (imagesError) return { error: imagesError.message }

    const { error: imageRowsError } = await supabase
        .from('gallery_images')
        .delete()
        .eq('gallery_id', id)

    if (imageRowsError) return { error: imageRowsError.message }

    const { error: deleteError } = await supabase
        .from('galleries')
        .delete()
        .eq('id', id)

    if (deleteError) return { error: deleteError.message }

    const photoPaths = (images ?? []).map(image => image.storage_path)
    const cleanup = await Promise.all([
        photoPaths.length ? supabase.storage.from(PHOTO_BUCKET).remove(photoPaths) : null,
        gallery.cover_image_path ? supabase.storage.from(COVER_BUCKET).remove([gallery.cover_image_path]) : null,
    ])

    for (const result of cleanup) {
        if (result?.error) console.error('Gallery storage cleanup failed:', result.error.message)
    }

    refreshGalleryPaths()

    return { success: 'Gallery deleted.' }
}

export async function findGalleryIdBySlug(slug: string): Promise<string | null> {
    await requireAdmin()

    const supabase = await createClient()
    const { data } = await supabase
        .from('galleries')
        .select('id')
        .eq('slug', slug.trim().toLowerCase())
        .maybeSingle()

    return data?.id ?? null
}
