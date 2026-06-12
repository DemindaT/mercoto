import { Check } from 'lucide-react'
import {
  SERVICE_LOCATION_OPTIONS,
  type ServiceLocationType,
} from '../../data/businessSetup'

type Props = {
  value: ServiceLocationType | ''
  onChange: (value: ServiceLocationType) => void
  error?: string
}

export function BusinessSetupServiceLocationOptions({ value, onChange, error }: Props) {
  return (
    <div>
      <div className="bs-setup__option-list" role="radiogroup" aria-label="Where you provide services">
        {SERVICE_LOCATION_OPTIONS.map((option) => {
          const selected = value === option.id
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`bs-setup__option-card ${selected ? 'bs-setup__option-card--selected' : ''}`}
              onClick={() => onChange(option.id)}
            >
              <span className="bs-setup__option-label">{option.label}</span>
              {selected && (
                <span className="bs-setup__option-check" aria-hidden>
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}
            </button>
          )
        })}
      </div>
      {error && <p className="bs-setup__error mt-3">{error}</p>}
    </div>
  )
}
