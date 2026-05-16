import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '../../../../lib/supabase'
import { createCrossmintOrder } from '../../../../lib/crossmint'

const FEE_PERCENT = 5

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      merchantId?: string
      amount?: number
      cardNumber?: string
      cardExpiry?: string
      cardCvv?: string
      cardName?: string
      customerEmail?: string
    }

    const { merchantId, amount, cardNumber, cardExpiry, cardCvv, cardName, customerEmail } = body

    if (!merchantId || !amount || !cardNumber || !cardExpiry || !cardCvv || !cardName) {
      return NextResponse.json(
        { error: 'merchantId, amount, cardNumber, cardExpiry, cardCvv, and cardName are required' },
        { status: 400 }
      )
    }

    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be a positive number' }, { status: 400 })
    }

    // Look up merchant
    const { data: merchant, error: mErr } = await supabaseAdmin
      .from('merchants')
      .select('id, merchant_id, wallet_address, status, is_active, name')
      .eq('merchant_id', merchantId)
      .single()

    if (mErr || !merchant) {
      return NextResponse.json({ error: 'Merchant not found' }, { status: 404 })
    }

    if (merchant.status !== 'active' || !merchant.is_active) {
      return NextResponse.json({ error: 'Merchant account is not active' }, { status: 403 })
    }

    // Calculate fee
    const feeAmount = parseFloat((amount * (FEE_PERCENT / 100)).toFixed(2))
    const merchantAmount = parseFloat((amount - feeAmount).toFixed(2))

    // USDC is pegged 1:1 with USD
    const cryptoAmount = parseFloat(merchantAmount.toFixed(8))

    // Create pending transaction record first
    const { data: txRecord, error: txInsertErr } = await supabaseAdmin
      .from('transactions')
      .insert({
        merchant_id: merchantId,
        amount,
        fee_amount: feeAmount,
        fee_percent: FEE_PERCENT,
        currency: 'USD',
        crypto_currency: 'USDC',
        crypto_amount: cryptoAmount,
        status: 'pending',
        customer_email: customerEmail ?? null,
        customer_name: cardName,
      })
      .select()
      .single()

    if (txInsertErr || !txRecord) {
      console.error('[pay/process] Failed to insert transaction:', txInsertErr)
      return NextResponse.json({ error: 'Failed to create transaction record' }, { status: 500 })
    }

    // Call Crossmint
    let orderId: string
    let clientSecret: string | null = null

    try {
      const result = await createCrossmintOrder(
        amount,
        merchant.wallet_address,
        customerEmail,
        { cardNumber, cardExpiry, cardCvv, cardName }
      )
      orderId = result.orderId
      clientSecret = result.clientSecret
    } catch (crossmintErr) {
      // Mark transaction as failed
      await supabaseAdmin
        .from('transactions')
        .update({ status: 'failed' })
        .eq('id', txRecord.id)

      const errMsg = crossmintErr instanceof Error ? crossmintErr.message : 'Payment processor error'
      console.error('[pay/process] Crossmint error:', crossmintErr)
      return NextResponse.json({ error: errMsg }, { status: 502 })
    }

    // Update transaction with order ID
    await supabaseAdmin
      .from('transactions')
      .update({ crossmint_order_id: orderId })
      .eq('id', txRecord.id)

    return NextResponse.json({
      success: true,
      orderId,
      clientSecret,
      cryptoAmount,
      feeAmount,
      merchantAmount,
      transactionId: txRecord.id,
    })
  } catch (err) {
    console.error('[pay/process]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
