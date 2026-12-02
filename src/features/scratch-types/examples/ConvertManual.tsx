import { useState } from 'react'

// What the API sends (a "DTO", Data Transfer Object): its names, its formats
type OrderDto = {
  order_id: number
  customer_name: string
  created_at: string // "2026-11-28T09:15:00Z": a date, but JSON has no dates
  shipped_at: string | null
  total_amount: string // "49.90": a number sent as a string
  status: 'pending' | 'shipped' | 'delivered'
}

// What the app uses: our names (camelCase), real types
type Order = {
  id: number
  customer: string
  createdAt: Date
  shippedAt: Date | null
  total: number
  status: 'pending' | 'shipped' | 'delivered'
}

// The conversion: one plain function, used right after the fetch and nowhere else
function toOrder(dto: OrderDto): Order {
  return {
    id: dto.order_id,
    customer: dto.customer_name,
    createdAt: new Date(dto.created_at),
    shippedAt: dto.shipped_at === null ? null : new Date(dto.shipped_at),
    total: Number(dto.total_amount),
    status: dto.status,
  }
}

// Record<keys, value>: TypeScript checks that every status has a label
const statusLabels: Record<Order['status'], string> = {
  pending: 'In preparazione',
  shipped: 'Spedito',
  delivered: 'Consegnato',
}
const dateFormat = new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium', timeStyle: 'short' })
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

export function ConvertManual() {
  const [orders, setOrders] = useState<Order[]>([])
  const [error, setError] = useState<string | null>(null)

  async function load() {
    try {
      const response = await fetch('/api/orders.json')
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      const dtos: OrderDto[] = await response.json()
      setOrders(dtos.map(toOrder)) // the rest of the component only sees Order
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  // With real types, calculations just work. With strings, + would CONCATENATE: "49.90120.00"
  const total = orders.reduce((sum, order) => sum + order.total, 0)
  // With Date, sorting is a subtraction of timestamps
  const newestFirst = orders.toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

  return (
    <div>
      <button type="button" onClick={load}>
        Carica ordini
      </button>
      {error && <p role="alert">{error}</p>}
      {orders.length > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Cliente</th>
                <th>Creato</th>
                <th>Spedito</th>
                <th>Stato</th>
                <th>Totale</th>
              </tr>
            </thead>
            <tbody>
              {newestFirst.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{dateFormat.format(order.createdAt)}</td>
                  <td>{order.shippedAt ? dateFormat.format(order.shippedAt) : '—'}</td>
                  <td>{statusLabels[order.status]}</td>
                  <td>{euro.format(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Totale: <strong>{euro.format(total)}</strong>
          </p>
        </>
      )}
    </div>
  )
}
