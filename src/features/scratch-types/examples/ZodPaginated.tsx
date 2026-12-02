import { useState } from 'react'
import { z } from 'zod'

const ProductSchema = z.object({
  id: z.number(),
  name: z.string(),
  price: z.number(),
})

// The "envelope" is the same for every list of the API: only the items change.
// A function that takes the schema of the item and returns the schema of the page
function pageSchema<Item extends z.ZodType>(itemSchema: Item) {
  return z.object({
    items: z.array(itemSchema),
    page: z.number(),
    total_pages: z.number(),
    total_items: z.number(),
  })
}

const ProductPageSchema = pageSchema(ProductSchema)
// { items: { id: number; name: string; price: number }[]; page: number; total_pages: number; total_items: number }
type ProductPage = z.infer<typeof ProductPageSchema>

export function ZodPaginated() {
  const [data, setData] = useState<ProductPage | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function load(page: number) {
    try {
      const response = await fetch(`/api/products-page-${page}.json`) // a real API: `/products?page=${page}`
      if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
      setData(ProductPageSchema.parse(await response.json()))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
    }
  }

  return (
    <div>
      {!data && (
        <button type="button" onClick={() => load(1)}>
          Carica la prima pagina
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {data && (
        <div>
          <ul>
            {data.items.map((product) => (
              <li key={product.id}>{product.name}</li>
            ))}
          </ul>
          <p>
            Pagina {data.page} di {data.total_pages} · {data.total_items} prodotti
          </p>
          <button type="button" disabled={data.page <= 1} onClick={() => load(data.page - 1)}>
            ← Precedente
          </button>
          <button type="button" disabled={data.page >= data.total_pages} onClick={() => load(data.page + 1)}>
            Successiva →
          </button>
        </div>
      )}
    </div>
  )
}
