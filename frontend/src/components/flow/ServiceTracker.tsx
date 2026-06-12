import type { BookingTrackerEvent, ServicePhase } from '../../data/catalog'
import { PizzaTracker } from '../tracker/PizzaTracker'
import { VisualProofFeed } from '../tracker/VisualProofFeed'

type Props = {
  phase: ServicePhase
  events?: BookingTrackerEvent[]
}

export function ServiceTracker({ phase, events = [] }: Props) {
  return (
    <div className="rounded-xl border border-brand-gray-200 bg-white p-5">
      <h3 className="text-sm font-bold text-brand-black">Live service tracker</h3>
      <p className="mt-1 text-xs text-brand-gray-500">
        Real-time progress from the garage bay.
      </p>
      <div className="mt-5">
        <PizzaTracker phase={phase} />
      </div>
      <div className="mt-6 border-t border-brand-gray-100 pt-5">
        <VisualProofFeed events={events} />
      </div>
    </div>
  )
}
