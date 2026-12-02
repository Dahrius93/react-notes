import { useState } from 'react'
import { z } from 'zod'
import { fetchJson } from './fetchJson'

const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.email(),
})
type User = z.infer<typeof UserSchema>

// One function per call of the API: url + schema. The return type comes from the schema
function getUser(id: number, signal?: AbortSignal) {
  return fetchJson(`https://jsonplaceholder.typicode.com/users/${id}`, UserSchema, { signal }) // Promise<User>
}

function getUsers() {
  return fetchJson('https://jsonplaceholder.typicode.com/users', z.array(UserSchema)) // Promise<User[]>
}

export function FetchJsonDemo() {
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState<string | null>(null)

  async function run(load: () => Promise<User[]>) {
    setError(null)
    try {
      setUsers(await load())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      <div>
        <button type="button" onClick={() => run(async () => [await getUser(1)])}>
          getUser(1)
        </button>
        <button type="button" onClick={() => run(getUsers)}>
          getUsers()
        </button>
        <button type="button" onClick={() => run(async () => [await getUser(999)])}>
          getUser(999)
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.name} · {user.email}
          </li>
        ))}
      </ul>
    </div>
  )
}
