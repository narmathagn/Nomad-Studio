'use client'

import Link from 'next/link'

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <section className="container-site flex min-h-[75svh] flex-col justify-center pb-20 pt-36">
            <p className="eyebrow text-clay">Something went wrong</p>
            <h1 className="mt-5 max-w-2xl font-serif text-5xl font-light leading-[1] md:text-6xl">
                We couldn&rsquo;t load this page.
            </h1>
            <p className="mt-6 max-w-md text-stone">Please try again in a moment.</p>
            <div className="mt-10 flex gap-8">
                <button type="button" onClick={reset} className="btn-gold">
                    Try again
                </button>
                <Link href="/" className="eyebrow link-draw self-center pb-1">Back home</Link>
            </div>
        </section>
    )
}
