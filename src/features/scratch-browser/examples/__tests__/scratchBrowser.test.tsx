import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ClickOutside } from '../ClickOutside'
import { DocumentTitle } from '../DocumentTitle'
import { EventBubbling } from '../EventBubbling'
import { GlobalShortcut } from '../GlobalShortcut'
import { KeyboardEvents } from '../KeyboardEvents'
import { LocalStorageJson } from '../LocalStorageJson'
import { LocalStorageText } from '../LocalStorageText'
import { WindowSize } from '../WindowSize'

describe('KeyboardEvents', () => {
  it('Enter sends, Escape clears, ArrowUp recalls', async () => {
    const user = userEvent.setup()
    render(<KeyboardEvents />)
    const input = screen.getByRole('textbox', { name: 'Messaggio' })

    await user.type(input, 'ciao{Enter}')
    expect(screen.getByRole('listitem')).toHaveTextContent('ciao')
    expect(input).toHaveValue('')

    await user.type(input, 'bozza{Escape}')
    expect(input).toHaveValue('')

    await user.keyboard('{ArrowUp}')
    expect(input).toHaveValue('ciao')
    expect(screen.getAllByText('ArrowUp')).toHaveLength(2) // key and code are the same for this key
  })
})

describe('EventBubbling', () => {
  it('the click bubbles up unless stopped', async () => {
    const user = userEvent.setup()
    render(<EventBubbling />)
    const button = screen.getByRole('button', { name: 'Cliccami' })

    await user.click(button)
    expect(document.querySelector('pre')).toHaveTextContent('1. bottone 2. div interno 3. div esterno')

    await user.click(screen.getByRole('button', { name: 'Pulisci' }))
    await user.click(screen.getByRole('checkbox'))
    await user.click(button)
    expect(document.querySelector('pre')?.textContent).toBe('1. bottone')
  })

  it('preventDefault cancels the navigation', async () => {
    const user = userEvent.setup()
    render(<EventBubbling />)
    await user.click(screen.getByRole('link'))
    expect(screen.getByText(/navigazione annullata/)).toBeInTheDocument()
  })
})

describe('WindowSize', () => {
  it('follows the resize event', () => {
    render(<WindowSize />)
    act(() => {
      window.innerWidth = 500
      window.innerHeight = 800
      window.dispatchEvent(new Event('resize'))
    })
    expect(screen.getByText('500 × 800')).toBeInTheDocument()
    expect(screen.getByText('telefono')).toBeInTheDocument()
  })
})

describe('GlobalShortcut', () => {
  it('/ focuses the search, ? toggles help but not while typing', async () => {
    const user = userEvent.setup()
    render(<GlobalShortcut />)
    const search = screen.getByRole('textbox', { name: 'Cerca' })

    await user.keyboard('?')
    expect(screen.getByRole('note')).toBeInTheDocument()

    await user.keyboard('/')
    expect(search).toHaveFocus()
    expect(search).toHaveValue('') // preventDefault: no "/" typed

    await user.keyboard('?') // typing now: a normal character
    expect(search).toHaveValue('?')
    expect(screen.getByRole('note')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
    expect(search).not.toHaveFocus()
  })
})

describe('ClickOutside', () => {
  it('closes on outside click and on Escape, stays open on inside click', async () => {
    const user = userEvent.setup()
    render(<ClickOutside />)
    const toggle = screen.getByRole('button', { name: 'Azioni ▾' })

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByText(/Apri il menu/)) // outside
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    await user.click(screen.getByRole('button', { name: 'Rinomina' })) // inside
    expect(screen.getByText('Hai scelto: Rinomina')).toBeInTheDocument()
  })
})

describe('DocumentTitle', () => {
  afterEach(() => {
    document.title = ''
  })

  it('prefixes the unread count and restores the title', async () => {
    document.title = 'Pagina'
    const user = userEvent.setup()
    const { unmount } = render(<DocumentTitle />)
    await user.click(screen.getByRole('button', { name: 'Nuovo messaggio' }))
    await user.click(screen.getByRole('button', { name: 'Nuovo messaggio' }))
    expect(document.title).toBe('(2) Pagina')

    unmount()
    expect(document.title).toBe('Pagina')
  })
})

describe('LocalStorageText', () => {
  it('saves at every change and reads at the start', () => {
    const { unmount } = render(<LocalStorageText />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'da ricordare' } })
    expect(localStorage.getItem('react-notes:scratch-browser:note')).toBe('da ricordare')

    unmount()
    render(<LocalStorageText />)
    expect(screen.getByRole('textbox')).toHaveValue('da ricordare')
  })
})

describe('LocalStorageJson', () => {
  const KEY = 'react-notes:scratch-browser:settings'

  it('saves JSON and reads it back', async () => {
    const user = userEvent.setup()
    render(<LocalStorageJson />)
    await user.selectOptions(screen.getByRole('combobox', { name: 'Tema' }), 'scuro')
    expect(JSON.parse(localStorage.getItem(KEY) ?? '')).toEqual({ theme: 'scuro', fontSize: 16, notifications: true })

    await user.click(screen.getByRole('button', { name: 'Ricarica il componente' }))
    expect(screen.getByRole('combobox', { name: 'Tema' })).toHaveValue('scuro')
  })

  it('falls back to defaults on broken JSON and on a wrong shape', async () => {
    const user = userEvent.setup()
    render(<LocalStorageJson />)
    await user.click(screen.getByRole('button', { name: 'Salva un JSON rotto e ricarica' }))
    expect(screen.getByRole('combobox', { name: 'Tema' })).toHaveValue('chiaro')
    expect(screen.getByText(/Letto all'avvio/)).toHaveTextContent('{"theme": "scuro",')

    await user.click(screen.getByRole('button', { name: 'Salva una forma sbagliata e ricarica' }))
    expect(screen.getByRole('combobox', { name: 'Tema' })).toHaveValue('chiaro')
    expect(JSON.parse(localStorage.getItem(KEY) ?? '')).toEqual({ theme: 'chiaro', fontSize: 16, notifications: true })
  })
})
