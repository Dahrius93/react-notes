import { within } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import { createElement, StrictMode, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import type { ExerciseTest, TestContext, TestResult } from './exerciseTest'

/*
 * A tiny test runner that works in the page, on the component written in the exercise editor.
 * Same tools as the real tests (Testing Library queries, user-event), without Vitest:
 * Vitest runs in Node, here everything runs in the browser.
 */

const TEST_TIMEOUT_MS = 8000

export async function runTest(Component: ComponentType, test: ExerciseTest): Promise<TestResult> {
  // Off screen but really in the page: user-event needs elements that can get focus
  const host = document.createElement('div')
  host.style.cssText = 'position: fixed; top: 0; left: -10000px; width: 800px'
  document.body.append(host)

  const state: { root: Root | null; crash: unknown } = { root: null, crash: null }
  const intervals = trackIntervals()

  const t: TestContext = {
    render() {
      state.root = createRoot(host, {
        // An error thrown while rendering: React calls this instead of throwing
        onUncaughtError: (error) => {
          state.crash = error
        },
      })
      const root = state.root
      flushSync(() => root.render(createElement(StrictMode, null, createElement(Component))))
      if (state.crash) throw state.crash
      return within(host)
    },
    unmount() {
      state.root?.unmount()
      state.root = null
    },
    user: userEvent.setup(),
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    async waitUntil(condition, message, timeout = 1500) {
      const start = Date.now()
      while (!condition()) {
        if (state.crash) throw state.crash
        if (Date.now() - start > timeout) throw new Error(message)
        await t.wait(20)
      }
    },
    blockPage(ms) {
      const end = Date.now() + ms
      while (Date.now() < end) {
        // busy: the browser can't run anything else
      }
    },
    activeIntervals: intervals.count,
  }

  try {
    await withTimeout(test.run(t), TEST_TIMEOUT_MS)
    if (state.crash) throw state.crash
    return { passed: true }
  } catch (error) {
    return { passed: false, message: messageOf(state.crash ?? error) }
  } finally {
    try {
      t.unmount()
    } catch {
      // an error in the component's cleanup: the result is already decided
    }
    intervals.restore()
    host.remove()
  }
}

/**
 * Counts the intervals started during a test, by wrapping setInterval and clearInterval.
 * The code of the component calls the global functions, so it calls the wrappers.
 */
function trackIntervals() {
  const realSetInterval = globalThis.setInterval
  const realClearInterval = globalThis.clearInterval
  const active = new Set<unknown>()

  globalThis.setInterval = ((...args: Parameters<typeof setInterval>) => {
    const id = realSetInterval(...args)
    active.add(id)
    return id
  }) as typeof setInterval
  globalThis.clearInterval = ((id?: number) => {
    active.delete(id)
    realClearInterval(id)
  }) as typeof clearInterval

  return {
    count: () => active.size,
    restore() {
      globalThis.setInterval = realSetInterval
      globalThis.clearInterval = realClearInterval
      for (const id of active) realClearInterval(id as number) // intervals left running by a component without cleanup
    },
  }
}

function withTimeout(promise: Promise<void>, ms: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error(`Il test non è finito entro ${ms / 1000} secondi.`)), ms)
    promise.then(
      () => {
        clearTimeout(id)
        resolve()
      },
      (error: unknown) => {
        clearTimeout(id)
        reject(error)
      },
    )
  })
}

function messageOf(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  // Testing Library appends the whole HTML after an empty line: the first paragraph is enough
  return error.message.split('\n\n')[0]
}
