import { useState } from 'react'

const PEOPLE = [
  { id: 1, name: 'Anna' },
  { id: 2, name: 'Luca' },
  { id: 3, name: 'Marta' },
]

// The prop is used ONLY as the initial value: useState reads it at the first render
// and ignores it afterwards. When the parent passes a different name, nothing changes
function NameEditor({ initialName }: { initialName: string }) {
  const [name, setName] = useState(initialName)
  return (
    <label>
      Nome da modificare
      <input value={name} onChange={(e) => setName(e.target.value)} />
    </label>
  )
}

export function PropToState() {
  const [selectedId, setSelectedId] = useState(1)
  const person = PEOPLE.find((p) => p.id === selectedId) ?? PEOPLE[0]

  return (
    <div>
      <div>
        {PEOPLE.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.id === selectedId} onClick={() => setSelectedId(p.id)}>
            {p.name}
          </button>
        ))}
      </div>
      <div className="columns">
        <section>
          <h3>✗ Senza key</h3>
          <NameEditor initialName={person.name} />
          <small>Cambi persona e il campo resta com'era.</small>
        </section>
        <section>
          <h3>✓ Con key={'{person.id}'}</h3>
          {/* A different key = a new component, with its state created from scratch */}
          <NameEditor key={person.id} initialName={person.name} />
          <small>Cambi persona e il campo riparte dal nuovo nome.</small>
        </section>
      </div>
    </div>
  )
}
