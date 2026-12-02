import { describe, expect, it } from 'vitest'
import { compileComponent } from '@/docs/exercise/compile'
import type { ExerciseTest } from '@/docs/exercise/exerciseTest'
import { runTest } from '@/docs/exercise/runTests'
import starter from '../Cronometro.starter.tsx?raw'
import solutionSource from '../Cronometro.tsx?raw'
import { cronometroTests } from '../cronometroTests'

// The exercise's own tests use real time (a few seconds in all)
const TIMEOUT = 30_000

async function runAll(component: Parameters<typeof runTest>[0], tests: ExerciseTest[]) {
  const results = []
  for (const test of tests) results.push({ name: test.name, ...(await runTest(component, test)) })
  return results
}

describe('Esercizio: il cronometro', () => {
  it(
    'the solution, compiled from its source as the editor does, passes every test',
    async () => {
      const compiled = compileComponent(solutionSource, 'Cronometro')
      if (!compiled.ok) throw new Error(compiled.error)
      const results = await runAll(compiled.component, cronometroTests)
      expect(results.filter((result) => !result.passed)).toEqual([])
    },
    TIMEOUT,
  )

  it(
    'the starter compiles, renders, and fails the tests that need the TODOs',
    async () => {
      const compiled = compileComponent(starter, 'Cronometro')
      if (!compiled.ok) throw new Error(compiled.error)
      const results = await runAll(compiled.component, cronometroTests)
      expect(results[0].passed).toBe(true) // the initial screen is already right
      expect(results[1]).toMatchObject({ passed: false, message: expect.stringContaining('non scorre') })
    },
    TIMEOUT,
  )
})

describe('compileComponent', () => {
  it('reports syntax errors, forbidden imports and a missing export', () => {
    expect(compileComponent('export function A() { return <div> }', 'A')).toMatchObject({ ok: false, error: expect.stringContaining('sintassi') })
    // `z` must be used: an unused import is removed while compiling
    expect(compileComponent("import { z } from 'zod'\nexport const s = z.string()\nexport function A() { return null }", 'A')).toMatchObject({
      ok: false,
      error: expect.stringContaining("solo da 'react'"),
    })
    expect(compileComponent('export function B() { return null }', 'A')).toMatchObject({ ok: false, error: expect.stringContaining('export function A') })
  })
})
