'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function MerchantLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Email and password are required')
      return
    }

    setStatus('loading')

    try {
      const res = await fetch('/api/pay/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json() as { success?: boolean; error?: string }

      if (!res.ok) {
        setError(data.error ?? 'Login failed')
        setStatus('error')
        return
      }

      router.push('/pay/dashboard')
    } catch {
      setError('Network error. Please try again.')
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-xs font-mono text-slate-500 tracking-widest uppercase mb-3">HighRiskIntel Pay</p>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Merchant Login</h1>
          <p className="mt-2 text-slate-500 text-sm">Access your payment dashboard</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@business.com"
                autoComplete="email"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
              />
            </div>

            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full bg-white text-black font-semibold text-sm py-3 rounded-xl hover:bg-slate-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'loading' ? 'Logging in…' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-600 mt-4">
            No account yet?{' '}
            <a href="/pay/signup" className="text-slate-400 hover:text-white transition">Create one</a>
          </p>
        </div>
      </div>
    </div>
  )
}
