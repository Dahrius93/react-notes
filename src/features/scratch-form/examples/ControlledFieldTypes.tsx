import { useState } from 'react'

const allTopics = ['React', 'TypeScript', 'CSS']

export function ControlledFieldTypes() {
  const [name, setName] = useState('') // text → string
  const [age, setAge] = useState('') // number → STILL a string: the user must be able to clear it
  const [country, setCountry] = useState('it') // select → string (the value of the chosen <option>)
  const [notes, setNotes] = useState('') // textarea → string
  const [newsletter, setNewsletter] = useState(false) // single checkbox → boolean
  const [plan, setPlan] = useState('free') // radio group → string (the value of the chosen radio)
  const [topics, setTopics] = useState<string[]>([]) // many checkboxes → array of the checked values

  function toggleTopic(topic: string, checked: boolean) {
    // Never push into the state array: build a new array
    setTopics((prev) => (checked ? [...prev, topic] : prev.filter((t) => t !== topic)))
  }

  return (
    <div>
      <form>
        <label>
          Nome
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <label>
          Età
          <input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        </label>

        <label>
          Paese
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="it">Italia</option>
            <option value="fr">Francia</option>
            <option value="es">Spagna</option>
          </select>
        </label>

        <label>
          Note
          {/* In React a textarea uses value, like an input (not children) */}
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>

        {/* Checkbox: checked + e.target.checked (NOT value) */}
        <label>
          <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} />
          Iscrivimi alla newsletter
        </label>

        {/* Radio: same name, each one is checked when the state equals its value */}
        <fieldset>
          <legend>Piano</legend>
          {['free', 'pro'].map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="plan"
                value={option}
                checked={plan === option}
                onChange={(e) => setPlan(e.target.value)}
              />
              {option}
            </label>
          ))}
        </fieldset>

        {/* Many checkboxes: each one is checked when its value is in the array */}
        <fieldset>
          <legend>Argomenti</legend>
          {allTopics.map((topic) => (
            <label key={topic}>
              <input
                type="checkbox"
                checked={topics.includes(topic)}
                onChange={(e) => toggleTopic(topic, e.target.checked)}
              />
              {topic}
            </label>
          ))}
        </fieldset>
      </form>

      {/* The state, live: note that age is a string */}
      <pre>{JSON.stringify({ name, age, country, notes, newsletter, plan, topics }, null, 2)}</pre>
    </div>
  )
}
