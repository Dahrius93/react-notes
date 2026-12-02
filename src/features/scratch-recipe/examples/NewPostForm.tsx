import { useState, type SubmitEvent } from 'react'
import { z } from 'zod'

// ── 1. The data ─────────────────────────────────────────────────────────────

// What the form must contain (checked before sending)
const NewPostSchema = z.object({
  title: z.string().trim().min(3, 'Almeno 3 caratteri'),
  body: z.string().trim().min(1, 'Scrivi il testo del post'),
  userId: z.string().min(1, 'Scegli un autore').transform(Number), // <select> gives a string
})
type NewPost = z.infer<typeof NewPostSchema> // { title: string; body: string; userId: number }

// What the server answers (checked after receiving)
const PostSchema = z.object({
  id: z.number(),
  title: z.string(),
  body: z.string(),
  userId: z.number(),
})
type Post = z.infer<typeof PostSchema>

type FieldErrors = Partial<Record<keyof NewPost, string[]>>

// ── 2. The API call: a plain async function, no React ───────────────────────

async function createPost(input: NewPost, url: string): Promise<Post> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error(`Il server ha risposto ${response.status}`)
  return PostSchema.parse(await response.json())
}

// ── 3. The component ────────────────────────────────────────────────────────

export function NewPostForm() {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [created, setCreated] = useState<Post | null>(null)
  const [simulateError, setSimulateError] = useState(false) // demo only

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // a. Stop the page reload
    event.preventDefault()
    // b. Save the form BEFORE any await (currentTarget becomes null afterwards)
    const form = event.currentTarget
    // c. No double submit
    if (isSubmitting) return

    // d. Read the fields and validate them
    const result = NewPostSchema.safeParse(Object.fromEntries(new FormData(form)))
    if (!result.success) {
      setFieldErrors(z.flattenError(result.error).fieldErrors)
      return // invalid: no request at all
    }
    setFieldErrors({})

    // e. Send, tracking the "submitting" state
    setIsSubmitting(true)
    setServerError(null)
    try {
      const url = simulateError
        ? 'https://jsonplaceholder.typicode.com/does-not-exist' // answers 404
        : 'https://jsonplaceholder.typicode.com/posts'
      const post = await createPost(result.data, url)
      // f. Success: show the result and empty the form
      setCreated(post)
      form.reset()
    } catch (err) {
      // g. Failure: keep what the user wrote and explain what happened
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
          <input name="title" aria-invalid={fieldErrors.title !== undefined} />
          {fieldErrors.title && <span className="error">{fieldErrors.title[0]}</span>}
        </label>

        <label>
          Testo
          <textarea name="body" rows={3} aria-invalid={fieldErrors.body !== undefined} />
          {fieldErrors.body && <span className="error">{fieldErrors.body[0]}</span>}
        </label>

        <label>
          Autore
          <select name="userId" defaultValue="" aria-invalid={fieldErrors.userId !== undefined}>
            <option value="">Scegli…</option>
            <option value="1">Leanne Graham</option>
            <option value="2">Ervin Howell</option>
          </select>
          {fieldErrors.userId && <span className="error">{fieldErrors.userId[0]}</span>}
        </label>

        {serverError && <p role="alert">{serverError}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Pubblicazione…' : 'Pubblica'}
        </button>
      </form>

      <label>
        <input type="checkbox" checked={simulateError} onChange={(e) => setSimulateError(e.target.checked)} />
        <small>Simula un errore del server (demo)</small>
      </label>

      {created && (
        <div>
          <p className="success">Post creato con id {created.id}. Risposta del server:</p>
          <pre>{JSON.stringify(created, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}
