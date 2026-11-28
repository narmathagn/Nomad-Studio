export default function AdminLoading() {
    return (
        <div aria-busy="true" aria-label="Loading">
            <div className="mb-8 border-b border-line pb-6">
                <div className="h-9 w-56 animate-pulse bg-paper" />
                <div className="mt-3 h-4 w-80 max-w-full animate-pulse bg-paper" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map(i => <div key={i} className="h-48 animate-pulse bg-paper" />)}
            </div>
        </div>
    )
}
