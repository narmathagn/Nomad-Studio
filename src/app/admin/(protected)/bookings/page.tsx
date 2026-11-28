import { getBookings } from './actions'
import { BookingsManager } from '@/components/admin/bookings-manager'
import { ErrorPanel, PageHeader } from '@/components/admin/ui'

export default async function AdminBookingsPage() {
    const { data, error } = await getBookings()

    return (
        <>
            <PageHeader
                title="Booking enquiries"
                description="Everything submitted through the website’s enquiry form. Only admins can see this page."
            />
            {error ? <ErrorPanel message={error} /> : <BookingsManager bookings={data ?? []} />}
        </>
    )
}
