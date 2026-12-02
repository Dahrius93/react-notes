import { useState } from 'react'

type Profile = {
  name: string
  address: { city: string; zip: string }
  preferences: { newsletter: boolean; theme: 'chiaro' | 'scuro' }
  tags: string[]
}

const INITIAL_PROFILE: Profile = {
  name: 'Anna',
  address: { city: 'Torino', zip: '10100' },
  preferences: { newsletter: false, theme: 'chiaro' },
  tags: ['react', 'typescript'],
}

export function NestedObject() {
  const [profile, setProfile] = useState(INITIAL_PROFILE)
  const [newTag, setNewTag] = useState('')

  // Top level: copy the object, replace one field
  function setName(name: string) {
    setProfile({ ...profile, name })
  }

  // One level down: copy EVERY level on the way to the field you change
  function setCity(city: string) {
    setProfile({
      ...profile, // copy of the profile...
      address: {
        ...profile.address, // ...with a copy of the address...
        city, // ...where only city changes
      },
    })
  }

  function toggleNewsletter() {
    setProfile({ ...profile, preferences: { ...profile.preferences, newsletter: !profile.preferences.newsletter } })
  }

  // An array inside the object: the same array operations, then put it back
  function addTag() {
    if (newTag.trim() === '' || profile.tags.includes(newTag.trim())) return
    setProfile({ ...profile, tags: [...profile.tags, newTag.trim()] })
    setNewTag('')
  }

  function removeTag(tag: string) {
    setProfile({ ...profile, tags: profile.tags.filter((t) => t !== tag) })
  }

  return (
    <div className="columns">
      <section>
        <label>
          Nome
          <input value={profile.name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Città
          <input value={profile.address.city} onChange={(e) => setCity(e.target.value)} />
        </label>
        <label>
          <input type="checkbox" checked={profile.preferences.newsletter} onChange={toggleNewsletter} /> Newsletter
        </label>
        <div>
          {profile.tags.map((tag) => (
            <button key={tag} type="button" className="secondary" onClick={() => removeTag(tag)} aria-label={`Rimuovi ${tag}`}>
              {tag} ✕
            </button>
          ))}
        </div>
        <label>
          Nuovo tag
          <input value={newTag} onChange={(e) => setNewTag(e.target.value)} />
        </label>
        <button type="button" onClick={addTag}>
          Aggiungi tag
        </button>
      </section>
      <section>
        <pre>{JSON.stringify(profile, null, 2)}</pre>
      </section>
    </div>
  )
}
