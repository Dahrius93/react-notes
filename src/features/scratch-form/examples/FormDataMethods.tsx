import { useState, type SubmitEvent } from 'react'

type Row = { code: string; result: string }

// Turns any value into readable text, to show it on screen
function show(value: unknown): string {
  if (value instanceof File) return `File { name: "${value.name}", size: ${value.size} }`
  if (Array.isArray(value)) return `[${value.map(show).join(', ')}]`
  return JSON.stringify(value)
}

export function FormDataMethods() {
  const [rows, setRows] = useState<Row[]>([])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    setRows([
      // get(name): the value of the field, or null if there is no field with that name
      // Type: FormDataEntryValue | null, where FormDataEntryValue = string | File
      { code: "formData.get('name')", result: show(formData.get('name')) },
      { code: "formData.get('age')", result: show(formData.get('age')) }, // a STRING, even with type="number"
      { code: "formData.get('newsletter')", result: show(formData.get('newsletter')) }, // "on" or null
      { code: "formData.has('newsletter')", result: show(formData.has('newsletter')) }, // true / false
      { code: "formData.get('topics')", result: show(formData.get('topics')) }, // only the FIRST checked one
      { code: "formData.getAll('topics')", result: show(formData.getAll('topics')) }, // all of them, as an array
      { code: "formData.get('avatar')", result: show(formData.get('avatar')) }, // a File (empty if none chosen)
      { code: "formData.get('nickname')", result: show(formData.get('nickname')) }, // no name attribute → null
      { code: "formData.get('missing')", result: show(formData.get('missing')) }, // no such field → null
    ])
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
          {/* No name: FormData ignores this field */}
          Soprannome (senza name)
          <input defaultValue="Countess" />
        </label>
        <label>
          <input name="newsletter" type="checkbox" />
          Newsletter (prova spuntata e non)
        </label>
        <fieldset>
          <legend>Argomenti (stesso name)</legend>
          <label>
            <input name="topics" type="checkbox" value="react" defaultChecked />
            React
          </label>
          <label>
            <input name="topics" type="checkbox" value="ts" defaultChecked />
            TypeScript
          </label>
          <label>
            <input name="topics" type="checkbox" value="css" />
            CSS
          </label>
        </fieldset>
        <label>
          Avatar
          <input name="avatar" type="file" />
        </label>
        <button type="submit">Leggi i campi</button>
      </form>

      {rows.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Codice</th>
              <th>Risultato</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.code}>
                <td>
                  <code>{row.code}</code>
                </td>
                <td>
                  <code>{row.result}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
