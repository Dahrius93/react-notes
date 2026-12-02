import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

type TickerProps = {
  id: number
  withCleanup: boolean
  setLog: Dispatch<SetStateAction<string[]>> // the setter of the parent's state
}

function Ticker({ id, withCleanup, setLog }: TickerProps) {
  useEffect(() => {
    const intervalId = setInterval(() => {
      setLog((lines) => [...lines.slice(-5), `Ticker #${id}: tick`]) // keep the last 6 lines
    }, 1000)

    if (!withCleanup) return // ✗ nobody will ever stop this interval

    return () => clearInterval(intervalId) // ✓ stopped when this Ticker disappears
  }, [id, withCleanup, setLog])

  return <p>Sono il Ticker #{id}</p>
}

export function IntervalLeak() {
  const [withCleanup, setWithCleanup] = useState(true)
  const [tickerId, setTickerId] = useState(1)
  const [log, setLog] = useState<string[]>([])

  return (
    <div>
      <label>
        <input type="checkbox" checked={withCleanup} onChange={(e) => setWithCleanup(e.target.checked)} />
        Con cleanup (<code>return () =&gt; clearInterval(id)</code>)
      </label>
      <button type="button" onClick={() => setTickerId((n) => n + 1)}>
        Sostituisci il Ticker #{tickerId} con il #{tickerId + 1}
      </button>
      {/* A new key = React throws the old component away and mounts a new one */}
      <Ticker key={tickerId} id={tickerId} withCleanup={withCleanup} setLog={setLog} />
      <pre>{log.length > 0 ? log.join('\n') : 'In attesa del primo tick…'}</pre>
    </div>
  )
}
