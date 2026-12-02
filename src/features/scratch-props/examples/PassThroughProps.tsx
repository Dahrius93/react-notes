import { useState, type ComponentProps } from 'react'

// ComponentProps<'button'> = every prop a <button> accepts (onClick, disabled, type, aria-*...).
// With & we add our own
type MyButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary'
}

// ...rest collects all the props we did not name, and {...rest} passes them to the <button>
function MyButton({ variant = 'primary', type = 'button', className, ...rest }: MyButtonProps) {
  // Our class plus any class passed from outside
  const classes = [variant === 'secondary' ? 'secondary' : '', className ?? ''].join(' ').trim()
  return <button type={type} className={classes || undefined} {...rest} />
}

export function PassThroughProps() {
  const [clicks, setClicks] = useState(0)

  return (
    <div>
      <MyButton onClick={() => setClicks(clicks + 1)}>Cliccato {clicks} volte</MyButton>
      <MyButton variant="secondary" onClick={() => setClicks(0)} disabled={clicks === 0}>
        Azzera
      </MyButton>
      <MyButton title="Il title è una prop di <button>: passa senza scriverla nel tipo" aria-label="Info">
        ?
      </MyButton>
    </div>
  )
}
