import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import { requireAdmin } from '@/lib/supabase/require-admin'
import { AdminSidebar } from '@/components/admin/sidebar'
import { getBookings } from './bookings/actions'
import { isOpenBooking } from '@/lib/bookings'

// Admin pages always read the signed-in session, so never prerender them.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
    title: 'Admin',
    robots: { index: false, follow: false },
}

export default async function ProtectedAdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const user = await requireAdmin()
    const { data: bookings } = await getBookings()
    const newBookings = (bookings ?? []).filter(b => isOpenBooking(b.status)).length

    return (
        <div className="min-h-screen bg-ivory lg:flex">
            <AdminSidebar email={user.email ?? ''} newBookings={newBookings} />
            <div className="min-w-0 flex-1">
                <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 md:py-10 lg:px-10">
                    {children}
                </main>
            </div>
            <Toaster position="bottom-right" toastOptions={{ style: { borderRadius: 0, fontFamily: 'var(--font-body)' } }} />
        </div>
    )
}
