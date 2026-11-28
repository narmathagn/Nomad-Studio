'use client'

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <div className="border border-line bg-white p-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-red-700">Something went wrong</p>
            <h1 className="mt-2 font-serif text-3xl">This page couldn’t be loaded</h1>
            <p className="mt-2 max-w-lg text-sm text-stone">{error.message || 'An unexpected error occurred.'}</p>
            <button
                type="button"
                onClick={reset}
                className="mt-6 inline-flex min-h-10 items-center bg-ink px-5 text-sm font-medium text-ivory hover:bg-clay-dark"
            >
                Try again
            </button>
        </div>
    )
}
