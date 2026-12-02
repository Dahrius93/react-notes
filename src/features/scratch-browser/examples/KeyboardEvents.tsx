import { useState, type KeyboardEvent } from 'react'

export function KeyboardEvents() {
  const [text, setText] = useState('')
  const [messages, setMessages] = useState<string[]>([])
  const [lastKey, setLastKey] = useState({ key: '—', code: '—', modifiers: '' })

  // KeyboardEvent from 'react', with the element type: the event of an <input>
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const modifiers = [event.ctrlKey && 'Ctrl', event.shiftKey && 'Shift', event.altKey && 'Alt', event.metaKey && 'Meta']
      .filter(Boolean)
      .join(' + ')
    setLastKey({ key: event.key, code: event.code, modifiers })

    if (event.key === 'Enter' && text.trim() !== '') {
      setMessages([...messages, text.trim()])
      setText('')
    } else if (event.key === 'Escape') {
      setText('')
    } else if (event.key === 'ArrowUp' && text === '' && messages.length > 0) {
      event.preventDefault() // otherwise the cursor jumps to the start of the field
      setText(messages[messages.length - 1])
    }
  }

  return (
    <div>
      <label>
        Messaggio
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Invio per inviare, Esc per cancellare, ↑ per l'ultimo"
        />
      </label>
      <table>
        <tbody>
          <tr>
            <th>event.key</th>
            <td>
              <kbd>{lastKey.key}</kbd> <small>(il carattere o il nome del tasto)</small>
            </td>
          </tr>
          <tr>
            <th>event.code</th>
            <td>
              <kbd>{lastKey.code}</kbd> <small>(il tasto fisico, uguale con ogni layout)</small>
            </td>
          </tr>
          <tr>
            <th>Modificatori</th>
            <td>{lastKey.modifiers || '—'}</td>
          </tr>
        </tbody>
      </table>
      {messages.length > 0 && (
        <ul>
          {messages.map((message, i) => (
            // Messages are only ever appended, never reordered or removed: the index is a stable key here
            <li key={i}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
