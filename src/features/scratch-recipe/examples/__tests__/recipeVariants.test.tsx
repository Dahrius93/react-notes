import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EditPostForm } from '../EditPostForm'
import { NewPostFormControlled } from '../NewPostFormControlled'

const post = { id: 1, userId: 1, title: 'Titolo originale', body: 'Testo originale' }

function mockFetch() {
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
    const sent = init?.body ? JSON.parse(String(init.body)) : {}
    return new Response(JSON.stringify({ ...post, ...sent, id: init?.method === 'POST' ? 101 : post.id }), {
      status: init?.method === 'POST' ? 201 : 200,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('NewPostFormControlled', () => {
  it('validates while typing after the first submit, then sends', async () => {
    const fetchMock = mockFetch()
    const user = userEvent.setup()
    render(<NewPostFormControlled />)
    const title = screen.getByLabelText(/Titolo/)

    await user.click(screen.getByRole('button', { name: 'Pubblica' }))
    expect(screen.getByText('Almeno 3 caratteri')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()

    await user.type(title, 'Post')
    expect(screen.queryByText('Almeno 3 caratteri')).not.toBeInTheDocument() // derived: gone while typing
    expect(screen.getByText('4/60')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Testo/), 'Ciao')
    await user.selectOptions(screen.getByLabelText(/Autore/), '1')
    await user.click(screen.getByRole('button', { name: 'Pubblica' }))

    expect(await screen.findByText('Post creato con id 101')).toBeInTheDocument()
    expect(title).toHaveValue('')
  })
})

describe('EditPostForm', () => {
  it('loads the post into the fields, then sends a PATCH with the changes', async () => {
    const fetchMock = mockFetch()
    const user = userEvent.setup()
    render(<EditPostForm />)

    const title = await screen.findByDisplayValue('Titolo originale')
    await user.clear(title)
    await user.type(title, 'Titolo nuovo')
    await user.click(screen.getByRole('button', { name: 'Salva' }))

    expect(await screen.findByText('Salvato ✓')).toBeInTheDocument()
    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('https://jsonplaceholder.typicode.com/posts/1')
    expect(init?.method).toBe('PATCH')
    expect(JSON.parse(String(init?.body))).toEqual({ title: 'Titolo nuovo', body: 'Testo originale' })
  })
})
