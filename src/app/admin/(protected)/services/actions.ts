
'use server'

import { randomUUID } from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { revalidatePath } from 'next/cache'

export type ServiceState = {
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

function refreshServices() {
    revalidatePath('/')
    revalidatePath('/admin')
    revalidatePath('/admin/services')
}

// CREATE SERVICE

export async function createService(
    _prevState: ServiceState,
    formData: FormData
): Promise<ServiceState> {
    await requireAdmin()

    const title = String(formData.get('title') ?? '').trim()
    const description = String(formData.get('description') ?? '').trim()
    const displayOrder = Number(formData.get('display_order') ?? 0)
    const isActive = formData.get('is_active') === 'true'
    const file = formData.get('image')

    if (!title) {
        return { error: 'Service title is required.' }
    }

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
        return { error: 'Enter a valid display order.' }
    }

    if (file !== null && !(file instanceof File)) {
        return { error: 'Invalid image selection.' }
    }

    const supabase = await createClient()

    let imagePath: string | null = null

    if (file instanceof File && file.size > 0) {
        const validationError = validateImage(file)

        if (validationError) {
            return { error: validationError }
        }

        imagePath =
            `services/${randomUUID()}.${getExtension(file.type)}`

        const { error: uploadError } = await supabase.storage
            .from(BUCKET)
            .upload(imagePath, file, {
                contentType: file.type,
                upsert: false,
            })

        if (uploadError) {
            return { error: uploadError.message }
        }
    }

    const { error: insertError } = await supabase
        .from('services')
        .insert({
            title,
            description: description || null,
            image_path: imagePath,
            display_order: displayOrder,
            is_active: isActive,
        })

    if (insertError) {
        if (imagePath) {
            await supabase.storage.from(BUCKET).remove([imagePath])
        }

        return { error: insertError.message }
    }

    refreshServices()

    return { success: 'Service created successfully.' }
}

// GET ALL SERVICES (ADMIN)

export async function getServices() {
    await requireAdmin()

    const supabase = await createClient()

    const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('display_order', { ascending: true })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

// GET ACTIVE SERVICES (PUBLIC)

export async function getActiveServices() {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

// UPDATE SERVICE

export async function updateService(
    id: string,
    formData: FormData
): Promise<ServiceState> {
    await requireAdmin()

    if (!id) {
        return { error: 'Service ID is required.' }
    }

    const title = String(formData.get('title') ?? '').trim()
    const description = String(formData.get('description') ?? '').trim()
    const displayOrder = Number(formData.get('display_order') ?? 0)
    const isActive = formData.get('is_active') === 'true'
    const file = formData.get('image')

    if (!title) {
        return { error: 'Service title is required.' }
    }

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
        return { error: 'Enter a valid display order.' }
    }

    const supabase = await createClient()

    const { data: existing, error: fetchError } = await supabase
        .from('services')
        .select('id, image_path')
        .eq('id', id)
        .maybeSingle()

    if (fetchError || !existing) {
        return { error: 'Service not found.' }
    }

    let newImagePath = existing.image_path

    if (file instanceof File && file.size > 0) {
        const validationError = validateImage(file)

        if (validationError) {
            return { error: validationError }
        }

        newImagePath =
            `services/${randomUUID()}.${getExtension(file.type)}`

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
        .from('services')
        .update({
            title,
            description: description || null,
            image_path: newImagePath,
            display_order: displayOrder,
            is_active: isActive,
        })
        .eq('id', id)

    if (updateError) {
        if (newImagePath && newImagePath !== existing.image_path) {
            await supabase.storage.from(BUCKET).remove([newImagePath])
        }

        return { error: updateError.message }
    }

    if (
        existing.image_path &&
        newImagePath !== existing.image_path
    ) {
        const { error: cleanupError } = await supabase.storage
            .from(BUCKET)
            .remove([existing.image_path])

        if (cleanupError) {
            console.error('Old service image cleanup failed:', cleanupError.message)
        }
    }

    refreshServices()

    return { success: 'Service updated successfully.' }
}

// ACTIVATE / DEACTIVATE SERVICE

export async function updateServiceStatus(
    id: string,
    isActive: boolean
): Promise<ServiceState> {
    await requireAdmin()

    if (!id || typeof isActive !== 'boolean') {
        return { error: 'Invalid service or status.' }
    }

    const supabase = await createClient()

    const { error } = await supabase
        .from('services')
        .update({ is_active: isActive })
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    refreshServices()

    return {
        success: `Service ${isActive ? 'activated' : 'deactivated'} successfully.`,
    }
}

// REORDER SERVICES

export async function reorderServices(
    orderedIds: string[]
): Promise<ServiceState> {
    await requireAdmin()

    if (
        !Array.isArray(orderedIds) ||
        orderedIds.length === 0 ||
        orderedIds.some(id => typeof id !== 'string' || !id.trim()) ||
        new Set(orderedIds).size !== orderedIds.length
    ) {
        return { error: 'Invalid service order.' }
    }

    const supabase = await createClient()

    const { data: existing, error: fetchError } = await supabase
        .from('services')
        .select('id')

    if (fetchError) {
        return { error: fetchError.message }
    }

    const existingIds = new Set(existing.map(service => service.id))

    if (
        orderedIds.length !== existingIds.size ||
        orderedIds.some(id => !existingIds.has(id))
    ) {
        return { error: 'Submitted service list does not match existing services.' }
    }

    const results = await Promise.all(
        orderedIds.map((id, index) =>
            supabase
                .from('services')
                .update({ display_order: index })
                .eq('id', id)
        )
    )

    const failedUpdate = results.find(result => result.error)

    if (failedUpdate?.error) {
        return { error: `Reordering was incomplete: ${failedUpdate.error.message}` }
    }

    refreshServices()

    return { success: 'Services reordered successfully.' }
}

// DELETE SERVICE

export async function deleteService(
    id: string
): Promise<ServiceState> {
    await requireAdmin()

    if (!id) {
        return { error: 'Service ID is required.' }
    }

    const supabase = await createClient()

    const { data: service, error: fetchError } = await supabase
        .from('services')
        .select('id, image_path')
        .eq('id', id)
        .maybeSingle()

    if (fetchError || !service) {
        return { error: 'Service not found.' }
    }

    const { error: deleteError } = await supabase
        .from('services')
        .delete()
        .eq('id', id)

    if (deleteError) {
        return { error: deleteError.message }
    }

    if (service.image_path) {
        const { error: storageError } = await supabase.storage
            .from(BUCKET)
            .remove([service.image_path])

        if (storageError) {
            console.error('Service image cleanup failed:', storageError.message)

            refreshServices()

            return {
                success: 'Service deleted, but its Storage image could not be removed. Manual cleanup is required.',
            }
        }
    }

    refreshServices()

    return { success: 'Service deleted successfully.' }
}
