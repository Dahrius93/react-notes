import { useEffect, useState } from 'react'

// 83456 ms → "01:23.45"
function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60_000)
  const seconds = Math.floor((ms % 60_000) / 1000)
  const hundredths = Math.floor((ms % 1000) / 10)
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`
}

export function Stopwatch() {
  // Time collected by the previous runs, before the last pause
  const [elapsedBefore, setElapsedBefore] = useState(0)
  // When the current run started (a Date.now() timestamp). null = not running
  const [startedAt, setStartedAt] = useState<number | null>(null)
  // "Now", refreshed by the interval: updating it is what makes the numbers move
  const [now, setNow] = useState(0)
  // Total time at each lap
  const [laps, setLaps] = useState<number[]>([])

  // Derived values, NOT state: computed again at every render from the state above
  const isRunning = startedAt !== null
  const elapsed = elapsedBefore + (startedAt !== null ? now - startedAt : 0)

  useEffect(() => {
    if (startedAt === null) return // not running: no interval
    const intervalId = setInterval(() => setNow(Date.now()), 10)
    // Runs on pause and on reset (startedAt changes) and when the component disappears
    return () => clearInterval(intervalId)
  }, [startedAt])

  function start() {
    const timestamp = Date.now()
    setStartedAt(timestamp)
    setNow(timestamp) // otherwise the first render would use an old "now"
  }

  function pause() {
    if (startedAt === null) return
    setElapsedBefore(elapsedBefore + (Date.now() - startedAt)) // bank the time of this run
    setStartedAt(null)
  }

  function reset() {
    setStartedAt(null)
    setElapsedBefore(0)
    setLaps([])
  }

  function lap() {
    setLaps([...laps, elapsed])
  }

  return (
    <div>
      <p className="display">{formatTime(elapsed)}</p>

      <div>
        {isRunning ? (
          <button type="button" onClick={pause}>
            Pausa
          </button>
        ) : (
          <button type="button" onClick={start}>
            {elapsed > 0 ? 'Riprendi' : 'Avvia'}
          </button>
        )}
        {isRunning ? (
          <button type="button" className="secondary" onClick={lap}>
            Giro
          </button>
        ) : (
          <button type="button" className="secondary" onClick={reset} disabled={elapsed === 0}>
            Azzera
          </button>
        )}
      </div>

      {laps.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Giro</th>
              <th>Tempo del giro</th>
              <th>Totale</th>
            </tr>
          </thead>
          <tbody>
            {laps
              .map((total, i) => ({ n: i + 1, total, split: total - (laps[i - 1] ?? 0) }))
              .toReversed() // newest lap first
              .map((row) => (
                <tr key={row.n}>
                  <td>{row.n}</td>
                  <td>{formatTime(row.split)}</td>
                  <td>{formatTime(row.total)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
