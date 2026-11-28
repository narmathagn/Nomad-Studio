import Link from 'next/link'

/**
 * Nomad Studio logo, redrawn as SVG from the brand artwork:
 * an open square frame with a detached corner, two terracotta circles,
 * "Nomad" in serif and spaced "studio" beneath.
 *
 * tone="brand" uses the original brown on light backgrounds.
 * tone="reverse" keeps the terracotta circles but turns the brown to cream
 * so the mark stays legible on the dark site.
 */
export function NomadMark({
    tone = 'reverse',
    className = '',
    title = 'Nomad Studio',
}: {
    tone?: 'brand' | 'reverse'
    className?: string
    title?: string
}) {
    const ink = tone === 'brand' ? '#5f3418' : '#f3e6d6'
    const accent = '#d4896c'

    return (
        <svg viewBox="22 22 106 106" className={className} role="img" aria-label={title}>
            {/* Frame with detached top-left corner */}
            <rect x="26" y="26" width="7.5" height="7.5" fill="none" stroke={ink} strokeWidth="2.2" />
            <path d="M40 26 H123 V123 H26 V40" fill="none" stroke={ink} strokeWidth="2.2" />
            {/* Circles */}
            <circle cx="76" cy="40.5" r="20.5" fill={accent} />
            <circle cx="100.5" cy="60" r="11.5" fill={accent} />
            {/* Wordmark */}
            <text
                x="35.5"
                y="92"
                textLength="83"
                lengthAdjust="spacingAndGlyphs"
                fill={ink}
                style={{ fontFamily: 'var(--font-display), Georgia, serif', fontSize: '30px', fontWeight: 600 }}
            >
                Nomad
            </text>
            <text
                x="44"
                y="106.5"
                textLength="66"
                lengthAdjust="spacing"
                fill={ink}
                style={{ fontFamily: 'var(--font-display), Georgia, serif', fontSize: '11px', fontWeight: 500 }}
            >
                studio
            </text>
        </svg>
    )
}

export function NomadLogo({ className = '', tone = 'reverse' }: { className?: string; tone?: 'brand' | 'reverse' }) {
    return (
        <Link href="/" aria-label="Nomad Studio home" className={`inline-flex shrink-0 ${className}`}>
            <NomadMark tone={tone} className="h-12 w-12 md:h-16 md:w-16" />
        </Link>
    )
}
