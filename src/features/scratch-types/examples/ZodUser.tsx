import { useState } from 'react'
import { z } from 'zod'

// 1. The schema: the shape of the JSON, checked at runtime
const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.email(),
  address: z.object({
    city: z.string(),
  }),
})

// 2. The type, derived from the schema: { id: number; name: string; email: string; address: { city: string } }
type User = z.infer<typeof UserSchema>

const sources = [
  { label: 'API come previsto', url: 'https://jsonplaceholder.typicode.com/users/1' },
  { label: 'API cambiata', url: '/api/user-wrong.json' },
]

export function ZodUser() {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function load(url: string) {
    setUser(null)
    setError(null)
    const response = await fetch(url)
    if (!response.ok) {
      setError(`Errore HTTP ${response.status}`)
      return
    }

    const json: unknown = await response.json()

    // 3. Validate: success → data has the type User; failure → error lists every problem
    const result = UserSchema.safeParse(json)
    if (!result.success) {
      setError(z.prettifyError(result.error))
      return
    }
    setUser(result.data)
  }

  return (
    <div>
      <div>
        {sources.map((source) => (
          <button key={source.url} type="button" onClick={() => load(source.url)}>
            {source.label}
          </button>
        ))}
      </div>
      {error && <pre role="alert">{error}</pre>}
      {/* result.data contains ONLY the fields of the schema: the others are dropped */}
      {user && <pre>{JSON.stringify(user, null, 2)}</pre>}
    </div>
  )
}
