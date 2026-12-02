import { useEffect, useState, type SubmitEvent } from 'react'
import { z } from 'zod'

const API_URL = 'https://jsonplaceholder.typicode.com/posts'

const PostSchema = z.object({ id: z.number(), title: z.string(), body: z.string(), userId: z.number() })
type Post = z.infer<typeof PostSchema>

// The form edits only these two fields
const PostChangesSchema = z.object({
  title: z.string().trim().min(3, 'Almeno 3 caratteri'),
  body: z.string().trim().min(1, 'Il testo non può essere vuoto'),
})
type PostChanges = z.infer<typeof PostChangesSchema>

export function EditPostForm() {
  // Loading the post to edit
  const [post, setPost] = useState<Post | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  // Saving
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof PostChanges, string[]>>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  // 1. GET: load the current data when the component appears
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(`${API_URL}/1`, { signal: controller.signal })
        if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
        setPost(PostSchema.parse(await response.json()))
      } catch (err) {
        if (controller.signal.aborted) return
        setLoadError(err instanceof Error ? err.message : 'Errore sconosciuto')
      }
    }
    load()
    return () => controller.abort()
  }, [])

  // 3. PATCH: send only the changed fields
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!post || isSaving) return
    const result = PostChangesSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setFieldErrors(z.flattenError(result.error).fieldErrors)
      return
    }
    setFieldErrors({})
    setIsSaving(true)
    setSaveMessage(null)
    try {
      const response = await fetch(`${API_URL}/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      })
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      const updated = PostSchema.parse(await response.json())
      setPost(updated) // the server's answer is the new truth
      setSaveMessage('Salvato ✓')
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Salvataggio non riuscito')
    } finally {
      setIsSaving(false)
    }
  }

  if (loadError) return <p role="alert">Impossibile caricare il post: {loadError}</p>
  if (!post) return <p>Caricamento…</p>

  // 2. The form is rendered only AFTER the data arrived: defaultValue is read only on the first render.
  //    key={post.id}: a different post → a new form with its new default values
  return (
    <form key={post.id} onSubmit={handleSubmit} noValidate>
      <label>
        Titolo
        <input name="title" defaultValue={post.title} aria-invalid={fieldErrors.title !== undefined} />
        {fieldErrors.title && <span className="error">{fieldErrors.title[0]}</span>}
      </label>
      <label>
        Testo
        <textarea name="body" rows={4} defaultValue={post.body} aria-invalid={fieldErrors.body !== undefined} />
        {fieldErrors.body && <span className="error">{fieldErrors.body[0]}</span>}
      </label>
      <div>
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Salvataggio…' : 'Salva'}
        </button>
        {/* type="reset": back to the defaultValue, no JavaScript needed */}
        <button type="reset">Annulla modifiche</button>
      </div>
      {saveMessage && <p>{saveMessage}</p>}
    </form>
  )
}
