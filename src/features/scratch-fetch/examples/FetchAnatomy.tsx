import { useState } from 'react'

type Result = {
  status: number
  statusText: string
  ok: boolean
  contentType: string | null
  data: unknown
}

export function FetchAnatomy() {
  const [result, setResult] = useState<Result | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // The fetch starts from a click: an event handler, no useEffect needed
  async function handleClick() {
    setIsLoading(true)
    try {
      // 1st await: fetch resolves as soon as status and headers arrive. The body is still on its way
      const response = await fetch('https://jsonplaceholder.typicode.com/todos/1')

      // 2nd await: read the body and parse it as JSON. The body can be read only ONCE
      const data = await response.json() // type: any (see the page "Tipizzare le risposte")

      setResult({
        status: response.status, // 200
        statusText: response.statusText, // "OK" (often empty with HTTP/2)
        ok: response.ok, // true when status is 200-299
        contentType: response.headers.get('content-type'),
        data,
      })
    } finally {
      // Errors are handled in the next example: here we only make sure the button comes back
      setIsLoading(false)
    }
  }

  return (
    <div>
      <button type="button" onClick={handleClick} disabled={isLoading}>
        {isLoading ? 'Caricamento…' : 'Scarica /todos/1'}
      </button>
      {result && <pre>{JSON.stringify(result, null, 2)}</pre>}
    </div>
  )
}
