import { useState } from 'react'

const cases = [
  { label: '200 OK', url: 'https://jsonplaceholder.typicode.com/todos/1' },
  { label: '404 Not Found', url: 'https://jsonplaceholder.typicode.com/todos/99999' },
  { label: 'Errore di rete', url: 'https://server-che-non-esiste.invalid/todos' },
  { label: 'Risposta non JSON', url: '/' }, // the HTML page of this app
]

export function FetchErrors() {
  const [log, setLog] = useState<string[]>([])

  async function run(url: string) {
    setLog([`fetch('${url}')…`])
    // A local array, filled step by step and put in the state only at the end
    // (an array already passed to setState must never be modified)
    const lines = [`fetch('${url}')`]

    try {
      const response = await fetch(url)
      // We get here even with 404 or 500: for fetch an error status is still a valid answer
      lines.push(`✓ fetch risolta: status ${response.status}, ok = ${response.ok}`)

      if (!response.ok) {
        // So we must turn it into an error ourselves
        throw new Error(`Errore HTTP ${response.status}`)
      }

      const data = await response.json() // throws SyntaxError if the body is not JSON
      lines.push(`✓ json() riuscito: ${JSON.stringify(data)}`)
    } catch (error) {
      // fetch throws only when there is NO answer: network down, DNS, CORS, aborted request
      lines.push(`✗ catch → ${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}`)
    }

    setLog(lines)
  }

  return (
    <div>
      <div>
        {cases.map((c) => (
          <button key={c.label} type="button" onClick={() => run(c.url)}>
            {c.label}
          </button>
        ))}
      </div>
      {log.length > 0 && <pre>{log.join('\n')}</pre>}
    </div>
  )
}
