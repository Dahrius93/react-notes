import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Countdown } from '../Countdown'
import { DebouncedSearch } from '../DebouncedSearch'
import { IntervalLeak } from '../IntervalLeak'
import { StaleClosure } from '../StaleClosure'
import { Stopwatch } from '../Stopwatch'
import { TimeoutMessage } from '../TimeoutMessage'
import { TimerIdStorage } from '../TimerIdStorage'

// Fake timers also fake Date.now(): advancing them moves the clock the components read
beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.clearAllTimers() // the deliberately leaking examples must not survive the test
  vi.useRealTimers()
})

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('TimeoutMessage', () => {
  it('hides the message 2 s after the LAST click', () => {
    render(<TimeoutMessage />)
    fireEvent.click(screen.getByRole('button', { name: 'Salva' }))
    expect(screen.getByRole('status')).toHaveTextContent('Salvato!')

    advance(1500)
    fireEvent.click(screen.getByRole('button', { name: 'Salva' })) // restarts the 2 s
    advance(1500)
    expect(screen.getByRole('status')).toBeInTheDocument()

    advance(600)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('IntervalLeak', () => {
  it('with cleanup, only the mounted ticker ticks', () => {
    render(<IntervalLeak />)
    fireEvent.click(screen.getByRole('button', { name: /Sostituisci/ }))
    advance(1000)
    expect(screen.getByText(/Ticker #2: tick/)).toBeInTheDocument()
    expect(screen.queryByText(/Ticker #1: tick/)).not.toBeInTheDocument()
  })

  it('without cleanup, the unmounted ticker keeps ticking', () => {
    render(<IntervalLeak />)
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('button', { name: /Sostituisci/ }))
    advance(1000)
    expect(screen.getByText(/Ticker #1: tick/)).toBeInTheDocument()
    expect(screen.getByText(/Ticker #2: tick/)).toBeInTheDocument()
  })
})

describe('StaleClosure', () => {
  it('the broken counter is stuck at 1, the others go on', () => {
    render(<StaleClosure />)
    // One second at a time: the middle counter needs a render between ticks to recreate its interval
    advance(1000)
    advance(1000)
    advance(1000)
    const values = screen.getAllByText(/^\d+$/).map((el) => el.textContent)
    expect(values).toEqual(['1', '3', '3'])
  })
})

describe('TimerIdStorage', () => {
  it('the ref version can be stopped, the variable version cannot', () => {
    render(<TimerIdStorage />)
    const [startVariable, startRef] = screen.getAllByRole('button', { name: 'Avvia' })
    const [stopVariable, stopRef] = screen.getAllByRole('button', { name: 'Ferma' })

    fireEvent.click(startVariable)
    fireEvent.click(startRef)
    advance(2000)
    fireEvent.click(stopVariable)
    fireEvent.click(stopRef)
    advance(3000)

    const [variableSeconds, refSeconds] = screen.getAllByText(/^\d+s$/).map((el) => el.textContent)
    expect(variableSeconds).toBe('5s') // never stopped
    expect(refSeconds).toBe('2s')
  })
})

describe('Stopwatch', () => {
  it('measures, pauses, resumes, records laps and resets', () => {
    render(<Stopwatch />)
    fireEvent.click(screen.getByRole('button', { name: 'Avvia' }))
    advance(1500)
    expect(screen.getByText('00:01.50')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Giro' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pausa' }))
    advance(5000) // paused: time must not move
    expect(screen.getByText('00:01.50', { selector: '.display' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Riprendi' }))
    advance(1000)
    expect(screen.getByText('00:02.50', { selector: '.display' })).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(2) // header + 1 lap

    fireEvent.click(screen.getByRole('button', { name: 'Pausa' }))
    fireEvent.click(screen.getByRole('button', { name: 'Azzera' }))
    expect(screen.getByText('00:00.00')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})

describe('Countdown', () => {
  it('counts down, pauses and announces the end', () => {
    render(<Countdown />)
    expect(screen.getByText('0:10')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Avvia' }))
    advance(3000)
    expect(screen.getByText('0:07')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Pausa' }))
    advance(5000)
    expect(screen.getByText('0:07')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Riprendi' }))
    advance(7000)
    expect(screen.getByText('0:00')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Tempo scaduto!')
  })
})

describe('DebouncedSearch', () => {
  it('searches once, 500 ms after the last key', () => {
    render(<DebouncedSearch />)
    const input = screen.getByRole('textbox', { name: 'Cerca' })
    for (const text of ['r', 're', 'ref']) {
      fireEvent.change(input, { target: { value: text } })
      advance(200)
    }
    expect(screen.queryByRole('list')).not.toBeInTheDocument()

    advance(300)
    expect(screen.getByRole('listitem')).toHaveTextContent('ref')
    expect(screen.getByText(/Tasti premuti/)).toHaveTextContent('Tasti premuti: 3 · ricerche eseguite: 1')
  })
})
