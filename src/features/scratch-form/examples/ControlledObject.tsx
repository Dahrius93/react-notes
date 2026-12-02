import { useState, type ChangeEvent, type SubmitEvent } from 'react'

// What the form holds: every field as the input gives it (strings and booleans)
type FormValues = {
  name: string
  email: string
  age: string
  role: string
  newsletter: boolean
}

// What we send: real types, after the conversion
type Signup = {
  name: string
  email: string
  age: number | null
  role: string
  newsletter: boolean
}

const initialValues: FormValues = { name: '', email: '', age: '', role: 'dev', newsletter: false }

export function ControlledObject() {
  // One state for the whole form
  const [values, setValues] = useState<FormValues>(initialValues)
  const [sent, setSent] = useState<Signup | null>(null)

  // One handler for every field: the `name` attribute says which key to update
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const field = event.target // the <input> or <select> that changed
    // Checkboxes have `checked`, not `value`. instanceof narrows the type: no cast needed
    const newValue = field instanceof HTMLInputElement && field.type === 'checkbox' ? field.checked : field.value

    // [field.name]: computed key → { ...prev, email: 'a@b.it' }. Always copy prev, never mutate it
    setValues((prev) => ({ ...prev, [field.name]: newValue }))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    // The values are already in the state: convert them and use them
    const signup: Signup = {
      name: values.name.trim(),
      email: values.email.trim(),
      age: values.age === '' ? null : Number(values.age), // '' → null, NOT 0
      role: values.role,
      newsletter: values.newsletter,
    }
    setSent(signup)
    setValues(initialValues) // reset = put the initial values back
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        {/* name MUST match a key of FormValues */}
        <label>
          Nome
          <input name="name" value={values.name} onChange={handleChange} />
        </label>
        <label>
          Email
          <input name="email" type="email" value={values.email} onChange={handleChange} />
        </label>
        <label>
          Età
          <input name="age" type="number" value={values.age} onChange={handleChange} />
        </label>
        <label>
          Ruolo
          <select name="role" value={values.role} onChange={handleChange}>
            <option value="dev">Developer</option>
            <option value="design">Designer</option>
          </select>
        </label>
        <label>
          <input name="newsletter" type="checkbox" checked={values.newsletter} onChange={handleChange} />
          Newsletter
        </label>
        <button type="submit">Invia</button>
      </form>

      <p>
        <small>Stato del form (stringhe):</small>
      </p>
      <pre>{JSON.stringify(values, null, 2)}</pre>
      {sent && (
        <>
          <p>
            <small>Dati inviati (convertiti):</small>
          </p>
          <pre>{JSON.stringify(sent, null, 2)}</pre>
        </>
      )}
    </div>
  )
}
