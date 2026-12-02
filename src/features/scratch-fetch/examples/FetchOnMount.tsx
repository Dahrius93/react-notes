import { useEffect, useState } from 'react'

// Only the fields we use (how to type a response: see "Tipizzare le risposte")
type User = {
  id: number
  name: string
  email: string
}

export function FetchOnMount() {
  // Three pieces of state: the data, the loading flag, the error
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true) // true: we start loading right away
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // The effect function itself can't be async: declare an async function and call it
    async function load() {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users/1')
        if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
        const data: User = await response.json()
        setUser(data)
      } catch (err) {
        // err is `unknown`: anything can be thrown, so check before reading .message
        setError(err instanceof Error ? err.message : 'Errore sconosciuto')
      } finally {
        setIsLoading(false) // in both cases
      }
    }

    load()
  }, []) // [] = run once, after the first render

  // One return per state: the order matters
  if (isLoading) return <p>Caricamento…</p>
  if (error) return <p role="alert">Errore: {error}</p>
  if (!user) return null

  return (
    <div>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
    </div>
  )
}
