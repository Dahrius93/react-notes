import { useEffect, useState } from 'react'

type Post = {
  id: number
  title: string
}

// One state instead of three: it can only be in ONE of these shapes.
// No "loading AND error", and `posts` exists only when status is 'success'
type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; posts: Post[] }

export function FetchStatusUnion() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=5', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
        const posts: Post[] = await response.json()
        setState({ status: 'success', posts })
      } catch (err) {
        if (controller.signal.aborted) return
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Errore sconosciuto' })
      }
    }

    load()
    return () => controller.abort()
  }, [])

  // Checking `status` narrows the type: inside each branch TypeScript knows which fields exist
  if (state.status === 'loading') return <p>Caricamento…</p>
  if (state.status === 'error') return <p role="alert">Errore: {state.message}</p>

  return (
    <ul>
      {state.posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
