import { useState } from 'react'

// The tabs as data: adding one = adding an item here
const TABS = [
  { id: 'profile', label: 'Profilo' },
  { id: 'orders', label: 'Ordini' },
  { id: 'settings', label: 'Impostazioni' },
] as const // as const: the ids become the literal types 'profile' | 'orders' | 'settings'

type TabId = (typeof TABS)[number]['id']

export function Tabs() {
  // The only state: which tab is active
  const [activeTab, setActiveTab] = useState<TabId>('profile')

  return (
    <div>
      <div role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeTab}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Only the active panel is rendered */}
      <div role="tabpanel">
        {activeTab === 'profile' && <p>Anna Rossi · anna@example.com</p>}
        {activeTab === 'orders' && (
          <ul>
            <li>#1021 · Tastiera · consegnato</li>
            <li>#1034 · Mouse · in viaggio</li>
          </ul>
        )}
        {activeTab === 'settings' && (
          <label>
            <input type="checkbox" /> Ricevi la newsletter
          </label>
        )}
      </div>
    </div>
  )
}
