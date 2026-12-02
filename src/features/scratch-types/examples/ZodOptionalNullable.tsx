import { useState } from 'react'
import { z } from 'zod'

const ProductSchema = z.object({
  id: z.number(),
  name: z.string(),
  price: z.number(),
  discount: z.number().nullable(), // always present, may be null      → number | null
  tags: z.array(z.string()).optional(), // may be missing              → string[] | undefined
  seller: z.object({
    // nested object: a schema inside a schema
    name: z.string(),
    rating: z.number().nullable(),
  }),
})

// We only need `items`: page, total_pages... are not in the schema, so they are dropped
const ResponseSchema = z.object({
  items: z.array(ProductSchema),
})

type Product = z.infer<typeof ProductSchema>

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

export function ZodOptionalNullable() {
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)

  async function load() {
    try {
      const response = await fetch('/api/products-page-1.json')
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      const data = ResponseSchema.parse(await response.json())
      setProducts(data.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      <button type="button" onClick={load}>
        Carica prodotti
      </button>
      {error && <p role="alert">{error}</p>}
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <strong>{product.name}</strong>
            {' · '}
            {/* null: check it explicitly (0 would be a valid discount!) */}
            {product.discount !== null
              ? `${euro.format(product.price * (1 - product.discount))} (−${product.discount * 100}%)`
              : euro.format(product.price)}
            {' · '}
            {/* undefined: ?. stops if tags is missing, || covers both "missing" and "empty" */}
            {product.tags?.join(', ') || 'nessun tag'}
            {' · '}
            {/* ?? replaces only null and undefined */}
            {product.seller.name} ★ {product.seller.rating ?? 'n.d.'}
          </li>
        ))}
      </ul>
    </div>
  )
}
