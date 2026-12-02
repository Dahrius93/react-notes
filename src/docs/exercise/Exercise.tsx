import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { CodeBlock } from '../CodeBlock'
import { CodeEditor } from './CodeEditor'
import type { CompileResult } from './compile'
import { PreviewBoundary } from './PreviewBoundary'
import type { ExerciseTest, TestResult } from './exerciseTest'

type ExerciseProps = {
  /** Unique: the code you write is saved in localStorage under this id */
  id: string
  title: string
  /** The component to write: the file is called `<name>.tsx` and must export it */
  componentName: string
  /** Code at the start, with the TODOs */
  starter: string
  solution: { code: string; Component: ComponentType }
  tests: ExerciseTest[]
  hints: ReactNode[]
  /** The assignment: what to build and the requirements */
  children: ReactNode
}

type Compiled = CompileResult & { version: number }

const COMPILE_DELAY_MS = 400

/**
 * An exercise in the page: assignment, expected result, then an editor
 * with a live preview of your component and the tests that check it.
 */
export function Exercise({ id, title, componentName, starter, solution, tests, hints, children }: ExerciseProps) {
  const storageKey = `react-notes:exercise:${id}`
  // null = not started. Started exercises are saved: you find your code after a reload
  const [code, setCode] = useState<string | null>(() => localStorage.getItem(storageKey))
  const [editorKey, setEditorKey] = useState(0)
  const [compiled, setCompiled] = useState<Compiled | null>(null)
  const [typeErrors, setTypeErrors] = useState<number | null>(null)
  const [results, setResults] = useState<(TestResult | undefined)[]>([])
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (code === null) return
    localStorage.setItem(storageKey, code)
    // Compile when you stop typing for a moment, not at every key
    let cancelled = false
    const timeoutId = setTimeout(async () => {
      // Loaded only when needed: the compiler is not small
      const { compileComponent } = await import('./compile')
      if (cancelled) return
      setCompiled((previous) => ({ ...compileComponent(code, componentName), version: (previous?.version ?? 0) + 1 }))
      setResults([]) // the code changed: old results don't apply any more
    }, COMPILE_DELAY_MS)
    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [code, storageKey, componentName])

  function start() {
    setCode(starter)
  }

  function restart() {
    if (!window.confirm('Ricominciare dal codice di partenza? Quello che hai scritto andrà perso.')) return
    setCode(starter)
    setEditorKey(editorKey + 1) // a new editor, with the starter code
  }

  async function runAll() {
    if (!compiled?.ok) return
    setRunning(true)
    setResults([])
    const { runTest } = await import('./runTests')
    for (const [index, test] of tests.entries()) {
      const result = await runTest(compiled.component, test)
      setResults((previous) => {
        const next = [...previous]
        next[index] = result
        return next
      })
    }
    setRunning(false)
  }

  const passed = results.filter((result) => result?.passed).length
  const allPassed = passed === tests.length

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-violet-300 dark:ring-violet-800">
      <header className="flex items-center gap-2 border-b border-violet-200 bg-violet-50 px-4 py-2 dark:border-violet-900 dark:bg-violet-950/40">
        <span aria-hidden>✎</span>
        <h3 className="text-sm font-semibold text-violet-900 dark:text-violet-200">Esercizio: {title}</h3>
      </header>

      <div className="space-y-6 p-4 sm:p-6">
        <div className="prose-notes">{children}</div>

        <Panel title="Come deve venire" note="la soluzione, da provare">
          <div className="plain-html">
            <solution.Component />
          </div>
        </Panel>

        {code === null ? (
          <>
            <TestList tests={tests} results={[]} />
            <button type="button" onClick={start} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700">
              Inizia l’esercizio
            </button>
          </>
        ) : (
          <>
            <div className="overflow-hidden rounded-xl ring-1 ring-zinc-800">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-zinc-900 px-4 py-2 text-xs">
                <span className="font-mono text-zinc-300">{componentName}.tsx</span>
                <span className="flex items-center gap-3">
                  <TypeErrors count={typeErrors} />
                  <button type="button" onClick={restart} className="rounded px-2 py-1 text-zinc-400 hover:bg-white/10 hover:text-white">
                    Ricomincia
                  </button>
                </span>
              </div>
              <CodeEditor key={editorKey} fileName={`${componentName}.tsx`} defaultValue={code} onChange={setCode} onTypeErrors={setTypeErrors} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Panel title="Il tuo componente" note="si aggiorna mentre scrivi">
                {compiled === null ? (
                  <p className="text-sm text-zinc-500">Compilo…</p>
                ) : compiled.ok ? (
                  <PreviewBoundary key={compiled.version}>
                    <div className="plain-html">
                      <compiled.component />
                    </div>
                  </PreviewBoundary>
                ) : (
                  <pre className="whitespace-pre-wrap text-sm text-red-600 dark:text-red-400">{compiled.error}</pre>
                )}
              </Panel>

              <Panel
                title="Test"
                note={results.length > 0 ? `${passed} su ${tests.length} passati` : undefined}
                action={
                  <button
                    type="button"
                    onClick={runAll}
                    disabled={running || !compiled?.ok}
                    className="rounded-lg bg-violet-600 px-3 py-1 text-xs font-medium text-white hover:bg-violet-700 disabled:opacity-50"
                  >
                    {running ? 'In corso…' : 'Esegui i test'}
                  </button>
                }
              >
                <TestList tests={tests} results={results} />
                {allPassed && (
                  <p role="status" className="mt-4 font-medium text-emerald-700 dark:text-emerald-400">
                    🎉 Tutti i test passano: esercizio completato!
                  </p>
                )}
              </Panel>
            </div>
          </>
        )}

        <div className="space-y-2">
          {hints.map((hint, i) => (
            <details key={i} className="rounded-lg px-4 py-2 text-sm ring-1 ring-zinc-200 dark:ring-zinc-800">
              <summary className="cursor-pointer font-medium">Suggerimento {i + 1}</summary>
              <div className="prose-notes mt-2 text-sm">{hint}</div>
            </details>
          ))}
          <details className="rounded-lg px-4 py-2 text-sm ring-1 ring-zinc-200 dark:ring-zinc-800">
            <summary className="cursor-pointer font-medium">Mostra la soluzione</summary>
            <CodeBlock code={solution.code} filename={`${componentName}.tsx`} className="mt-2" />
          </details>
        </div>
      </div>
    </div>
  )
}

function Panel({ title, note, action, children }: { title: string; note?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl ring-1 ring-zinc-200 dark:ring-zinc-800">
      <header className="flex items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {title} {note && <small className="font-normal text-zinc-500">· {note}</small>}
        </h4>
        {action}
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

function TestList({ tests, results }: { tests: ExerciseTest[]; results: (TestResult | undefined)[] }) {
  return (
    <ul aria-label="Test" className="space-y-2 text-sm">
      {tests.map((test, i) => {
        const result = results[i]
        return (
          <li key={test.name} className="flex gap-2">
            <span aria-hidden className={cn('w-4 shrink-0', result?.passed === true && 'text-emerald-600', result?.passed === false && 'text-red-600')}>
              {result === undefined ? '○' : result.passed ? '✓' : '✗'}
            </span>
            <span>
              {test.name}
              {result && !result.passed && <span className="mt-1 block text-red-600 dark:text-red-400">{result.message}</span>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function TypeErrors({ count }: { count: number | null }) {
  if (count === null) return null
  return count === 0 ? (
    <span className="text-emerald-400">TypeScript ✓</span>
  ) : (
    <span className="text-amber-400" title="Passa il mouse sulle parti sottolineate in rosso">
      TypeScript: {count} {count === 1 ? 'errore' : 'errori'}
    </span>
  )
}
