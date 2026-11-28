export default function HomeLoading() {
    return (
        <section
            aria-busy="true"
            aria-label="Loading"
            className="relative h-[100svh] min-h-[640px] overflow-hidden bg-[radial-gradient(ellipse_at_70%_30%,#4a3420_0%,#1d150e_55%,#120f0b_100%)]"
        >
            <div className="mx-auto flex h-full max-w-[80rem] flex-col justify-end gap-8 px-5 pb-10 md:px-10 xl:justify-start xl:px-16 xl:pt-36">
                <div className="space-y-4">
                    <div className="h-3 w-48 animate-pulse bg-gold/30" />
                    <div className="h-36 w-72 max-w-full animate-pulse bg-ivory/10" />
                    <div className="h-12 w-80 max-w-full animate-pulse bg-ivory/10" />
                </div>
                <div className="flex gap-4 overflow-hidden xl:absolute xl:bottom-14 xl:left-[40%] xl:right-16">
                    {[0, 1, 2, 3].map(i => (
                        <div key={i} className="aspect-[1/0.92] w-44 shrink-0 -skew-x-[9deg] animate-pulse rounded-[10px] bg-ivory/10" />
                    ))}
                </div>
            </div>
        </section>
    )
}
