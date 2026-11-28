import Link from 'next/link'

export function CtaBand({
    title = (
        <>
            Tell us about <em className="text-clay">your</em> wedding.
        </>
    ),
    body = 'We take a limited number of weddings each year so every couple gets our full attention. Share your date and plans, and we will reply personally within two working days.',
}: {
    title?: React.ReactNode
    body?: string
}) {
    return (
        <section className="bg-paper">
            <div className="container-site grid gap-10 py-20 md:grid-cols-12 md:items-end md:py-28">
                <h2 className="font-serif text-5xl font-light leading-[0.98] tracking-tight md:col-span-7 md:text-6xl lg:text-7xl">
                    {title}
                </h2>
                <div className="md:col-span-4 md:col-start-9">
                    <p className="text-[0.975rem] leading-relaxed text-umber">{body}</p>
                    <Link
                        href="/book"
                        className="btn-gold mt-8"
                    >
                        Enquire about your date
                    </Link>
                </div>
            </div>
        </section>
    )
}
