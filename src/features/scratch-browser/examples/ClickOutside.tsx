import { useEffect, useRef, useState } from 'react'

const ACTIONS = ['Duplica', 'Rinomina', 'Archivia']

export function ClickOutside() {
  const [isOpen, setIsOpen] = useState(false)
  const [lastAction, setLastAction] = useState('')
  // The element that counts as "inside": the button and the menu
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return // listen only while the menu is open

    function handlePointerDown(event: PointerEvent) {
      // contains(): is the clicked element our container, or something inside it?
      if (event.target instanceof Node && containerRef.current?.contains(event.target)) return
      setIsOpen(false)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  function choose(action: string) {
    setLastAction(action)
    setIsOpen(false)
  }

  return (
    <div>
      <div ref={containerRef}>
        <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
          Azioni ▾
        </button>
        {isOpen && (
          <div className="card">
            {ACTIONS.map((action) => (
              <button key={action} type="button" className="secondary" onClick={() => choose(action)}>
                {action}
              </button>
            ))}
          </div>
        )}
      </div>
      <p>
        <small>Apri il menu, poi clicca fuori o premi Esc.</small>
      </p>
      {lastAction !== '' && <p className="success">Hai scelto: {lastAction}</p>}
    </div>
  )
}
