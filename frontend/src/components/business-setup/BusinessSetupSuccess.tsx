import { Check } from 'lucide-react'
import { BUSINESS_SETUP_SUCCESS } from '../../data/businessSetup'

type Props = {
  onDone: () => void
}

export function BusinessSetupSuccess({ onDone }: Props) {
  return (
    <div className="bs-setup bs-setup--success">
      <div className="bs-setup-success">
        <div className="bs-setup-success__icon-wrap" aria-hidden>
          <span className="bs-setup-success__ring bs-setup-success__ring--outer" />
          <span className="bs-setup-success__ring bs-setup-success__ring--inner" />
          <span className="bs-setup-success__orb">
            <Check className="bs-setup-success__check" strokeWidth={3} />
          </span>
        </div>

        <h1 className="bs-setup-success__title">{BUSINESS_SETUP_SUCCESS.title}</h1>
        <p className="bs-setup-success__subtitle">{BUSINESS_SETUP_SUCCESS.subtitle}</p>

        <button type="button" className="bs-setup-success__done" onClick={onDone}>
          Done
        </button>
      </div>
    </div>
  )
}
