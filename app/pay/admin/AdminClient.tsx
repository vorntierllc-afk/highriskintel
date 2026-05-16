'use client'

import { useState } from 'react'
import type { Merchant, Transaction } from '../../../lib/supabase'

interface Props {
  merchants: Merchant[]
  transactions: Transaction[]
  totalPlatformVolume: number
  totalFees: number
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

export default function AdminClient({ merchants, transactions, totalPlatformVolume, totalFees }: Props) {
  const [merchantList, setMerchantList] = useState(merchants)
  const [toggling, setToggling] = useState<string | null>(null)

  async function toggleMerchant(merchantId: string, currentActive: boolean) {
    setToggling(merchantId)
    try {
      const res = await fetch('/api/pay/admin/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchantId, is_active: !currentActive }),
      })
      if (res.ok) {
        setMerchantList(prev =>
          prev.map(m =>
            m.merchant_id === merchantId ? { ...m, is_active: !currentActive } : m
          )
        )
      }
    } finally {
      setToggling(null)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">HighRiskIntel Pay</p>
          <h1 className="text-2xl font-semibold tracking-tight">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Platform overview and merchant management</p>
        </div>

        {/* Platform Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Merchants', value: merchantList.length.toString(), color: 'text-white' },
            { label: 'Platform Volume', value: `$${totalPlatformVolume.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: 'text-white' },
            { label: 'Total Fees Earned', value: `$${totalFees.toFixed(2)}`, color: 'text-emerald-400' },
            { label: 'Total Transactions', value: transactions.length.toString(), color: 'text-white' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">{s.label}</p>
              <p className={`text-2xl font-semibold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Merchants Table */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden mb-8">
          <div className="px-5 py-4 border-b border-slate-800">
            <p className="text-sm font-semibold">Merchants ({merchantList.length})</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Name</th>
                  <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Email</th>
                  <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Type</th>
                  <th className="px-5 py-3 text-right text-xs font-mono text-slate-500 uppercase tracking-widest">Volume</th>
                  <th className="px-5 py-3 text-center text-xs font-mono text-slate-500 uppercase tracking-widest">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Joined</th>
                  <th className="px-5 py-3 text-center text-xs font-mono text-slate-500 uppercase tracking-widest">Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {merchantList.map(m => (
                  <tr key={m.id} className="hover:bg-slate-900/50 transition">
                    <td className="px-5 py-3.5">
                      <p className="text-sm text-white font-medium">{m.name}</p>
                      <p className="text-xs text-slate-600 font-mono">{m.merchant_id.slice(0, 12)}…</p>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-400">{m.email}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-400 capitalize">{m.business_type.replace(/_/g, ' ')}</td>
                    <td className="px-5 py-3.5 text-right text-sm text-white">${(m.total_volume ?? 0).toFixed(2)}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                        m.status === 'active' && m.is_active
                          ? 'text-emerald-400 border-emerald-800 bg-emerald-950'
                          : 'text-red-400 border-red-800 bg-red-950'
                      }`}>
                        {m.is_active ? m.status : 'disabled'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {new Date(m.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => toggleMerchant(m.merchant_id, m.is_active)}
                        disabled={toggling === m.merchant_id}
                        className={`text-xs px-3 py-1 rounded-lg border transition disabled:opacity-50 ${
                          m.is_active
                            ? 'border-red-900 text-red-400 hover:bg-red-950'
                            : 'border-emerald-900 text-emerald-400 hover:bg-emerald-950'
                        }`}
                      >
                        {toggling === m.merchant_id ? '…' : m.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800">
            <p className="text-sm font-semibold">Recent Transactions</p>
            <p className="text-xs text-slate-500 mt-0.5">Last 50 transactions across all merchants</p>
          </div>
          {transactions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-slate-600 text-sm">No transactions yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Date</th>
                    <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Merchant ID</th>
                    <th className="px-5 py-3 text-left text-xs font-mono text-slate-500 uppercase tracking-widest">Customer</th>
                    <th className="px-5 py-3 text-right text-xs font-mono text-slate-500 uppercase tracking-widest">Amount</th>
                    <th className="px-5 py-3 text-right text-xs font-mono text-slate-500 uppercase tracking-widest">Fee</th>
                    <th className="px-5 py-3 text-center text-xs font-mono text-slate-500 uppercase tracking-widest">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {transactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-900/50 transition">
                      <td className="px-5 py-3 text-xs text-slate-400 whitespace-nowrap">
                        {new Date(tx.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-5 py-3 text-xs font-mono text-slate-500">{tx.merchant_id.slice(0, 12)}…</td>
                      <td className="px-5 py-3 text-sm text-slate-400">{tx.customer_name ?? tx.customer_email ?? '—'}</td>
                      <td className="px-5 py-3 text-right text-sm text-white">${tx.amount.toFixed(2)}</td>
                      <td className="px-5 py-3 text-right text-xs text-slate-500">${(tx.fee_amount ?? 0).toFixed(2)}</td>
                      <td className="px-5 py-3 text-center">
                        <StatusBadge status={tx.status} />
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
