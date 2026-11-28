'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { login } from './actions'
import { NomadMark } from '@/components/home/logo'

export default function AdminLoginPage() {
    const [state, formAction, pending] = useActionState(login, {})

    return (
        <div className="theme-dark grid min-h-screen lg:grid-cols-2">
            <div className="hidden flex-col justify-between border-r border-line bg-[radial-gradient(ellipse_at_30%_20%,#4a3420_0%,#1d150e_55%,#120f0b_100%)] p-12 lg:flex">
                <Link href="/" className="inline-flex self-start" aria-label="Nomad Studio home">
                    <NomadMark className="h-20 w-20" />
                </Link>
                <p className="max-w-md font-serif text-5xl font-light leading-[1.05]">
                    Every gallery, slide and enquiry, <em className="text-gold-soft">in one quiet place.</em>
                </p>
                <p className="text-xs text-stone">Authorised studio staff only.</p>
            </div>

            <div className="flex items-center justify-center px-5 py-16">
                <form action={formAction} className="w-full max-w-sm">
                    <Link href="/" className="mb-10 inline-flex lg:hidden" aria-label="Nomad Studio home">
                        <NomadMark className="h-16 w-16" />
                    </Link>

                    <p className="eyebrow text-clay">Studio admin</p>
                    <h1 className="mt-3 font-serif text-4xl font-light">Sign in</h1>
                    <p className="mt-2 text-sm text-stone">Use your admin account to manage the website.</p>

                    <div className="mt-10 space-y-6">
                        <div>
                            <label htmlFor="email" className="eyebrow text-stone">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoComplete="username"
                                className="mt-2 block w-full border-0 border-b border-line bg-transparent px-0 pb-3 pt-1 text-base focus:border-ink focus:outline-none"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="eyebrow text-stone">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                className="mt-2 block w-full border-0 border-b border-line bg-transparent px-0 pb-3 pt-1 text-base focus:border-ink focus:outline-none"
                            />
                        </div>
                    </div>

                    {state.error && (
                        <p role="alert" className="mt-6 border-l-2 border-red-500 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                            {state.error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={pending}
                        className="btn-gold mt-10 min-h-[3.25rem] w-full disabled:cursor-wait disabled:opacity-70"
                    >
                        {pending && <span className="h-3 w-3 animate-spin rounded-full border border-gold/40 border-t-gold" aria-hidden />}
                        {pending ? 'Signing in…' : 'Sign in'}
                    </button>

                    <Link href="/" className="mt-8 block text-center text-xs text-stone hover:text-ink">← Back to website</Link>
                </form>
            </div>
        </div>
    )
}
