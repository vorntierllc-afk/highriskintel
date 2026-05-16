import { cookies } from 'next/headers'
import { supabaseAdmin } from '../../../lib/supabase'
import type { Merchant, Transaction } from '../../../lib/supabase'
import AdminClient from './AdminClient'

interface Props {
  searchParams: { key?: string }
}

export default async function AdminPage({ searchParams }: Props) {
  const cookieStore = await cookies()
  const adminCookie = cookieStore.get('hri_admin')?.value
  const queryKey = searchParams.key
  const adminPassword = process.env.ADMIN_PASSWORD

  const isAuthorized =
    adminPassword &&
    (adminCookie === adminPassword || queryKey === adminPassword)

  if (!isAuthorized) {
    return <AdminLogin />
  }

  const [{ data: merchants }, { data: recentTxs }] = await Promise.all([
    supabaseAdmin
      .from('merchants')
      .select('*')
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  const allMerchants = (merchants ?? []) as Merchant[]
  const allTransactions = (recentTxs ?? []) as Transaction[]

  const totalPlatformVolume = allTransactions
    .filter(t => t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0)

  const totalFees = allTransactions
    .filter(t => t.status === 'completed')
    .reduce((s, t) => s + (t.fee_amount ?? 0), 0)

  return (
    <AdminClient
      merchants={allMerchants}
      transactions={allTransactions}
      totalPlatformVolume={totalPlatformVolume}
      totalFees={totalFees}
    />
  )
}

function AdminLogin() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-xs font-mono text-slate-500 tracking-widest uppercase mb-3">HighRiskIntel Pay</p>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Admin Access</h1>
          <p className="mt-2 text-slate-500 text-sm">Restricted area</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
          <form method="GET" className="space-y-4">
            <div>
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Admin Password</label>
              <input
                type="password"
                name="key"
                placeholder="Enter admin password"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-white text-black font-semibold text-sm py-3 rounded-xl hover:bg-slate-100 transition"
            >
              Access Admin
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
