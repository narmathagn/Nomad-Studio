import { HomeNav } from '@/components/home/home-nav'

// The homepage is a single full-screen hero: its own navigation, no footer.
export default function HomeLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative flex-1 bg-night">
            <HomeNav />
            <main id="main">{children}</main>
        </div>
    )
}
