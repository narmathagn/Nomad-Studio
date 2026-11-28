
'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export type LoginState = {
    error?: string
}

export async function login(
    _prevState: LoginState,
    formData: FormData
): Promise<LoginState> {
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    if (!email || !password) {
        return { error: 'Enter your email and password.' }
    }

    const supabase = await createClient()

    // Step 1: Verify credentials with Supabase Auth
    const { error: signInError } =
        await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
        return { error: 'Invalid email or password.' }
    }

    // Step 2: Verify the authenticated user
    const {
        data: { user },
        error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
        await supabase.auth.signOut()
        return { error: 'Unable to verify your account. Please try again.' }
    }

    // Step 3: Check the user's admin role in profiles
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()

    if (profileError || profile?.role !== 'admin') {
        await supabase.auth.signOut()
        return {
            error: 'This account is not authorized to access the admin area.',
        }
    }

    // Step 4: Redirect only verified admins
    redirect('/admin')
}
