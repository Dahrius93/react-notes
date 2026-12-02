import { useState } from 'react'
import { z } from 'zod'

// The API answers with one of two shapes, told apart by the `status` field
const PaymentSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('ok'),
    transaction_id: z.string(),
    amount: z.number(),
  }),
  z.object({
    status: z.literal('error'),
    code: z.enum(['CARD_DECLINED', 'INSUFFICIENT_FUNDS', 'EXPIRED_CARD']), // only these values
    message: z.string(),
  }),
])

// { status: 'ok'; transaction_id: string; amount: number } | { status: 'error'; code: ...; message: string }
type Payment = z.infer<typeof PaymentSchema>

export function ZodUnion() {
  const [payment, setPayment] = useState<Payment | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function pay(url: string) {
    setError(null)
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      setPayment(PaymentSchema.parse(await response.json()))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      <div>
        <button type="button" onClick={() => pay('/api/payment-ok.json')}>
          Pagamento riuscito
        </button>
        <button type="button" onClick={() => pay('/api/payment-error.json')}>
          Pagamento rifiutato
        </button>
      </div>

      {error && <p role="alert">{error}</p>}

      {/* Check the discriminant: in each branch TypeScript knows the other fields */}
      {payment?.status === 'ok' && (
        <p className="success">
          Pagati {payment.amount} € · transazione {payment.transaction_id}
        </p>
      )}
      {payment?.status === 'error' && (
        <p role="alert">
          {payment.message} ({payment.code})
        </p>
      )}
    </div>
  )
}
