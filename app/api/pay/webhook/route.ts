import { NextRequest, NextResponse } from 'next/server'
import { createHmac } from 'crypto'
import { supabaseAdmin } from '../../../../lib/supabase'

function verifyWebhookSignature(body: string, signature: string, secret: string): boolean {
  const hmac = createHmac('sha256', secret)
  hmac.update(body)
  const expected = hmac.digest('hex')
  // Constant-time comparison
  if (expected.length !== signature.length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i)
  }
  return diff === 0
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text()
    const signature = req.headers.get('x-crossmint-signature') ?? ''
    const webhookSecret = process.env.CROSSMINT_WEBHOOK_SECRET ?? ''

    if (webhookSecret && !verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      console.warn('[webhook] Invalid signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const event = JSON.parse(rawBody) as {
      type?: string
      data?: {
        order?: {
          orderId?: string
          txId?: string
        }
      }
    }

    const eventType = event.type
    const orderId = event.data?.order?.orderId
    const txHash = event.data?.order?.txId

    if (!orderId) {
      return NextResponse.json({ received: true })
    }

    if (eventType === 'order.payment.succeeded') {
      // Update transaction to completed
      const { data: tx } = await supabaseAdmin
        .from('transactions')
        .update({
          status: 'completed',
          polygon_tx_hash: txHash ?? null,
          polygon_tx_url: txHash ? `https://polygonscan.com/tx/${txHash}` : null,
        })
        .eq('crossmint_order_id', orderId)
        .select('merchant_id, amount')
        .single()

      // Update merchant total volume
      if (tx) {
        const { data: merchant } = await supabaseAdmin
          .from('merchants')
          .select('total_volume')
          .eq('merchant_id', tx.merchant_id)
          .single()

        if (merchant) {
          await supabaseAdmin
            .from('merchants')
            .update({ total_volume: (merchant.total_volume ?? 0) + tx.amount })
            .eq('merchant_id', tx.merchant_id)
        }
      }
    } else if (eventType === 'order.payment.failed') {
      await supabaseAdmin
        .from('transactions')
        .update({ status: 'failed' })
        .eq('crossmint_order_id', orderId)
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('[webhook]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
