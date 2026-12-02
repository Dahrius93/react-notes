import { useEffect, useState } from 'react'

type User = {
  id: number
  name: string
  email: string
  company: { name: string }
}

export function UserCard() {
  const [userId, setUserId] = useState(1)
  const [reloadCount, setReloadCount] = useState(0) // changing it re-runs the effect: "reload"

  // 1. Three states: data, loading, error
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Loading starts in the event that causes it
  function selectUser(id: number) {
    setUserId(id)
    setIsLoading(true)
    setError(null)
  }

  function reload() {
    setReloadCount((count) => count + 1)
    setIsLoading(true)
    setError(null)
  }

  // 2. The request, in an effect that depends on what it loads
  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`Errore HTTP ${response.status}`) // fetch doesn't throw on 404
        const data: User = await response.json()
        setUser(data)
        setIsLoading(false)
      } catch (err) {
        if (controller.signal.aborted) return // cancelled by the cleanup: not an error
        setUser(null)
        setError(err instanceof Error ? err.message : 'Errore sconosciuto')
        setIsLoading(false)
      }
    }

    load()
    // 3. Cleanup: a new id (or unmount) cancels the old request
    return () => controller.abort()
  }, [userId, reloadCount])

  return (
    <div>
      <div>
        {[1, 2, 3, 999].map((id) => (
          <button key={id} type="button" className={id === userId ? undefined : 'secondary'} onClick={() => selectUser(id)}>
            #{id}
          </button>
        ))}
        <button type="button" className="secondary" onClick={reload}>
          ↻ Ricarica
        </button>
      </div>

      {isLoading && <p>Caricamento…</p>}
      {error && <p role="alert">Errore: {error}</p>}
      {user && !isLoading && (
        <p>
          <strong>{user.name}</strong> · {user.email} · {user.company.name}
        </p>
      )}
    </div>
  )
}
