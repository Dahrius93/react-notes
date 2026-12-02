import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CallbackProp } from '../CallbackProp'
import { LiftingState } from '../LiftingState'
import { NestedDefinition } from '../NestedDefinition'
import { PassThroughProps } from '../PassThroughProps'
import { PropToState } from '../PropToState'
import { TypedProps } from '../TypedProps'

describe('TypedProps', () => {
  it('uses default values for missing props', () => {
    render(<TypedProps />)
    expect(screen.getByText('49,90 €')).toBeInTheDocument() // currency defaults to EUR
    expect(screen.getByText(/199,00\sUSD/)).toBeInTheDocument()
    expect(screen.getAllByText('In offerta')).toHaveLength(1)
  })
})

describe('CallbackProp', () => {
  it('the child calls the parent function with the chosen color', async () => {
    const user = userEvent.setup()
    render(<CallbackProp />)
    await user.click(screen.getByRole('button', { name: 'seagreen' }))
    await user.click(screen.getByRole('button', { name: 'crimson' }))
    expect(screen.getByText(/Il padre ha ricevuto/)).toHaveTextContent('crimson')
    expect(screen.getByText(/Storico/)).toHaveTextContent('seagreen → crimson')
    expect(screen.getByRole('button', { name: 'crimson' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('LiftingState', () => {
  it('only the lifted version filters the list', async () => {
    const user = userEvent.setup()
    render(<LiftingState />)
    // Each column is the <section> around its <h3>
    const [wrongColumn, rightColumn] = screen.getAllByRole('heading', { level: 3 }).map((h) => h.closest('section') as HTMLElement)

    await user.type(within(wrongColumn).getByRole('textbox'), 'an')
    await user.type(within(rightColumn).getByRole('textbox'), 'an')

    expect(within(wrongColumn).getAllByRole('listitem')).toHaveLength(8)
    expect(within(rightColumn).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Arancia', 'Banana'])
    expect(within(rightColumn).getByText('2 risultati')).toBeInTheDocument()
  })
})

describe('PropToState', () => {
  it('without key the field keeps the old name, with key it restarts', async () => {
    const user = userEvent.setup()
    render(<PropToState />)
    await user.click(screen.getByRole('button', { name: 'Luca' }))
    const [withoutKey, withKey] = screen.getAllByRole('textbox')
    expect(withoutKey).toHaveValue('Anna')
    expect(withKey).toHaveValue('Luca')
  })
})

describe('NestedDefinition', () => {
  it('the inner component loses focus after one key, the outer one does not', async () => {
    const user = userEvent.setup()
    render(<NestedDefinition />)
    const [inner, outer] = screen.getAllByRole('textbox')

    await user.type(inner, 'ciao')
    // The first key remounted the input: the following keys went nowhere
    expect(screen.getAllByRole('textbox')[0]).toHaveValue('c')

    await user.type(outer, 'ciao')
    expect(outer).toHaveValue('ciao')
  })
})

describe('PassThroughProps', () => {
  it('forwards native button props', async () => {
    const user = userEvent.setup()
    render(<PassThroughProps />)
    const reset = screen.getByRole('button', { name: 'Azzera' })
    expect(reset).toBeDisabled()
    expect(reset).toHaveClass('secondary')

    await user.click(screen.getByRole('button', { name: /Cliccato/ }))
    expect(screen.getByRole('button', { name: 'Cliccato 1 volte' })).toHaveAttribute('type', 'button')
    expect(reset).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Info' })).toHaveAttribute('title')
  })
})
