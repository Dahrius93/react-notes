import { useState } from 'react'

export function ZeroPitfall() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>
        Elementi nel carrello: <strong>{count}</strong>
      </p>
      <button type="button" onClick={() => setCount(count + 1)}>
        +1
      </button>
      <button type="button" className="secondary" onClick={() => setCount(Math.max(0, count - 1))}>
        −1
      </button>

      <div className="columns">
        <section className="card">
          <h3>✗ {'{count && ...}'}</h3>
          {/* With count = 0 the expression is 0: React does not show false/null/undefined,
              but it DOES show numbers. A lonely "0" appears on the page */}
          {count && <p>Hai {count} elementi.</p>}
        </section>
        <section className="card">
          <h3>✓ {'{count > 0 && ...}'}</h3>
          {/* A real boolean: false is not shown */}
          {count > 0 && <p>Hai {count} elementi.</p>}
        </section>
      </div>
    </div>
  )
}
