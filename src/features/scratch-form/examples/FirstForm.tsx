import { useState, type SubmitEvent } from 'react'

export function FirstForm() {
  const [message, setMessage] = useState('')

  // Runs when the user clicks the submit button OR presses Enter in a field
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Without this line the browser reloads the page and puts the fields in the URL (?city=Torino)
    event.preventDefault()

    // event.currentTarget is the <form>: FormData reads every field that has a `name`
    const formData = new FormData(event.currentTarget)
    const city = formData.get('city')

    setMessage(`Hai inviato: ${city}`)
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Città
        <input name="city" defaultValue="Torino" />
      </label>
      <button type="submit">Invia</button>
      {message && <p>{message}</p>}
    </form>
  )
}
