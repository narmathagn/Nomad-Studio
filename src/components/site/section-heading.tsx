import type { ReactNode } from 'react'

export function SectionHeading({
    eyebrow,
    title,
    aside,
    className = '',
}: {
    eyebrow: string
    title: ReactNode
    aside?: ReactNode
    className?: string
}) {
    return (
        <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
            <div>
                <p className="eyebrow text-clay">{eyebrow}</p>
                <h2 className="mt-4 max-w-2xl font-serif text-4xl font-light leading-[1.02] tracking-tight md:text-5xl lg:text-[3.5rem]">
                    {title}
                </h2>
            </div>
            {aside && <div className="shrink-0">{aside}</div>}
        </div>
    )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
    return (
        <div className="border border-dashed border-line px-6 py-16 text-center">
            <p className="font-serif text-2xl font-light">{title}</p>
            {children && <div className="mx-auto mt-3 max-w-md text-sm text-stone">{children}</div>}
        </div>
    )
}
