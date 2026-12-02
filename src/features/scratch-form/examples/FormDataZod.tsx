import { useState, type SubmitEvent } from 'react'
import { z } from 'zod'

// The schema describes the data AND checks it. Messages go in the second argument
const SignupSchema = z.object({
  name: z.string().trim().min(1, 'Il nome è obbligatorio'),
  email: z.email('Email non valida'),
  // From the form comes a string: check it is not empty, convert it, then check the number
  age: z
    .string()
    .trim()
    .min(1, "L'età è obbligatoria")
    .transform(Number) // '36' → 36
    .pipe(z.number('Inserisci un numero').int('Solo numeri interi').min(18, 'Devi avere almeno 18 anni')),
  newsletter: z.boolean(),
  topics: z.array(z.string()).min(1, 'Scegli almeno un argomento'),
})

// The type comes from the schema: no need to write it twice
// { name: string; email: string; age: number; newsletter: boolean; topics: string[] }
type Signup = z.infer<typeof SignupSchema>

// Zod gives an array of messages per field
type Errors = Partial<Record<keyof Signup, string[]>>

export function FormDataZod() {
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<Signup | null>(null)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    // 1. Raw object: fromEntries for the simple fields, then fix the special ones by hand
    const raw = {
      ...Object.fromEntries(formData), // name, email, age: strings
      newsletter: formData.has('newsletter'), // missing when unchecked
      topics: formData.getAll('topics'), // fromEntries would keep only the last one
    }

    // 2. safeParse never throws: it returns { success: true, data } or { success: false, error }
    const result = SignupSchema.safeParse(raw)
    if (!result.success) {
      // flattenError → { fieldErrors: { age: ['Devi avere almeno 18 anni'], ... } }
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }

    // 3. result.data is a Signup: age is already a number
    setErrors({})
    setSent(result.data)
    form.reset()
  }

  return (
    <div>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Nome
          <input name="name" aria-invalid={errors.name !== undefined} />
          {errors.name && <span className="error">{errors.name[0]}</span>}
        </label>
        <label>
          Email
          <input name="email" type="email" aria-invalid={errors.email !== undefined} />
          {errors.email && <span className="error">{errors.email[0]}</span>}
        </label>
        <label>
          Età
          <input name="age" type="number" aria-invalid={errors.age !== undefined} />
          {errors.age && <span className="error">{errors.age[0]}</span>}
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
          {errors.topics && <span className="error">{errors.topics[0]}</span>}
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
