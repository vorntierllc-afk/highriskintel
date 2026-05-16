import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export type Merchant = {
  id: string
  merchant_id: string
  name: string
  email: string
  business_type: string
  wallet_address: string
  status: 'active' | 'pending' | 'suspended'
  is_active: boolean
  total_volume: number
  created_at: string
}

export type Transaction = {
  id: string
  merchant_id: string
  amount: number
  fee_amount: number
  fee_percent: number
  currency: string
  crypto_currency: string
  crypto_amount: number
  status: 'pending' | 'completed' | 'failed'
  crossmint_order_id: string | null
  polygon_tx_hash: string | null
  polygon_tx_url: string | null
  customer_email: string | null
  customer_name: string | null
  created_at: string
}
