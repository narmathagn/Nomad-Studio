'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { createGallery, findGalleryIdBySlug, updateGallery } from '@/app/admin/(protected)/galleries/actions'
import { slugify } from '@/lib/format'
import type { Gallery } from '@/lib/types'
import { Spinner } from './controls'
import { ErrorPanel, buttonPrimary, inputClass, labelClass } from './ui'

const CATEGORY_SUGGESTIONS = ['Wedding', 'Destination wedding', 'Engagement', 'Pre-wedding', 'Reception', 'Elopement']

export function GalleryForm({ gallery }: { gallery?: Gallery }) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [title, setTitle] = useState(gallery?.title ?? '')
    const [slug, setSlug] = useState(gallery?.slug ?? '')
    const [slugTouched, setSlugTouched] = useState(!!gallery)

    function handleSubmit(formData: FormData) {
        setError(null)
        startTransition(async () => {
            if (gallery) {
                const result = await updateGallery(gallery.id, formData)
                if (result.error) {
                    setError(result.error)
                    toast.error(result.error)
                    return
                }
                toast.success(result.success ?? 'Gallery updated.')
                router.refresh()
                return
            }

            const result = await createGallery({}, formData)
            if (result.error) {
                setError(result.error)
                toast.error(result.error)
                return
            }
            toast.success('Gallery created. Now add a cover and photographs.')
            const id = await findGalleryIdBySlug(String(formData.get('slug') ?? ''))
            router.push(id ? `/admin/galleries/${id}` : '/admin/galleries')
        })
    }

    return (
        <form action={handleSubmit} className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
                <label htmlFor="title" className={labelClass}>Title *</label>
                <input
                    id="title"
                    name="title"
                    required
                    value={title}
                    onChange={e => {
                        setTitle(e.target.value)
                        if (!slugTouched) setSlug(slugify(e.target.value))
                    }}
                    placeholder="A summer wedding in the hills"
                    className={inputClass}
                />
            </div>

            <div className="sm:col-span-2">
                <label htmlFor="slug" className={labelClass}>URL slug *</label>
                <div className="flex items-stretch">
                    <span className="hidden items-center border border-r-0 border-line bg-paper px-3 text-xs text-stone sm:flex">/galleries/</span>
                    <input
                        id="slug"
                        name="slug"
                        required
                        pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                        title="Lowercase letters, numbers and hyphens"
                        value={slug}
                        onChange={e => {
                            setSlugTouched(true)
                            setSlug(e.target.value.toLowerCase())
                        }}
                        placeholder="anna-and-james"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="couple_names" className={labelClass}>Couple names</label>
                <input id="couple_names" name="couple_names" defaultValue={gallery?.couple_names ?? ''} placeholder="Anna & James" className={inputClass} />
            </div>

            <div>
                <label htmlFor="category" className={labelClass}>Category</label>
                <input id="category" name="category" list="gallery-categories" defaultValue={gallery?.category ?? ''} placeholder="Wedding" className={inputClass} />
                <datalist id="gallery-categories">
                    {CATEGORY_SUGGESTIONS.map(c => <option key={c} value={c} />)}
                </datalist>
            </div>

            <div>
                <label htmlFor="location" className={labelClass}>Location</label>
                <input id="location" name="location" defaultValue={gallery?.location ?? ''} placeholder="Venue, city" className={inputClass} />
            </div>

            <div>
                <label htmlFor="event_date" className={labelClass}>Wedding date</label>
                <input id="event_date" name="event_date" type="date" defaultValue={gallery?.event_date ?? ''} className={inputClass} />
            </div>

            <div className="sm:col-span-2">
                <label htmlFor="description" className={labelClass}>Story</label>
                <textarea
                    id="description"
                    name="description"
                    rows={5}
                    defaultValue={gallery?.description ?? ''}
                    placeholder="A few sentences about the couple and the day. Shown at the top of the public gallery."
                    className={`${inputClass} resize-y leading-relaxed`}
                />
            </div>

            {error && <div className="sm:col-span-2"><ErrorPanel message={error} /></div>}

            <div className="sm:col-span-2">
                <button type="submit" disabled={pending} className={buttonPrimary}>
                    {pending && <Spinner />}
                    {gallery ? 'Save details' : 'Create gallery'}
                </button>
            </div>
        </form>
    )
}
