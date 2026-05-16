// Crossmint headless checkout helper
// Docs: https://docs.crossmint.com
const CROSSMINT_BASE = 'https://staging.crossmint.com/api/2022-06-09'

export interface CrossmintOrderResult {
  orderId: string
  clientSecret: string | null
  status: string
}

export interface CardDetails {
  cardNumber: string
  cardExpiry: string // MM/YY
  cardCvv: string
  cardName: string
}

export async function createCrossmintOrder(
  amount: number,
  walletAddress: string,
  customerEmail?: string,
  card?: CardDetails
): Promise<CrossmintOrderResult> {
  const apiKey = process.env.CROSSMINT_SERVER_API_KEY
  if (!apiKey) {
    throw new Error('CROSSMINT_SERVER_API_KEY is not configured')
  }

  const [expMonth, expYear] = (card?.cardExpiry ?? '').split('/')
  const fullYear = expYear ? `20${expYear.trim()}` : undefined

  const body: Record<string, unknown> = {
    payment: {
      method: 'card',
      currency: 'usd',
      amount: amount.toFixed(2),
    },
    lineItems: [
      {
        callData: {
          totalPrice: amount.toFixed(2),
          quantity: 1,
        },
      },
    ],
    recipient: {
      walletAddress,
      ...(customerEmail ? { email: customerEmail } : {}),
    },
    locale: 'en-US',
  }

  if (card && expMonth && fullYear) {
    body.payment = {
      ...(body.payment as Record<string, unknown>),
      card: {
        number: card.cardNumber.replace(/\s/g, ''),
        expiryMonth: expMonth.trim(),
        expiryYear: fullYear,
        cvv: card.cardCvv,
        holderName: card.cardName,
      },
    }
  }

  const res = await fetch(`${CROSSMINT_BASE}/orders`, {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(
      (data as { message?: string }).message ?? `Crossmint API error: ${res.status}`
    )
  }

  const orderId =
    (data as { order?: { orderId?: string }; orderId?: string }).order?.orderId ??
    (data as { orderId?: string }).orderId ??
    crypto.randomUUID()

  const clientSecret =
    (
      data as {
        payment?: { preparation?: { serializedTransaction?: string } }
      }
    ).payment?.preparation?.serializedTransaction ?? null

  const status =
    (data as { status?: string }).status ?? 'pending'

  return { orderId, clientSecret, status }
}
