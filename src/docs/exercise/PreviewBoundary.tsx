import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

/**
 * Catches the errors thrown while rendering the code typed in the editor,
 * so a mistake shows a message instead of breaking the whole page.
 * Error boundaries can only be class components. Remount it (new `key`) to try again.
 */
export class PreviewBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  render() {
    if (this.state.error) {
      return <pre className="whitespace-pre-wrap text-red-600 dark:text-red-400">Errore durante il render: {this.state.error.message}</pre>
    }
    return this.props.children
  }
}
