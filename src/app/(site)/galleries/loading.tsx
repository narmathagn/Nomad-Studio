export default function Loading() {
    return (
        <div className="container-site pb-24 pt-32 md:pt-44" aria-busy="true" aria-label="Loading galleries">
            <div className="h-3 w-24 animate-pulse bg-paper" />
            <div className="mt-6 h-16 w-2/3 max-w-xl animate-pulse bg-paper" />
            <div className="mt-16 grid gap-12 sm:grid-cols-2">
                {[0, 1, 2, 3].map(i => (
                    <div key={i}>
                        <div className="aspect-[4/5] animate-pulse bg-paper" />
                        <div className="mt-5 h-6 w-1/2 animate-pulse bg-paper" />
                    </div>
                ))}
            </div>
        </div>
    )
}
