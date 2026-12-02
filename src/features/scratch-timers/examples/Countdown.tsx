import { useEffect, useState } from 'react'

// 65000 ms → "1:05". Rounded UP: with 0.3 s left it still shows 0:01, not 0:00
function formatMinutesSeconds(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function Countdown() {
  // What the user typed
  const [minutes, setMinutes] = useState(0)
  const [seconds, setSeconds] = useState(10)
  // When the countdown reaches zero (timestamp). null = not running
  const [endsAt, setEndsAt] = useState<number | null>(null)
  // Time left at the moment of the pause. null = not paused
  const [pausedRemaining, setPausedRemaining] = useState<number | null>(null)
  const [now, setNow] = useState(0)

  const duration = (minutes * 60 + seconds) * 1000

  // Everything else is derived from the state
  const remaining = endsAt !== null ? Math.max(0, endsAt - now) : (pausedRemaining ?? duration)
  const isFinished = endsAt !== null && remaining === 0
  const isRunning = endsAt !== null && !isFinished
  const isIdle = endsAt === null && pausedRemaining === null

  useEffect(() => {
    if (endsAt === null) return
    const intervalId = setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= endsAt) clearInterval(intervalId) // reached zero: stop ticking
    }, 200)
    return () => clearInterval(intervalId)
  }, [endsAt])

  function start() {
    const timestamp = Date.now()
    setNow(timestamp)
    setEndsAt(timestamp + (pausedRemaining ?? duration)) // resume from the pause, or start from the full duration
    setPausedRemaining(null)
  }

  function pause() {
    setPausedRemaining(remaining)
    setEndsAt(null)
  }

  function reset() {
    setEndsAt(null)
    setPausedRemaining(null)
  }

  return (
    <div>
      <div className="columns">
        <label>
          Minuti
          <input type="number" min={0} max={59} value={minutes} disabled={!isIdle} onChange={(e) => setMinutes(Number(e.target.value))} />
        </label>
        <label>
          Secondi
          <input type="number" min={0} max={59} value={seconds} disabled={!isIdle} onChange={(e) => setSeconds(Number(e.target.value))} />
        </label>
      </div>

      <p className="display">{formatMinutesSeconds(remaining)}</p>

      <div>
        {isRunning ? (
          <button type="button" onClick={pause}>
            Pausa
          </button>
        ) : (
          <button type="button" onClick={start} disabled={remaining === 0}>
            {pausedRemaining !== null ? 'Riprendi' : 'Avvia'}
          </button>
        )}
        <button type="button" className="secondary" onClick={reset} disabled={isIdle}>
          Azzera
        </button>
      </div>

      {isFinished && (
        <p className="success" role="status">
          ⏰ Tempo scaduto!
        </p>
      )}
    </div>
  )
}
