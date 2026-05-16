import { redirect } from 'next/navigation'
import { getMerchantSession } from '../../../lib/auth'
import { supabaseAdmin } from '../../../lib/supabase'
import type { Merchant, Transaction } from '../../../lib/supabase'
import DashboardClient from './DashboardClient'

export default async function MerchantDashboardPage() {
  const merchantId = await getMerchantSession()

  if (!merchantId) {
    redirect('/pay/login')
  }

  const [{ data: merchant }, { data: transactions }] = await Promise.all([
    supabaseAdmin
      .from('merchants')
      .select('*')
      .eq('merchant_id', merchantId)
      .single(),
    supabaseAdmin
      .from('transactions')
      .select('*')
      .eq('merchant_id', merchantId)
      .order('created_at', { ascending: false })
      .limit(100),
  ])

  if (!merchant) {
    redirect('/pay/login')
  }

  return (
    <DashboardClient
      merchant={merchant as Merchant}
      transactions={(transactions ?? []) as Transaction[]}
    />
  )
}
