import { useEffect, useState } from 'react'

const WORDS = ['react', 'reducer', 'ref', 'render', 'router', 'state', 'effect', 'event', 'suspense', 'transition']

export function DebouncedSearch() {
  const [query, setQuery] = useState('') // changes at every key press
  const [debouncedQuery, setDebouncedQuery] = useState('') // changes only after a 500 ms pause
  const [keystrokes, setKeystrokes] = useState(0)
  const [searches, setSearches] = useState<string[]>([])

  useEffect(() => {
    // At every key press: start a 500 ms timer...
    const timeoutId = setTimeout(() => {
      setDebouncedQuery(query)
      if (query !== '') setSearches((list) => [...list, query])
    }, 500)
    // ...and if another key arrives before it fires, the cleanup cancels it.
    // Only the timer of the LAST key press survives
    return () => clearTimeout(timeoutId)
  }, [query])

  // The "search" uses the delayed value. In a real app this is where the fetch would go
  const results = debouncedQuery === '' ? [] : WORDS.filter((word) => word.includes(debouncedQuery.toLowerCase()))

  return (
    <div>
      <label>
        Cerca
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setKeystrokes((k) => k + 1)
          }}
          placeholder="Scrivi veloce, ad esempio: re"
        />
      </label>
      <p>
        Tasti premuti: <strong>{keystrokes}</strong> · ricerche eseguite: <strong>{searches.length}</strong>
        {searches.length > 0 && <small> (ultime: {searches.slice(-5).join(', ')})</small>}
      </p>
      {debouncedQuery !== '' && (
        <ul>
          {results.length === 0 ? <li>Nessun risultato per «{debouncedQuery}»</li> : results.map((word) => <li key={word}>{word}</li>)}
        </ul>
      )}
    </div>
  )
}
