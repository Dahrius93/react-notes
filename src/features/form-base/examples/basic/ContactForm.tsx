import { useState, type SubmitEvent } from 'react'

export function ContactForm() {
  // 1. One state per field
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sentBy, setSentBy] = useState<string | null>(null)

  // Derived: no extra state needed
  const canSubmit = name.trim() !== '' && email.trim() !== ''

  // 3. Handle the submit
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // otherwise the browser reloads the page
    if (!canSubmit) return
    setSentBy(name)
    setName('')
    setEmail('')
    setMessage('')
  }

  if (sentBy) {
    return (
      <div>
        <p>
          Grazie <strong>{sentBy}</strong>, messaggio inviato!
        </p>
        <button type="button" onClick={() => setSentBy(null)}>
          Scrivi un altro messaggio
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* 2. value + onChange: the input always shows the state, every keystroke updates it */}
      <label>
        Nome *
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Email *
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Messaggio
        <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <button type="submit" disabled={!canSubmit}>
        Invia
      </button>
    </form>
  )
}
