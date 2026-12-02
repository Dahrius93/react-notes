import { useEffect, useState } from 'react'

// A prefix avoids clashing with keys of other apps on the same domain
const STORAGE_KEY = 'react-notes:scratch-browser:note'

export function LocalStorageText() {
  // READ once: a function passed to useState runs only at the first render.
  // getItem returns null when the key has never been saved
  const [note, setNote] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '')

  // WRITE after every change. localStorage only stores strings
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, note)
  }, [note])

  return (
    <div>
      <label>
        Appunto
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Scrivi, poi ricarica la pagina" />
      </label>
      <small>{note.length} caratteri salvati in localStorage con la chiave {STORAGE_KEY}</small>
      <button type="button" className="secondary" onClick={() => setNote('')} disabled={note === ''}>
        Svuota
      </button>
    </div>
  )
}
