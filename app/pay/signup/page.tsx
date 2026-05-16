'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const WALLET_REGEX = /^0x[a-fA-F0-9]{40}$/

const BUSINESS_TYPES = [
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'saas', label: 'SaaS / Software' },
  { value: 'digital_goods', label: 'Digital Goods' },
  { value: 'marketplace', label: 'Marketplace' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'adult', label: 'Adult Content' },
  { value: 'crypto', label: 'Crypto / Web3' },
  { value: 'other', label: 'Other High-Risk' },
]

export default function MerchantSignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    business_type: '',
    wallet_address: '',
  })
  const [walletError, setWalletError] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [error, setError] = useState('')

  function set(field: string, val: string) {
    setForm(f => ({ ...f, [field]: val }))
    if (field === 'wallet_address') {
      if (val && !WALLET_REGEX.test(val)) {
        setWalletError('Must be a valid Polygon/Ethereum address (0x + 40 hex chars)')
      } else {
        setWalletError('')
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!form.name || !form.email || !form.password || !form.business_type || !form.wallet_address) {
      setError('All fields are required')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (!WALLET_REGEX.test(form.wallet_address)) {
      setError('Invalid wallet address')
      return
    }

    setStatus('loading')

    try {
      const res = await fetch('/api/pay/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          business_type: form.business_type,
          wallet_address: form.wallet_address,
        }),
      })

      const data = await res.json() as { success?: boolean; error?: string }

      if (!res.ok) {
        setError(data.error ?? 'Failed to create account')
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
      <div className="w-full max-w-lg">
        <div className="mb-8">
          <p className="text-xs font-mono text-slate-500 tracking-widest uppercase mb-3">HighRiskIntel Pay</p>
          <h1 className="text-3xl font-semibold text-white tracking-tight">Merchant Onboarding</h1>
          <p className="mt-2 text-slate-400 text-sm">Accept card payments that settle as USDC. No KYC. No chargebacks.</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Row 1: Name + Industry */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Business Name</label>
                <input
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Acme Corp"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
                />
              </div>
              <div>
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Industry</label>
                <select
                  value={form.business_type}
                  onChange={e => set('business_type', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-slate-600 transition"
                >
                  <option value="">Select type</option>
                  {BUSINESS_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="you@business.com"
                autoComplete="email"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
              />
            </div>

            {/* Password + Confirm */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  placeholder="Min 8 characters"
                  autoComplete="new-password"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
                />
              </div>
              <div>
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={e => set('confirmPassword', e.target.value)}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  className={`w-full bg-slate-900 border rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none transition ${
                    form.confirmPassword && form.password !== form.confirmPassword
                      ? 'border-red-900 focus:border-red-700'
                      : 'border-slate-800 focus:border-slate-600'
                  }`}
                />
              </div>
            </div>

            {/* Wallet Address */}
            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">
                USDC Wallet Address <span className="text-slate-700 normal-case font-sans">(Polygon network)</span>
              </label>
              <input
                value={form.wallet_address}
                onChange={e => set('wallet_address', e.target.value)}
                placeholder="0x..."
                className={`w-full bg-slate-900 border rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm font-mono focus:outline-none transition ${
                  walletError ? 'border-red-900 focus:border-red-700' : 'border-slate-800 focus:border-slate-600'
                }`}
              />
              {walletError && (
                <p className="mt-1 text-xs text-red-400">{walletError}</p>
              )}
            </div>

            {/* Feature list */}
            <div className="rounded-xl border border-slate-800/60 bg-slate-900/40 px-4 py-3 space-y-1.5">
              {[
                'No KYC or identity verification required',
                'Accept any card — Visa, Mastercard, Amex',
                'Instant USDC settlement to your Polygon wallet',
                '5% processing fee — no hidden costs',
              ].map(f => (
                <div key={f} className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="text-emerald-500">✓</span> {f}
                </div>
              ))}
            </div>

            {/* Error */}
            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full bg-white text-black font-semibold text-sm py-3 rounded-xl hover:bg-slate-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'loading' ? 'Creating account…' : 'Create Merchant Account'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-600">
            Already have an account?{' '}
            <a href="/pay/login" className="text-slate-400 hover:text-white transition">Log in</a>
          </p>
        </div>
      </div>
    </div>
  )
}
