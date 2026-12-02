import type { ReactNode } from 'react'

// children = whatever is written BETWEEN the opening and the closing tag.
// ReactNode accepts anything React can render: text, numbers, elements, arrays, null
type PanelProps = {
  title: string
  children: ReactNode
}

function Panel({ title, children }: PanelProps) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

type NoticeProps = {
  type: 'info' | 'error'
  children: ReactNode
}

function Notice({ type, children }: NoticeProps) {
  return <p className={type === 'error' ? 'error' : undefined}>{type === 'error' ? '✗ ' : 'ℹ '}{children}</p>
}

export function ChildrenProp() {
  return (
    <div className="columns">
      <Panel title="Solo testo">Il contenuto è una stringa.</Panel>

      <Panel title="Elementi HTML">
        <p>Un paragrafo,</p>
        <ul>
          <li>una lista,</li>
          <li>qualsiasi cosa.</li>
        </ul>
      </Panel>

      <Panel title="Altri componenti">
        <Notice type="info">Il Panel non sa cosa contiene.</Notice>
        <Notice type="error">E nemmeno gli interessa.</Notice>
      </Panel>
    </div>
  )
}
