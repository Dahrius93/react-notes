import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { z } from 'zod'

// Same schemas and same API function as the FormData version
const NewPostSchema = z.object({
  title: z.string().trim().min(3, 'Almeno 3 caratteri'),
  body: z.string().trim().min(1, 'Scrivi il testo del post'),
  userId: z.string().min(1, 'Scegli un autore').transform(Number),
})
type NewPost = z.infer<typeof NewPostSchema>

const PostSchema = z.object({ id: z.number(), title: z.string(), body: z.string(), userId: z.number() })
type Post = z.infer<typeof PostSchema>

async function createPost(input: NewPost): Promise<Post> {
  const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error(`Il server ha risposto ${response.status}`)
  return PostSchema.parse(await response.json())
}

// What changes: the values live in the state (all strings, as the inputs give them)
type FormValues = z.input<typeof NewPostSchema> // { title: string; body: string; userId: string }
const initialValues: FormValues = { title: '', body: '', userId: '' }
const TITLE_MAX = 60

export function NewPostFormControlled() {
  const [values, setValues] = useState<FormValues>(initialValues)
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [created, setCreated] = useState<Post | null>(null)

  // Validation is DERIVED from the values: errors update while typing
  const result = NewPostSchema.safeParse(values)
  const fieldErrors = result.success ? {} : z.flattenError(result.error).fieldErrors
  const showError = (field: keyof FormValues) => (submitted ? fieldErrors[field]?.[0] : undefined)

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!result.success || isSubmitting) return

    setIsSubmitting(true)
    setServerError(null)
    try {
      setCreated(await createPost(result.data))
      setValues(initialValues) // reset = initial state
      setSubmitted(false)
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Invio non riuscito')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Titolo
          <input
            name="title"
            value={values.title}
            onChange={handleChange}
            maxLength={TITLE_MAX}
            aria-invalid={showError('title') !== undefined}
          />
          {/* Only possible with a controlled field: a live counter */}
          <small>
            {values.title.length}/{TITLE_MAX}
          </small>
          {showError('title') && <span className="error">{showError('title')}</span>}
        </label>

        <label>
          Testo
          <textarea name="body" rows={3} value={values.body} onChange={handleChange} aria-invalid={showError('body') !== undefined} />
          {showError('body') && <span className="error">{showError('body')}</span>}
        </label>

        <label>
          Autore
          <select name="userId" value={values.userId} onChange={handleChange} aria-invalid={showError('userId') !== undefined}>
            <option value="">Scegli…</option>
            <option value="1">Leanne Graham</option>
            <option value="2">Ervin Howell</option>
          </select>
          {showError('userId') && <span className="error">{showError('userId')}</span>}
        </label>

        {serverError && <p role="alert">{serverError}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Pubblicazione…' : 'Pubblica'}
        </button>
      </form>

      {/* Another thing only a controlled form can do: a live preview */}
      {values.title && (
        <p>
          <small>Anteprima:</small> <strong>{values.title}</strong>
        </p>
      )}

      {created && <p className="success">Post creato con id {created.id}</p>}
    </div>
  )
}
