import { useState } from 'react'

const FRUITS = ['Albicocca', 'Arancia', 'Banana', 'Ciliegia', 'Fragola', 'Kiwi', 'Mela', 'Pera']

// ✗ Version 1: the search box keeps the text in ITS OWN state.
// The list is a sibling: it cannot read it, so it cannot filter
function SearchBoxWithOwnState() {
  const [query, setQuery] = useState('')
  return (
    <label>
      Cerca
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
    </label>
  )
}

// ✓ Version 2: the search box has no state. Value and "it changed" come from the parent
type SearchBoxProps = {
  value: string
  onChange: (value: string) => void
}

function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <label>
      Cerca
      <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function FruitList({ query }: { query: string }) {
  const visible = FRUITS.filter((fruit) => fruit.toLowerCase().includes(query.toLowerCase()))
  return (
    <ul>
      {visible.map((fruit) => (
        <li key={fruit}>{fruit}</li>
      ))}
    </ul>
  )
}

function ResultCount({ query }: { query: string }) {
  const count = FRUITS.filter((fruit) => fruit.toLowerCase().includes(query.toLowerCase())).length
  return <small>{count} risultati</small>
}

export function LiftingState() {
  // The state lives in the closest common parent of the components that need it
  const [query, setQuery] = useState('')

  return (
    <div className="columns">
      <section>
        <h3>✗ Stato nel figlio</h3>
        <SearchBoxWithOwnState />
        <FruitList query="" />
      </section>
      <section>
        <h3>✓ Stato nel padre</h3>
        <SearchBox value={query} onChange={setQuery} />
        <ResultCount query={query} />
        <FruitList query={query} />
      </section>
    </div>
  )
}
