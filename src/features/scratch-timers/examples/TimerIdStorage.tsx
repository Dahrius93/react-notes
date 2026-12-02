import { useEffect, useRef, useState } from 'react'

function WithVariable() {
  const [seconds, setSeconds] = useState(0)
  // ✗ A normal variable lives only for ONE render: the component function runs again
  // at every render and this line creates a brand new, empty variable
  let intervalId: number | undefined

  function start() {
    // The linter catches this bug too ("cannot reassign variable after render"): silenced on purpose
    // oxlint-disable-next-line react/immutability
    intervalId = window.setInterval(() => setSeconds((s) => s + 1), 1000)
  }

  function stop() {
    // After the first tick the component has rendered again: this is the variable of the
    // new render, still undefined. The interval cannot be found anymore
    window.clearInterval(intervalId)
  }

  return (
    <div>
      <p className="display">{seconds}s</p>
      <button type="button" onClick={start}>
        Avvia
      </button>
      <button type="button" className="secondary" onClick={stop}>
        Ferma
      </button>
    </div>
  )
}

function WithRef() {
  const [seconds, setSeconds] = useState(0)
  // ✓ A ref is a box ({ current: ... }) that React keeps between renders.
  // Writing into it does not cause a render: perfect for data the screen does not show
  const intervalIdRef = useRef<number | null>(null)

  function start() {
    if (intervalIdRef.current !== null) return // already running: do not start a second one
    intervalIdRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
  }

  function stop() {
    if (intervalIdRef.current === null) return
    window.clearInterval(intervalIdRef.current)
    intervalIdRef.current = null
  }

  // Stop the interval if the component disappears while it is running
  useEffect(() => {
    return () => {
      if (intervalIdRef.current !== null) window.clearInterval(intervalIdRef.current)
    }
  }, [])

  return (
    <div>
      <p className="display">{seconds}s</p>
      <button type="button" onClick={start}>
        Avvia
      </button>
      <button type="button" className="secondary" onClick={stop}>
        Ferma
      </button>
    </div>
  )
}

export function TimerIdStorage() {
  return (
    <div className="columns">
      <section>
        <h3>✗ let intervalId</h3>
        <WithVariable />
        <small>Avvia, aspetta un paio di secondi, poi Ferma: non si ferma. Premi Avvia due volte: va al doppio della velocità.</small>
      </section>
      <section>
        <h3>✓ useRef</h3>
        <WithRef />
      </section>
    </div>
  )
}
