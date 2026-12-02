import { useEffect, useId, useState, type MouseEvent } from 'react'

export function Modal() {
  const [isOpen, setIsOpen] = useState(false)
  const [result, setResult] = useState('')
  // A unique id for aria-labelledby: a fixed "modal-title" would clash if the component appeared twice
  const titleId = useId()

  // While the modal is open, Escape closes it
  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  function handleOverlayClick(event: MouseEvent<HTMLDivElement>) {
    // target = what was clicked, currentTarget = the overlay itself.
    // Equal only when the click is on the dark background, not inside the box
    if (event.target === event.currentTarget) setIsOpen(false)
  }

  function confirm() {
    setResult('Elemento eliminato.')
    setIsOpen(false)
  }

  return (
    <div>
      <button type="button" onClick={() => setIsOpen(true)}>
        Elimina elemento…
      </button>
      {result !== '' && <p className="success">{result}</p>}

      {isOpen && (
        <div className="overlay" onClick={handleOverlayClick}>
          <div role="dialog" aria-modal="true" aria-labelledby={titleId}>
            <h3 id={titleId}>Eliminare l'elemento?</h3>
            <p>L'operazione non si può annullare.</p>
            <button type="button" onClick={confirm}>
              Elimina
            </button>
            {/* autoFocus: the keyboard starts from the safe choice */}
            <button type="button" className="secondary" onClick={() => setIsOpen(false)} autoFocus>
              Annulla
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
