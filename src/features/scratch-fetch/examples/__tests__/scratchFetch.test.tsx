import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FetchMethods } from '../FetchMethods'
import { FetchOnChange } from '../FetchOnChange'
import { FetchOnMount } from '../FetchOnMount'

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('FetchOnMount', () => {
  it('shows loading, then the user', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ id: 1, name: 'Leanne Graham', email: 'l@x.it' })))
    render(<FetchOnMount />)
    expect(screen.getByText('Caricamento…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Leanne Graham' })).toBeInTheDocument()
  })

  it('turns a 404 into an error message', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({}, 404)))
    render(<FetchOnMount />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Errore HTTP 404')
  })
})

describe('FetchOnChange', () => {
  it('loads the selected user and aborts the previous request', async () => {
    const signals: AbortSignal[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        if (init?.signal) signals.push(init.signal)
        const id = Number(url.split('/').pop())
        return id === 999 ? json({}, 404) : json({ id, name: `Utente ${id}`, email: `u${id}@x.it` })
      }),
    )
    const user = userEvent.setup()
    render(<FetchOnChange />)

    expect(await screen.findByText('Utente 1')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '#2' }))
    expect(await screen.findByText('Utente 2')).toBeInTheDocument()
    expect(signals.at(-2)?.aborted).toBe(true) // cleanup of the effect for user 1

    await user.click(screen.getByRole('button', { name: '#999' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Errore HTTP 404')
  })
})

describe('FetchMethods', () => {
  it('sends JSON with method and Content-Type', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => json({ ...JSON.parse(String(init?.body)), id: 101 }, 201))
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<FetchMethods />)

    await user.click(screen.getByRole('button', { name: 'POST' }))

    expect(await screen.findByText(/POST → status 201/)).toBeInTheDocument()
    const init = fetchMock.mock.calls[0][1]
    expect(init?.method).toBe('POST')
    expect(init?.headers).toEqual({ 'Content-Type': 'application/json' })
    expect(typeof init?.body).toBe('string')
  })
})
