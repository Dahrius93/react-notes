import { useState } from 'react'

const FAQ = [
  { id: 1, question: 'Quanto costa la spedizione?', answer: 'È gratuita sopra i 50 €.' },
  { id: 2, question: 'Posso restituire un ordine?', answer: 'Sì, entro 30 giorni.' },
  { id: 3, question: 'Quanto ci mette ad arrivare?', answer: 'Da 2 a 4 giorni lavorativi.' },
]

// Version 1: each item has its own state → any number can be open
function IndependentItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div>
      <button type="button" className="secondary" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? '▾' : '▸'} {question}
      </button>
      {isOpen && <p>{answer}</p>}
    </div>
  )
}

// Version 2: the parent remembers WHICH one is open → only one at a time
function ExclusiveAccordion() {
  const [openId, setOpenId] = useState<number | null>(null)
  return (
    <div>
      {FAQ.map((item) => {
        const isOpen = item.id === openId
        return (
          <div key={item.id}>
            <button
              type="button"
              className="secondary"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)} // click on the open one = close it
            >
              {isOpen ? '▾' : '▸'} {item.question}
            </button>
            {isOpen && <p>{item.answer}</p>}
          </div>
        )
      })}
    </div>
  )
}

export function Accordion() {
  return (
    <div className="columns">
      <section>
        <h3>Ognuno per conto suo</h3>
        {FAQ.map((item) => (
          <IndependentItem key={item.id} question={item.question} answer={item.answer} />
        ))}
      </section>
      <section>
        <h3>Uno solo aperto</h3>
        <ExclusiveAccordion />
      </section>
      <section>
        <h3>HTML puro: {'<details>'}</h3>
        {/* No state at all: the browser opens and closes it.
            Same name = only one open at a time (recent browsers) */}
        {FAQ.map((item) => (
          <details key={item.id} name="faq">
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>
    </div>
  )
}
