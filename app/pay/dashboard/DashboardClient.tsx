'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Merchant, Transaction } from '../../../lib/supabase'

interface Props {
  merchant: Merchant
  transactions: Transaction[]
}

function StatusBadge({ status }: { status: Transaction['status'] }) {
  const map = {
    completed: 'text-emerald-400 border-emerald-800 bg-emerald-950',
    pending: 'text-amber-400 border-amber-800 bg-amber-950',
    failed: 'text-red-400 border-red-800 bg-red-950',
  }
  return (
    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${map[status]}`}>
      {status}
    </span>
  )
}

export default function DashboardClient({ merchant, transactions }: Props) {
  const router = useRouter()
  const [copied, setCopied] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://highriskintel.com'
  const checkoutUrl = `${origin}/pay/${merchant.merchant_id}`
  const embedCode = `<script src="${origin}/pay/embed.js"><\/script>\n<button class="hri-pay-button" data-merchant="${merchant.merchant_id}" data-amount="29.99">Pay Now</button>`

  const completedTxs = transactions.filter(t => t.status === 'completed')
  const totalVolume = completedTxs.reduce((s, t) => s + t.amount, 0)
  const totalFeesPaid = completedTxs.reduce((s, t) => s + (t.fee_amount ?? 0), 0)
  const avgTx = completedTxs.length > 0 ? totalVolume / completedTxs.length : 0

  function copyUrl() {
    navigator.clipboard.writeText(checkoutUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleLogout() {
    setLoggingOut(true)
    await fetch('/api/pay/auth/logout', { method: 'POST' })
    router.push('/pay/login')
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">HighRiskIntel Pay</p>
            <h1 className="text-2xl font-semibold tracking-tight">{merchant.name}</h1>
            <p className="text-slate-500 text-sm mt-0.5 capitalize">
              {merchant.business_type.replace(/_/g, ' ')} ·{' '}
              <span className={merchant.status === 'active' ? 'text-emerald-400' : 'text-amber-400'}>
                {merchant.status}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300 px-3 py-2 rounded-lg hover:border-slate-600 transition"
            >
              Open Checkout ↗
            </a>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="text-xs bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-900 px-3 py-2 rounded-lg transition disabled:opacity-50"
            >
              {loggingOut ? 'Logging out…' : 'Logout'}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Volume', value: `$${totalVolume.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: 'text-white' },
            { label: 'Total Transactions', value: transactions.length.toString(), color: 'text-white' },
            { label: 'Avg Transaction', value: `$${avgTx.toFixed(2)}`, color: 'text-white' },
            { label: 'Total Fees Paid', value: `$${totalFeesPaid.toFixed(2)}`, color: 'text-slate-400' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">{s.label}</p>
              <p className={`text-2xl font-semibold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Payment Link + Embed */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {/* Payment Link */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">Your Payment Link</p>
            <div className="flex items-center gap-2">
              <p className="font-mono text-xs text-amber-300 truncate flex-1">{checkoutUrl}</p>
              <button
                onClick={copyUrl}
                className="shrink-0 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg transition"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Embed Code */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">Embed on Your Site</p>
            <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 overflow-x-auto">
              <pre className="text-[10px] font-mono text-slate-400 whitespace-pre-wrap break-all">{embedCode}</pre>
            </div>
          </div>
        </div>

        {/* Wallet + Withdraw */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">Settlement Wallet</p>
            <p className="font-mono text-sm text-white break-all">{merchant.wallet_address}</p>
            <p className="text-xs text-slate-600 mt-0.5">Polygon network · USDC</p>
          </div>
          <div className="relative group shrink-0">
            <button
              disabled
              className="text-sm bg-slate-800 text-slate-500 cursor-not-allowed px-4 py-2 rounded-lg border border-slate-700"
            >
              Withdraw Funds
            </button>
            <div className="absolute bottom-full right-0 mb-2 px-2 py-1 bg-slate-800 border border-slate-700 rounded text-xs text-slate-400 whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none">
              Coming Soon
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800">
            <p className="text-sm font-semibold">Transactions</p>
            <p className="text-xs text-slate-500 mt-0.5">Last {transactions.length} transactions</p>
          </div>

          {transactions.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-slate-600 text-sm">No transactions yet</p>
              <p className="text-slate-700 text-xs mt-1">Share your payment link to start accepting payments</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Date</th>
                    <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Customer</th>
                    <th className="px-5 py-3 text-right text-xs font-mono text-slate-500 uppercase tracking-widest">Amount USD</th>
                    <th className="px-5 py-3 text-right text-xs font-mono text-slate-500 uppercase tracking-widest">USDC</th>
                    <th className="px-5 py-3 text-right text-xs font-mono text-slate-500 uppercase tracking-widest">Fee</th>
                    <th className="px-5 py-3 text-center text-xs font-mono text-slate-500 uppercase tracking-widest">Status</th>
                    <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Tx Hash</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {transactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-900/50 transition">
                      <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                        {new Date(tx.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        <span className="block text-slate-600">{new Date(tx.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="px-5 py-3.5 min-w-0">
                        <p className="text-sm text-white truncate max-w-[140px]">{tx.customer_name ?? '—'}</p>
                        {tx.customer_email && <p className="text-xs text-slate-600 truncate max-w-[140px]">{tx.customer_email}</p>}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="text-sm text-white font-medium">${tx.amount.toFixed(2)}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="text-xs font-mono text-emerald-400">{tx.crypto_amount.toFixed(6)}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="text-xs text-slate-500">${(tx.fee_amount ?? 0).toFixed(2)}</span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        {tx.polygon_tx_hash ? (
                          <a
                            href={tx.polygon_tx_url ?? `https://polygonscan.com/tx/${tx.polygon_tx_hash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-amber-400 hover:text-amber-300 transition"
                          >
                            {tx.polygon_tx_hash.slice(0, 10)}…
                          </a>
                        ) : (
                          <span className="text-xs text-slate-700">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
