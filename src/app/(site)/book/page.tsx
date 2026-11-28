import type { Metadata } from 'next'
import { BookingForm } from '@/components/site/booking-form'

export const metadata: Metadata = {
    title: 'Enquire',
    description: 'Check availability and tell Nomad Studio about your wedding.',
}

const EXPECT = [
    'A personal reply, usually within two working days',
    'Availability for your date and a tailored proposal',
    'An unhurried call to get to know each other',
]

export default async function BookPage(props: PageProps<'/book'>) {
    const searchParams = await props.searchParams
    const service = typeof searchParams.service === 'string' ? searchParams.service.slice(0, 120) : undefined

    return (
        <section className="container-site grid gap-16 pb-24 pt-32 md:grid-cols-12 md:pb-36 md:pt-44">
            <div className="md:col-span-5 lg:col-span-4">
                <div className="md:sticky md:top-32">
                    <p className="eyebrow text-clay">Enquire</p>
                    <h1 className="mt-5 font-serif text-5xl font-light leading-[0.98] tracking-tight md:text-6xl">
                        Let&rsquo;s talk about <em>your</em> day.
                    </h1>
                    <p className="mt-6 text-[0.975rem] leading-relaxed text-umber">
                        Whether every detail is planned or you&rsquo;ve only just said yes, we&rsquo;d love to hear from you.
                    </p>
                    <div className="mt-12 border-t border-line pt-8">
                        <p className="eyebrow text-stone">What happens next</p>
                        <ul className="mt-5 space-y-4">
                            {EXPECT.map((item, i) => (
                                <li key={item} className="flex gap-4 text-sm leading-relaxed text-umber">
                                    <span className="eyebrow tabular-nums pt-0.5 text-clay">{String(i + 1).padStart(2, '0')}</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="md:col-span-7 md:col-start-6 lg:col-span-7 lg:col-start-6">
                <div className="border-t border-ink pt-10">
                    <BookingForm defaultEventType={service} />
                </div>
            </div>
        </section>
    )
}
