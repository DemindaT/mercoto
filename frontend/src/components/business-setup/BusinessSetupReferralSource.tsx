import {
  REFERRAL_SOURCE_OPTIONS,
  type ReferralSourceId,
} from '../../data/businessSetup'

type Props = {
  value: ReferralSourceId | ''
  error?: string
  onChange: (value: ReferralSourceId) => void
}

export function BusinessSetupReferralSource({ value, error, onChange }: Props) {
  return (
    <div className="bs-setup__referral">
      <p className="bs-setup__eyebrow">Account setup</p>
      <h1 className="bs-setup__title">How did you hear about Mercoto?</h1>

      <ul className="bs-setup__radio-list" role="radiogroup" aria-label="How did you hear about Mercoto">
        {REFERRAL_SOURCE_OPTIONS.map((option) => {
          const selected = value === option.id
          return (
            <li key={option.id}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                className={`bs-setup__radio-option ${selected ? 'bs-setup__radio-option--selected' : ''}`}
                onClick={() => onChange(option.id)}
              >
                <span
                  className={`bs-setup__radio-dot ${selected ? 'bs-setup__radio-dot--selected' : ''}`}
                  aria-hidden
                />
                <span className="bs-setup__radio-label">{option.label}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {error && <p className="bs-setup__error mt-4">{error}</p>}
    </div>
  )
}
