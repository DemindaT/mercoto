type Props = {
  included: boolean
  compact?: boolean
}

export function InclusionBadge({ included, compact }: Props) {
  if (compact) {
    return (
      <span
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold ${
          included
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-brand-gray-100 text-brand-gray-400'
        }`}
        aria-label={included ? 'Included' : 'Not included'}
      >
        {included ? '✓' : '✕'}
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
        included ? 'bg-emerald-50 text-emerald-800' : 'bg-brand-gray-100 text-brand-gray-500'
      }`}
    >
      <span aria-hidden>{included ? '✅' : '❌'}</span>
      {included ? 'Included' : 'Not included'}
    </span>
  )
}
