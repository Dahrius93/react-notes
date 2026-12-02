import { useEffect, useRef, useState } from 'react'

export function GlobalShortcut() {
  const searchRef = useRef<HTMLInputElement>(null)
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    // KeyboardEvent here is the browser's DOM type (no import): this is not a React event
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowHelp(false)
        searchRef.current?.blur()
        return
      }

      // While the user is typing, "/" and "?" are just characters: leave them alone
      const target = event.target
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      if (isTyping) return

      if (event.key === '/') {
        event.preventDefault() // otherwise the "/" would be typed into the field we focus
        searchRef.current?.focus()
      } else if (event.key === '?') {
        setShowHelp((current) => !current)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div>
      <p>
        Premi <kbd>/</kbd> per cercare, <kbd>?</kbd> per l'aiuto, <kbd>Esc</kbd> per chiudere. Funziona ovunque nella
        pagina, finché questo componente è visibile.
      </p>
      <label>
        Cerca
        <input ref={searchRef} placeholder="Premi / per arrivare qui" />
      </label>
      {showHelp && (
        <div className="card" role="note">
          <h3>Scorciatoie</h3>
          <ul>
            <li>
              <kbd>/</kbd> cerca
            </li>
            <li>
              <kbd>?</kbd> mostra o nasconde questo aiuto
            </li>
            <li>
              <kbd>Esc</kbd> chiude
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
