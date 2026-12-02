import { useState } from 'react'

const PRODUCTS = [
  { id: 'kbd', name: 'Tastiera', price: 49 },
  { id: 'mouse', name: 'Mouse', price: 19 },
  { id: 'pad', name: 'Tappetino', price: 9 },
]

export function CartQuantities() {
  // An object used as a dictionary: product id → quantity. Missing id = 0
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  function changeQuantity(id: string, delta: number) {
    const current = quantities[id] ?? 0
    // [id]: ... = "the property whose name is the value of id" (computed property name)
    setQuantities({ ...quantities, [id]: Math.max(0, current + delta) })
  }

  // Derived: computed from the products and the quantities at every render
  const lines = PRODUCTS.map((p) => ({ ...p, quantity: quantities[p.id] ?? 0 })).filter((line) => line.quantity > 0)
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.quantity * line.price, 0)

  return (
    <div className="columns">
      <section>
        <h3>Prodotti</h3>
        <ul>
          {PRODUCTS.map((p) => (
            <li key={p.id}>
              {p.name} ({p.price} €){' '}
              <button type="button" className="secondary" onClick={() => changeQuantity(p.id, -1)} disabled={(quantities[p.id] ?? 0) === 0} aria-label={`Togli ${p.name}`}>
                −
              </button>
              <strong>{quantities[p.id] ?? 0}</strong>{' '}
              <button type="button" onClick={() => changeQuantity(p.id, 1)} aria-label={`Aggiungi ${p.name}`}>
                +
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Carrello ({itemCount})</h3>
        {lines.length === 0 ? (
          <p>Vuoto.</p>
        ) : (
          <ul>
            {lines.map((line) => (
              <li key={line.id}>
                {line.quantity} × {line.name} = {line.quantity * line.price} €
              </li>
            ))}
          </ul>
        )}
        <p>
          <strong>Totale: {total} €</strong>
        </p>
        <pre>{JSON.stringify(quantities)}</pre>
      </section>
    </div>
  )
}
