import { useState } from 'react'

type Task = { id: number; text: string; done: boolean; urgent: boolean }

const INITIAL_TASKS: Task[] = [
  { id: 1, text: 'Comprare il latte', done: false, urgent: true },
  { id: 2, text: 'Rispondere alle email', done: true, urgent: false },
  { id: 3, text: 'Prenotare il dentista', done: false, urgent: false },
]

export function ConditionalClasses() {
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  function toggleDone(id: number) {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
  }

  return (
    <ul>
      {tasks.map((task) => {
        // Several optional classes: put them in an array, drop the empty ones, join with spaces
        const classes = [task.done && 'done', task.urgent && !task.done && 'highlight', task.id === selectedId && 'selected']
          .filter(Boolean)
          .join(' ')

        return (
          <li key={task.id}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => toggleDone(task.id)} />
              {/* className="" would leave an empty attribute: undefined removes it */}
              <span className={classes || undefined}>{task.text}</span>
            </label>
            {/* One condition, one class: a ternary is enough */}
            <button
              type="button"
              className={task.id === selectedId ? undefined : 'secondary'}
              onClick={() => setSelectedId(task.id === selectedId ? null : task.id)}
            >
              {task.id === selectedId ? 'Deseleziona' : 'Seleziona'}
            </button>
            {/* An inline style can depend on state too: the value is an object */}
            <small style={{ opacity: task.done ? 0.4 : 1 }}>{task.urgent ? ' urgente' : ' normale'}</small>
          </li>
        )
      })}
    </ul>
  )
}
