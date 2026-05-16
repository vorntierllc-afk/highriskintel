import { cookies } from 'next/headers'
import { createHmac } from 'crypto'

const SESSION_COOKIE = 'hri_merchant_session'
const SESSION_SECRET = process.env.SESSION_SECRET ?? 'fallback_dev_secret_32chars_long!'

function sign(value: string): string {
  const hmac = createHmac('sha256', SESSION_SECRET)
  hmac.update(value)
  return `${value}.${hmac.digest('base64url')}`
}

function verify(signed: string): string | null {
  const lastDot = signed.lastIndexOf('.')
  if (lastDot === -1) return null
  const value = signed.slice(0, lastDot)
  const expected = sign(value)
  if (signed !== expected) return null
  return value
}

export async function setMerchantSession(merchantId: string): Promise<void> {
  const cookieStore = await cookies()
  const signed = sign(merchantId)
  cookieStore.set(SESSION_COOKIE, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  })
}

export async function getMerchantSession(): Promise<string | null> {
  const cookieStore = await cookies()
  const cookie = cookieStore.get(SESSION_COOKIE)
  if (!cookie?.value) return null
  return verify(cookie.value)
}

export async function clearMerchantSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

// Alias for backwards compatibility
export const getCurrentMerchantId = getMerchantSession
