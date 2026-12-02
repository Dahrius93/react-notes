// A component is a function that returns JSX.
// Its name MUST start with a capital letter: <greeting /> is an HTML tag, <Greeting /> is a component
function Greeting() {
  return <p>Ciao!</p>
}

// Props are the arguments of a component. React collects the attributes written in
// <Welcome name="Anna" /> into ONE object ({ name: 'Anna' }) and passes it as the first parameter
function Welcome(props: { name: string }) {
  return <p>Benvenuta, {props.name}!</p>
}

// The same, with destructuring: the usual way to write it
function Goodbye({ name }: { name: string }) {
  return <p>Ciao ciao, {name}.</p>
}

export function FirstComponent() {
  return (
    <div>
      {/* Each use is a separate copy of the component */}
      <Greeting />
      <Greeting />
      <Welcome name="Anna" />
      <Welcome name="Marta" />
      <Goodbye name="Luca" />
    </div>
  )
}
