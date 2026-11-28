import {
    createService,
    deleteService,
    getServices,
    reorderServices,
    updateService,
    updateServiceStatus,
} from './actions'
import { ContentManager, type ContentItem } from '@/components/admin/content-manager'
import { ErrorPanel, PageHeader } from '@/components/admin/ui'
import { coverUrl } from '@/lib/storage'
import type { Service } from '@/lib/types'

export default async function AdminServicesPage() {
    let items: ContentItem[] = []
    let error: string | null = null

    try {
        const services = (await getServices()) as Service[]
        items = services.map(service => ({
            id: service.id,
            title: service.title,
            body: service.description,
            imageSrc: coverUrl(service.image_path),
            isActive: service.is_active,
            displayOrder: service.display_order,
        }))
    } catch (e) {
        error = e instanceof Error ? e.message : 'Unable to load services.'
    }

    return (
        <>
            <PageHeader
                title="Services"
                description="Photography services shown on the homepage and services page, in this order."
            />
            {error ? (
                <ErrorPanel message={error} />
            ) : (
                <ContentManager
                    items={items}
                    actions={{
                        create: createService,
                        update: updateService,
                        setActive: updateServiceStatus,
                        reorder: reorderServices,
                        remove: deleteService,
                    }}
                    config={{
                        noun: 'service',
                        bodyField: 'description',
                        bodyLabel: 'Description',
                        titleRequired: true,
                        imageRequired: false,
                        imageAspect: 'aspect-[4/3]',
                        imageHint: 'Optional · JPG, PNG or WebP',
                        bodyRows: 5,
                    }}
                />
            )}
        </>
    )
}
