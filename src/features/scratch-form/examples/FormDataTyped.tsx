import { useState, type SubmitEvent } from 'react'

// The typed data we want at the end
type Signup = {
  name: string
  email: string
  age: number
  newsletter: boolean
  topics: string[]
}

// One optional message per field
type Errors = Partial<Record<keyof Signup, string>>

// Either the data or the errors: TypeScript forces you to check `ok` first
type ReadResult = { ok: true; data: Signup } | { ok: false; errors: Errors }

/** FormData (only strings) → typed and validated data. A plain function: no React here. */
function readSignup(formData: FormData): ReadResult {
  // 1. Read. get() returns string | File | null: String(... ?? '') always gives a string
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const ageText = String(formData.get('age') ?? '').trim()
  const newsletter = formData.has('newsletter') // unchecked = missing
  const topics = formData.getAll('topics').map(String)

  // 2. Validate (and convert)
  const errors: Errors = {}
  if (name === '') errors.name = 'Il nome è obbligatorio'
  if (!email.includes('@')) errors.email = 'Email non valida'

  const age = Number(ageText)
  // Check the empty text FIRST: Number('') is 0, not an error
  if (ageText === '') errors.age = "L'età è obbligatoria"
  else if (!Number.isInteger(age) || age < 18) errors.age = 'Devi avere almeno 18 anni'

  if (topics.length === 0) errors.topics = 'Scegli almeno un argomento'

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return { ok: true, data: { name, email, age, newsletter, topics } }
}

export function FormDataTyped() {
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<Signup | null>(null)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const result = readSignup(new FormData(form))

    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    // Here TypeScript knows that result.data is a Signup
    setErrors({})
    setSent(result.data)
    form.reset() // uncontrolled form: the DOM resets itself to the default values
  }

  return (
    <div>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Nome
          <input name="name" aria-invalid={errors.name !== undefined} />
          {errors.name && <span className="error">{errors.name}</span>}
        </label>
        <label>
          Email
          <input name="email" type="email" aria-invalid={errors.email !== undefined} />
          {errors.email && <span className="error">{errors.email}</span>}
        </label>
        <label>
          Età
          <input name="age" type="number" aria-invalid={errors.age !== undefined} />
          {errors.age && <span className="error">{errors.age}</span>}
        </label>
        <fieldset>
          <legend>Argomenti</legend>
          <label>
            <input name="topics" type="checkbox" value="react" />
            React
          </label>
          <label>
            <input name="topics" type="checkbox" value="ts" />
            TypeScript
          </label>
          {errors.topics && <span className="error">{errors.topics}</span>}
        </fieldset>
        <label>
          <input name="newsletter" type="checkbox" />
          Newsletter
        </label>
        <button type="submit">Registrati</button>
      </form>

      {sent && <pre>{JSON.stringify(sent, null, 2)}</pre>}
    </div>
  )
}
