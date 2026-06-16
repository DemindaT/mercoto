import { useEffect, useRef, useState } from 'react'
import { PencilIcon } from '../icons'
import type { UserProfile } from '../../data/catalog'
import { uploadUserAvatar } from '../../lib/cloudMedia'
import { displayProfileValue, getNameParts, getProfileInitial } from '../../lib/profile'

type Props = {
  user: UserProfile
  onSave: (patch: Partial<UserProfile>) => void
  onAvatarUploaded?: (avatarUrl: string) => void
  /** Omit avatar + name block when the parent renders its own hero */
  showIdentity?: boolean
  className?: string
  variant?: 'default' | 'business'
}

type FormState = {
  firstName: string
  lastName: string
  phone: string
  email: string
  dateOfBirth: string
  gender: string
}

function toFormState(user: UserProfile): FormState {
  const { firstName, lastName } = getNameParts(user)
  return {
    firstName,
    lastName,
    phone: user.phone ?? '',
    email: user.email,
    dateOfBirth: user.dateOfBirth ?? '',
    gender: user.gender ?? '',
  }
}

export function ProfileDetailsCard({
  user,
  onSave,
  onAvatarUploaded,
  showIdentity = true,
  className = '',
  variant = 'default',
}: Props) {
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [form, setForm] = useState<FormState>(() => toFormState(user))

  useEffect(() => {
    if (!editing) setForm(toFormState(user))
  }, [user, editing])

  const { firstName, lastName } = getNameParts(user)
  const displayName =
    [firstName, lastName].filter(Boolean).join(' ') || user.name

  const save = () => {
    onSave({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim() || undefined,
      email: form.email.trim(),
      dateOfBirth: form.dateOfBirth.trim() || undefined,
      gender: form.gender.trim() || undefined,
    })
    setEditing(false)
  }

  const displayValues: Record<keyof FormState, string> = {
    firstName: displayProfileValue(firstName),
    lastName: displayProfileValue(lastName),
    phone: displayProfileValue(user.phone),
    email: displayProfileValue(user.email),
    dateOfBirth: displayProfileValue(user.dateOfBirth),
    gender: displayProfileValue(user.gender),
  }

  const fields: { label: string; key: keyof FormState; type?: string }[] = [
    { label: 'First name', key: 'firstName' },
    { label: 'Last name', key: 'lastName' },
    { label: 'Mobile number', key: 'phone', type: 'tel' },
    { label: 'Email', key: 'email', type: 'email' },
    { label: 'Date of birth', key: 'dateOfBirth', type: 'date' },
    { label: 'Gender', key: 'gender' },
  ]

  const isBusiness = variant === 'business'
  const cardClass = [
    'profile-card',
    isBusiness ? 'biz-account-profile-card' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const toolbarClass = isBusiness
    ? 'biz-account-profile-card__toolbar'
    : 'profile-card__toolbar'

  return (
    <section className={cardClass}>
      <div className={toolbarClass}>
        {editing ? (
          <div className={isBusiness ? 'biz-account-profile-card__actions' : 'flex gap-2'}>
            <button
              type="button"
              className={
                isBusiness
                  ? 'biz-btn biz-btn--ghost'
                  : 'text-sm font-semibold text-brand-gray-500 hover:text-brand-black'
              }
              onClick={() => {
                setForm(toFormState(user))
                setEditing(false)
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className={
                isBusiness
                  ? 'biz-btn biz-btn--accent'
                  : 'text-sm font-semibold text-brand-primary hover:underline'
              }
              onClick={save}
            >
              Save changes
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={
              isBusiness
                ? 'biz-btn biz-btn--accent'
                : 'text-sm font-semibold text-brand-primary hover:underline'
            }
            onClick={() => setEditing(true)}
          >
            Edit profile
          </button>
        )}
      </div>

      {showIdentity && (
        <div className="profile-card__identity">
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file || !user.id) return
              void (async () => {
                setAvatarUploading(true)
                try {
                  const url = await uploadUserAvatar(file, user.id)
                  onAvatarUploaded?.(url)
                  onSave({ avatarUrl: url })
                } catch (err) {
                  console.error('[ProfileDetailsCard] avatar upload failed', err)
                } finally {
                  setAvatarUploading(false)
                }
              })()
            }}
          />
          <div className="profile-avatar-wrap">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="profile-avatar-image" />
            ) : (
              <div className="profile-avatar-fallback" aria-hidden>
                {getProfileInitial(user)}
              </div>
            )}
            <button
              type="button"
              className="profile-avatar-edit"
              aria-label="Change profile photo"
              disabled={avatarUploading}
              onClick={() => avatarInputRef.current?.click()}
            >
              <PencilIcon className="h-3.5 w-3.5 text-brand-gray-600" />
            </button>
          </div>
          <p className="profile-card__name">{displayName}</p>
        </div>
      )}

      <ul
        className={
          isBusiness ? 'biz-account-profile-card__fields' : 'profile-fields'
        }
      >
        {fields.map(({ label, key, type }) => (
          <li
            key={key}
            className={
              isBusiness ? 'biz-account-profile-card__field' : 'profile-field'
            }
          >
            <span
              className={
                isBusiness
                  ? 'biz-account-profile-card__label'
                  : 'profile-field__label'
              }
            >
              {label}
            </span>
            {editing ? (
              key === 'gender' ? (
                <select
                  className={
                    isBusiness
                      ? 'biz-account-profile-card__input'
                      : 'profile-field__input'
                  }
                  value={form.gender}
                  onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                >
                  <option value="">—</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              ) : (
                <input
                  type={type ?? 'text'}
                  className={
                    isBusiness
                      ? 'biz-account-profile-card__input'
                      : 'profile-field__input'
                  }
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              )
            ) : (
              <span
                className={
                  isBusiness
                    ? 'biz-account-profile-card__value'
                    : 'profile-field__value'
                }
              >
                {displayValues[key]}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
