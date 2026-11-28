'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'
import { createBooking, type BookingState } from '@/app/admin/(protected)/bookings/actions'

export const EVENT_TYPES = ['Wedding', 'Engagement', 'Pre-wedding shoot', 'Reception', 'Elopement', 'Other']

type FormState = BookingState & { values?: Record<string, string>; attempt: number }

const FIELD =
    'peer block w-full border-0 border-b border-line bg-transparent px-0 pb-3 pt-2 text-base text-ink placeholder:text-stone/60 focus:border-ink focus:outline-none focus:ring-0 transition-colors'
const LABEL = 'eyebrow text-stone'

export function BookingForm({ defaultEventType }: { defaultEventType?: string }) {
    const [state, formAction, pending] = useActionState<FormState, FormData>(
        async (prev, formData) => {
            const result = await createBooking(prev, formData)
            const values = Object.fromEntries(
                Array.from(formData.entries()).map(([k, v]) => [k, typeof v === 'string' ? v : ''])
            )
            return { ...result, values: result.success ? undefined : values, attempt: prev.attempt + 1 }
        },
        { attempt: 0 }
    )

    const errorRef = useRef<HTMLParagraphElement>(null)
    const successRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (state.error) errorRef.current?.focus()
        if (state.success) successRef.current?.focus()
    }, [state])

    if (state.success) {
        return (
            <div ref={successRef} tabIndex={-1} role="status" className="animate-fade-up py-6 outline-none">
                <p className="eyebrow text-clay">Enquiry received</p>
                <p className="mt-5 font-serif text-4xl font-light leading-tight md:text-5xl">
                    Thank you. We can&rsquo;t wait to hear more.
                </p>
                <p className="mt-5 max-w-md text-stone">
                    {state.message ?? 'Your enquiry has been submitted.'} We&rsquo;ll reply personally to the email you provided,
                    usually within two working days.
                </p>
                <div className="mt-10 flex flex-wrap gap-8">
                    <Link href="/galleries" className="btn-gold">
                        Browse weddings
                    </Link>
                    <button
                        type="button"
                        className="eyebrow link-draw self-center pb-1"
                        onClick={() => window.location.reload()}
                    >
                        Send another enquiry
                    </button>
                </div>
            </div>
        )
    }

    const v = state.values ?? {}
    const today = new Date().toISOString().slice(0, 10)

    return (
        <form key={state.attempt} action={formAction} className="grid gap-x-8 gap-y-9 sm:grid-cols-2" noValidate={false}>
            <Field label="Your name" htmlFor="customer_name" className="sm:col-span-2">
                <input
                    id="customer_name"
                    name="customer_name"
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    placeholder="Both names, if you like"
                    defaultValue={v.customer_name}
                    className={FIELD}
                />
            </Field>

            <Field label="Email" htmlFor="email">
                <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    defaultValue={v.email}
                    className={FIELD}
                />
            </Field>

            <Field label="Phone" htmlFor="phone" optional>
                <input
                    id="phone"
                    name="phone"
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="Best number to reach you"
                    defaultValue={v.phone}
                    className={FIELD}
                />
            </Field>

            <Field label="Celebration" htmlFor="event_type">
                <div className="relative">
                    <select
                        id="event_type"
                        name="event_type"
                        defaultValue={v.event_type ?? (matchEventType(defaultEventType) || defaultEventType || '')}
                        className={`${FIELD} cursor-pointer appearance-none pr-6`}
                    >
                        <option value="">Select one</option>
                        {EVENT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                        {defaultEventType && !matchEventType(defaultEventType) && (
                            <option value={defaultEventType}>{defaultEventType}</option>
                        )}
                    </select>
                    <svg aria-hidden width="12" height="8" viewBox="0 0 12 8" fill="none" className="pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2 text-stone">
                        <path d="M1 1l5 5 5-5" stroke="currentColor" />
                    </svg>
                </div>
            </Field>

            <Field label="Date" htmlFor="event_date" optional>
                <input
                    id="event_date"
                    name="event_date"
                    type="date"
                    min={today}
                    defaultValue={v.event_date}
                    className={`${FIELD} min-h-[2.75rem]`}
                />
            </Field>

            <Field label="Location or venue" htmlFor="location" className="sm:col-span-2" optional>
                <input
                    id="location"
                    name="location"
                    maxLength={200}
                    placeholder="City, venue, or still deciding"
                    defaultValue={v.location}
                    className={FIELD}
                />
            </Field>

            <Field label="Tell us about your plans" htmlFor="message" className="sm:col-span-2" optional>
                <textarea
                    id="message"
                    name="message"
                    rows={5}
                    maxLength={3000}
                    placeholder="Guest numbers, the feel of the day, what you love about photographs…"
                    defaultValue={v.message}
                    className={`${FIELD} resize-y leading-relaxed`}
                />
            </Field>

            <div className="flex flex-col gap-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-sm text-xs leading-relaxed text-stone">
                    Your details are only used to reply to your enquiry and are never shared or shown publicly.
                </p>
                <button
                    type="submit"
                    disabled={pending}
                    className="btn-gold min-h-[3.25rem] px-10 disabled:cursor-wait disabled:opacity-70"
                >
                    {pending && <span className="h-3 w-3 animate-spin rounded-full border border-gold/40 border-t-gold" aria-hidden />}
                    {pending ? 'Sending…' : 'Send enquiry'}
                </button>
            </div>

            {state.error && (
                <p
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    className="border-l-2 border-clay bg-paper px-4 py-3 text-sm text-clay-dark outline-none sm:col-span-2"
                >
                    {state.error}
                </p>
            )}
        </form>
    )
}

function matchEventType(value?: string) {
    if (!value) return ''
    return EVENT_TYPES.find(type => type.toLowerCase() === value.toLowerCase()) ?? ''
}

function Field({
    label,
    htmlFor,
    optional,
    className = '',
    children,
}: {
    label: string
    htmlFor: string
    optional?: boolean
    className?: string
    children: React.ReactNode
}) {
    return (
        <div className={className}>
            <label htmlFor={htmlFor} className={LABEL}>
                {label}
                {optional && <span className="ml-2 normal-case tracking-normal text-stone/70">(optional)</span>}
            </label>
            <div className="mt-2">{children}</div>
        </div>
    )
}
