// The type of the props: a normal TypeScript object type
type ProductCardProps = {
  name: string
  price: number
  currency?: 'EUR' | 'USD' // ? = optional: it can be omitted, and then it is undefined
  tags?: string[]
  onSale?: boolean
}

// Default values go in the destructuring: used when the prop is missing (undefined)
function ProductCard({ name, price, currency = 'EUR', tags = [], onSale = false }: ProductCardProps) {
  const formattedPrice = price.toLocaleString('it-IT', { style: 'currency', currency })

  return (
    <article className="card">
      <h3>
        {name} {onSale && <mark>In offerta</mark>}
      </h3>
      <p>{formattedPrice}</p>
      {tags.length > 0 && <small>{tags.join(' · ')}</small>}
    </article>
  )
}

export function TypedProps() {
  return (
    <div className="columns">
      {/* Strings in quotes, everything else (numbers, booleans, arrays, objects, functions) in braces */}
      <ProductCard name="Tastiera" price={49.9} />
      {/* onSale alone means onSale={true} */}
      <ProductCard name="Mouse" price={19} onSale tags={['wireless', 'usb-c']} />
      <ProductCard name="Monitor" price={199} currency="USD" />
      {/* <ProductCard name="Cuffie" /> → TypeScript error: price is missing */}
      {/* <ProductCard name="Cuffie" price="20" /> → TypeScript error: string is not number */}
    </div>
  )
}
