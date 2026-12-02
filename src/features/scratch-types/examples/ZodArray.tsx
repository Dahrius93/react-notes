import { useState } from 'react'
import { z } from 'zod'

// The schema of ONE item
const PostSchema = z.object({
  id: z.number(),
  userId: z.number(),
  title: z.string(),
})

// The response is an array of them
const PostListSchema = z.array(PostSchema)

type Post = z.infer<typeof PostSchema> // one post
// z.infer<typeof PostListSchema> is Post[]

export function ZodArray() {
  const [posts, setPosts] = useState<Post[]>([]) // empty array, not null: .map works right away
  const [error, setError] = useState<string | null>(null)

  async function load() {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=5')
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      // parse instead of safeParse: it THROWS if invalid, and the catch below handles it
      setPosts(PostListSchema.parse(await response.json()))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      <button type="button" onClick={load}>
        Carica post
      </button>
      {error && <p role="alert">{error}</p>}
      <ul>
        {/* key: a stable and unique value of each item, usually the id */}
        {posts.map((post) => (
          <li key={post.id}>
            #{post.id} {post.title}
          </li>
        ))}
      </ul>
    </div>
  )
}
