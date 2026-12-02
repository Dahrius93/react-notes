import { useState } from 'react'

type FieldProps = {
  value: string
  onChange: (value: string) => void
}

// ✓ Defined OUTSIDE: the same function at every render
function Field({ value, onChange }: FieldProps) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Scrivi una frase" />
}

function WithInnerComponent() {
  const [text, setText] = useState('')

  // ✗ Defined INSIDE: every render creates a NEW function, so for React it is a different
  // component. It throws the old one away (and the DOM input with it) and mounts a new one:
  // the input loses the focus after every key
  function InnerField() {
    return <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrivi una frase" />
  }

  // The linter catches it ("cannot create components during render"): silenced on purpose
  // oxlint-disable-next-line react/static-components
  return <InnerField />
}

function WithOuterComponent() {
  const [text, setText] = useState('')
  return <Field value={text} onChange={setText} />
}

export function NestedDefinition() {
  return (
    <div className="columns">
      <section>
        <h3>✗ Componente definito dentro un altro</h3>
        <WithInnerComponent />
      </section>
      <section>
        <h3>✓ Componente definito fuori</h3>
        <WithOuterComponent />
      </section>
    </div>
  )
}
