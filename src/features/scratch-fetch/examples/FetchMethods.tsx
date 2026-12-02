import { useState } from 'react'

const API_URL = 'https://jsonplaceholder.typicode.com/posts'

// POST: create. The body is a STRING: JSON.stringify the object,
// and tell the server what it is with the Content-Type header
async function createPost() {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 1, title: 'Nuovo post', body: 'Ciao!' }),
  })
  if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
  return { status: response.status, data: await response.json() } // 201 Created + the new post with its id
}

// PUT: replace the WHOLE resource (fields you leave out are lost)
async function replacePost() {
  const response = await fetch(`${API_URL}/1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 1, userId: 1, title: 'Titolo sostituito', body: 'Testo sostituito' }),
  })
  if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
  return { status: response.status, data: await response.json() }
}

// PATCH: change only SOME fields
async function updatePost() {
  const response = await fetch(`${API_URL}/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Solo il titolo cambia' }),
  })
  if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
  return { status: response.status, data: await response.json() }
}

// DELETE: no body to send. Many APIs answer 204 No Content: then there is NO body to read
async function deletePost() {
  const response = await fetch(`${API_URL}/1`, { method: 'DELETE' })
  if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
  const data = response.status === 204 ? null : await response.json()
  return { status: response.status, data }
}

const actions = [
  { label: 'POST', run: createPost },
  { label: 'PUT', run: replacePost },
  { label: 'PATCH', run: updatePost },
  { label: 'DELETE', run: deletePost },
]

export function FetchMethods() {
  const [output, setOutput] = useState('')

  async function handleClick(label: string, run: () => Promise<{ status: number; data: unknown }>) {
    setOutput(`${label} in corso…`)
    try {
      const { status, data } = await run()
      setOutput(`${label} → status ${status}\n${JSON.stringify(data, null, 2)}`)
    } catch (err) {
      setOutput(`${label} → ${err instanceof Error ? err.message : 'errore'}`)
    }
  }

  return (
    <div>
      <div>
        {actions.map(({ label, run }) => (
          <button key={label} type="button" onClick={() => handleClick(label, run)}>
            {label}
          </button>
        ))}
      </div>
      {output && <pre>{output}</pre>}
    </div>
  )
}
