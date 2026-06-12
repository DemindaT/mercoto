import { InclusionBadge } from './InclusionBadge'

type Props = {
  included: boolean
  specifics?: string
}

/** Checkmark with optional muted subtext + hover tooltip */
export function InclusionCell({ included, specifics }: Props) {
  if (!included) {
    return <InclusionBadge included={false} compact />
  }

  if (!specifics) {
    return <InclusionBadge included compact />
  }

  return (
    <div className="group/cell relative inline-flex flex-col items-center gap-0.5">
      <InclusionBadge included compact />
      <span className="max-w-[5.5rem] truncate text-[10px] leading-tight text-brand-gray-500 md:max-w-none">
        {specifics}
      </span>
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-brand-black px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover/cell:opacity-100 md:block md:group-hover/cell:opacity-100"
      >
        {specifics}
        <span className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-brand-black" />
      </div>
    </div>
  )
}
