import { useEffect, useRef, useState } from 'react'

export function TimeoutMessage() {
  const [message, setMessage] = useState('')
  // The id returned by setTimeout: it is needed to cancel the timer.
  // A ref, because it must survive re-renders and changing it must not cause one
  const timeoutIdRef = useRef<number | undefined>(undefined)

  function save() {
    setMessage('Salvato!')
    // Clicked again within 2 seconds? Cancel the old timer first,
    // otherwise it would hide the new message too early
    window.clearTimeout(timeoutIdRef.current)
    timeoutIdRef.current = window.setTimeout(() => {
      setMessage('')
    }, 2000)
  }

  // If the component disappears while a timer is pending, cancel it
  useEffect(() => {
    return () => window.clearTimeout(timeoutIdRef.current)
  }, [])

  return (
    <div>
      <button type="button" onClick={save}>
        Salva
      </button>
      {message !== '' && (
        <p className="success" role="status">
          {message}
        </p>
      )}
    </div>
  )
}
