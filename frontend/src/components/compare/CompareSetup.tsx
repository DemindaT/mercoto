import { RECOMMENDED_BUSINESSES } from '../../data/home'
import { SERVICE_PACKAGES } from '../../data/flows'
import { COMPARE_GARAGE_COUNT } from '../../data/comparisonMatrix'

type Step = 'garages' | 'service'

type Props = {
  step: Step
  selectedGarageIds: string[]
  packageId: string
  onGarageIdsChange: (ids: string[]) => void
  onPackageIdChange: (id: string) => void
  onStepChange: (step: Step) => void
  onCompare: () => void
}

export function CompareSetup({
  step,
  selectedGarageIds,
  packageId,
  onGarageIdsChange,
  onPackageIdChange,
  onStepChange,
  onCompare,
}: Props) {
  const toggleGarage = (id: string) => {
    if (selectedGarageIds.includes(id)) {
      onGarageIdsChange(selectedGarageIds.filter((x) => x !== id))
      return
    }
    if (selectedGarageIds.length >= COMPARE_GARAGE_COUNT) return
    onGarageIdsChange([...selectedGarageIds, id])
  }

  const canContinueGarages = selectedGarageIds.length === COMPARE_GARAGE_COUNT
  const canCompare = packageId.length > 0

  return (
    <div className="compare-setup space-y-6">
      <div className="flex items-center gap-2 text-sm" aria-label="Comparison setup progress">
        <StepBadge n={1} active={step === 'garages'} done={step === 'service'} />
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold transition-colors ${
            step === 'service'
              ? 'bg-brand-gray-200 text-brand-black'
              : 'bg-brand-gray-100 text-brand-gray-400'
          }`}
          aria-hidden
        >
          →
        </span>
        <StepBadge n={2} active={step === 'service'} done={false} />
      </div>

      {step === 'garages' && (
        <section className="rounded-xl border border-brand-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-brand-black">Choose 3 service centres</h2>
          <p className="mt-1 text-sm text-brand-gray-600">
            Pick exactly three garages you want to compare side by side.
          </p>
          <p className="mt-3 text-sm font-semibold text-brand-primary">
            {selectedGarageIds.length} of {COMPARE_GARAGE_COUNT} selected
          </p>

          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {RECOMMENDED_BUSINESSES.map((b) => {
              const selected = selectedGarageIds.includes(b.id)
              const disabled =
                !selected && selectedGarageIds.length >= COMPARE_GARAGE_COUNT
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleGarage(b.id)}
                    className={`compare-garage-option flex min-h-[5.5rem] w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition-colors sm:min-h-[6rem] sm:p-5 ${
                      selected
                        ? 'border-brand-primary bg-brand-primary/5'
                        : disabled
                          ? 'cursor-not-allowed border-brand-gray-100 bg-brand-gray-50 opacity-60'
                          : 'border-brand-gray-200 bg-white hover:border-brand-primary/40'
                    }`}
                    aria-pressed={selected}
                  >
                    <img
                      alt=""
                      src={b.imageUrl}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover sm:h-16 sm:w-16"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-brand-black">{b.name}</span>
                      <span className="block text-xs text-brand-gray-500">{b.location}</span>
                      <span className="mt-0.5 block text-xs font-medium text-brand-gray-600">
                        ★ {b.rating} · {b.reviewCount} reviews
                      </span>
                    </span>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                        selected
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-brand-gray-300 text-transparent'
                      }`}
                      aria-hidden
                    >
                      ✓
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            disabled={!canContinueGarages}
            className="btn-primary mt-6 w-full sm:w-auto sm:min-w-[12rem] disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => onStepChange('service')}
          >
            Continue
          </button>
        </section>
      )}

      {step === 'service' && (
        <section className="rounded-xl border border-brand-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <button
            type="button"
            className="mb-4 text-sm font-semibold text-brand-primary hover:text-brand-accent"
            onClick={() => onStepChange('garages')}
          >
            ← Change garages
          </button>
          <h2 className="text-lg font-bold text-brand-black">Choose a service</h2>
          <p className="mt-1 text-sm text-brand-gray-600">
            We&apos;ll compare what each centre includes for this specific service.
          </p>

          <ul className="mt-4 space-y-3">
            {SERVICE_PACKAGES.map((pkg) => {
              const active = packageId === pkg.id
              return (
                <li key={pkg.id}>
                  <button
                    type="button"
                    onClick={() => onPackageIdChange(pkg.id)}
                    className={`compare-service-option min-h-[5.5rem] w-full rounded-xl border-2 p-5 text-left transition-colors sm:min-h-[6.25rem] sm:p-6 ${
                      active
                        ? 'border-brand-primary bg-brand-primary/5'
                        : 'border-brand-gray-200 bg-white hover:border-brand-primary/40'
                    }`}
                    aria-pressed={active}
                  >
                    <span className="block text-sm font-bold text-brand-black">{pkg.name}</span>
                    <span className="mt-1 block text-sm text-brand-gray-600">{pkg.description}</span>
                    <span className="mt-2 block text-xs font-semibold text-brand-gray-500">
                      From LKR {pkg.basePriceFrom.toLocaleString()} · ~{pkg.typicalDurationMin} min
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            disabled={!canCompare}
            className="btn-primary mt-6 w-full sm:w-auto sm:min-w-[12rem] disabled:cursor-not-allowed disabled:opacity-50"
            onClick={onCompare}
          >
            Compare now
          </button>
        </section>
      )}
    </div>
  )
}

function StepBadge({
  n,
  active,
  done,
}: {
  n: number
  active: boolean
  done: boolean
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-semibold ${
        active
          ? 'bg-brand-primary text-white'
          : done
            ? 'bg-brand-primary/10 text-brand-primary'
            : 'bg-brand-gray-100 text-brand-gray-500'
      }`}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
          active ? 'bg-white/20' : done ? 'bg-brand-primary/20' : 'bg-brand-gray-200'
        }`}
      >
        {done ? '✓' : n}
      </span>
      {n === 1 ? 'Garages' : 'Service'}
    </span>
  )
}
