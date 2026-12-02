import { useState } from 'react'

export function FormAction() {
  const [subscribed, setSubscribed] = useState<string[]>([])

  // React 19: a function passed to `action` receives the FormData directly.
  // No event, no preventDefault, and it can be async
  async function subscribe(formData: FormData) {
    const email = String(formData.get('email') ?? '').trim()
    if (email === '') return
    await new Promise((resolve) => setTimeout(resolve, 500)) // pretend to call a server
    setSubscribed((prev) => [...prev, email])
    // When the action ends, React resets the uncontrolled fields of the form by itself
  }

  return (
    <div>
      <form action={subscribe}>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <button type="submit">Iscriviti</button>
      </form>
      {subscribed.length > 0 && (
        <ul>
          {subscribed.map((email, i) => (
            <li key={i}>{email}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
