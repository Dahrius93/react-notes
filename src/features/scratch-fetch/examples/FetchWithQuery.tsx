import { useState, type SubmitEvent } from 'react'

type Post = {
  id: number
  userId: number
  title: string
}

export function FetchWithQuery() {
  const [url, setUrl] = useState('')
  const [posts, setPosts] = useState<Post[]>([])
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    // URLSearchParams builds the query string and encodes special characters (spaces, &, è...)
    const params = new URLSearchParams()
    params.set('userId', String(formData.get('userId')))
    params.set('_limit', String(formData.get('limit')))

    const fullUrl = `https://jsonplaceholder.typicode.com/posts?${params}` // ?userId=1&_limit=3
    setUrl(fullUrl)
    setError(null)

    try {
      const response = await fetch(fullUrl)
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      const data: Post[] = await response.json()
      setPosts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label>
          Autore
          <select name="userId" defaultValue="1">
            <option value="1">Utente 1</option>
            <option value="2">Utente 2</option>
            <option value="3">Utente 3</option>
          </select>
        </label>
        <label>
          Quanti
          <input name="limit" type="number" min={1} max={10} defaultValue={3} />
        </label>
        <button type="submit">Cerca</button>
      </form>

      {url && (
        <p>
          <small>{url}</small>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </div>
  )
}
