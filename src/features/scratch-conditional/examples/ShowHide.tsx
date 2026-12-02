import { useState } from 'react'

// A component with its own state: the text typed in the textarea
function DraftNote() {
  const [text, setText] = useState('')
  return <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrivi qualcosa, poi nascondi e mostra" />
}

export function ShowHide() {
  const [showA, setShowA] = useState(true)
  const [showB, setShowB] = useState(true)

  return (
    <div className="columns">
      <section>
        <h3>{'{show && <DraftNote />}'}</h3>
        <button type="button" onClick={() => setShowA(!showA)}>
          {showA ? 'Nascondi' : 'Mostra'}
        </button>
        {/* Hidden = removed: React unmounts the component and its state is lost */}
        {showA && <DraftNote />}
      </section>
      <section>
        <h3>{'<div hidden={!show}>'}</h3>
        <button type="button" onClick={() => setShowB(!showB)}>
          {showB ? 'Nascondi' : 'Mostra'}
        </button>
        {/* Hidden = still there, only invisible (display: none): the state is kept */}
        <div hidden={!showB}>
          <DraftNote />
        </div>
      </section>
    </div>
  )
}
