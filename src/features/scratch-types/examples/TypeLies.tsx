import { useState } from 'react'

type User = {
  id: number
  name: string
  email: string
  address: { city: string }
}

const sources = [
  { label: 'API come previsto', url: 'https://jsonplaceholder.typicode.com/users/1' },
  // A static file of this project: same user, but the backend "changed" (id string, mail, no address)
  { label: 'API cambiata', url: '/api/user-wrong.json' },
]

export function TypeLies() {
  const [lines, setLines] = useState<string[]>([])

  async function load(url: string) {
    const response = await fetch(url)
    const user: User = await response.json() // TypeScript: OK. At runtime: nobody checked anything

    const result = [
      `typeof user.id      → ${typeof user.id}`, // the type says number...
      `user.email          → ${user.email}`, // the type says string...
    ]
    try {
      result.push(`user.address.city   → ${user.address.city}`)
    } catch (err) {
      // ...and this line compiles fine, but crashes
      result.push(`user.address.city   → 💥 ${err instanceof Error ? err.message : err}`)
    }
    setLines(result)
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
      {lines.length > 0 && <pre>{lines.join('\n')}</pre>}
    </div>
  )
}
