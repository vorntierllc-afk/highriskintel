import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '../../../../../lib/supabase'
import { setMerchantSession } from '../../../../../lib/auth'

const WALLET_REGEX = /^0x[a-fA-F0-9]{40}$/

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      name?: string
      email?: string
      password?: string
      business_type?: string
      wallet_address?: string
    }

    const { name, email, password, business_type, wallet_address } = body

    if (!name || !email || !password || !business_type || !wallet_address) {
      return NextResponse.json(
        { error: 'All fields are required: name, email, password, business_type, wallet_address' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      )
    }

    if (!WALLET_REGEX.test(wallet_address)) {
      return NextResponse.json(
        { error: 'Invalid wallet address. Must be a valid Ethereum address (0x...)' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const { data: existing } = await supabaseAdmin
      .from('merchants')
      .select('id')
      .eq('email', email)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    const password_hash = await bcrypt.hash(password, 12)

    const { data: merchant, error: insertErr } = await supabaseAdmin
      .from('merchants')
      .insert({
        name,
        email,
        password_hash,
        business_type,
        wallet_address,
        status: 'active',
        is_active: true,
        total_volume: 0,
      })
      .select('merchant_id')
      .single()

    if (insertErr || !merchant) {
      console.error('[auth/signup] Insert error:', insertErr)
      return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
    }

    await setMerchantSession(merchant.merchant_id)

    return NextResponse.json({ success: true, merchantId: merchant.merchant_id })
  } catch (err) {
    console.error('[auth/signup]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
