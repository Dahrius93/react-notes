import { useState, type ChangeEvent } from 'react'

export function ControlledInput() {
  // 1. The value of the field lives in the state. Start from '' (never undefined)
  const [name, setName] = useState('')

  // 2. Every keystroke: read the new text from the input and save it in the state
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value)
  }

  return (
    <div>
      <label>
        Nome
        {/* 3. value = what the input shows (the state), onChange = how the state changes */}
        <input value={name} onChange={handleChange} />
      </label>

      {/* The state is always up to date: use it anywhere, while the user types */}
      <p>
        Ciao {name || '…'}! ({name.length} caratteri)
      </p>

      {/* Changing the state changes the input: React is in charge of the value */}
      <button type="button" onClick={() => setName('')}>
        Svuota
      </button>
      <button type="button" className="secondary" onClick={() => setName(name.toUpperCase())}>
        Maiuscolo
      </button>
    </div>
  )
}
