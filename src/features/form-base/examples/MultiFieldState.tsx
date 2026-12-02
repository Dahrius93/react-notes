import { useState, type ChangeEvent } from 'react'

type Values = {
  name: string
  age: string // kept as string: <input type="number"> can be temporarily empty
  country: string
  plan: string
  newsletter: boolean
  notes: string
}

const initialValues: Values = {
  name: '',
  age: '',
  country: 'it',
  plan: 'free',
  newsletter: false,
  notes: '',
}

const plans = ['free', 'pro', 'team']

export function MultiFieldState() {
  const [values, setValues] = useState(initialValues)

  // One handler for every field: the input's `name` says which key to update
  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const field = event.target
    // Checkboxes have `checked`, not `value`. instanceof narrows the type: no cast needed
    const newValue = field instanceof HTMLInputElement && field.type === 'checkbox' ? field.checked : field.value
    setValues((prev) => ({ ...prev, [field.name]: newValue }))
  }

  return (
    <div>
      <form>
        <label>
          Nome
          <input name="name" value={values.name} onChange={handleChange} />
        </label>
        <label>
          Età
          <input name="age" type="number" min={0} value={values.age} onChange={handleChange} />
        </label>
        <label>
          Paese
          <select name="country" value={values.country} onChange={handleChange}>
            <option value="it">Italia</option>
            <option value="ch">Svizzera</option>
            <option value="fr">Francia</option>
          </select>
        </label>
        <fieldset>
          <legend>Piano</legend>
          {plans.map((plan) => (
            <label key={plan}>
              <input type="radio" name="plan" value={plan} checked={values.plan === plan} onChange={handleChange} />
              {plan}
            </label>
          ))}
        </fieldset>
        <label>
          <input name="newsletter" type="checkbox" checked={values.newsletter} onChange={handleChange} />
          Iscrivimi alla newsletter
        </label>
        <label>
          Note
          <textarea name="notes" rows={2} value={values.notes} onChange={handleChange} />
        </label>
      </form>

      <pre>{JSON.stringify(values, null, 2)}</pre>
    </div>
  )
}
