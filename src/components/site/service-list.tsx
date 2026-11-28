import Link from 'next/link'
import { Photo } from './photo'
import { Reveal } from './reveal'
import { coverUrl } from '@/lib/storage'
import type { Service } from '@/lib/types'

/** Full editorial layout for the services page, alternating sides. */
export function ServiceFeatureList({ services }: { services: Service[] }) {
    return (
        <div className="space-y-24 md:space-y-36">
            {services.map((service, i) => {
                const flipped = i % 2 === 1
                return (
                    <Reveal
                        as="article"
                        key={service.id}
                        className="grid scroll-mt-28 items-center gap-10 md:grid-cols-12 md:gap-12"
                    >
                        <span id={service.id} className="sr-only" />
                        <div className={`relative overflow-hidden md:col-span-7 ${flipped ? 'md:order-2 md:col-start-6' : ''}`}>
                            <div className="relative aspect-[4/3] bg-paper md:aspect-[5/4]">
                                <Photo src={coverUrl(service.image_path)} alt={service.title} fill priority={i === 0} />
                            </div>
                        </div>
                        <div className={`md:col-span-5 ${flipped ? 'md:order-1 md:col-start-1 md:row-start-1 md:pr-6' : 'md:pl-6'}`}>
                            <p className="eyebrow tabular-nums text-clay">{String(i + 1).padStart(2, '0')}</p>
                            <h2 className="mt-4 font-serif text-4xl font-light leading-[1.05] md:text-5xl">{service.title}</h2>
                            {service.description && (
                                <p className="mt-6 whitespace-pre-line text-[0.975rem] leading-[1.8] text-umber">
                                    {service.description}
                                </p>
                            )}
                            <Link
                                href={`/book?service=${encodeURIComponent(service.title)}`}
                                className="eyebrow mt-8 inline-flex items-center gap-3 border-b border-ink pb-2 transition-colors hover:border-clay hover:text-clay"
                            >
                                Enquire about {service.title.toLowerCase()} <span aria-hidden>→</span>
                            </Link>
                        </div>
                    </Reveal>
                )
            })}
        </div>
    )
}
