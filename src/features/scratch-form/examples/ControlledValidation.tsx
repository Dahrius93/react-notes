import { useState, type SubmitEvent } from 'react'

type Errors = { email?: string; password?: string }

// A plain function: values in, errors out. Easy to read and to test
function validate(email: string, password: string): Errors {
  const errors: Errors = {}
  if (email.trim() === '') errors.email = "L'email è obbligatoria"
  else if (!email.includes('@')) errors.email = 'Manca la @'
  if (password.length < 8) errors.password = 'Almeno 8 caratteri'
  return errors
}

export function ControlledValidation() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitted, setSubmitted] = useState(false) // has the user tried to submit?
  const [result, setResult] = useState('')

  // Errors are NOT state: they are computed from the values at every render
  const errors = validate(email, password)
  const isValid = Object.keys(errors).length === 0

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true) // from now on the errors are shown, and update while typing
    if (!isValid) return
    setResult(`Accesso con ${email}`)
  }

  return (
    // noValidate: turn off the browser bubbles, we show our own messages
    <form onSubmit={handleSubmit} noValidate>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={submitted && errors.email !== undefined}
        />
        {submitted && errors.email && <span className="error">{errors.email}</span>}
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={submitted && errors.password !== undefined}
        />
        {submitted && errors.password && <span className="error">{errors.password}</span>}
      </label>

      <button type="submit">Accedi</button>
      {result && <p className="success">{result}</p>}
    </form>
  )
}
