import { useState } from 'react'

type User = { name: string; unread: number }

// 1. Early return: when there is nothing to show, the component returns null
function UserBadge({ user }: { user: User | null }) {
  if (user === null) return null
  return <p>👤 {user.name}</p>
}

export function ConditionalBasics() {
  const [user, setUser] = useState<User | null>(null)

  // 2. if / else BEFORE the return, saved in a variable: good for longer logic
  let welcome
  if (user === null) {
    welcome = <p>Non hai fatto l'accesso.</p>
  } else if (user.unread === 0) {
    welcome = <p>Bentornata, {user.name}. Nessun messaggio nuovo.</p>
  } else {
    welcome = <p>Bentornata, {user.name}.</p>
  }

  return (
    <div>
      {/* 3. Ternary: one thing OR the other, inline */}
      <button type="button" onClick={() => setUser(user === null ? { name: 'Anna', unread: 3 } : null)}>
        {user === null ? 'Entra' : 'Esci'}
      </button>
      {user !== null && (
        <button type="button" className="secondary" onClick={() => setUser({ ...user, unread: 0 })}>
          Segna come letti
        </button>
      )}

      <UserBadge user={user} />
      {welcome}

      {/* 4. &&: something OR nothing */}
      {user !== null && user.unread > 0 && <p className="highlight">Hai {user.unread} messaggi non letti.</p>}
    </div>
  )
}
