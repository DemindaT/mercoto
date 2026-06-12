import { useState } from 'react'
import { BriefcaseIcon, HomeIcon, PlusIcon } from '../icons'
import type { UserAddresses } from '../../data/catalog'

type Props = {
  addresses?: UserAddresses
  onSave: (addresses: UserAddresses) => void
}

type Slot = 'home' | 'work'

const SLOTS: {
  key: Slot
  label: string
  placeholder: string
  Icon: typeof HomeIcon
}[] = [
  { key: 'home', label: 'Home', placeholder: 'Add a home address', Icon: HomeIcon },
  { key: 'work', label: 'Work', placeholder: 'Add a work address', Icon: BriefcaseIcon },
]

export function ProfileAddressesCard({ addresses = {}, onSave }: Props) {
  const [editing, setEditing] = useState<Slot | null>(null)
  const [draft, setDraft] = useState('')

  const openEdit = (slot: Slot) => {
    setEditing(slot)
    setDraft(addresses[slot] ?? '')
  }

  const saveSlot = () => {
    if (!editing) return
    onSave({ ...addresses, [editing]: draft.trim() || undefined })
    setEditing(null)
    setDraft('')
  }

  const cancelEdit = () => {
    setEditing(null)
    setDraft('')
  }

  const addCustom = () => {
    const label = window.prompt('Address label (e.g. Other)')
    if (!label?.trim()) return
    const value = window.prompt('Address')
    if (!value?.trim()) return
    const key = label.trim().toLowerCase() as Slot
    if (key === 'home' || key === 'work') {
      onSave({ ...addresses, [key]: value.trim() })
    }
  }

  return (
    <section className="profile-card profile-card--addresses">
      <h2 className="profile-card__heading">My addresses</h2>

      <ul className="profile-address-list">
        {SLOTS.map(({ key, label, placeholder, Icon }) => {
          const value = addresses[key]
          const isEditing = editing === key

          return (
            <li key={key}>
              {isEditing ? (
                <div className="profile-address-edit">
                  <span className="profile-address-edit__label">{label}</span>
                  <textarea
                    className="profile-address-edit__input"
                    rows={2}
                    value={draft}
                    placeholder={placeholder}
                    onChange={(e) => setDraft(e.target.value)}
                    autoFocus
                  />
                  <div className="profile-address-edit__actions">
                    <button
                      type="button"
                      className="text-sm font-semibold text-brand-gray-500"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="text-sm font-semibold text-brand-primary"
                      onClick={saveSlot}
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="profile-address-row"
                  onClick={() => openEdit(key)}
                >
                  <span className="profile-address-row__icon" aria-hidden>
                    <Icon className="h-5 w-5 text-brand-primary" />
                  </span>
                  <span className="profile-address-row__text">
                    <span className="profile-address-row__title">{label}</span>
                    <span className="profile-address-row__hint">
                      {value?.trim() || placeholder}
                    </span>
                  </span>
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <button type="button" className="profile-address-add" onClick={addCustom}>
        <PlusIcon className="h-4 w-4" />
        Add
      </button>
    </section>
  )
}
