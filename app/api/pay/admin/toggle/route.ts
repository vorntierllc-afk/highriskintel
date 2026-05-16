import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { supabaseAdmin } from '../../../../../lib/supabase'

export async function POST(req: NextRequest) {
  try {
    // Verify admin auth via cookie or query param
    const cookieStore = await cookies()
    const adminCookie = cookieStore.get('hri_admin')?.value
    const queryKey = req.nextUrl.searchParams.get('key')
    const adminPassword = process.env.ADMIN_PASSWORD

    const isAuthorized =
      adminPassword &&
      (adminCookie === adminPassword || queryKey === adminPassword)

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json() as { merchantId?: string; is_active?: boolean }
    const { merchantId, is_active } = body

    if (!merchantId || typeof is_active !== 'boolean') {
      return NextResponse.json({ error: 'merchantId and is_active are required' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('merchants')
      .update({ is_active })
      .eq('merchant_id', merchantId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, merchantId, is_active })
  } catch (err) {
    console.error('[admin/toggle]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
