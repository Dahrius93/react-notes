import { useEffect, useState } from 'react'

function BrokenCounter() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const intervalId = setInterval(() => {
      // ✗ This function was created during the FIRST render, when count was 0.
      // The effect never runs again ([] below), so it keeps seeing 0: 0 + 1, 0 + 1, 0 + 1...
      setCount(count + 1)
    }, 1000)
    return () => clearInterval(intervalId)
    // The linter catches this bug: "missing dependency: count". Silenced here on purpose
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <p className="display">{count}</p>
}

function CounterWithDependency() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    // Works: with count in the dependencies the effect runs again at every change,
    // so a fresh function sees the fresh value. But the interval is destroyed and
    // recreated every second
    const intervalId = setInterval(() => {
      setCount(count + 1)
    }, 1000)
    return () => clearInterval(intervalId)
  }, [count])

  return <p className="display">{count}</p>
}

function CounterWithUpdater() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const intervalId = setInterval(() => {
      // ✓ "Take the current value, whatever it is, and add 1":
      // React passes the up-to-date value, the function does not need to remember it
      setCount((current) => current + 1)
    }, 1000)
    return () => clearInterval(intervalId)
  }, [])

  return <p className="display">{count}</p>
}

export function StaleClosure() {
  return (
    <div className="columns">
      <section>
        <h3>✗ setCount(count + 1), dipendenze []</h3>
        <BrokenCounter />
      </section>
      <section>
        <h3>~ setCount(count + 1), dipendenze [count]</h3>
        <CounterWithDependency />
      </section>
      <section>
        <h3>✓ setCount(c =&gt; c + 1), dipendenze []</h3>
        <CounterWithUpdater />
      </section>
    </div>
  )
}
