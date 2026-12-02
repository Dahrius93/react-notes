import * as React from 'react'
import * as JsxRuntime from 'react/jsx-runtime'
import type { ComponentType } from 'react'
import { transform } from 'sucrase'

/** What the code written in the exercise editor may import */
const MODULES: Record<string, unknown> = {
  react: React,
  'react/jsx-runtime': JsxRuntime, // the compiled JSX imports from here
}

export type CompileResult = { ok: true; component: ComponentType } | { ok: false; error: string }

/**
 * Turns the TypeScript + JSX typed in the editor into a component the page can render.
 *  1. sucrase removes the types and turns JSX and `import` into plain JavaScript (`require`)
 *  2. the code runs with `new Function`, getting a tiny `require` that knows only MODULES
 *  3. the component is read from what the code exported
 * Types are NOT checked here: the editor shows type errors, but they don't stop the preview.
 */
export function compileComponent(source: string, exportName: string): CompileResult {
  let code: string
  try {
    code = transform(source, {
      transforms: ['typescript', 'jsx', 'imports'],
      jsxRuntime: 'automatic',
      production: true,
      filePath: `${exportName}.tsx`,
    }).code
  } catch (error) {
    return { ok: false, error: `Errore di sintassi: ${messageOf(error)}` }
  }

  const module = { exports: {} as Record<string, unknown> }
  function require(name: string) {
    if (name in MODULES) return MODULES[name]
    throw new Error(`Qui si può importare solo da 'react': "${name}" non è disponibile.`)
  }

  try {
    // The code typed by the user, in this page only: this is what an online playground does
    new Function('require', 'module', 'exports', code)(require, module, module.exports)
  } catch (error) {
    return { ok: false, error: messageOf(error) }
  }

  const component = module.exports[exportName]
  if (typeof component !== 'function') {
    return { ok: false, error: `Il file deve esportare il componente: export function ${exportName}() { ... }` }
  }
  return { ok: true, component: component as ComponentType }
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
