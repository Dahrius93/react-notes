import { useEffect, useRef, useState } from 'react'

type CodeEditorProps = {
  /** File name shown to TypeScript (e.g. "Cronometro.tsx"): the extension enables JSX */
  fileName: string
  /** Code at the start. Like `defaultValue` on an <input>: later changes are ignored (remount to reset) */
  defaultValue: string
  onChange: (code: string) => void
  /** Number of TypeScript errors in the file, every time it changes */
  onTypeErrors: (count: number) => void
}

/** The Monaco editor (the one of VS Code), with TypeScript and the React types */
export function CodeEditor({ fileName, defaultValue, onChange, onTypeErrors }: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  // Always the latest callbacks, without recreating the editor when they change
  const callbacksRef = useRef({ onChange, onTypeErrors })
  useEffect(() => {
    callbacksRef.current = { onChange, onTypeErrors }
  })

  // The value at mount: the editor owns the text afterwards
  const [initialValue] = useState(defaultValue)

  useEffect(() => {
    let cancelled = false
    let dispose = () => {}

    import('./monaco')
      .then(({ monaco }) => {
        const host = hostRef.current
        if (cancelled || !host) return

        const uri = monaco.Uri.parse(`file:///${fileName}`)
        monaco.editor.getModel(uri)?.dispose() // left by a previous editor for the same file
        const model = monaco.editor.createModel(initialValue, 'typescript', uri)
        const editor = monaco.editor.create(host, {
          model,
          theme: 'vs-dark',
          fontSize: 13,
          tabSize: 2,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true, // follows the size of the box
          fixedOverflowWidgets: true, // tooltips are not cut by the box
        })

        const contentListener = model.onDidChangeContent(() => callbacksRef.current.onChange(model.getValue()))
        // The TypeScript worker publishes its errors as "markers" on the file
        const markerListener = monaco.editor.onDidChangeMarkers((uris) => {
          if (!uris.some((changed) => changed.toString() === uri.toString())) return
          const errors = monaco.editor.getModelMarkers({ resource: uri }).filter((marker) => marker.severity === monaco.MarkerSeverity.Error)
          callbacksRef.current.onTypeErrors(errors.length)
        })

        dispose = () => {
          contentListener.dispose()
          markerListener.dispose()
          editor.dispose()
          model.dispose()
        }
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('failed')
      })

    return () => {
      cancelled = true
      dispose()
    }
  }, [fileName, initialValue])

  return (
    <div className="relative h-[30rem] bg-[#1e1e1e]">
      <div ref={hostRef} className="h-full" />
      {status !== 'ready' && (
        <p className="absolute inset-0 grid place-items-center text-sm text-zinc-400">
          {status === 'loading' ? 'Carico l’editor…' : 'Non sono riuscito a caricare l’editor.'}
        </p>
      )}
    </div>
  )
}
