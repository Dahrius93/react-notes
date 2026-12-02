import { useState, type SubmitEvent } from 'react'

type Item = { id: string; text: string; done: boolean }

const INITIAL_ITEMS: Item[] = [
  { id: 'a', text: 'Pane', done: false },
  { id: 'b', text: 'Latte', done: true },
  { id: 'c', text: 'Caffè', done: false },
]

export function ArrayOperations() {
  const [items, setItems] = useState(INITIAL_ITEMS)
  const [newText, setNewText] = useState('')
  const [addOnTop, setAddOnTop] = useState(false)

  // ADD: a new array with the old items plus the new one
  function add(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (newText.trim() === '') return
    const item: Item = { id: crypto.randomUUID(), text: newText.trim(), done: false }
    setItems(addOnTop ? [item, ...items] : [...items, item])
    setNewText('')
  }

  // REMOVE: filter keeps everything except the one to remove
  function remove(id: string) {
    setItems(items.filter((item) => item.id !== id))
  }

  // CHANGE ONE ITEM: map copies the array; the changed item is a new object, the others are reused
  function toggle(id: string) {
    setItems(items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)))
  }

  function rename(id: string, text: string) {
    setItems(items.map((item) => (item.id === id ? { ...item, text } : item)))
  }

  // MOVE: copy first, then the copy can be changed freely
  function move(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= items.length) return
    const copy = [...items]
    const temp = copy[index]
    copy[index] = copy[target]
    copy[target] = temp
    setItems(copy)
  }

  // SORT: toSorted returns a new array (sort would change the old one)
  function sortByText() {
    setItems(items.toSorted((a, b) => a.text.localeCompare(b.text)))
  }

  function removeDone() {
    setItems(items.filter((item) => !item.done))
  }

  return (
    <div>
      <form onSubmit={add}>
        <label>
          Nuovo elemento
          <input value={newText} onChange={(e) => setNewText(e.target.value)} />
        </label>
        <label>
          <input type="checkbox" checked={addOnTop} onChange={(e) => setAddOnTop(e.target.checked)} /> Aggiungi in cima
        </label>
        <button type="submit">Aggiungi</button>
      </form>

      <ul>
        {items.map((item, index) => (
          <li key={item.id}>
            <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} aria-label={`Fatto: ${item.text}`} />{' '}
            <input value={item.text} onChange={(e) => rename(item.id, e.target.value)} aria-label="Testo" />{' '}
            <button type="button" className="secondary" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Su: ${item.text}`}>
              ↑
            </button>
            <button type="button" className="secondary" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label={`Giù: ${item.text}`}>
              ↓
            </button>
            <button type="button" className="secondary" onClick={() => remove(item.id)} aria-label={`Elimina: ${item.text}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>

      <button type="button" className="secondary" onClick={sortByText}>
        Ordina A → Z
      </button>
      <button type="button" className="secondary" onClick={removeDone}>
        Elimina i completati
      </button>
    </div>
  )
}
