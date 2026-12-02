import { useState } from 'react'

type Contact = { id: number; name: string; phone: string }

const INITIAL_CONTACTS: Contact[] = [
  { id: 1, name: 'Anna', phone: '333 111 2222' },
  { id: 2, name: 'Luca', phone: '333 333 4444' },
  { id: 3, name: 'Marta', phone: '333 555 6666' },
]

export function SelectionById() {
  const [contacts, setContacts] = useState(INITIAL_CONTACTS)
  // ✗ A COPY of the selected object: it does not follow the changes to the list
  const [selectedObject, setSelectedObject] = useState<Contact | null>(null)
  // ✓ Only the id: the object is looked up in the list at every render
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const selectedById = contacts.find((c) => c.id === selectedId) ?? null

  function rename(id: number, name: string) {
    setContacts(contacts.map((c) => (c.id === id ? { ...c, name } : c)))
  }

  function select(contact: Contact) {
    setSelectedObject(contact)
    setSelectedId(contact.id)
  }

  return (
    <div>
      <ul>
        {contacts.map((c) => (
          <li key={c.id}>
            <input value={c.name} onChange={(e) => rename(c.id, e.target.value)} aria-label={`Nome ${c.id}`} />{' '}
            <button type="button" className={c.id === selectedId ? undefined : 'secondary'} onClick={() => select(c)}>
              Seleziona
            </button>
          </li>
        ))}
      </ul>
      <p>
        <small>Seleziona un contatto, poi cambia il suo nome nella lista.</small>
      </p>
      <div className="columns">
        <section className="card">
          <h3>✗ Oggetto nello stato</h3>
          <p>{selectedObject ? `${selectedObject.name} · ${selectedObject.phone}` : 'Nessuno'}</p>
        </section>
        <section className="card">
          <h3>✓ Id nello stato</h3>
          <p>{selectedById ? `${selectedById.name} · ${selectedById.phone}` : 'Nessuno'}</p>
        </section>
      </div>
    </div>
  )
}
