import { useEffect, useState } from 'react'

export function DocumentTitle() {
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (unread === 0) return // nothing to add: leave the title as it is
    const previousTitle = document.title
    document.title = `(${unread}) ${previousTitle}` // like an email inbox: "(3) Page title"
    // Put the old title back before the next change, and when the component disappears
    return () => {
      document.title = previousTitle
    }
  }, [unread])

  return (
    <div>
      <p>
        Messaggi non letti: <strong>{unread}</strong> <small>(guarda il titolo della scheda del browser)</small>
      </p>
      <button type="button" onClick={() => setUnread(unread + 1)}>
        Nuovo messaggio
      </button>
      <button type="button" className="secondary" onClick={() => setUnread(0)} disabled={unread === 0}>
        Segna come letti
      </button>
    </div>
  )
}
