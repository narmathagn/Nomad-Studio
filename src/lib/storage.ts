// Public URL helpers for the two public Supabase Storage buckets.
// Both buckets are public, so URLs can be built without a network call.

export const COVERS_BUCKET = 'wedding-covers'
export const PHOTOS_BUCKET = 'wedding-photos'

export type PublicBucket = typeof COVERS_BUCKET | typeof PHOTOS_BUCKET

export function publicImageUrl(
    bucket: PublicBucket,
    path: string | null | undefined
): string | null {
    if (!path) return null
    if (/^https?:\/\//.test(path)) return path

    const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
    if (!base) return null

    const cleanPath = path
        .replace(/^\/+/, '')
        .split('/')
        .map(encodeURIComponent)
        .join('/')

    return `${base}/storage/v1/object/public/${bucket}/${cleanPath}`
}

export const coverUrl = (path: string | null | undefined) =>
    publicImageUrl(COVERS_BUCKET, path)

export const photoUrl = (path: string | null | undefined) =>
    publicImageUrl(PHOTOS_BUCKET, path)

export function isVideoPath(path: string | null | undefined) {
    return !!path && /\.(mp4|webm|mov)$/i.test(path)
}
