/* eslint-disable @next/next/no-img-element */
// Images come straight from public Supabase Storage URLs. A plain <img>
// keeps natural aspect ratios for editorial layouts without needing
// remote image config. Swap to next/image once `images.remotePatterns`
// is configured for the Supabase host.

import type { ImgHTMLAttributes } from 'react'

type PhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
    src: string | null | undefined
    alt: string
    /** Fill the nearest positioned parent with object-cover. */
    fill?: boolean
    priority?: boolean
}

export function Photo({ src, alt, fill, priority, className = '', ...rest }: PhotoProps) {
    if (!src) {
        return (
            <div
                aria-hidden
                className={`${fill ? 'absolute inset-0' : 'aspect-[4/5] w-full'} bg-paper ${className}`}
            />
        )
    }

    return (
        <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            className={`${fill ? 'absolute inset-0 h-full w-full object-cover' : 'block h-auto w-full'} bg-paper ${className}`}
            {...rest}
        />
    )
}
