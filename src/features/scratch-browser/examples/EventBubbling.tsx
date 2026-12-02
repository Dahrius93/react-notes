import { useState, type MouseEvent } from 'react'

export function EventBubbling() {
  const [log, setLog] = useState<string[]>([])
  const [stopAtButton, setStopAtButton] = useState(false)

  function add(line: string) {
    setLog((lines) => [...lines, line].slice(-10))
  }

  function handleButtonClick(event: MouseEvent<HTMLButtonElement>) {
    add('1. bottone')
    // The click goes on "bubbling up" to every ancestor with an onClick, unless stopped here
    if (stopAtButton) event.stopPropagation()
  }

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>) {
    // preventDefault cancels what the BROWSER would do (open the link, submit the form...).
    // It does not stop the bubbling: that is stopPropagation
    event.preventDefault()
    add('link: navigazione annullata con preventDefault()')
  }

  return (
    <div>
      <label>
        <input type="checkbox" checked={stopAtButton} onChange={(e) => setStopAtButton(e.target.checked)} />
        Chiama event.stopPropagation() nel bottone
      </label>

      <div className="card" onClick={() => add('3. div esterno')}>
        Div esterno
        <div className="card" onClick={() => add('2. div interno')}>
          Div interno{' '}
          <button type="button" onClick={handleButtonClick}>
            Cliccami
          </button>
        </div>
      </div>

      <p>
        <a href="https://react.dev" onClick={handleLinkClick}>
          Un link verso react.dev che non si apre
        </a>
      </p>

      <pre>{log.length > 0 ? log.join('\n') : 'Clicca sul bottone, sui div o sul link'}</pre>
      <button type="button" className="secondary" onClick={() => setLog([])}>
        Pulisci
      </button>
    </div>
  )
}
