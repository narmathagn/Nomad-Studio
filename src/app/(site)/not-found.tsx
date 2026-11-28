import Link from 'next/link'

export default function NotFound() {
    return (
        <section className="container-site flex min-h-[75svh] flex-col justify-center pb-20 pt-36">
            <p className="eyebrow text-clay">404</p>
            <h1 className="mt-5 max-w-2xl font-serif text-5xl font-light leading-[1] md:text-7xl">
                This page wandered off.
            </h1>
            <p className="mt-6 max-w-md text-stone">
                The page you&rsquo;re looking for doesn&rsquo;t exist, or the gallery is no longer public.
            </p>
            <div className="mt-10 flex gap-8">
                <Link href="/galleries" className="btn-gold">View weddings</Link>
                <Link href="/" className="eyebrow link-draw self-center pb-1">Back home</Link>
            </div>
        </section>
    )
}
