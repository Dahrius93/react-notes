import { useState } from 'react'

type Book = { id: number; title: string; author: string; year: number }

const BOOKS: Book[] = [
  { id: 1, title: 'Il nome della rosa', author: 'Umberto Eco', year: 1980 },
  { id: 2, title: 'Le città invisibili', author: 'Italo Calvino', year: 1972 },
  { id: 3, title: 'La coscienza di Zeno', author: 'Italo Svevo', year: 1923 },
]

export function RenderList() {
  const [books, setBooks] = useState(BOOKS)

  return (
    <div>
      <button type="button" className="secondary" onClick={() => setBooks(books.length > 0 ? [] : BOOKS)}>
        {books.length > 0 ? 'Svuota la lista' : 'Ripristina'}
      </button>

      {/* Empty list: show a message instead of nothing */}
      {books.length === 0 ? (
        <p>Nessun libro.</p>
      ) : (
        <ul>
          {/* map turns each object into an element. key = a stable, unique id */}
          {books.map((book) => (
            <li key={book.id}>
              <strong>{book.title}</strong> — {book.author}
            </li>
          ))}
        </ul>
      )}

      {/* The same data as table rows. The index (2nd parameter of map) is fine for DISPLAY */}
      {books.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Titolo</th>
              <th>Anno</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book, index) => (
              <tr key={book.id}>
                <td>{index + 1}</td>
                <td>{book.title}</td>
                <td>{book.year}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
