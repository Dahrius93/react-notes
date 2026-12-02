import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ArrayOperations } from '../ArrayOperations'
import { CartQuantities } from '../CartQuantities'
import { DerivedList } from '../DerivedList'
import { KeyPitfall } from '../KeyPitfall'
import { MutationBug } from '../MutationBug'
import { NestedObject } from '../NestedObject'
import { SelectionById } from '../SelectionById'

function columns() {
  return screen.getAllByRole('heading', { level: 3 }).map((h) => h.closest('section') as HTMLElement)
}

function texts(list: HTMLElement) {
  return within(list)
    .getAllByRole('textbox', { name: 'Testo' })
    .map((input) => (input as HTMLInputElement).value)
}

describe('KeyPitfall', () => {
  it('with key={index} the new row inherits the old input', async () => {
    const user = userEvent.setup()
    render(<KeyPitfall />)
    const [byIndex, byId] = columns()
    await user.type(within(byIndex).getByPlaceholderText('allergie di Anna'), 'noci')
    await user.type(within(byId).getByPlaceholderText('allergie di Anna'), 'noci')

    await user.click(screen.getByRole('button', { name: 'Aggiungi in cima' }))

    expect(within(byIndex).getByPlaceholderText('allergie di Ospite 3')).toHaveValue('noci') // wrong row
    expect(within(byId).getByPlaceholderText('allergie di Anna')).toHaveValue('noci')
    expect(within(byId).getByPlaceholderText('allergie di Ospite 3')).toHaveValue('')
  })
})

describe('MutationBug', () => {
  it('push does not re-render, spread does', async () => {
    const user = userEvent.setup()
    render(<MutationBug />)
    await user.click(screen.getByRole('button', { name: /push/ }))
    expect(screen.getByText('Mela, Pera')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /\.\.\.fruits/ }))
    expect(screen.getByText('Mela, Pera, Kiwi, Banana')).toBeInTheDocument()
  })
})

describe('ArrayOperations', () => {
  it('adds, toggles, moves, sorts and removes without mutating', async () => {
    const user = userEvent.setup()
    render(<ArrayOperations />)
    const list = screen.getByRole('list')

    await user.type(screen.getByRole('textbox', { name: 'Nuovo elemento' }), 'Burro{Enter}')
    expect(texts(list)).toEqual(['Pane', 'Latte', 'Caffè', 'Burro'])

    await user.click(screen.getByRole('checkbox', { name: 'Aggiungi in cima' }))
    await user.type(screen.getByRole('textbox', { name: 'Nuovo elemento' }), 'Uova{Enter}')
    expect(texts(list)[0]).toBe('Uova')

    await user.click(screen.getByRole('button', { name: 'Giù: Uova' }))
    expect(texts(list).slice(0, 2)).toEqual(['Pane', 'Uova'])

    await user.click(screen.getByRole('button', { name: 'Ordina A → Z' }))
    expect(texts(list)).toEqual(['Burro', 'Caffè', 'Latte', 'Pane', 'Uova'])

    await user.click(screen.getByRole('button', { name: 'Elimina i completati' })) // Latte was done
    await user.click(screen.getByRole('button', { name: 'Elimina: Uova' }))
    expect(texts(list)).toEqual(['Burro', 'Caffè', 'Pane'])
  })
})

describe('DerivedList', () => {
  it('filters and sorts from the choices, without storing the result', async () => {
    const user = userEvent.setup()
    render(<DerivedList />)
    await user.selectOptions(screen.getByRole('combobox', { name: 'Categoria' }), 'ufficio')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Ordina per' }), 'price-desc')
    await user.click(screen.getByRole('checkbox', { name: 'Solo disponibili' }))

    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual(['Scrivania — 240 € (ufficio)', 'Monitor — 180 € (ufficio)'])
    expect(screen.getByText(/2 di 6 prodotti/)).toHaveTextContent('totale 420 €')
  })
})

describe('SelectionById', () => {
  it('the object copy goes stale, the id lookup does not', async () => {
    const user = userEvent.setup()
    render(<SelectionById />)
    await user.click(screen.getAllByRole('button', { name: 'Seleziona' })[1])
    const name = screen.getByRole('textbox', { name: 'Nome 2' })
    await user.clear(name)
    await user.type(name, 'Luigi')

    const [byObject, byId] = columns()
    expect(byObject).toHaveTextContent('Luca')
    expect(byId).toHaveTextContent('Luigi')
  })
})

describe('NestedObject', () => {
  it('updates nested fields and arrays immutably', async () => {
    const user = userEvent.setup()
    render(<NestedObject />)
    const city = screen.getByRole('textbox', { name: 'Città' })
    await user.clear(city)
    await user.type(city, 'Roma')
    await user.click(screen.getByRole('checkbox', { name: 'Newsletter' }))
    await user.type(screen.getByRole('textbox', { name: 'Nuovo tag' }), 'vite')
    await user.click(screen.getByRole('button', { name: 'Aggiungi tag' }))
    await user.click(screen.getByRole('button', { name: 'Rimuovi react' }))

    const json = JSON.parse(document.querySelector('pre')?.textContent ?? '{}')
    expect(json).toEqual({
      name: 'Anna',
      address: { city: 'Roma', zip: '10100' },
      preferences: { newsletter: true, theme: 'chiaro' },
      tags: ['typescript', 'vite'],
    })
  })
})

describe('CartQuantities', () => {
  it('keeps a quantity per id and derives the total', async () => {
    const user = userEvent.setup()
    render(<CartQuantities />)
    await user.click(screen.getByRole('button', { name: 'Aggiungi Tastiera' }))
    await user.click(screen.getByRole('button', { name: 'Aggiungi Mouse' }))
    await user.click(screen.getByRole('button', { name: 'Aggiungi Mouse' }))
    await user.click(screen.getByRole('button', { name: 'Togli Mouse' }))

    expect(screen.getByRole('heading', { name: 'Carrello (2)' })).toBeInTheDocument()
    expect(screen.getByText('Totale: 68 €')).toBeInTheDocument()
    expect(screen.getByText('{"kbd":1,"mouse":1}')).toBeInTheDocument()
  })
})
