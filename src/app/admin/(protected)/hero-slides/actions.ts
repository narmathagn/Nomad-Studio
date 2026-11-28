
'use server'

import { randomUUID } from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { revalidatePath } from 'next/cache'

export type HeroSlideState = {
    error?: string
    success?: string
}

const BUCKET = 'wedding-covers'
const MAX_FILE_SIZE = 50 * 1024 * 1024

const ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
]

function validateImage(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) {
        return 'Only JPG, PNG and WebP images are supported.'
    }

    if (file.size > MAX_FILE_SIZE) {
        return 'Image size must not exceed 50 MB.'
    }

    return null
}

function getExtension(type: string): string {
    switch (type) {
        case 'image/jpeg': return 'jpg'
        case 'image/png': return 'png'
        case 'image/webp': return 'webp'
        default: return ''
    }
}

function refreshHeroSlides() {
    revalidatePath('/')
    revalidatePath('/admin')
    revalidatePath('/admin/hero-slides')
}

// CREATE HERO SLIDE

export async function createHeroSlide(
    _prevState: HeroSlideState,
    formData: FormData
): Promise<HeroSlideState> {
    await requireAdmin()

    const title = String(formData.get('title') ?? '').trim()
    const subtitle = String(formData.get('subtitle') ?? '').trim()
    const displayOrder = Number(formData.get('display_order') ?? 0)
    const isActive = formData.get('is_active') === 'true'
    const file = formData.get('image')

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
        return { error: 'Enter a valid display order.' }
    }

    if (!(file instanceof File) || file.size === 0) {
        return { error: 'Please select a hero image.' }
    }

    const validationError = validateImage(file)

    if (validationError) {
        return { error: validationError }
    }

    const supabase = await createClient()

    const storagePath =
        `hero-slides/${randomUUID()}.${getExtension(file.type)}`

    const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
        })

    if (uploadError) {
        return { error: uploadError.message }
    }

    const { error: insertError } = await supabase
        .from('hero_slides')
        .insert({
            title: title || null,
            subtitle: subtitle || null,
            image_path: storagePath,
            display_order: displayOrder,
            is_active: isActive,
        })

    if (insertError) {
        const { error: cleanupError } = await supabase.storage
            .from(BUCKET)
            .remove([storagePath])

        if (cleanupError) {
            console.error('Hero image cleanup failed:', cleanupError.message)
        }

        return { error: insertError.message }
    }

    refreshHeroSlides()

    return { success: 'Hero slide created successfully.' }
}

// GET ALL HERO SLIDES (ADMIN)

export async function getHeroSlides() {
    await requireAdmin()

    const supabase = await createClient()

    const { data, error } = await supabase
        .from('hero_slides')
        .select('*')
        .order('display_order', { ascending: true })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

// GET ACTIVE HERO SLIDES (PUBLIC)

export async function getActiveHeroSlides() {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('hero_slides')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

// UPDATE HERO SLIDE

export async function updateHeroSlide(
    id: string,
    formData: FormData
): Promise<HeroSlideState> {
    await requireAdmin()

    if (!id) {
        return { error: 'Hero slide ID is required.' }
    }

    const title = String(formData.get('title') ?? '').trim()
    const subtitle = String(formData.get('subtitle') ?? '').trim()
    const displayOrder = Number(formData.get('display_order') ?? 0)
    const isActive = formData.get('is_active') === 'true'
    const file = formData.get('image')

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
        return { error: 'Enter a valid display order.' }
    }

    const supabase = await createClient()

    const { data: existingSlide, error: fetchError } = await supabase
        .from('hero_slides')
        .select('id, image_path')
        .eq('id', id)
        .maybeSingle()

    if (fetchError || !existingSlide) {
        return { error: 'Hero slide not found.' }
    }

    let newImagePath = existingSlide.image_path

    // Upload a replacement image only if one was selected.
    if (file instanceof File && file.size > 0) {
        const validationError = validateImage(file)

        if (validationError) {
            return { error: validationError }
        }

        newImagePath =
            `hero-slides/${randomUUID()}.${getExtension(file.type)}`

        const { error: uploadError } = await supabase.storage
            .from(BUCKET)
            .upload(newImagePath, file, {
                contentType: file.type,
                upsert: false,
            })

        if (uploadError) {
            return { error: uploadError.message }
        }
    } else if (file !== null && !(file instanceof File)) {
        return { error: 'Invalid image selection.' }
    }

    const { error: updateError } = await supabase
        .from('hero_slides')
        .update({
            title: title || null,
            subtitle: subtitle || null,
            image_path: newImagePath,
            display_order: displayOrder,
            is_active: isActive,
        })
        .eq('id', id)

    if (updateError) {
        if (newImagePath !== existingSlide.image_path) {
            await supabase.storage.from(BUCKET).remove([newImagePath])
        }

        return { error: updateError.message }
    }

    // Remove the old image only after the database update succeeds.
    if (newImagePath !== existingSlide.image_path) {
        const { error: removeError } = await supabase.storage
            .from(BUCKET)
            .remove([existingSlide.image_path])

        if (removeError) {
            console.error('Old hero image cleanup failed:', removeError.message)
        }
    }

    refreshHeroSlides()

    return { success: 'Hero slide updated successfully.' }
}

// ACTIVATE / DEACTIVATE HERO SLIDE

export async function updateHeroSlideStatus(
    id: string,
    isActive: boolean
): Promise<HeroSlideState> {
    await requireAdmin()

    if (!id || typeof isActive !== 'boolean') {
        return { error: 'Invalid hero slide or status.' }
    }

    const supabase = await createClient()

    const { error } = await supabase
        .from('hero_slides')
        .update({ is_active: isActive })
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    refreshHeroSlides()

    return {
        success: `Hero slide ${isActive ? 'activated' : 'deactivated'} successfully.`,
    }
}

// REORDER HERO SLIDES

export async function reorderHeroSlides(
    orderedIds: string[]
): Promise<HeroSlideState> {
    await requireAdmin()

    if (
        !Array.isArray(orderedIds) ||
        orderedIds.length === 0 ||
        orderedIds.some(id => typeof id !== 'string' || !id.trim()) ||
        new Set(orderedIds).size !== orderedIds.length
    ) {
        return { error: 'Invalid hero slide order.' }
    }

    const supabase = await createClient()

    const { data: existingSlides, error: fetchError } = await supabase
        .from('hero_slides')
        .select('id')

    if (fetchError) {
        return { error: fetchError.message }
    }

    const existingIds = new Set(existingSlides.map(slide => slide.id))

    if (
        orderedIds.length !== existingIds.size ||
        orderedIds.some(id => !existingIds.has(id))
    ) {
        return { error: 'The submitted slide list does not match existing slides.' }
    }

    const results = await Promise.all(
        orderedIds.map((id, index) =>
            supabase
                .from('hero_slides')
                .update({ display_order: index })
                .eq('id', id)
        )
    )

    const failedUpdate = results.find(result => result.error)

    if (failedUpdate?.error) {
        return { error: `Reordering was incomplete: ${failedUpdate.error.message}` }
    }

    refreshHeroSlides()

    return { success: 'Hero slides reordered successfully.' }
}

// DELETE HERO SLIDE

export async function deleteHeroSlide(
    id: string
): Promise<HeroSlideState> {
    await requireAdmin()

    if (!id) {
        return { error: 'Hero slide ID is required.' }
    }

    const supabase = await createClient()

    const { data: slide, error: fetchError } = await supabase
        .from('hero_slides')
        .select('id, image_path')
        .eq('id', id)
        .maybeSingle()

    if (fetchError || !slide) {
        return { error: 'Hero slide not found.' }
    }

    const { error: deleteError } = await supabase
        .from('hero_slides')
        .delete()
        .eq('id', id)

    if (deleteError) {
        return { error: deleteError.message }
    }

    const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([slide.image_path])

    refreshHeroSlides()

    if (storageError) {
        console.error('Hero image cleanup failed:', storageError.message)

        return {
            success: 'Hero slide deleted, but its Storage image could not be removed. Manual cleanup is required.',
        }
    }

    return { success: 'Hero slide deleted successfully.' }
}
