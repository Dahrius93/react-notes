import { useState } from 'react'

// 1. Describe the JSON you receive. Only the fields you use: extra fields are simply ignored.
//    Tip: copy a real response from the Network tab of the browser and write the type from it
type User = {
  id: number
  name: string
  email: string
  address: {
    city: string
    geo: { lat: string; lng: string } // strings, not numbers: write what the API REALLY sends
  }
  company: { name: string }
}

export function TypedAnnotation() {
  // 2. The state gets the type. null = not loaded yet
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/users/1')
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)

      // 3. json() returns any: you can assign it to a variable with your type
      const data: User = await response.json()
      setUser(data) // from here on: autocomplete and checks on every field
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      <button type="button" onClick={load}>
        Carica utente
      </button>
      {error && <p role="alert">{error}</p>}
      {/* user is User | null: check it before reading the fields */}
      {user && (
        <p>
          <strong>{user.name}</strong> · {user.address.city} · {user.company.name}
        </p>
      )}
    </div>
  )
}
