import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Accordion } from '../Accordion'
import { ConditionalBasics } from '../ConditionalBasics'
import { ConditionalClasses } from '../ConditionalClasses'
import { Modal } from '../Modal'
import { ShowHide } from '../ShowHide'
import { Tabs } from '../Tabs'
import { ZeroPitfall } from '../ZeroPitfall'

function columns() {
  return screen.getAllByRole('heading', { level: 3 }).map((h) => h.closest('section') as HTMLElement)
}

describe('ConditionalBasics', () => {
  it('switches between logged out and logged in', async () => {
    const user = userEvent.setup()
    render(<ConditionalBasics />)
    expect(screen.getByText("Non hai fatto l'accesso.")).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Entra' }))
    expect(screen.getByText('👤 Anna')).toBeInTheDocument()
    expect(screen.getByText('Hai 3 messaggi non letti.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Segna come letti' }))
    expect(screen.queryByText(/non letti/)).not.toBeInTheDocument()
    expect(screen.getByText(/Nessun messaggio nuovo/)).toBeInTheDocument()
  })
})

describe('ZeroPitfall', () => {
  it('count && ... renders a lonely 0', () => {
    render(<ZeroPitfall />)
    const [wrong, right] = columns()
    expect(wrong).toHaveTextContent(/}0$/) // the "0" right after the heading
    expect(right.textContent).not.toMatch(/}0$/)
  })
})

describe('ShowHide', () => {
  it('&& loses the text, hidden keeps it', async () => {
    const user = userEvent.setup()
    render(<ShowHide />)
    const [removed, hidden] = columns()

    for (const column of [removed, hidden]) {
      await user.type(within(column).getByRole('textbox'), 'bozza')
      await user.click(within(column).getByRole('button', { name: 'Nascondi' }))
      await user.click(within(column).getByRole('button', { name: 'Mostra' }))
    }

    expect(within(removed).getByRole('textbox')).toHaveValue('')
    expect(within(hidden).getByRole('textbox')).toHaveValue('bozza')
  })
})

describe('Tabs', () => {
  it('shows only the active panel', async () => {
    const user = userEvent.setup()
    render(<Tabs />)
    expect(screen.getByRole('tab', { name: 'Profilo' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Anna Rossi')

    await user.click(screen.getByRole('tab', { name: 'Ordini' }))
    expect(screen.getByRole('tab', { name: 'Profilo' })).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('#1021')
    expect(screen.getByRole('tabpanel')).not.toHaveTextContent('Anna Rossi')
  })
})

describe('Accordion', () => {
  it('independent items stay open, exclusive ones close each other', async () => {
    const user = userEvent.setup()
    render(<Accordion />)
    const [independent, exclusive] = columns()

    await user.click(within(independent).getByRole('button', { name: /spedizione/ }))
    await user.click(within(independent).getByRole('button', { name: /restituire/ }))
    expect(within(independent).getAllByRole('button', { expanded: true })).toHaveLength(2)

    await user.click(within(exclusive).getByRole('button', { name: /spedizione/ }))
    await user.click(within(exclusive).getByRole('button', { name: /restituire/ }))
    expect(within(exclusive).getAllByRole('button', { expanded: true })).toHaveLength(1)
    expect(within(exclusive).getByText('Sì, entro 30 giorni.')).toBeInTheDocument()
    expect(within(exclusive).queryByText('È gratuita sopra i 50 €.')).not.toBeInTheDocument()
  })
})

describe('Modal', () => {
  it('opens, closes with Escape and with the overlay, confirms', async () => {
    const user = userEvent.setup()
    render(<Modal />)
    const open = screen.getByRole('button', { name: 'Elimina elemento…' })

    await user.click(open)
    expect(screen.getByRole('dialog', { name: "Eliminare l'elemento?" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Annulla' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(open)
    await user.click(screen.getByText("L'operazione non si può annullare.")) // inside: stays open
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('dialog').parentElement as HTMLElement) // the overlay
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(open)
    await user.click(screen.getByRole('button', { name: 'Elimina' }))
    expect(screen.getByText('Elemento eliminato.')).toBeInTheDocument()
  })
})

describe('ConditionalClasses', () => {
  it('builds the class list from the state', async () => {
    const user = userEvent.setup()
    render(<ConditionalClasses />)
    expect(screen.getByText('Comprare il latte')).toHaveClass('highlight')
    expect(screen.getByText('Rispondere alle email')).toHaveClass('done')
    expect(screen.getByText('Prenotare il dentista')).not.toHaveAttribute('class')

    await user.click(screen.getAllByRole('checkbox')[0])
    expect(screen.getByText('Comprare il latte')).toHaveClass('done')
    expect(screen.getByText('Comprare il latte')).not.toHaveClass('highlight')

    await user.click(screen.getAllByRole('button', { name: 'Seleziona' })[2])
    expect(screen.getByText('Prenotare il dentista')).toHaveClass('selected')
  })
})
