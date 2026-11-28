'use client'

import { useEffect, useRef, type ElementType, type ReactNode } from 'react'

/** Fades content up once as it scrolls into view. */
export function Reveal({
    children,
    as: Tag = 'div',
    className = '',
    delay = 0,
}: {
    children: ReactNode
    as?: ElementType
    className?: string
    delay?: number
}) {
    const ref = useRef<HTMLElement>(null)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        const observer = new IntersectionObserver(
            entries => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible')
                        observer.unobserve(entry.target)
                    }
                }
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [])

    return (
        <Tag ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
            {children}
        </Tag>
    )
}
