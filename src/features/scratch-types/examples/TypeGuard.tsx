import { useState } from 'react'

type User = {
  id: number
  name: string
  email: string
  address: { city: string }
}

// A type guard: returns a boolean, and its return type `value is User` tells TypeScript
// "when this returns true, treat value as a User". The checks are ours: TypeScript trusts them
function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false
  // After `'id' in value`, TypeScript knows that value.id exists (as unknown)
  if (!('id' in value) || typeof value.id !== 'number') return false
  if (!('name' in value) || typeof value.name !== 'string') return false
  if (!('email' in value) || typeof value.email !== 'string') return false
  if (!('address' in value) || typeof value.address !== 'object' || value.address === null) return false
  if (!('city' in value.address) || typeof value.address.city !== 'string') return false
  return true
}

const sources = [
  { label: 'API come previsto', url: 'https://jsonplaceholder.typicode.com/users/1' },
  { label: 'API cambiata', url: '/api/user-wrong.json' },
]

export function TypeGuard() {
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

    // unknown instead of any: TypeScript won't let you use it until you check it
    const data: unknown = await response.json()
    // data.name → ✗ error: 'data' is of type 'unknown'

    if (!isUser(data)) {
      setError('La risposta del server non ha la forma prevista')
      return
    }
    setUser(data) // here data is a User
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
      {error && <p role="alert">{error}</p>}
      {user && (
        <p>
          <strong>{user.name}</strong> · {user.email} · {user.address.city}
        </p>
      )}
    </div>
  )
}
