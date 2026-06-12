import type { BookingTrackerEvent } from '../../data/catalog'

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString('en-LK', {
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

type Props = {
  events: BookingTrackerEvent[]
}

export function VisualProofFeed({ events }: Props) {
  const mediaEvents = events.filter((e) => e.imageUrl || e.detail)

  if (mediaEvents.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-brand-gray-200 py-8 text-center text-sm text-brand-gray-500">
        Visual updates from the bay will appear here in real time.
      </p>
    )
  }

  return (
    <ul className="visual-proof-feed space-y-4">
      {mediaEvents.map((e, i) => (
        <li key={e.id} className="relative flex gap-4 pl-6">
          <span className="absolute left-0 top-2 flex h-3 w-3 rounded-full bg-brand-primary ring-4 ring-brand-primary/15" />
          {i < mediaEvents.length - 1 && (
            <span className="absolute left-[5px] top-5 h-[calc(100%+0.5rem)] w-0.5 bg-brand-gray-200" />
          )}
          <div className="min-w-0 flex-1 rounded-xl border border-brand-gray-200 bg-white p-3 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold text-brand-black">{e.title}</p>
              <time className="shrink-0 text-xs font-medium text-brand-gray-500">
                {formatTime(e.at)}
              </time>
            </div>
            {e.detail && <p className="mt-1 text-xs text-brand-gray-600">{e.detail}</p>}
            {e.imageUrl && (
              <div className="mt-3 overflow-hidden rounded-lg bg-brand-gray-100">
                <img
                  alt=""
                  className="aspect-video w-full object-cover"
                  src={e.imageUrl}
                  loading="lazy"
                />
                <p className="px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-brand-gray-500">
                  Bay upload · visual proof
                </p>
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
