import Link from 'next/link'
import { GalleryForm } from '@/components/admin/gallery-form'
import { PageHeader, Panel } from '@/components/admin/ui'

export default function NewGalleryPage() {
    return (
        <>
            <Link href="/admin/galleries" className="mb-4 inline-block text-xs text-stone hover:text-ink">← Galleries</Link>
            <PageHeader
                title="New gallery"
                description="Start with the details. You’ll add the cover and photographs on the next screen. New galleries are saved as drafts."
            />
            <div className="max-w-3xl">
                <Panel title="Gallery details">
                    <GalleryForm />
                </Panel>
            </div>
        </>
    )
}
