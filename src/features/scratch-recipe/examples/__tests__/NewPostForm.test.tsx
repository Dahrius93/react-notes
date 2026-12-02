import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NewPostForm } from '../NewPostForm'

// A fake server: answers like JSONPlaceholder, with the sent body plus an id.
// It returns a real Response, so the component runs the same code as in the browser
function mockServer(status = 201) {
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body))
    return new Response(JSON.stringify({ ...body, id: 101 }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock) // undone after each test by src/test/setup.ts
  return fetchMock
}

// Labels are read once, before error messages are added inside them
function getFields() {
  return {
    title: screen.getByLabelText('Titolo'),
    body: screen.getByLabelText('Testo'),
    author: screen.getByLabelText('Autore'),
    submit: screen.getByRole('button', { name: 'Pubblica' }),
  }
}

describe('NewPostForm', () => {
  it('does not send an invalid form, and shows an error next to each field', async () => {
    const fetchMock = mockServer()
    const user = userEvent.setup()
    render(<NewPostForm />)
    const fields = getFields()

    await user.type(fields.title, 'Hi')
    await user.click(fields.submit)

    expect(screen.getByText('Almeno 3 caratteri')).toBeInTheDocument()
    expect(screen.getByText('Scrivi il testo del post')).toBeInTheDocument()
    expect(screen.getByText('Scegli un autore')).toBeInTheDocument()
    expect(fields.title).toHaveAttribute('aria-invalid', 'true')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends typed JSON, shows the answer and empties the form', async () => {
    const fetchMock = mockServer()
    const user = userEvent.setup()
    render(<NewPostForm />)
    const fields = getFields()

    await user.type(fields.title, 'Il mio post')
    await user.type(fields.body, 'Ciao a tutti')
    await user.selectOptions(fields.author, '2')
    await user.click(fields.submit)

    expect(await screen.findByText('Post creato con id 101. Risposta del server:')).toBeInTheDocument()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://jsonplaceholder.typicode.com/posts')
    expect(init?.method).toBe('POST')
    // userId is a number: the schema converted the <select> string
    expect(JSON.parse(String(init?.body))).toEqual({ title: 'Il mio post', body: 'Ciao a tutti', userId: 2 })
    expect(fields.title).toHaveValue('')
  })

  it('keeps what the user wrote when the server fails', async () => {
    mockServer(500)
    const user = userEvent.setup()
    render(<NewPostForm />)
    const fields = getFields()

    await user.type(fields.title, 'Il mio post')
    await user.type(fields.body, 'Ciao')
    await user.selectOptions(fields.author, '1')
    await user.click(fields.submit)

    expect(await screen.findByRole('alert')).toHaveTextContent('Il server ha risposto 500')
    expect(fields.title).toHaveValue('Il mio post')
    expect(fields.submit).toBeEnabled()
  })
})
