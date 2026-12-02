import { useState } from 'react'

type Status = 'idle' | 'loading' | 'success' | 'error'

// More than two cases: a switch in a small component (or function).
// TypeScript checks that every value of Status is handled
function StatusMessage({ status }: { status: Status }) {
  switch (status) {
    case 'idle':
      return <p>Premi un pulsante per cambiare stato.</p>
    case 'loading':
      return <p>Caricamento…</p>
    case 'success':
      return <p className="success">Dati caricati.</p>
    case 'error':
      return <p role="alert">Qualcosa è andato storto.</p>
  }
}

// Or a lookup object: Record<Status, string> REQUIRES a value for each status
const ICONS: Record<Status, string> = {
  idle: '⏸',
  loading: '⏳',
  success: '✅',
  error: '❌',
}

const ALL_STATUSES: Status[] = ['idle', 'loading', 'success', 'error']

export function MultipleStates() {
  const [status, setStatus] = useState<Status>('idle')

  return (
    <div>
      <div>
        {ALL_STATUSES.map((s) => (
          <button key={s} type="button" aria-pressed={s === status} onClick={() => setStatus(s)}>
            {s}
          </button>
        ))}
      </div>
      <p className="display">{ICONS[status]}</p>
      <StatusMessage status={status} />
    </div>
  )
}
