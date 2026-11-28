import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getGalleryForAdmin } from '../actions'
import { GalleryForm } from '@/components/admin/gallery-form'
import {
    DeleteGalleryButton,
    GalleryCoverForm,
    GalleryPhotoGrid,
    GalleryPhotoUploader,
    GalleryPublishControl,
} from '@/components/admin/gallery-media'
import { PageHeader, Panel } from '@/components/admin/ui'
import { coverUrl, photoUrl } from '@/lib/storage'
import type { Gallery, GalleryImage } from '@/lib/types'

export default async function EditGalleryPage(props: PageProps<'/admin/galleries/[id]'>) {
    const { id } = await props.params
    const result = await getGalleryForAdmin(id)
    if (!result) notFound()

    const gallery = result as Gallery & { images: GalleryImage[] }
    const urls = Object.fromEntries(gallery.images.map(image => [image.id, photoUrl(image.storage_path)]))

    return (
        <>
            <Link href="/admin/galleries" className="mb-4 inline-block text-xs text-stone hover:text-ink">← Galleries</Link>
            <PageHeader
                title={gallery.title}
                description={`/galleries/${gallery.slug}`}
                actions={<GalleryPublishControl id={gallery.id} status={gallery.status} slug={gallery.slug} />}
            />

            <div className="grid gap-8 lg:grid-cols-3">
                <Panel title="Details" className="lg:col-span-2">
                    <GalleryForm gallery={gallery} />
                </Panel>

                <Panel title="Cover image" description="Shown on gallery cards and at the top of the gallery page.">
                    <GalleryCoverForm id={gallery.id} coverSrc={coverUrl(gallery.cover_image_path)} />
                </Panel>
            </div>

            <Panel
                title={`Photographs (${gallery.images.length})`}
                description="Displayed in upload order on the public gallery."
                className="mt-8"
            >
                <GalleryPhotoUploader galleryId={gallery.id} />
                <div className="mt-6">
                    <GalleryPhotoGrid images={gallery.images} urls={urls} />
                </div>
            </Panel>

            <div className="mt-10 flex flex-col gap-3 border border-red-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-semibold">Delete this gallery</p>
                    <p className="text-xs text-stone">Removes the gallery, its cover and every photograph. This can’t be undone.</p>
                </div>
                <DeleteGalleryButton id={gallery.id} />
            </div>
        </>
    )
}
