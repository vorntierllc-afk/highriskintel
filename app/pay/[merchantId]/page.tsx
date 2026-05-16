'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../../lib/supabase'
import type { Merchant } from '../../../lib/supabase'

function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, '')
  let sum = 0
  let alternate = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10)
    if (alternate) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    alternate = !alternate
  }
  return sum % 10 === 0
}

function detectCardType(num: string): string {
  const n = num.replace(/\s/g, '')
  if (/^4/.test(n)) return 'Visa'
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return 'Mastercard'
  if (/^3[47]/.test(n)) return 'Amex'
  if (/^6(?:011|5)/.test(n)) return 'Discover'
  return ''
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

interface CheckoutFormProps {
  merchant: Merchant
  amount: number | null
  embed: boolean
}

function CheckoutForm({ merchant, amount: presetAmount, embed }: CheckoutFormProps) {
  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [amount, setAmount] = useState(presetAmount?.toFixed(2) ?? '')
  const [customerEmail, setCustomerEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const [result, setResult] = useState<{
    orderId: string
    cryptoAmount: number
    feeAmount: number
    txHash: string | null
  } | null>(null)

  const cardType = detectCardType(cardNumber)
  const numericAmount = parseFloat(amount) || 0
  const feeAmount = parseFloat((numericAmount * 0.05).toFixed(2))
  const merchantReceives = parseFloat((numericAmount - feeAmount).toFixed(2))

  const cardValid = cardNumber.replace(/\s/g, '').length >= 13 && luhnCheck(cardNumber)

  function handleCardNumberChange(e: React.ChangeEvent<HTMLInputElement>) {
    setCardNumber(formatCardNumber(e.target.value))
  }

  function handleExpiryChange(e: React.ChangeEvent<HTMLInputElement>) {
    let val = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (val.length >= 3) val = val.slice(0, 2) + '/' + val.slice(2)
    setCardExpiry(val)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!amount || numericAmount <= 0) {
      setError('Enter a valid amount')
      return
    }
    if (!cardName.trim()) {
      setError('Name on card is required')
      return
    }
    if (!cardValid) {
      setError('Enter a valid card number')
      return
    }
    if (cardExpiry.length < 5) {
      setError('Enter a valid expiry date (MM/YY)')
      return
    }
    if (cardCvv.length < 3) {
      setError('Enter a valid CVV')
      return
    }

    setStatus('processing')

    try {
      const res = await fetch('/api/pay/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: merchant.merchant_id,
          amount: numericAmount,
          cardNumber: cardNumber.replace(/\s/g, ''),
          cardExpiry,
          cardCvv,
          cardName,
          customerEmail: customerEmail || undefined,
        }),
      })

      const data = await res.json() as {
        success?: boolean
        error?: string
        orderId?: string
        cryptoAmount?: number
        feeAmount?: number
        txHash?: string | null
      }

      if (!res.ok) throw new Error(data.error ?? 'Payment failed')

      setResult({
        orderId: data.orderId ?? '',
        cryptoAmount: data.cryptoAmount ?? merchantReceives,
        feeAmount: data.feeAmount ?? feeAmount,
        txHash: data.txHash ?? null,
      })
      setStatus('success')

      if (embed) {
        window.parent.postMessage({ type: 'hri-payment-success', orderId: data.orderId }, '*')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed')
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-slate-500 tracking-widest uppercase">Secure Checkout</span>
          </div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">{merchant.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Card → USDC · No KYC · Instant settlement</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
          {status === 'success' && result ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <svg className="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-white font-semibold text-lg">Payment Successful</p>
                <p className="text-slate-400 text-sm mt-1">Your card was charged ${numericAmount.toFixed(2)} USD</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Amount paid</span>
                  <span className="text-white font-medium">${numericAmount.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">USDC settled</span>
                  <span className="text-emerald-400 font-mono">{result.cryptoAmount.toFixed(6)} USDC</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Order ID</span>
                  <span className="text-slate-400 font-mono text-xs">{result.orderId.slice(0, 16)}…</span>
                </div>
                {result.txHash && (
                  <div className="pt-1 border-t border-slate-800">
                    <a
                      href={`https://polygonscan.com/tx/${result.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-amber-400 hover:text-amber-300 font-mono transition"
                    >
                      View on Polygonscan ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Amount */}
              {presetAmount === null && (
                <div>
                  <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Amount (USD)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder="0.00"
                      min="1"
                      step="0.01"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-7 pr-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
                    />
                  </div>
                </div>
              )}

              {presetAmount !== null && (
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">Amount</p>
                  <p className="text-white font-semibold text-xl">${numericAmount.toFixed(2)} <span className="text-slate-500 text-sm font-normal">USD</span></p>
                </div>
              )}

              {/* Fee breakdown */}
              {numericAmount > 0 && (
                <div className="rounded-xl border border-slate-800/60 bg-slate-900/40 px-4 py-3 text-xs space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Amount</span>
                    <span>${numericAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Processing fee (5%)</span>
                    <span>${feeAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400 font-medium pt-1 border-t border-slate-800">
                    <span>Merchant receives</span>
                    <span>${merchantReceives.toFixed(2)} USDC</span>
                  </div>
                </div>
              )}

              {/* Card Name */}
              <div>
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Name on Card</label>
                <input
                  value={cardName}
                  onChange={e => setCardName(e.target.value)}
                  placeholder="John Smith"
                  autoComplete="cc-name"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
                />
              </div>

              {/* Card Number */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-mono text-slate-500 uppercase tracking-widest">Card Number</label>
                  {cardType && (
                    <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">{cardType}</span>
                  )}
                </div>
                <input
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="0000 0000 0000 0000"
                  autoComplete="cc-number"
                  inputMode="numeric"
                  className={`w-full bg-slate-900 border rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm font-mono focus:outline-none transition ${
                    cardNumber.replace(/\s/g, '').length > 0
                      ? cardValid
                        ? 'border-emerald-800 focus:border-emerald-600'
                        : 'border-red-900 focus:border-red-700'
                      : 'border-slate-800 focus:border-slate-600'
                  }`}
                />
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Expiry</label>
                  <input
                    value={cardExpiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/YY"
                    autoComplete="cc-exp"
                    inputMode="numeric"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm font-mono focus:outline-none focus:border-slate-600 transition"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">CVV</label>
                  <input
                    value={cardCvv}
                    onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="•••"
                    autoComplete="cc-csc"
                    inputMode="numeric"
                    type="password"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm font-mono focus:outline-none focus:border-slate-600 transition"
                  />
                </div>
              </div>

              {/* Email (optional) */}
              <div>
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest block mb-1.5">
                  Email <span className="text-slate-700 normal-case">(optional — for receipt)</span>
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={e => setCustomerEmail(e.target.value)}
                  placeholder="receipt@email.com"
                  autoComplete="email"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-slate-600 transition"
                />
              </div>

              {/* Security badge */}
              <div className="rounded-xl border border-slate-800/60 bg-slate-900/40 px-4 py-3 flex items-center gap-3">
                <svg className="w-4 h-4 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p className="text-xs text-slate-400">256-bit encrypted · No KYC · No identity verification required</p>
              </div>

              {/* Error */}
              {(status === 'error' || error) && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 flex items-start gap-3">
                  <svg className="w-4 h-4 text-red-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-xs text-red-400">{error}</p>
                    {status === 'error' && (
                      <button
                        type="button"
                        onClick={() => { setStatus('idle'); setError('') }}
                        className="text-xs text-red-500 hover:text-red-400 mt-1 underline"
                      >
                        Try again
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={status === 'processing'}
                className="w-full bg-white text-black font-semibold text-sm py-3.5 rounded-xl hover:bg-slate-100 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {status === 'processing' ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing payment...
                  </>
                ) : (
                  `Pay $${numericAmount > 0 ? numericAmount.toFixed(2) : '0.00'} USD`
                )}
              </button>

              <p className="text-center text-xs text-slate-600">
                Powered by{' '}
                <span className="text-slate-500 font-medium">HighRiskIntel Pay</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage({
  params,
  searchParams,
}: {
  params: { merchantId: string }
  searchParams: { amount?: string; embed?: string }
}) {
  const [merchant, setMerchant] = useState<Merchant | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const presetAmount = searchParams.amount ? parseFloat(searchParams.amount) : null
  const isEmbed = searchParams.embed === 'true'

  useEffect(() => {
    supabase
      .from('merchants')
      .select('*')
      .eq('merchant_id', params.merchantId)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setNotFound(true)
        } else if (!data.is_active || data.status !== 'active') {
          setNotFound(true)
        } else {
          setMerchant(data as Merchant)
        }
        setLoading(false)
      })
  }, [params.merchantId])

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-slate-700 border-t-white animate-spin" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-white font-semibold text-lg">Merchant Not Found</h1>
          <p className="text-slate-500 text-sm mt-2">This payment link is invalid or the merchant account is inactive.</p>
        </div>
      </div>
    )
  }

  return <CheckoutForm merchant={merchant!} amount={presetAmount} embed={isEmbed} />
}
