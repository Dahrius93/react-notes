import { useEffect, useState } from 'react'

// Ready to use: 83456 ms → "01:23.4"
function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60_000)
  const seconds = Math.floor((ms % 60_000) / 1000)
  const tenths = Math.floor((ms % 1000) / 100)
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`
}

export function Cronometro() {
  // TODO 1: the state. Keep only what can't be computed:
  //   - when the current run started (null = stopped)
  //   - the time collected before the last pause
  //   - "now", refreshed by the interval

  // TODO 2: compute these two from the state (they are NOT state)
  const isRunning = false
  const elapsed = 0

  // TODO 3: an effect that, only while running, refreshes "now" every 100 ms.
  //   Don't forget the cleanup!

  function start() {
    // TODO 4
  }

  function pause() {
    // TODO 5
  }

  function reset() {
    // TODO 6
  }

  return (
    <div>
      <p className="display" role="timer">
        {formatTime(elapsed)}
      </p>
      {/* TODO 7: "Avvia" (or "Riprendi" if the time is not zero) when stopped, "Pausa" while running */}
      <button type="button" onClick={start}>
        Avvia
      </button>
      <button type="button" className="secondary" onClick={reset} disabled={elapsed === 0}>
        Azzera
      </button>
    </div>
  )
}
