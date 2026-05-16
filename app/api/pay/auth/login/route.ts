import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '../../../../../lib/supabase'
import { setMerchantSession } from '../../../../../lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { email?: string; password?: string }
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const { data: merchant, error: mErr } = await supabaseAdmin
      .from('merchants')
      .select('merchant_id, password_hash, status, is_active')
      .eq('email', email)
      .single()

    if (mErr || !merchant) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const passwordMatch = await bcrypt.compare(password, merchant.password_hash)
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    if (!merchant.is_active || merchant.status === 'suspended') {
      return NextResponse.json({ error: 'Account is suspended. Contact support.' }, { status: 403 })
    }

    await setMerchantSession(merchant.merchant_id)

    return NextResponse.json({ success: true, merchantId: merchant.merchant_id })
  } catch (err) {
    console.error('[auth/login]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
