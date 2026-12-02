import { useState, type SubmitEvent } from 'react'

export function FromEntriesPitfalls() {
  const [quick, setQuick] = useState('')
  const [correct, setCorrect] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    // The quick way: one line, every field with a name becomes a key.
    // Type: { [k: string]: FormDataEntryValue }, so TypeScript knows nothing about the keys
    const data = Object.fromEntries(formData)
    setQuick(JSON.stringify(data, null, 2))

    // The same data read field by field, with the right types
    const fixed = {
      name: String(formData.get('name') ?? ''), // string
      age: Number(formData.get('age')), // number
      newsletter: formData.has('newsletter'), // boolean: an unchecked checkbox is simply MISSING
      topics: formData.getAll('topics').map(String), // string[]: fromEntries keeps only the LAST one
    }
    setCorrect(JSON.stringify(fixed, null, 2))
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label>
          Nome
          <input name="name" defaultValue="Ada" />
        </label>
        <label>
          Età
          <input name="age" type="number" defaultValue="36" />
        </label>
        <label>
          <input name="newsletter" type="checkbox" />
          Newsletter
        </label>
        <fieldset>
          <legend>Argomenti</legend>
          <label>
            <input name="topics" type="checkbox" value="react" defaultChecked />
            React
          </label>
          <label>
            <input name="topics" type="checkbox" value="ts" defaultChecked />
            TypeScript
          </label>
        </fieldset>
        <button type="submit">Confronta</button>
      </form>

      {quick && (
        <>
          <p>
            <small>Object.fromEntries(formData)</small>
          </p>
          <pre>{quick}</pre>
          <p>
            <small>Campo per campo, convertito</small>
          </p>
          <pre>{correct}</pre>
        </>
      )}
    </div>
  )
}
