
'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { revalidatePath } from 'next/cache'

export type BookingState = {
    success?: boolean
    error?: string
    message?: string
}

export type Booking = {
    id: string
    customer_name: string
    email: string
    phone: string | null
    event_type: string | null
    event_date: string | null
    location: string | null
    message: string | null
    status: string
    created_at: string
}

// Public: Submit a booking enquiry
export async function createBooking(
    _prevState: BookingState,
    formData: FormData
): Promise<BookingState> {
    try {
        const customerName = String(formData.get('customer_name') ?? '').trim()
        const email = String(formData.get('email') ?? '').trim().toLowerCase()
        const phone = String(formData.get('phone') ?? '').trim()
        const eventType = String(formData.get('event_type') ?? '').trim()
        const eventDate = String(formData.get('event_date') ?? '').trim()
        const location = String(formData.get('location') ?? '').trim()
        const message = String(formData.get('message') ?? '').trim()

        if (customerName.length < 2 || customerName.length > 120) {
            return { error: 'Name must be between 2 and 120 characters.' }
        }

        if (
            email.length < 5 ||
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            return { error: 'Please enter a valid email address.' }
        }

        if (phone.length > 30) {
            return { error: 'Phone number is too long.' }
        }

        if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
            return { error: 'Please enter a valid event date.' }
        }

        const supabase = await createClient()

        const { error } = await supabase.from('bookings').insert({
            customer_name: customerName,
            email,
            phone: phone || null,
            event_type: eventType || null,
            event_date: eventDate || null,
            location: location || null,
            message: message || null,
        })

        if (error) {
            console.error('Booking submission error:', error)
            return { error: 'Unable to submit your enquiry. Please try again.' }
        }

        return {
            success: true,
            message: 'Your enquiry has been submitted successfully!',
        }
    } catch (error) {
        console.error('Booking action error:', error)
        return { error: 'Something went wrong. Please try again.' }
    }
}

// Admin: Retrieve all bookings
export async function getBookings(): Promise<{
    data?: Booking[]
    error?: string
}> {
    try {
        await requireAdmin()

        const supabase = await createClient()

        const { data, error } = await supabase
            .from('bookings')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) throw error

        return { data: data as Booking[] }
    } catch (error) {
        console.error('Get bookings error:', error)
        return { error: 'Unable to retrieve bookings.' }
    }
}

// Admin: Update booking status
export async function updateBookingStatus(
    id: string,
    status: string
): Promise<BookingState> {
    try {
        await requireAdmin()

        if (!id || !status.trim() || status.length > 40) {
            return { error: 'Invalid booking ID or status.' }
        }

        const supabase = await createClient()

        const { error } = await supabase
            .from('bookings')
            .update({ status: status.trim() })
            .eq('id', id)

        if (error) throw error

        revalidatePath('/admin/bookings')

        return { success: true, message: 'Booking status updated.' }
    } catch (error) {
        console.error('Update booking status error:', error)
        return { error: 'Unable to update booking status.' }
    }
}

// Admin: Delete a booking
export async function deleteBooking(id: string): Promise<BookingState> {
    try {
        await requireAdmin()

        if (!id) {
            return { error: 'Invalid booking ID.' }
        }

        const supabase = await createClient()

        const { error } = await supabase
            .from('bookings')
            .delete()
            .eq('id', id)

        if (error) throw error

        revalidatePath('/admin/bookings')

        return { success: true, message: 'Booking deleted successfully.' }
    } catch (error) {
        console.error('Delete booking error:', error)
        return { error: 'Unable to delete booking.' }
    }
}
