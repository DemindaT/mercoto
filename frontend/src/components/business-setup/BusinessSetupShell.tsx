import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { BUSINESS_SETUP_STEP_COUNT } from '../../data/businessSetup'

type BusinessSetupShellProps = {
  step: number
  onContinue: () => void
  onBack?: () => void
  onClose?: () => void
  continueDisabled?: boolean
  continueLabel?: string
  wide?: boolean
  children: ReactNode
}

export function BusinessSetupShell({
  step,
  onContinue,
  onBack,
  onClose,
  continueDisabled = false,
  continueLabel = 'Continue',
  wide = false,
  children,
}: BusinessSetupShellProps) {
  return (
    <div className="bs-setup">
      <header className="bs-setup__header">
        <div
          className="bs-setup__progress"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={BUSINESS_SETUP_STEP_COUNT}
          aria-label={`Setup step ${step} of ${BUSINESS_SETUP_STEP_COUNT}`}
        >
          {Array.from({ length: BUSINESS_SETUP_STEP_COUNT }, (_, i) => {
            const n = i + 1
            const className =
              n < step
                ? 'bs-setup__progress-segment bs-setup__progress-segment--done'
                : n === step
                  ? 'bs-setup__progress-segment bs-setup__progress-segment--active'
                  : 'bs-setup__progress-segment'
            return <span key={n} className={className} />
          })}
        </div>

        <div className="bs-setup__toolbar">
          {step > 1 && onBack ? (
            <button
              type="button"
              className="bs-setup__back"
              aria-label="Go back"
              onClick={onBack}
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2} aria-hidden />
            </button>
          ) : (
            <span className="bs-setup__back-placeholder" aria-hidden />
          )}

          <div className="bs-setup__toolbar-actions">
            {onClose && (
              <button type="button" className="bs-setup__close" onClick={onClose}>
                Close
              </button>
            )}
            <button
              type="button"
              className="bs-setup__continue"
              disabled={continueDisabled}
              onClick={onContinue}
            >
              {continueLabel}
              <ArrowRight className="h-4 w-4" strokeWidth={2.25} aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <main
        className={`bs-setup__main bs-setup__card-enter ${wide ? 'bs-setup__main--wide' : ''}`}
      >
        {children}
      </main>
    </div>
  )
}
