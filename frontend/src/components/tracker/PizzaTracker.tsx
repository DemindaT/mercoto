import type { ServicePhase } from '../../data/catalog'

const TRACKER_STEPS: { id: ServicePhase; label: string }[] = [
  { id: 'checked_in', label: 'Checked In' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'quality_control', label: 'Quality Control' },
  { id: 'ready', label: 'Ready for Pickup' },
]

const PHASE_TO_STEP: Partial<Record<ServicePhase, number>> = {
  checked_in: 0,
  in_progress: 1,
  quality_control: 2,
  ready: 3,
  completed: 4,
}

type Props = {
  phase: ServicePhase
  className?: string
}

export function PizzaTracker({ phase, className = '' }: Props) {
  const resolvedIdx =
    phase === 'completed'
      ? TRACKER_STEPS.length
      : (PHASE_TO_STEP[phase] ?? (phase === 'scheduled' ? -1 : 0))

  const progressPct =
    TRACKER_STEPS.length <= 1
      ? 0
      : (Math.max(0, Math.min(resolvedIdx, TRACKER_STEPS.length - 1)) /
          (TRACKER_STEPS.length - 1)) *
        100

  return (
    <div className={`pizza-tracker ${className}`}>
      <div className="relative mx-2 mt-2">
        <div className="h-2 overflow-hidden rounded-full bg-brand-gray-200">
          <div
            className="h-full rounded-full bg-brand-primary transition-all duration-500 ease-out"
            style={{ width: `${Math.min(100, progressPct)}%` }}
          />
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-1">
        {TRACKER_STEPS.map((step, i) => {
          const done = i < resolvedIdx || phase === 'completed'
          const active = i === resolvedIdx && phase !== 'completed'
          return (
            <li key={step.id} className="flex flex-col items-center text-center">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-colors sm:h-10 sm:w-10 ${
                  done
                    ? 'bg-brand-primary text-white'
                    : active
                      ? 'bg-brand-primary text-white ring-4 ring-brand-primary/25'
                      : 'bg-brand-gray-100 text-brand-gray-400'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span
                className={`mt-2 max-w-[4.5rem] text-[10px] font-semibold leading-tight sm:text-xs ${
                  done || active ? 'text-brand-black' : 'text-brand-gray-400'
                }`}
              >
                {step.label}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
