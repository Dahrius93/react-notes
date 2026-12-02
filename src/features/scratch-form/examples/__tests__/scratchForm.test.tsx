import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ControlledObject } from '../ControlledObject'
import { FormDataTyped } from '../FormDataTyped'
import { FormDataZod } from '../FormDataZod'
import { FromEntriesPitfalls } from '../FromEntriesPitfalls'

describe('FromEntriesPitfalls', () => {
  it('shows what Object.fromEntries loses', async () => {
    const user = userEvent.setup()
    const { container } = render(<FromEntriesPitfalls />)

    await user.click(screen.getByRole('button', { name: 'Confronta' }))

    const [quick, fixed] = [...container.querySelectorAll('pre')].map((pre) => JSON.parse(pre.textContent ?? ''))
    expect(quick).toEqual({ name: 'Ada', age: '36', topics: 'ts' }) // string age, no newsletter, last topic only
    expect(fixed).toEqual({ name: 'Ada', age: 36, newsletter: false, topics: ['react', 'ts'] })
  })
})

describe('ControlledObject', () => {
  it('converts the string state into typed data on submit', async () => {
    const user = userEvent.setup()
    const { container } = render(<ControlledObject />)

    await user.type(screen.getByLabelText('Nome'), 'Ada')
    await user.type(screen.getByLabelText('Età'), '36')
    await user.click(screen.getByLabelText('Newsletter'))
    await user.click(screen.getByRole('button', { name: 'Invia' }))

    const sent = JSON.parse(container.querySelectorAll('pre')[1].textContent ?? '')
    expect(sent).toEqual({ name: 'Ada', email: '', age: 36, role: 'dev', newsletter: true })
    expect(screen.getByLabelText('Nome')).toHaveValue('') // reset
  })
})

describe.each([
  ['FormDataTyped', FormDataTyped, "L'età è obbligatoria"],
  ['FormDataZod', FormDataZod, "L'età è obbligatoria"],
])('%s', (_name, Component, ageRequired) => {
  it('shows the errors, then produces typed data', async () => {
    const user = userEvent.setup()
    const { container } = render(<Component />)
    const name = screen.getByLabelText('Nome')
    const email = screen.getByLabelText('Email')
    const age = screen.getByLabelText('Età')
    const topics = screen.getByRole('group', { name: /Argomenti/ })

    await user.click(screen.getByRole('button', { name: 'Registrati' }))
    expect(screen.getByText('Il nome è obbligatorio')).toBeInTheDocument()
    expect(screen.getByText(ageRequired)).toBeInTheDocument()
    expect(screen.getByText('Scegli almeno un argomento')).toBeInTheDocument()

    await user.type(name, 'Ada')
    await user.type(email, 'ada@example.com')
    await user.type(age, '36')
    await user.click(within(topics).getByLabelText('React'))
    await user.click(within(topics).getByLabelText('TypeScript'))
    await user.click(screen.getByRole('button', { name: 'Registrati' }))

    const sent = JSON.parse(container.querySelector('pre')?.textContent ?? '')
    expect(sent).toEqual({ name: 'Ada', email: 'ada@example.com', age: 36, newsletter: false, topics: ['react', 'ts'] })
    expect(name).toHaveValue('') // form.reset()
  })

  it('rejects an age under 18', async () => {
    const user = userEvent.setup()
    render(<Component />)
    await user.type(screen.getByLabelText('Età'), '12')
    await user.click(screen.getByRole('button', { name: 'Registrati' }))
    expect(screen.getByText('Devi avere almeno 18 anni')).toBeInTheDocument()
  })
})
