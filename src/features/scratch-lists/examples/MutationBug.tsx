import { useState } from 'react'

export function MutationBug() {
  const [fruits, setFruits] = useState(['Mela', 'Pera'])

  function addWrong() {
    // ✗ push changes the SAME array that is already in the state.
    // setFruits receives that same array: React compares old and new with ===,
    // sees no difference and does not re-render. The data changed, the screen did not
    // The linter catches it ("value cannot be modified"): silenced on purpose
    // oxlint-disable-next-line react/immutability
    fruits.push('Kiwi')
    setFruits(fruits)
  }

  function addRight() {
    // ✓ A NEW array: different from the old one, so React re-renders
    setFruits([...fruits, 'Banana'])
  }

  return (
    <div>
      <button type="button" className="secondary" onClick={addWrong}>
        ✗ push('Kiwi')
      </button>
      <button type="button" onClick={addRight}>
        ✓ [...fruits, 'Banana']
      </button>
      <p>{fruits.join(', ')}</p>
      <small>Premi ✗ due volte: non cambia niente. Poi premi ✓: compaiono anche i Kiwi "nascosti".</small>
    </div>
  )
}
