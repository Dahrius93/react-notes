import type { BoundFunctions, queries } from '@testing-library/dom'
import type { UserEvent } from '@testing-library/user-event'

// What an exercise's tests are made of. Only types and `check`: light enough for the page to
// import; the runner (runTests.ts, with Testing Library) is loaded only when the tests run.

/** Testing Library queries limited to the rendered component: getByRole, queryByText... */
export type Screen = BoundFunctions<typeof queries>

export type TestContext = {
  /** Renders the component (in StrictMode, like the app) and returns the queries to find its elements */
  render: () => Screen
  /** Removes the component from the page, as when its parent stops rendering it */
  unmount: () => void
  /** Clicks and typing, like a real user */
  user: UserEvent
  /** Waits for real time to pass */
  wait: (ms: number) => Promise<void>
  /** Waits until `condition` is true; after `timeout` ms the test fails with `message` */
  waitUntil: (condition: () => boolean, message: string, timeout?: number) => Promise<void>
  /** Keeps the page busy for `ms` milliseconds: no timer can run meanwhile */
  blockPage: (ms: number) => void
  /** How many setInterval started during the test are still running */
  activeIntervals: () => number
}

export type ExerciseTest = {
  /** What the test checks, in plain words: it's the list the user reads */
  name: string
  run: (t: TestContext) => Promise<void>
}

export type TestResult = { passed: true } | { passed: false; message: string }

/** Fails the test with `message` when `condition` is false */
export function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
