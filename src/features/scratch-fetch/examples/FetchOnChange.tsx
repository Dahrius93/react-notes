import { useEffect, useState } from 'react'

type User = {
  id: number
  name: string
  email: string
}

export function FetchOnChange() {
  const [userId, setUserId] = useState(1)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // The loading starts in the event that causes it, together with the new id
  function selectUser(id: number) {
    setUserId(id)
    setIsLoading(true)
    setError(null)
  }

  useEffect(() => {
    // One controller per request: it can cancel the fetch
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`, {
          signal: controller.signal, // link the fetch to the controller
        })
        if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
        const data: User = await response.json()
        setUser(data)
        setIsLoading(false)
      } catch (err) {
        // abort() makes fetch throw an AbortError: it's not a real error, ignore it
        if (controller.signal.aborted) return
        setUser(null)
        setError(err instanceof Error ? err.message : 'Errore sconosciuto')
        setIsLoading(false)
      }
    }

    load()

    // Cleanup: runs when userId changes (before the new effect) and when the component disappears.
    // The old request is cancelled, so a slow old answer can't overwrite the new one
    return () => controller.abort()
  }, [userId]) // run again every time userId changes

  return (
    <div>
      <div>
        {[1, 2, 3, 999].map((id) => (
          <button key={id} type="button" className={id === userId ? undefined : 'secondary'} onClick={() => selectUser(id)}>
            #{id}
          </button>
        ))}
      </div>
      {isLoading && <p>Caricamento…</p>}
      {error && <p role="alert">Errore: {error}</p>}
      {user && !isLoading && (
        <p>
          <strong>{user.name}</strong> · {user.email}
        </p>
      )}
    </div>
  )
}
