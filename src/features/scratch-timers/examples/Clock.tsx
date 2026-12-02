import { useEffect, useState } from 'react'

export function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    // Setup: runs after the first render and starts the interval
    const intervalId = setInterval(() => {
      setNow(new Date()) // new state → new render → the time on screen changes
    }, 1000)

    // Cleanup: React calls it when the component disappears
    return () => clearInterval(intervalId)
  }, []) // [] = run the setup once: from then on the interval keeps the clock going

  return (
    <div>
      <p className="display">{now.toLocaleTimeString('it-IT')}</p>
      <small>{now.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</small>
    </div>
  )
}
