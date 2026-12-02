import { useState } from 'react'

type Product = { id: number; name: string; category: 'casa' | 'ufficio'; price: number; inStock: boolean }

const PRODUCTS: Product[] = [
  { id: 1, name: 'Lampada', category: 'casa', price: 35, inStock: true },
  { id: 2, name: 'Sedia', category: 'ufficio', price: 120, inStock: false },
  { id: 3, name: 'Tazza', category: 'casa', price: 8, inStock: true },
  { id: 4, name: 'Scrivania', category: 'ufficio', price: 240, inStock: true },
  { id: 5, name: 'Cuscino', category: 'casa', price: 19, inStock: false },
  { id: 6, name: 'Monitor', category: 'ufficio', price: 180, inStock: true },
]

type SortBy = 'name' | 'price-asc' | 'price-desc'

export function DerivedList() {
  // State = only what the user chose
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'tutte' | Product['category']>('tutte')
  const [onlyInStock, setOnlyInStock] = useState(false)
  const [sortBy, setSortBy] = useState<SortBy>('name')

  // The visible list is NOT state: it is computed again at every render
  // from the full list and the choices above. It can never be out of date
  const visible = PRODUCTS.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    .filter((p) => category === 'tutte' || p.category === category)
    .filter((p) => !onlyInStock || p.inStock)
    .toSorted((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      return a.name.localeCompare(b.name)
    })

  const total = visible.reduce((sum, p) => sum + p.price, 0)

  return (
    <div>
      <div className="columns">
        <label>
          Cerca
          <input value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>
          Categoria
          {/* e.target.value is a string: the cast is safe because the options below are all ours */}
          <select value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
            <option value="tutte">Tutte</option>
            <option value="casa">Casa</option>
            <option value="ufficio">Ufficio</option>
          </select>
        </label>
        <label>
          Ordina per
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
            <option value="name">Nome</option>
            <option value="price-asc">Prezzo crescente</option>
            <option value="price-desc">Prezzo decrescente</option>
          </select>
        </label>
      </div>
      <label>
        <input type="checkbox" checked={onlyInStock} onChange={(e) => setOnlyInStock(e.target.checked)} /> Solo disponibili
      </label>

      <p>
        <small>
          {visible.length} di {PRODUCTS.length} prodotti · totale {total} €
        </small>
      </p>
      <ul>
        {visible.map((p) => (
          <li key={p.id} className={p.inStock ? undefined : 'done'}>
            {p.name} — {p.price} € <small>({p.category})</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
