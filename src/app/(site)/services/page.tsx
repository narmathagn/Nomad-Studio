import type { Metadata } from 'next'
import Link from 'next/link'
import { ServiceFeatureList } from '@/components/site/service-list'
import { CtaBand } from '@/components/site/cta-band'
import { EmptyState } from '@/components/site/section-heading'
import { getServicesList } from '@/lib/data/public'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
    title: 'Services',
    description: 'Wedding photography services and collections from Nomad Studio.',
}

const PROCESS = [
    { title: 'Enquire', body: 'Share your date, venue and a little about you. We reply personally.' },
    { title: 'Meet', body: 'A relaxed call to talk through your plans and what matters most.' },
    { title: 'Plan', body: 'Timeline, locations and family photographs, all mapped out with you.' },
    { title: 'Receive', body: 'A carefully edited, beautifully sequenced online gallery to keep and share.' },
]

export default async function ServicesPage() {
    const { data: services, error } = await getServicesList()

    return (
        <>
            <section className="container-site pb-16 pt-32 md:pb-24 md:pt-44">
                <div className="grid gap-8 md:grid-cols-12 md:items-end">
                    <div className="md:col-span-8">
                        <p className="eyebrow text-clay">Services</p>
                        <h1 className="mt-5 font-serif text-5xl font-light leading-[0.98] tracking-tight md:text-7xl lg:text-8xl">
                            Made around <em>your</em> day.
                        </h1>
                    </div>
                    <p className="text-sm leading-relaxed text-stone md:col-span-4">
                        From intimate ceremonies to multi-day celebrations, every booking is tailored.
                        Explore what we offer, then tell us what you have in mind.
                    </p>
                </div>
            </section>

            <section className="container-site pb-24 md:pb-36">
                {error && services.length === 0 ? (
                    <EmptyState title="Services are unavailable right now">Please refresh the page in a moment.</EmptyState>
                ) : services.length === 0 ? (
                    <EmptyState title="Our collections are being updated">
                        <Link href="/book" className="underline underline-offset-4">Send us an enquiry</Link> and we&rsquo;ll share the details directly.
                    </EmptyState>
                ) : (
                    <ServiceFeatureList services={services} />
                )}
            </section>

            <section className="border-t border-line">
                <div className="container-site py-20 md:py-28">
                    <p className="eyebrow text-clay">How it works</p>
                    <ol className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                        {PROCESS.map((step, i) => (
                            <li key={step.title} className="border-t border-ink pt-6">
                                <span className="eyebrow tabular-nums text-stone">{String(i + 1).padStart(2, '0')}</span>
                                <h2 className="mt-3 font-serif text-3xl font-light">{step.title}</h2>
                                <p className="mt-3 text-sm leading-relaxed text-stone">{step.body}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <CtaBand />
        </>
    )
}
