import { useState } from 'react'

const MAX_LENGTH = 20

export function ControlledInput() {
  // React state is the single source of truth: the input shows exactly `username`
  const [username, setUsername] = useState('')

  return (
    <div>
      <label>
        Username
        <input
          value={username}
          // We can transform the value as the user types: lowercase, no spaces, max length
          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, '').slice(0, MAX_LENGTH))}
        />
        <small>
          {username.length}/{MAX_LENGTH} · minuscolo, senza spazi
        </small>
      </label>
      <p>
        Anteprima profilo: <strong>@{username || '…'}</strong>
      </p>
    </div>
  )
}
