'use client'

import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { buttonDanger, buttonGhost } from './ui'

export type ActionResult = { error?: string; success?: string | boolean; message?: string }

/** Shows a toast for a server action result and returns whether it succeeded. */
export function notify(result: ActionResult | undefined, fallback = 'Saved.') {
    if (!result) return false
    if (result.error) {
        toast.error(result.error)
        return false
    }
    const message = typeof result.success === 'string' ? result.success : result.message ?? fallback
    toast.success(message)
    return true
}

export function Spinner({ size = 15 }: { size?: number }) {
    return <Loader2 size={size} className="animate-spin" aria-hidden />
}

/** Two-step delete button: first click arms it, second click confirms. */
export function ConfirmButton({
    onConfirm,
    label = 'Delete',
    confirmLabel = 'Confirm delete',
    className = buttonDanger,
    iconOnly,
}: {
    onConfirm: () => Promise<void> | void
    label?: string
    confirmLabel?: string
    className?: string
    iconOnly?: boolean
}) {
    const [armed, setArmed] = useState(false)
    const [pending, startTransition] = useTransition()
    const timer = useRef<number | undefined>(undefined)

    useEffect(() => () => window.clearTimeout(timer.current), [])

    return (
        <button
            type="button"
            disabled={pending}
            className={`${className} ${armed ? 'bg-red-600 text-white hover:bg-red-700 hover:text-white' : ''}`}
            aria-label={iconOnly && !armed ? label : undefined}
            onClick={() => {
                if (!armed) {
                    setArmed(true)
                    timer.current = window.setTimeout(() => setArmed(false), 4000)
                    return
                }
                window.clearTimeout(timer.current)
                startTransition(async () => {
                    await onConfirm()
                    setArmed(false)
                })
            }}
        >
            {pending ? <Spinner /> : <Trash2 size={15} aria-hidden />}
            {armed ? confirmLabel : iconOnly ? null : label}
        </button>
    )
}

/** Toggle switch for published / active flags. */
export function Toggle({
    checked,
    onChange,
    label,
    disabled,
}: {
    checked: boolean
    onChange: (next: boolean) => void
    label: string
    disabled?: boolean
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center transition-colors disabled:opacity-50 ${checked ? 'bg-emerald-700' : 'bg-sand'}`}
        >
            <span className={`inline-block h-4.5 w-4.5 bg-white shadow-sm transition-transform ${checked ? 'translate-x-[1.375rem]' : 'translate-x-[0.1875rem]'}`} />
        </button>
    )
}

/** Single image input with live preview. Keeps a real <input type=file> so it works inside FormData. */
export function ImageInput({
    name,
    currentSrc,
    required,
    aspect = 'aspect-[16/9]',
    hint = 'JPG, PNG or WebP',
}: {
    name: string
    currentSrc?: string | null
    required?: boolean
    aspect?: string
    hint?: string
}) {
    const [preview, setPreview] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

    const src = preview ?? currentSrc ?? null

    return (
        <label className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden border border-dashed border-line bg-ivory text-stone transition-colors hover:border-ink ${aspect}`}>
            {src ? (
                <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-ink/70 py-2 text-xs text-ivory opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                        <ImagePlus size={14} /> Replace image
                    </span>
                </>
            ) : (
                <span className="flex flex-col items-center gap-2 p-4 text-center text-xs">
                    <ImagePlus size={22} strokeWidth={1.4} />
                    <span className="font-medium text-ink">Choose image</span>
                    <span>{hint}</span>
                </span>
            )}
            <input
                ref={inputRef}
                type="file"
                name={name}
                accept="image/jpeg,image/png,image/webp"
                required={required && !currentSrc}
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={e => {
                    const file = e.target.files?.[0]
                    setPreview(file ? URL.createObjectURL(file) : null)
                }}
            />
        </label>
    )
}

export function IconButton({
    label,
    onClick,
    disabled,
    children,
}: {
    label: string
    onClick: () => void
    disabled?: boolean
    children: ReactNode
}) {
    return (
        <button type="button" className={buttonGhost} onClick={onClick} disabled={disabled} aria-label={label} title={label}>
            {children}
        </button>
    )
}
