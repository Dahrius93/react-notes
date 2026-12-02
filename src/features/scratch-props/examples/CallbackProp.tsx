import { useState } from 'react'

const COLORS = ['crimson', 'darkorange', 'seagreen', 'royalblue', 'purple']

type ColorPickerProps = {
  selected: string
  // A function received from the parent. Convention: props for events start with "on"
  onSelect: (color: string) => void
}

// The child does NOT change the parent's state (it cannot see it):
// it calls the function it received, and the parent decides what to do
function ColorPicker({ selected, onSelect }: ColorPickerProps) {
  return (
    <div>
      {COLORS.map((color) => (
        <button
          key={color}
          type="button"
          aria-pressed={color === selected}
          style={{ background: color }}
          onClick={() => onSelect(color)}
        >
          {color}
        </button>
      ))}
    </div>
  )
}

export function CallbackProp() {
  const [color, setColor] = useState('royalblue')
  const [history, setHistory] = useState<string[]>([])

  // Convention: the handler in the parent starts with "handle"
  function handleSelect(newColor: string) {
    setColor(newColor)
    setHistory([...history, newColor])
  }

  return (
    <div>
      <ColorPicker selected={color} onSelect={handleSelect} />
      <p>
        Il padre ha ricevuto: <strong style={{ color }}>{color}</strong>
      </p>
      <small>Storico: {history.length > 0 ? history.join(' → ') : 'nessuna scelta'}</small>
    </div>
  )
}
