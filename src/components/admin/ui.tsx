import type { ReactNode } from 'react'

export const inputClass =
    'block w-full border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/60 transition-colors focus:border-ink focus:outline-none disabled:opacity-60'
export const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-stone'
export const buttonPrimary =
    'inline-flex min-h-10 items-center justify-center gap-2 bg-ink px-5 text-sm font-medium text-ivory transition-colors hover:bg-clay-dark disabled:cursor-not-allowed disabled:opacity-60'
export const buttonSecondary =
    'inline-flex min-h-10 items-center justify-center gap-2 border border-line bg-white px-4 text-sm font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-60'
export const buttonGhost =
    'inline-flex min-h-9 items-center justify-center gap-1.5 px-2.5 text-sm text-stone transition-colors hover:bg-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-50'
export const buttonDanger =
    'inline-flex min-h-9 items-center justify-center gap-1.5 px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50'

export function PageHeader({
    title,
    description,
    actions,
}: {
    title: string
    description?: ReactNode
    actions?: ReactNode
}) {
    return (
        <div className="mb-8 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h1 className="font-serif text-3xl font-normal leading-tight md:text-4xl">{title}</h1>
                {description && <p className="mt-1.5 max-w-2xl text-sm text-stone">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
        </div>
    )
}

export function Panel({
    title,
    description,
    actions,
    children,
    className = '',
}: {
    title?: string
    description?: ReactNode
    actions?: ReactNode
    children: ReactNode
    className?: string
}) {
    return (
        <section className={`border border-line bg-white ${className}`}>
            {(title || actions) && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                        {title && <h2 className="text-sm font-semibold tracking-wide">{title}</h2>}
                        {description && <p className="mt-0.5 text-xs text-stone">{description}</p>}
                    </div>
                    {actions}
                </div>
            )}
            <div className="p-5">{children}</div>
        </section>
    )
}

const BADGE_TONES = {
    neutral: 'bg-paper text-umber',
    success: 'bg-emerald-50 text-emerald-800',
    warning: 'bg-amber-50 text-amber-800',
    info: 'bg-sky-50 text-sky-800',
    danger: 'bg-red-50 text-red-700',
} as const

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof BADGE_TONES; children: ReactNode }) {
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[0.7rem] font-medium uppercase tracking-[0.08em] ${BADGE_TONES[tone]}`}>
            {children}
        </span>
    )
}

export function EmptyPanel({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
    return (
        <div className="border border-dashed border-line bg-white/60 px-6 py-14 text-center">
            <p className="font-serif text-xl">{title}</p>
            {children && <p className="mx-auto mt-2 max-w-md text-sm text-stone">{children}</p>}
            {action && <div className="mt-5 flex justify-center">{action}</div>}
        </div>
    )
}

export function ErrorPanel({ message }: { message: string }) {
    return (
        <div role="alert" className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800">
            {message}
        </div>
    )
}
