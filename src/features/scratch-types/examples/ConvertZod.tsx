import { useState } from 'react'
import { z } from 'zod'

// One schema: it checks the API format, THEN converts it to the app format
const OrderSchema = z
  .object({
    order_id: z.number(),
    customer_name: z.string(),
    created_at: z.iso.datetime(), // checks the ISO format: still a string here
    shipped_at: z.iso.datetime().nullable(),
    total_amount: z.string().regex(/^\d+(\.\d+)?$/, 'Importo non valido'), // "49.90"
    status: z.enum(['pending', 'shipped', 'delivered']),
  })
  // transform runs only if the checks above passed: dto is already typed and valid
  .transform((dto) => ({
    id: dto.order_id,
    customer: dto.customer_name,
    createdAt: new Date(dto.created_at),
    shippedAt: dto.shipped_at === null ? null : new Date(dto.shipped_at),
    total: Number(dto.total_amount),
    status: dto.status,
  }))

const OrderListSchema = z.array(OrderSchema)

// Two types from the same schema:
// z.input  → what goes IN  (the API format: order_id, created_at: string...)
// z.output → what comes OUT (the app format: id, createdAt: Date...). z.infer is the same as z.output
type Order = z.output<typeof OrderSchema>

const dateFormat = new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium' })
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

export function ConvertZod() {
  const [orders, setOrders] = useState<Order[]>([])
  const [error, setError] = useState<string | null>(null)

  async function load() {
    try {
      const response = await fetch('/api/orders.json')
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      setOrders(OrderListSchema.parse(await response.json())) // checked AND converted
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      <button type="button" onClick={load}>
        Carica ordini
      </button>
      {error && <p role="alert">{error}</p>}
      <ul>
        {orders.map((order) => (
          <li key={order.id}>
            #{order.id} {order.customer} · {dateFormat.format(order.createdAt)} · {euro.format(order.total)}
            {/* Date methods are available: it's a real Date */}
            {order.shippedAt && ` · spedito di ${order.shippedAt.toLocaleDateString('it-IT', { weekday: 'long' })}`}
          </li>
        ))}
      </ul>
    </div>
  )
}
