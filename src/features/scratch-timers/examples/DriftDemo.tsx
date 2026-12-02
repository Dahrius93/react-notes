import { useEffect, useState } from 'react'

export function DriftDemo() {
  const [isRunning, setIsRunning] = useState(false)
  const [ticks, setTicks] = useState(0)
  const [startedAt, setStartedAt] = useState(0)
  const [now, setNow] = useState(0)

  useEffect(() => {
    if (!isRunning) return
    const intervalId = setInterval(() => {
      setTicks((t) => t + 1) // method A: count the ticks, each one "should" be 100 ms
      setNow(Date.now()) // method B: read the real clock
    }, 100)
    return () => clearInterval(intervalId)
  }, [isRunning])

  function start() {
    const timestamp = Date.now()
    setStartedAt(timestamp)
    setNow(timestamp)
    setTicks(0)
    setIsRunning(true)
  }

  function blockForOneSecond() {
    // Keeps JavaScript busy for 1 second: no timer callback can run in the meantime,
    // and the ticks that should have happened are simply lost
    const end = Date.now() + 1000
    while (Date.now() < end) {
      // busy waiting, on purpose
    }
  }

  const byTicks = ticks * 100
  const byClock = now - startedAt

  return (
    <div>
      <table>
        <tbody>
          <tr>
            <th>Contando i tick (tick × 100 ms)</th>
            <td>{(byTicks / 1000).toFixed(1)} s</td>
          </tr>
          <tr>
            <th>Con Date.now() − inizio</th>
            <td>{(byClock / 1000).toFixed(1)} s</td>
          </tr>
          <tr>
            <th>Tempo perso contando i tick</th>
            <td>{((byClock - byTicks) / 1000).toFixed(1)} s</td>
          </tr>
        </tbody>
      </table>
      <div>
        {isRunning ? (
          <button type="button" onClick={() => setIsRunning(false)}>
            Ferma
          </button>
        ) : (
          <button type="button" onClick={start}>
            Avvia
          </button>
        )}
        <button type="button" className="secondary" onClick={blockForOneSecond} disabled={!isRunning}>
          Blocca la pagina per 1 secondo
        </button>
      </div>
    </div>
  )
}
