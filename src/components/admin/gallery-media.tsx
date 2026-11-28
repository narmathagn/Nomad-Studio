'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { ExternalLink, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import {
    deleteGallery,
    deleteGalleryImage,
    updateGalleryStatus,
    uploadGalleryCover,
    uploadGalleryImages,
} from '@/app/admin/(protected)/galleries/actions'
import type { GalleryImage, GalleryStatus } from '@/lib/types'
import { ConfirmButton, ImageInput, Spinner, Toggle, notify } from './controls'
import { Badge, EmptyPanel, buttonPrimary, buttonSecondary } from './ui'

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE = 10 * 1024 * 1024
// Keep each request comfortably under the 50 MB Server Action body limit.
const MAX_BATCH_BYTES = 36 * 1024 * 1024
const MAX_BATCH_FILES = 8

export function GalleryPublishControl({ id, status, slug }: { id: string; status: GalleryStatus; slug: string }) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [current, setCurrent] = useState(status)
    const published = current === 'published'

    return (
        <div className="flex flex-wrap items-center gap-3">
            <Badge tone={published ? 'success' : 'neutral'}>{published ? 'Published' : 'Draft'}</Badge>
            <Toggle
                label={published ? 'Unpublish gallery' : 'Publish gallery'}
                checked={published}
                disabled={pending}
                onChange={next => {
                    const nextStatus: GalleryStatus = next ? 'published' : 'draft'
                    setCurrent(nextStatus)
                    startTransition(async () => {
                        const ok = notify(await updateGalleryStatus(id, nextStatus))
                        if (!ok) setCurrent(current)
                        router.refresh()
                    })
                }}
            />
            {published && (
                <Link href={`/galleries/${slug}`} target="_blank" className={buttonSecondary}>
                    <ExternalLink size={15} /> View live
                </Link>
            )}
        </div>
    )
}

export function GalleryCoverForm({ id, coverSrc }: { id: string; coverSrc: string | null }) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [version, setVersion] = useState(0)

    return (
        <form
            action={formData => {
                startTransition(async () => {
                    const ok = notify(await uploadGalleryCover(id, formData))
                    if (ok) {
                        setVersion(v => v + 1)
                        router.refresh()
                    }
                })
            }}
            className="space-y-3"
        >
            <ImageInput key={version} name="cover" currentSrc={coverSrc} required aspect="aspect-[4/5]" hint="Portrait works best · up to 20 MB" />
            <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
                {pending && <Spinner />} {coverSrc ? 'Replace cover' : 'Upload cover'}
            </button>
        </form>
    )
}

export function GalleryPhotoUploader({ galleryId }: { galleryId: string }) {
    const router = useRouter()
    const inputRef = useRef<HTMLInputElement>(null)
    const [files, setFiles] = useState<File[]>([])
    const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
    const [dragging, setDragging] = useState(false)

    function accept(list: FileList | null) {
        if (!list) return
        const chosen = Array.from(list)
        const rejected = chosen.filter(f => !ALLOWED.includes(f.type) || f.size > MAX_FILE)
        if (rejected.length) {
            toast.error(`${rejected.length} file(s) skipped: only JPG, PNG or WebP up to 10 MB.`)
        }
        setFiles(prev => [...prev, ...chosen.filter(f => !rejected.includes(f))])
    }

    async function upload() {
        if (files.length === 0) return

        const batches: File[][] = []
        let current: File[] = []
        let bytes = 0
        for (const file of files) {
            if (current.length && (bytes + file.size > MAX_BATCH_BYTES || current.length >= MAX_BATCH_FILES)) {
                batches.push(current)
                current = []
                bytes = 0
            }
            current.push(file)
            bytes += file.size
        }
        if (current.length) batches.push(current)

        setProgress({ done: 0, total: files.length })
        let uploaded = 0
        for (const batch of batches) {
            const formData = new FormData()
            batch.forEach(file => formData.append('images', file))
            const result = await uploadGalleryImages(galleryId, formData)
            if (result.error) {
                toast.error(result.error)
                break
            }
            uploaded += batch.length
            setProgress({ done: uploaded, total: files.length })
        }

        if (uploaded > 0) toast.success(`${uploaded} photograph(s) uploaded.`)
        setFiles(prev => prev.slice(uploaded))
        setProgress(null)
        if (inputRef.current) inputRef.current.value = ''
        router.refresh()
    }

    const busy = progress !== null
    const totalMb = files.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024

    return (
        <div>
            <label
                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files) }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-6 py-10 text-center transition-colors ${dragging ? 'border-ink bg-paper' : 'border-line bg-ivory hover:border-ink'}`}
            >
                <UploadCloud size={26} strokeWidth={1.4} className="text-stone" />
                <span className="text-sm font-medium">Drop photographs here or click to choose</span>
                <span className="text-xs text-stone">JPG, PNG or WebP · up to 10 MB each · uploaded in batches</span>
                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    accept={ALLOWED.join(',')}
                    className="sr-only"
                    disabled={busy}
                    onChange={e => accept(e.target.files)}
                />
            </label>

            {files.length > 0 && (
                <div className="mt-4 flex flex-col gap-3 border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm">
                        <p className="font-medium">{files.length} photograph(s) ready · {totalMb.toFixed(1)} MB</p>
                        {progress && (
                            <div className="mt-2 h-1 w-56 max-w-full bg-paper">
                                <div className="h-full bg-ink transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                            </div>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button type="button" className={buttonSecondary} disabled={busy} onClick={() => setFiles([])}>Clear</button>
                        <button type="button" className={buttonPrimary} disabled={busy} onClick={upload}>
                            {busy && <Spinner />}
                            {busy ? `Uploading ${progress.done}/${progress.total}` : 'Upload'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export function GalleryPhotoGrid({ images, urls }: { images: GalleryImage[]; urls: Record<string, string | null> }) {
    const router = useRouter()
    const [removed, setRemoved] = useState<Set<string>>(new Set())
    const visible = images.filter(image => !removed.has(image.id))

    if (visible.length === 0) {
        return <EmptyPanel title="No photographs yet">Upload images above. They appear on the public gallery in upload order.</EmptyPanel>
    }

    return (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map((image, i) => (
                <li key={image.id} className="group relative aspect-square overflow-hidden bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urls[image.id] ?? ''} alt={image.alt_text ?? ''} loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute left-2 top-2 bg-ink/70 px-1.5 text-[0.7rem] tabular-nums text-ivory">{i + 1}</span>
                    <div className="absolute inset-x-0 bottom-0 flex justify-end bg-gradient-to-t from-ink/70 to-transparent p-2 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                        <ConfirmButton
                            iconOnly
                            label="Delete photograph"
                            confirmLabel="Delete?"
                            className="inline-flex min-h-8 items-center gap-1.5 bg-white/95 px-2 text-xs font-medium text-red-700"
                            onConfirm={async () => {
                                const ok = notify(await deleteGalleryImage(image.id))
                                if (ok) {
                                    setRemoved(prev => new Set(prev).add(image.id))
                                    router.refresh()
                                }
                            }}
                        />
                    </div>
                </li>
            ))}
        </ul>
    )
}

export function DeleteGalleryButton({ id }: { id: string }) {
    const router = useRouter()
    return (
        <ConfirmButton
            label="Delete gallery"
            confirmLabel="Delete gallery and all photos?"
            onConfirm={async () => {
                const ok = notify(await deleteGallery(id))
                if (ok) router.push('/admin/galleries')
            }}
        />
    )
}
