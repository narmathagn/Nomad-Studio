import { HomeNav } from '@/components/home/home-nav'
import { SiteFooter } from '@/components/site/footer'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative flex flex-1 flex-col bg-night text-[#f3ece2]">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-gold focus:px-4 focus:py-2 focus:text-night"
            >
                Skip to content
            </a>
            <HomeNav />
            {/* Soft warm glow behind the page headings, echoing the homepage */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(ellipse_at_72%_0%,rgba(122,82,40,0.35)_0%,rgba(18,15,11,0)_65%)]"
            />
            <main id="main" className="theme-dark relative flex-1 !bg-transparent">
                {children}
            </main>
            <SiteFooter />
        </div>
    )
}
