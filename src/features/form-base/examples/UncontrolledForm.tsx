import { useState, type SubmitEvent } from 'react'

export function UncontrolledForm() {
  const [submitted, setSubmitted] = useState<Record<string, FormDataEntryValue> | null>(null)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    // The DOM holds the values: read them all at once when needed
    const formData = new FormData(event.currentTarget)
    setSubmitted(Object.fromEntries(formData))
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        {/* defaultValue (not value): only the initial value, then the DOM is in charge */}
        <label>
          Città
          <input name="city" defaultValue="Torino" />
        </label>
        <label>
          CAP
          <input name="zip" inputMode="numeric" />
        </label>
        <button type="submit">Invia</button>
      </form>
      <pre>{submitted ? JSON.stringify(submitted, null, 2) : '// premi Invia'}</pre>
    </div>
  )
}
