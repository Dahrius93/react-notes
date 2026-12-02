import { useState } from 'react'
import { z } from 'zod'

const API_URL = 'https://jsonplaceholder.typicode.com/posts'

// The resource, as the server returns it
const PostSchema = z.object({
  id: z.number(),
  userId: z.number(),
  title: z.string(),
  body: z.string(),
})
type Post = z.infer<typeof PostSchema>

// What you SEND is derived from the resource with the TypeScript utility types:
type NewPost = Omit<Post, 'id'> // POST: everything but the id (the server creates it)
type PostChanges = Partial<Omit<Post, 'id'>> // PATCH: any subset of the fields, never the id

// Typed input, typed and checked output
async function createPost(input: NewPost): Promise<Post> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
  return PostSchema.parse(await response.json())
}

async function updatePost(id: number, changes: PostChanges): Promise<Post> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
  if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
  return PostSchema.parse(await response.json())
}

export function TypedRequest() {
  const [post, setPost] = useState<Post | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<Post>) {
    setError(null)
    try {
      setPost(await action())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  // createPost({ title: 'x' })                  ✗ missing userId and body
  // createPost({ id: 5, userId: 1, ... })       ✗ id is not allowed
  // updatePost(1, { title: 42 })                ✗ title must be a string
  return (
    <div>
      <div>
        <button type="button" onClick={() => run(() => createPost({ userId: 1, title: 'Nuovo post', body: 'Testo' }))}>
          createPost(NewPost)
        </button>
        <button type="button" onClick={() => run(() => updatePost(1, { title: 'Titolo cambiato' }))}>
          updatePost(1, PostChanges)
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {post && <pre>{JSON.stringify(post, null, 2)}</pre>}
    </div>
  )
}
