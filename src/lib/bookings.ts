// Booking status vocabulary used by the admin UI.
// `updateBookingStatus` accepts any short string, so unknown statuses
// already stored in the database are still displayed and preserved.

export const BOOKING_STATUSES = [
    { value: 'new', label: 'New', tone: 'info' },
    { value: 'contacted', label: 'Contacted', tone: 'warning' },
    { value: 'confirmed', label: 'Confirmed', tone: 'success' },
    { value: 'completed', label: 'Completed', tone: 'neutral' },
    { value: 'cancelled', label: 'Cancelled', tone: 'danger' },
] as const

export type BookingTone = (typeof BOOKING_STATUSES)[number]['tone']

export function bookingStatusMeta(status: string | null | undefined): { value: string; label: string; tone: BookingTone } {
    const value = (status ?? 'new').toLowerCase()
    if (value === 'pending') return { value, label: 'New', tone: 'info' }
    const known = BOOKING_STATUSES.find(s => s.value === value)
    if (known) return known
    return { value, label: value.charAt(0).toUpperCase() + value.slice(1), tone: 'neutral' }
}

export function isOpenBooking(status: string | null | undefined) {
    const value = (status ?? 'new').toLowerCase()
    return value === 'new' || value === 'pending'
}
