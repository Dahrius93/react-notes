import { useEffect, useState } from 'react'

function readSize() {
  return { width: window.innerWidth, height: window.innerHeight }
}

export function WindowSize() {
  const [size, setSize] = useState(readSize) // initial value read once, at the first render

  useEffect(() => {
    // A NAMED function: removeEventListener needs the very same function that was added
    function handleResize() {
      setSize(readSize())
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const layout = size.width < 640 ? 'telefono' : size.width < 1024 ? 'tablet' : 'desktop'

  return (
    <div>
      <p className="display">
        {size.width} × {size.height}
      </p>
      <p>
        Layout: <strong>{layout}</strong> <small>(ridimensiona la finestra)</small>
      </p>
    </div>
  )
}
