'use client'

import Link from 'next/link'

export default function HomeError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <section className="flex h-[100svh] min-h-[640px] items-center bg-night px-6 text-ivory">
            <div className="mx-auto max-w-md text-center">
                <p className="text-xs uppercase tracking-[0.2em] text-gold-soft">Something went wrong</p>
                <h1 className="mt-4 font-serif text-4xl">We couldn&rsquo;t load our stories.</h1>
                <div className="mt-8 flex justify-center gap-4">
                    <button type="button" onClick={reset} className="rounded-[3px] border border-gold px-5 py-3 text-sm text-gold-soft hover:bg-gold hover:text-night">
                        Try again
                    </button>
                    <Link href="/galleries" className="px-5 py-3 text-sm text-ivory/80 hover:text-ivory">View weddings</Link>
                </div>
            </div>
        </section>
    )
}
