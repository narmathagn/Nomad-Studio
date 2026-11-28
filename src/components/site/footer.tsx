import Link from 'next/link'
import { NomadLogo } from '@/components/home/logo'

export function SiteFooter() {
    const year = new Date().getFullYear()

    return (
        <footer className="border-t border-gold/15 bg-night text-ivory">
            <div className="container-site grid gap-12 py-16 md:grid-cols-12 md:py-20">
                <div className="md:col-span-5">
                    <NomadLogo />
                    <p className="mt-8 max-w-md font-serif text-3xl leading-[1.1] md:text-4xl">
                        Let&rsquo;s tell the story of <em className="text-gold-soft">your</em> day.
                    </p>
                    <Link
                        href="/book"
                        className="mt-7 inline-flex items-center gap-3 rounded-[3px] border border-gold px-5 py-3 text-[0.8rem] font-medium uppercase tracking-[0.08em] text-gold-soft transition-colors hover:bg-gold hover:text-night"
                    >
                        Book a shoot <span aria-hidden>→</span>
                    </Link>
                </div>

                <nav className="md:col-span-3 md:col-start-7" aria-label="Footer">
                    <p className="flex items-center gap-3 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-gold-soft">
                        <span className="h-0.5 w-6 bg-gold" aria-hidden /> Explore
                    </p>
                    <ul className="mt-5 space-y-3 text-sm text-ivory/75">
                        <li><Link className="hover:text-gold-soft" href="/galleries">Wedding stories</Link></li>
                        <li><Link className="hover:text-gold-soft" href="/services">Services</Link></li>
                        <li><Link className="hover:text-gold-soft" href="/book">Contact &amp; booking</Link></li>
                    </ul>
                </nav>

                <div className="md:col-span-3">
                    <p className="flex items-center gap-3 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-gold-soft">
                        <span className="h-0.5 w-6 bg-gold" aria-hidden /> The studio
                    </p>
                    <p className="mt-5 text-sm leading-relaxed text-ivory/65">
                        Wedding and event photography: honest moments and beautifully crafted stories, made to last.
                    </p>
                </div>
            </div>

            <div className="border-t border-gold/10">
                <div className="container-site flex flex-col gap-3 py-6 text-xs text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
                    <p>© {year} Nomad Studio. All images are the property of their couples and the studio.</p>
                    <Link href="/admin" className="hover:text-gold-soft">Studio login</Link>
                </div>
            </div>
        </footer>
    )
}
