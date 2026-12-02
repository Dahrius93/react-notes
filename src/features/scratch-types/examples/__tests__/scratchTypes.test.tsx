import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConvertManual } from '../ConvertManual'
import { ConvertZod } from '../ConvertZod'
import { TypeGuard } from '../TypeGuard'
import { ZodUnion } from '../ZodUnion'
import { ZodUser } from '../ZodUser'

const goodUser = { id: 1, name: 'Leanne Graham', email: 'sincere@april.biz', address: { city: 'Gwenborough' }, phone: 'x' }
const wrongUser = { id: '1', name: 'Leanne Graham', mail: 'sincere@april.biz' } // like public/api/user-wrong.json

const orders = [
  { order_id: 1, customer_name: 'Ada', created_at: '2026-11-28T09:15:00Z', shipped_at: null, total_amount: '49.90', status: 'pending' },
  { order_id: 2, customer_name: 'Alan', created_at: '2026-11-30T18:02:00Z', shipped_at: '2026-12-01T08:00:00Z', total_amount: '120.00', status: 'shipped' },
]

/** fetch that answers by URL: the JSON of the first matching entry */
function mockByUrl(routes: Record<string, unknown>) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const key = Object.keys(routes).find((k) => url.endsWith(k))
      return new Response(JSON.stringify(key ? routes[key] : {}), { status: key ? 200 : 404 })
    }),
  )
}

describe.each([
  ['TypeGuard', TypeGuard],
  ['ZodUser', ZodUser],
])('%s', (_name, Component) => {
  it('accepts the expected shape and rejects the changed one', async () => {
    mockByUrl({ '/users/1': goodUser, '/api/user-wrong.json': wrongUser })
    const user = userEvent.setup()
    render(<Component />)

    await user.click(screen.getByRole('button', { name: 'API come previsto' }))
    expect(await screen.findByText(/Gwenborough/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'API cambiata' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText(/Gwenborough/)).not.toBeInTheDocument()
  })
})

it('ZodUser keeps only the fields of the schema', async () => {
  mockByUrl({ '/users/1': goodUser })
  const user = userEvent.setup()
  const { container } = render(<ZodUser />)
  await user.click(screen.getByRole('button', { name: 'API come previsto' }))
  await screen.findByText(/Gwenborough/)
  expect(JSON.parse(container.querySelector('pre')?.textContent ?? '')).not.toHaveProperty('phone')
})

describe.each([
  ['ConvertManual', ConvertManual],
  ['ConvertZod', ConvertZod],
])('%s', (_name, Component) => {
  it('converts amounts to numbers and dates to Date', async () => {
    mockByUrl({ '/api/orders.json': orders })
    const user = userEvent.setup()
    render(<Component />)
    await user.click(screen.getByRole('button', { name: 'Carica ordini' }))

    // Formatted as currency: only possible if total_amount became a number
    expect(await screen.findByText(/120,00/)).toBeInTheDocument()
    expect(screen.getAllByText(/Ada|Alan/)).toHaveLength(2)
  })
})

it('ConvertZod rejects an order with an invalid amount', async () => {
  mockByUrl({ '/api/orders.json': [{ ...orders[0], total_amount: 'gratis' }] })
  const user = userEvent.setup()
  render(<ConvertZod />)
  await user.click(screen.getByRole('button', { name: 'Carica ordini' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Importo non valido')
})

it('ZodUnion narrows on status', async () => {
  mockByUrl({
    '/api/payment-ok.json': { status: 'ok', transaction_id: 'tx_1', amount: 10 },
    '/api/payment-error.json': { status: 'error', code: 'CARD_DECLINED', message: 'Carta rifiutata' },
  })
  const user = userEvent.setup()
  render(<ZodUnion />)

  await user.click(screen.getByRole('button', { name: 'Pagamento riuscito' }))
  expect(await screen.findByText(/transazione tx_1/)).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Pagamento rifiutato' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Carta rifiutata (CARD_DECLINED)')
})
