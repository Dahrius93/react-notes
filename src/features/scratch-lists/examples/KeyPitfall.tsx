import { useState } from 'react'

type Guest = { id: number; name: string }

const INITIAL_GUESTS: Guest[] = [
  { id: 1, name: 'Anna' },
  { id: 2, name: 'Luca' },
]

// Each row has an uncontrolled input: its text lives in the DOM element,
// and React decides which DOM element belongs to which row by looking at the key
function GuestRow({ name }: { name: string }) {
  return (
    <li>
      {name}: <input placeholder={`allergie di ${name}`} />
    </li>
  )
}

export function KeyPitfall() {
  const [guests, setGuests] = useState(INITIAL_GUESTS)
  const [nextId, setNextId] = useState(3)

  function addOnTop() {
    setGuests([{ id: nextId, name: `Ospite ${nextId}` }, ...guests])
    setNextId(nextId + 1)
  }

  return (
    <div>
      <p>
        <small>Scrivi qualcosa accanto ad Anna, poi aggiungi un ospite in cima.</small>
      </p>
      <button type="button" onClick={addOnTop}>
        Aggiungi in cima
      </button>
      <div className="columns">
        <section>
          <h3>✗ key={'{index}'}</h3>
          <ul>
            {guests.map((guest, index) => (
              // The new guest takes key 0, which was Anna's: it inherits Anna's input
              <GuestRow key={index} name={guest.name} />
            ))}
          </ul>
        </section>
        <section>
          <h3>✓ key={'{guest.id}'}</h3>
          <ul>
            {guests.map((guest) => (
              <GuestRow key={guest.id} name={guest.name} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
