import * as monaco from 'monaco-editor'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import TypeScriptWorker from 'monaco-editor/languages/features/typescript/ts.worker?worker'
// The React types, read as text from node_modules: the editor's TypeScript needs them
// to know what `useState` is (autocomplete, errors). Same files VS Code uses.
import cssTypes from '/node_modules/csstype/index.d.ts?raw'
import reactGlobalTypes from '/node_modules/@types/react/global.d.ts?raw'
import reactTypes from '/node_modules/@types/react/index.d.ts?raw'
import jsxRuntimeTypes from '/node_modules/@types/react/jsx-runtime.d.ts?raw'

/*
 * Monaco is the editor of VS Code. Loaded only by the exercises (dynamic import): it's big.
 * Its heavy work (TypeScript) runs in web workers, created by Vite from these `?worker` imports.
 */
self.MonacoEnvironment = {
  getWorker(_workerId, label) {
    return label === 'typescript' || label === 'javascript' ? new TypeScriptWorker() : new EditorWorker()
  },
}

const { typescriptDefaults, ScriptTarget, ModuleKind, ModuleResolutionKind, JsxEmit } = monaco.typescript

// Like the project's tsconfig, as far as an editor with one file needs
typescriptDefaults.setCompilerOptions({
  target: ScriptTarget.ES2020,
  lib: ['es2023', 'dom'],
  module: ModuleKind.ESNext,
  moduleResolution: ModuleResolutionKind.NodeJs,
  jsx: JsxEmit.ReactJSX,
  strict: true,
  allowNonTsExtensions: true,
})

for (const [content, path] of [
  [reactTypes, 'node_modules/@types/react/index.d.ts'],
  [reactGlobalTypes, 'node_modules/@types/react/global.d.ts'],
  [jsxRuntimeTypes, 'node_modules/@types/react/jsx-runtime.d.ts'],
  [cssTypes, 'node_modules/csstype/index.d.ts'],
]) {
  typescriptDefaults.addExtraLib(content, `file:///${path}`)
}

export { monaco }
