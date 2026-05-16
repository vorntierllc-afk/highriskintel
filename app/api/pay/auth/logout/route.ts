import { NextResponse } from 'next/server'
import { clearMerchantSession } from '../../../../../lib/auth'

export async function POST() {
  try {
    await clearMerchantSession()
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[auth/logout]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
