import { useEffect, useState } from 'react'

type Settings = { theme: 'chiaro' | 'scuro'; fontSize: number; notifications: boolean }

const STORAGE_KEY = 'react-notes:scratch-browser:settings'
const DEFAULT_SETTINGS: Settings = { theme: 'chiaro', fontSize: 16, notifications: true }

// What is in localStorage may be anything: written by an older version of the app,
// edited by hand in DevTools... Check the shape before trusting it
function isSettings(value: unknown): value is Settings {
  return (
    typeof value === 'object' &&
    value !== null &&
    'theme' in value &&
    (value.theme === 'chiaro' || value.theme === 'scuro') &&
    'fontSize' in value &&
    typeof value.fontSize === 'number' &&
    'notifications' in value &&
    typeof value.notifications === 'boolean'
  )
}

function loadSettings(): Settings {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return DEFAULT_SETTINGS // never saved
  try {
    const parsed: unknown = JSON.parse(raw) // throws SyntaxError if raw is not valid JSON
    return isSettings(parsed) ? parsed : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

function SettingsForm() {
  // useState(loadSettings), NOT useState(loadSettings()): passing the function
  // makes React call it only at the first render, instead of at every render
  const [settings, setSettings] = useState(loadSettings)
  // What was in localStorage when the component appeared, just to show it
  const [rawAtStart] = useState(() => localStorage.getItem(STORAGE_KEY))

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)) // object → string
  }, [settings])

  return (
    <div>
      <label>
        Tema
        <select value={settings.theme} onChange={(e) => setSettings({ ...settings, theme: e.target.value === 'scuro' ? 'scuro' : 'chiaro' })}>
          <option value="chiaro">Chiaro</option>
          <option value="scuro">Scuro</option>
        </select>
      </label>
      <label>
        Dimensione del testo: {settings.fontSize}px
        <input type="range" min={12} max={24} value={settings.fontSize} onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })} />
      </label>
      <label>
        <input type="checkbox" checked={settings.notifications} onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })} />
        Notifiche
      </label>
      <p>
        <small>Letto all'avvio: {rawAtStart === null ? 'niente (chiave assente)' : rawAtStart}</small>
      </p>
    </div>
  )
}

export function LocalStorageJson() {
  // Changing the key remounts SettingsForm: it reads localStorage again, as after a page reload
  const [mountKey, setMountKey] = useState(0)

  function simulate(raw: string) {
    localStorage.setItem(STORAGE_KEY, raw)
    setMountKey(mountKey + 1)
  }

  return (
    <div>
      <SettingsForm key={mountKey} />
      <button type="button" className="secondary" onClick={() => setMountKey(mountKey + 1)}>
        Ricarica il componente
      </button>
      <button type="button" className="secondary" onClick={() => simulate('{"theme": "scuro", ')}>
        Salva un JSON rotto e ricarica
      </button>
      <button type="button" className="secondary" onClick={() => simulate('{"theme": "viola", "fontSize": "grande"}')}>
        Salva una forma sbagliata e ricarica
      </button>
    </div>
  )
}
